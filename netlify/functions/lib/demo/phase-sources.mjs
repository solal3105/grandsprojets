/* ============================================================================
   LA PHASE DES SOURCES

   Le départ d'une génération : la commune, le site de sa mairie, sa presse,
   ses marchés publics et son logo.
   ============================================================================ */

import { boiteDeLaCommune } from '../../../lib/mairie.mjs';
import { fetchBoamp, fetchLocalNews } from './annonces.mjs';
import { patchRun } from './base.mjs';
import { choisirLogoEtCouleur } from './logo.mjs';
import { messageSansProjet } from './reglages.mjs';
import { amorcerEpci, findMairie, inspectMairieSite, resolveCommune } from './site-mairie.mjs';
import { signalerSource } from './trouvailles.mjs';

/* Filet de securite de la branche mairie, en millisecondes.
   Ce n'est PAS ce qui corrige les communes bloquees : la cause etait un flux
   gzip jamais termine que l'abort ne debloquait pas (voir fetchCapped). Ce
   budget ne couvre que le cas restant : un site dont les pages sont si
   nombreuses et si lentes que la seule collecte epuiserait l'invocation.
   Mesure sur Ploudalmezeau une fois la cause corrigee : la branche complete
   tient en 34,6 s (18 pages lues). Le filet est donc pose au-dessus du normal
   observe, pas dessous : a 32 s il rognait une collecte qui aboutit.
   La presse et les marches publics repondent en 1 a 2 s et ne dependent pas de
   la mairie : quand le filet se declenche, le recensement continue avec eux. */
export const MAIRIE_BUDGET_MS = 45000;

/* ─── Phase ANALYSE : recensement, IA, localisation, illustrations, articles ─── */

/* Les trois cœurs de l'analyse opèrent sur un objet `state` sérialisable :
   en production, chaque cœur tourne dans sa propre invocation (le state
   voyage via demo_instances.payload) ; en local sans clé service, ils
   s'enchaînent dans la même invocation pour garder la démo visuelle. */

export async function coreSources(send, step, insee, runState) {
  // Le bilan commence ici : chaque source montrée à l'écran s'y compte
  const bilan = { sources: 0 };
  const finding = (f) => signalerSource(send, bilan, f);

  step('resolve', 'start', 'Recherche de la commune');
  const commune = await resolveCommune(insee);
  if (!commune?.centre) {
    send({ type: 'error', message: 'Commune introuvable. Vérifiez la saisie.' });
    return null;
  }
  /* Le nom est inscrit au journal DES QU'IL EST CONNU, sans attendre la fin du
     recensement. Ecrit seulement a la sortie de la phase, il manquait a toutes
     les tentatives interrompues en route : le journal accumulait des lignes a
     commune vide, impossibles a rattacher a quoi que ce soit. */
  if (runState?.id) await patchRun(runState.id, { commune_nom: commune.nom });
  const bbox = boiteDeLaCommune(commune.contour);
  step('resolve', 'done', 'Commune reconnue',
    `${commune.nom} · ${commune.departement?.nom || ''} · ${(commune.population || 0).toLocaleString('fr-FR')} habitants`);

  // Les trois collectes sont independantes (presse/BOAMP ne dependent pas de la
  // mairie) : menees en parallele pour ne pas additionner leurs latences
  const echeanceMairie = Date.now() + MAIRIE_BUDGET_MS;
  step('mairie', 'start', 'Visite du site officiel de la mairie');
  step('news', 'start', 'Lecture de la presse locale');
  step('boamp', 'start', 'Consultation des marchés publics (BOAMP)');
  // L'etage intercommunal s'amorce en parallele : deux ou trois requetes, et
  // il ne sera LU que s'il reste de la place apres le site de la commune.
  const epciPromise = commune.epci?.nom
    ? amorcerEpci(commune.epci.nom, commune.nom).catch((e) => { console.warn(`[demo-generate] intercommunalite injoignable :: ${e?.message}`); return null; })
    : Promise.resolve(null);

  const [mairie, news, boamp] = await Promise.all([
    (async () => {
      const { site, position } = await findMairie(insee, bbox);
      if (!site) {
        step('mairie', 'skip', 'Site officiel de la mairie', "non renseigné dans l'annuaire officiel");
        return { pages: [], logoUrl: null, themeColor: null, host: null, urls: [], pdfs: [], images: [], position };
      }
      const m = await inspectMairieSite(site, commune.nom, echeanceMairie);
      m.position = position;
      /* Site protege contre la lecture automatique : on le dit franchement,
         plutot que de laisser croire a une commune sans projets. La generation
         continue sur la presse et les marches publics. */
      if (m.bloque) {
        step('mairie', 'skip', 'Site officiel de la mairie',
          m.injoignable
            ? `${m.host} ne répond pas pour le moment · recensement poursuivi sur les autres sources publiques`
            : `${m.host} ne se laisse pas lire par un robot · recensement poursuivi sur les autres sources publiques`);
        return m;
      }
      /* Identité visuelle : une finition, sautée passé l'échéance, `m.logoUrl`
         portant déjà le meilleur candidat du scoring texte. */
      const enRetard = Date.now() >= echeanceMairie;
      if (enRetard) m.tronque = true;
      const identite = enRetard || !((m.logoCandidats || []).length || (m.iconeCandidats || []).length)
        ? null
        : await choisirLogoEtCouleur(m.logoCandidats, m.iconeCandidats);
      /* La vision tranche entre les candidats du scoring texte puis les
         icones du site ; le scoring reste le repli quand elle echoue. Un
         logo .svg, qu'elle ne sait pas lire, garde la priorite sur une icone :
         c'est le cas le plus frequent du vrai logo. Ce qu'elle a REGARDE et
         ecarte sort de la cascade d'installation : jusqu'ici, un logo blanc
         refuse par le juge etait tout de meme installe en repli, et l'icone
         generique d'un module prenait la place quand la recherche ne rendait
         rien. */
      const svg = (m.logoCandidats || []).find((u) => /\.svg(\?|#|$)/i.test(u)) || null;
      if (identite?.source === 'logo') {
        m.logoUrl = identite.logoUrl;
      } else if (identite?.source === 'icone') {
        m.logoCandidats = svg ? [svg] : [];
        m.iconeUrl = identite.logoUrl;
        m.logoUrl = svg || identite.logoUrl;
      } else if (identite?.source === 'aucun') {
        m.logoCandidats = svg ? [svg] : [];
        m.iconeUrl = null;
        m.logoUrl = svg;
      }
      // La meta theme-color du site prime : c'est la couleur que la commune a
      // elle-même déclarée. La vision ne sert qu'à défaut.
      if (!m.themeColor && identite?.themeColor) m.themeColor = identite.themeColor;
      if (m.host) finding({ kind: 'logo', title: m.host, iconUrl: m.logoUrl, color: m.themeColor });
      const bits = [];
      if (m.host) bits.push(m.host);
      if (m.logoUrl) bits.push('logo récupéré');
      if (m.themeColor) bits.push('couleurs de la commune extraites');
      if (m.pages.length > 1) bits.push(`${m.pages.length - 1} page(s) projets lue(s)`);
      /* Une collecte ecourtee se DIT, et elle dit POURQUOI : le motif etait
         calcule mais jamais lu, si bien que l'ecran annoncait « pour tenir le
         temps imparti » alors que le temps n'y etait pour rien. */
      if (m.tronque) bits.push(m.motifArret === 'temps' || !m.motifArret
        ? 'site très riche : lecture écourtée pour tenir le temps imparti'
        : 'site très riche : lecture arrêtée une fois la matière suffisante');
      step('mairie', m.host ? 'done' : 'skip', 'Site officiel de la mairie', bits.join(' · ') || 'non exploitable');
      return m;
    })(),
    (async () => {
      const n = await fetchLocalNews(commune.nom, commune.departement?.nom, finding);
      step('news', n.length ? 'done' : 'skip', 'Presse locale', `${n.length} article(s) récents analysés`);
      return n;
    })(),
    (async () => {
      const b = await fetchBoamp(commune.nom, commune.departement?.code, finding, commune.code || insee);
      step('boamp', b.length ? 'done' : 'skip', 'Marchés publics', `${b.length} avis trouvé(s)`);
      return b;
    })(),
  ]);

  if (!mairie.pages.length && !news.length && !boamp.length) {
    send({ type: 'error', kind: 'sans-projet', message: messageSansProjet(commune.nom) });
    return null;
  }

  const epci = await epciPromise;
  console.log(`[demo-generate] sources ${commune.nom}: ${mairie.pages.length} pages mairie${mairie.bloque ? ' (SITE BLOQUE)' : ''}, ${news.length} articles, ${boamp.length} BOAMP, ${(mairie.images || []).length} images mairie, theme=${mairie.themeColor || 'aucun'}`);
  return {
    commune: {
      nom: commune.nom,
      code: commune.code,
      population: commune.population || 0,
      lat: commune.centre.coordinates[1],
      lng: commune.centre.coordinates[0],
    },
    bbox,
    epci,
    // logoCandidats VOYAGE : la phase de création réessaie sur les suivants si
    // le meilleur ne se télécharge pas. Sans cette liste, un délai dépassé
    // suffisait à priver l'espace du logo de la commune.
    mairie: {
      host: mairie.host,
      // Elle cadre la carte publiée : voir la création de l'espace
      position: mairie.position || null,
      logoUrl: mairie.logoUrl,
      logoCandidats: (mairie.logoCandidats || []).slice(0, 4),
      iconeUrl: mairie.iconeUrl || null,
      themeColor: mairie.themeColor,
      /* Les documents officiels se remplissent au fil de la lecture : chacun est
         retenu par le modele qui vient de lire la page ou il figure, et il
         garde l'adresse de cette page pour etre propose au bon projet. */
      pdfs: mairie.pdfs,
      /* L'exploration part de la : les adresses candidates relevees sur
         l'accueil et dans le sitemap, et le texte de l'accueil, qui sert de
         reference pour reconnaitre le menu commun a toutes les pages. */
      candidates: (mairie.candidates || []).map((l) => ({ url: l.url, label: l.label })),
      accueilTexte: mairie.accueilTexte || '',
      /* La NAVIGATION du site, relevee sur l'accueil. Elle sert a ne pas
         resoumettre le menu a chaque lecture de page : les liens d'une page
         sont proposes dans l'ordre du document et coupes a quarante, or le menu
         vient en premier. Sans ce filtre, une page a gros menu ne montrait
         jamais ses liens de contenu au modele. */
      navigation: mairie.navigation || [],
      // Remplis au fil de l'exploration : index des images et allowlist
      pages: [],
      urls: mairie.urls,
      images: mairie.images,
    },
    news,
    boamp,
    // `site_bloque` remonte jusqu'au journal : une carte maigre sur une grande
    // commune s'explique alors d'un coup d'oeil, sans avoir a rejouer la
    // generation pour comprendre.
    stats: { sources: bilan.sources, news: news.length, boamp: boamp.length, site_bloque: Boolean(mairie.bloque) },
  };
}
