/* ============================================================================
   LA PHASE DES ILLUSTRATIONS

   Une image par projet, choisie parmi les visuels officiels ou, à défaut,
   la vue aérienne de l'IGN.
   ============================================================================ */

import { estUnPdf } from '../demo-exploration.mjs';
import { centroidOf } from './geometrie.mjs';
import { documentsDuProjet, imagesDuProjet, jugerLesImages } from './illustrations.mjs';
import { cleImage, coverKey, deposerImage, estSecondaire, imagesDuHtml } from './images.mjs';
import { EcheanceAtteinte } from './openai.mjs';
import { PHASE_BUDGET_MS } from './reglages.mjs';
import { FETCH_TIMEOUT_MS, fetchCapped, sleep, UA } from './reseau.mjs';
import { SOURCE_PAGE_OCTETS, titreDeLaPage } from './sources-projet.mjs';
import { hostOf, inChunks } from './texte.mjs';
import { couvertureVueAerienne, IGN_CREDIT, vueAerienneUrl } from './vue-aerienne.mjs';

/* Une image présente sur au moins la moitié des pages lues d'un même site fait
   partie de son gabarit (logo, bandeau d'en-tête, image de partage par défaut) :
   elle ne peut illustrer aucun projet en particulier. Il faut au moins trois
   pages du site pour en juger. */
const ILLUS_GABARIT_PAGES_MIN = 3;

/* Phase ILLUSTRATIONS. Quatre rangs, du plus au moins probant :

   1. le visuel publié par la mairie sur la page qui parle DE CE projet ;
   2. le visuel de la source du projet, article de presse ou page officielle ;
   3. une photo Wikimedia du lieu, quand le projet désigne un lieu nommé ;
   4. à défaut, la vue aérienne du lieu exact.

   Les trois premiers passent devant un juge visuel qui a le droit de tout
   refuser : ils prétendent montrer le projet, il faut donc le vérifier. Le
   quatrième ne passe devant personne, il est juste par construction, et il
   n'est jamais présenté comme une photo du projet.

   Découpée en tranches et émettant au fil de l'eau, pour les mêmes raisons que
   la localisation : un appel de vision par projet, quatre en parallèle, et un
   nombre de projets désormais non plafonné. L'ancienne version n'envoyait rien
   à l'écran avant d'avoir jugé TOUTES les images, soit un second silence de
   près d'une minute juste après celui de la localisation. */
/* Vue aérienne d'un projet, quand aucune photo ne le montre.
   Rend null si le service ne couvre pas la commune, ou si ce cadrage exact a
   déjà servi à un autre projet, ce qui n'arrive qu'entre deux projets voisins
   au mètre près. */
// Filet anti-boucle de la phase : elle lit d'abord toutes les sources, puis juge
// quatre projets par tranche, ce qui peut demander plus de tranches que la
// localisation.
const MEDIA_MAX_TOURS = 30;

function vueAerienneDe(projet, disponible, used) {
  if (!disponible) return null;
  const url = vueAerienneUrl(projet.geometry);
  if (!url || used.has(coverKey(url))) return null;
  return { url, credit: IGN_CREDIT, source: 'aerien' };
}

export async function coreMedia(send, step, state, ctx = {}) {
  const located = state.located;
  const indexMairie = state.mairie?.pages || [];
  const media = state.media || (state.media = { curseur: 0, illustrated: 0, aeriennes: 0, used: [], tours: 0, pages: {}, gabarit: null, entonnoir: [] });
  media.tours++;

  /* La couverture aérienne est sondée UNE fois et retenue sur l'état racine :
     `state.media` est remis à null en fin de phase, un drapeau posé dessus ne
     survivrait pas d'une tranche à l'autre. */
  if (state.ignAerien === undefined) {
    state.ignAerien = await couvertureVueAerienne(state.commune.lat, state.commune.lng);
    console.log(`[demo-generate] vue aérienne IGN : ${state.ignAerien ? 'disponible' : 'indisponible ou hors couverture'} sur ${state.commune.nom}`);
  }

  if (media.tours === 1) {
    console.log(`[demo-generate] media: ${located.length} projets, ${indexMairie.length} page(s) mairie indexée(s)`);
    step('media', 'start', 'Recherche des illustrations des projets', 'Nous ouvrons les sources de chaque projet et regardons leurs images');
  } else {
    step('media', 'start', 'Recherche des illustrations', `${media.illustrated} trouvée(s), ${located.length - media.curseur} projet(s) restant(s)`);
  }
  const t0 = Date.now();

  /* 1. Lecture de toutes les sources de tous les projets, avant tout jugement :
     c'est en comparant les pages d'un même site qu'on reconnaît son gabarit
     (une image présente sur la moitié des pages n'illustre aucun projet). */
  const aLire = [...new Set(located.flatMap((p) => documentsDuProjet(p).map((d) => d.url)))].filter((u) => !(u in media.pages));
  for (let k = 0; k < aLire.length && Date.now() - t0 < PHASE_BUDGET_MS; k += 6) {
    await Promise.all(aLire.slice(k, k + 6).map(async (url) => {
      /* Une seconde tentative après une pause : six lectures de front sur le
         même site essuient parfois un refus passager, et une page perdue ici
         l'est pour toutes les fiches qui la citent (Vienne, 10/11/2026 : deux
         perspectives perdues d'une mesure à l'autre). */
      let r = await fetchCapped(url, { headers: UA }, FETCH_TIMEOUT_MS, SOURCE_PAGE_OCTETS, true);
      if (!r?.data) {
        await sleep(1500);
        r = await fetchCapped(url, { headers: UA }, FETCH_TIMEOUT_MS, SOURCE_PAGE_OCTETS, true);
      }
      if (!r?.data) { media.pages[url] = { images: [], echec: true }; return; }
      const octets = new Uint8Array(r.data);
      if (String.fromCharCode(...octets.slice(0, 5)) === '%PDF-' || estUnPdf(url)) { media.pages[url] = { pdf: true, images: [] }; return; }
      const html = new TextDecoder('utf-8', { fatal: false }).decode(octets);
      media.pages[url] = { titre: titreDeLaPage(html), images: imagesDuHtml(html, r.url || url).slice(0, 30) };
    }));
  }
  if (aLire.some((u) => !(u in media.pages))) {
    step('media', 'done', 'Illustrations en cours', 'Lecture des sources des projets');
    state.__continue = true;
    return state;
  }
  if (!media.gabarit) {
    const lues = Object.values(media.pages);
    console.log(`[demo-generate] media: ${lues.length} source(s) ouverte(s), dont ${lues.filter((x) => x.pdf).length} PDF et ${lues.filter((x) => x.echec).length} illisible(s)`);
    /* Les pages de l'index de la mairie comptent aussi : relevées pendant
       l'exploration, elles montrent le gabarit du site sur des dizaines de
       pages, là où les sources des projets n'en sont qu'une poignée. */
    const toutes = { ...Object.fromEntries(indexMairie.map((pg) => [pg.url, { images: (pg.images || []).map((u) => ({ url: u })) }])), ...media.pages };
    const parSite = new Map();
    for (const [url, page] of Object.entries(toutes)) {
      if (page.pdf || page.echec) continue;
      const site = parSite.get(hostOf(url)) || parSite.set(hostOf(url), { pages: 0, vues: new Map() }).get(hostOf(url));
      site.pages++;
      for (const cle of new Set(page.images.map((im) => cleImage(im.url)))) site.vues.set(cle, (site.vues.get(cle) || 0) + 1);
    }
    media.gabarit = [];
    for (const site of parSite.values()) {
      if (site.pages < ILLUS_GABARIT_PAGES_MIN) continue;
      for (const [cle, n] of site.vues) if (n >= Math.max(ILLUS_GABARIT_PAGES_MIN, site.pages / 2)) media.gabarit.push(cle);
    }
  }

  /* 2. Jugement, projet par projet, quatre à la fois : au-delà, les connexions
     sortantes du bac à sable de fonctions partaient en UND_ERR_CONNECT_TIMEOUT. */
  // Images publiées sur les pages propres de chaque projet
  const proprietaires = new Map();
  located.forEach((p, i) => {
    for (const d of documentsDuProjet(p)) {
      for (const im of media.pages[d.url]?.images || []) {
        const cle = cleImage(im.url);
        (proprietaires.get(cle) || proprietaires.set(cle, new Set()).get(cle)).add(i);
      }
    }
  });
  // Pages et documents que plusieurs projets citent comme source
  const citees = new Map();
  for (const p of located) for (const d of documentsDuProjet(p)) citees.set(d.url, (citees.get(d.url) || 0) + 1);
  const partagees = new Set([...citees].filter(([, n]) => n > 1).map(([u]) => u));
  const chezLesAutres = (i) => new Set([...proprietaires].filter(([, qui]) => [...qui].some((j) => j !== i)).map(([cle]) => cle));

  const used = new Set(media.used);
  /* Le juge des images est borne par l'echeance de l'invocation : un lot qu'il
     n'a pas pu juger a temps n'est pas rattache a moitie, il repart entier a
     la tranche suivante, au lieu de se faire couper par le mur avec tout ce
     que la tranche avait deja trouve. */
  const echeance = ctx.echeance ?? Infinity;
  while (media.curseur < located.length && Date.now() - t0 < PHASE_BUDGET_MS) {
    const debutDuLot = media.curseur;
    const lot = [];
    for (let k = 0; k < 4 && media.curseur < located.length; k++) lot.push(media.curseur++);
    let horsDelai = false;
    const choix = await inChunks(lot, 4, async (i) => {
      const p = located[i];
      const { retenues, journal } = await imagesDuProjet(p, state.commune.nom, media, indexMairie, chezLesAutres(i));
      let jugement = { natures: [], montre: [], meilleure: -1 };
      if (retenues.length) {
        try { jugement = await jugerLesImages(p, state.commune.nom, retenues, echeance); } catch (e) {
          if (e instanceof EcheanceAtteinte) horsDelai = true;
          else console.warn(`[demo-media] juge indisponible pour "${p.title}" : ${e?.message}`);
        }
      }
      return { i, retenues, journal, jugement };
    });
    if (horsDelai) {
      console.warn(`[demo-media] lot de ${lot.length} projet(s) repris a la tranche suivante : echeance de l'invocation atteinte`);
      media.curseur = debutDuLot;
      break;
    }

    // Le rattachement est séquentiel : `used` interdit la même photo sur deux
    // fiches, et cette décision ne peut pas se prendre en parallèle.
    for (const { i, retenues, journal, jugement } of choix) {
      const deNature = (n) => retenues.map((img, k) => ({ img, k })).filter(({ k }) => jugement.natures[k] === n);
      const projet = deNature('projet').sort((a, b) => (b.k === jugement.meilleure) - (a.k === jugement.meilleure));
      // Une image tirée d'un PDF n'a pas d'adresse : sa clé est sa taille
      const cle = (img) => (img.url ? cleImage(img.url) : `pdf:${img.w}x${img.h}:${img.octets.byteLength}`);
      const libre = (liste) => liste.find(({ img }) => !used.has(cle(img)))?.img;
      /* Ordre de préférence : une image du projet ; puis une photo du lieu
         publiée sur la page principale du projet quand cette page lui est
         consacrée (le bâtiment à réhabiliter, la rue avant les travaux), qui en
         dit plus qu'une vue du ciel ; puis la vue aérienne du lieu exact, juste
         par construction ; enfin, là où l'IGN ne couvre pas, une photo du lieu
         trouvée ailleurs. Sur une page qui traite de plusieurs projets ou d'un
         autre sujet (le budget de l'année, la rubrique urbanisme), « le lieu »
         était le bandeau du site ou la carte de toute la commune. */
      const bonnes = (liste) => liste.filter(({ img }) => !estSecondaire(img));
      const petites = (liste) => liste.filter(({ img }) => estSecondaire(img));
      let retenu = null;
      const lieux = deNature('lieu');
      const surSaPage = lieux.filter(({ img }) => img.principale && !partagees.has(img.page));
      const photo = libre(bonnes(projet)) || libre(petites(projet));
      const lieuSur = libre(bonnes(surSaPage));
      if (photo) retenu = { img: photo, source: 'photo' };
      else if (lieuSur) retenu = { img: lieuSur, source: 'lieu' };
      else {
        const aerien = vueAerienneDe(located[i], state.ignAerien, used);
        if (aerien) retenu = { aerien };
        else {
          const lieu = libre(bonnes(lieux)) || libre(petites(lieux));
          if (lieu) retenu = { img: lieu, source: 'lieu' };
        }
      }
      let url = null; let credit = null; let source = null;
      if (retenu?.aerien) ({ url, credit, source } = retenu.aerien);
      else if (retenu?.img) {
        url = retenu.img.url || await deposerImage(retenu.img).catch(() => null);
        credit = retenu.img.credit;
        source = retenu.source;
        if (url) used.add(cle(retenu.img));
      }
      const resultat = !url ? 'aucune' : source === 'aerien' ? 'aerien' : source === 'lieu' ? 'lieu' : retenu.img.url ? 'projet' : 'projet-pdf';
      const natures = jugement.natures.reduce((a, n) => ({ ...a, [n]: (a[n] || 0) + 1 }), {});
      media.entonnoir.push({ i, titre: located[i].title, ...journal, jugees: retenues.length, natures, resultat });
      if (process.env.DEMO_DUMP) {
        console.log(`[demo-media] "${located[i].title}" : ${journal.trouvees} trouvées, ${journal.gabarit} gabarit, ${journal.ailleurs || 0} d'un autre projet, refus ${JSON.stringify(journal.refus)}, ${journal.pdf} de PDF${journal.pdfRefus.length ? ` (${journal.pdfRefus.join(', ')})` : ''}, ${retenues.length} jugées ${JSON.stringify(natures)} -> ${resultat}${url && source !== 'aerien' ? ` ${retenu.img.provenance} ${retenu.img.w}x${retenu.img.h}` : ''}`);
        retenues.forEach((img, k) => console.log(`[demo-media]    ${k} ${jugement.natures[k] || '-'} ${img.w}x${img.h} ${img.url || img.provenance} :: ${jugement.montre[k] || ''}`));
      }
      if (!url) continue;
      used.add(coverKey(url));
      located[i].coverSrc = url;
      located[i].coverCredit = credit;
      media.illustrated++;
      if (source === 'aerien') media.aeriennes++;
      const c = centroidOf(located[i].geometry);
      // coverSrc + coordonnées : le front pose la photo directement sur la carte
      send({
        type: 'media-item',
        title: located[i].title,
        credit,
        coverSrc: url,
        lat: c.lat,
        lng: c.lng,
        source: source === 'aerien' ? 'aerien' : 'photo',
        // Conservé pour les écrans déjà ouverts au moment d'une mise en ligne
        generique: false,
      });
    }
  }
  media.used = [...used];

  if (media.curseur < located.length && media.tours < MEDIA_MAX_TOURS) {
    step('media', 'done', 'Illustrations en cours', `${media.illustrated} illustration(s) trouvée(s)`);
    state.__continue = true;
    return state;
  }
  delete state.__continue;

  const illustrated = media.illustrated;
  const aeriennes = media.aeriennes;
  const photos = illustrated - aeriennes;
  console.log(`[demo-generate] media: ${illustrated}/${located.length} illustrés dont ${aeriennes} vue(s) aérienne(s) (${media.tours} tranche(s))`);
  if (process.env.DEMO_DUMP) console.log(`[demo-entonnoir] ${JSON.stringify(media.entonnoir)}`);
  step('media', illustrated ? 'done' : 'skip', 'Illustrations trouvées',
    `${illustrated}/${located.length} projets illustrés${aeriennes ? ` (${photos} image(s) des sources, ${aeriennes} vue(s) aérienne(s) du lieu)` : ''}`);
  // Refuser une photo hors sujet est une décision, pas un échec : on l'affiche
  if (located.length - illustrated > 0) {
    send({ type: 'rejected', kind: 'photo', count: located.length - illustrated });
  }

  state.media = null;
  state.stats.illustrated = illustrated;
  state.stats.aeriennes = aeriennes;
  /* L'index des pages de la mairie a fini son office : il ne servait qu'à
     rattacher une photo au bon projet, ce qui vient d'être fait. Il pèse
     lourd, et la rédaction qui suit relit puis réécrit le brouillon à chaque
     tranche. Rien en aval ne le lit : la phase de création n'utilise de
     `mairie` que ses PDF et ses candidats de logo. */
  if (state.mairie) state.mairie.pages = [];
  return state;
}
