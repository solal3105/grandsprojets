/* ============================================================================
   L'ILLUSTRATION D'UN PROJET

   Les images candidates (pages de la mairie, PDF, Wikimedia Commons), puis
   le jugement du modèle sur celles qui montrent vraiment le projet.
   ============================================================================ */

import { cleImage, imagesDuPdf, telechargerImage } from './images.mjs';
import { nomDeFichier } from './lecture.mjs';
import { openAIStructured } from './openai.mjs';
import { fetchWithTimeout, lireJson, UA } from './reseau.mjs';
import {
  communeHost, GENERIC_PROJECT_WORDS, hostOf, motsSignificatifs, stripHtml, unaccentLower,
} from './texte.mjs';

/* ─── Illustrations libres (Wikimedia Commons), pertinence jugée par l'IA ─── */

// Pré-filtre bon marché : jamais de blason/logo/carte/SVG envoyé à la vision
// La recherche texte de Commons remonte massivement des ouvrages numerises :
// chercher « Lycee Lesage Vannes » y rend des bulletins archeologiques du XIXe
// siecle. On exige donc une extension d'image et on ecarte les scans.
// « carte postale », « CPA » et les scans anciens s'ajoutent a la liste : une
// carte postale de 1910 avec tramway hippomobile illustrait un amenagement
// cyclable de 2025.
const COMMONS_BLOCKLIST = /(blason|logo|coat[_ ]of[_ ]arms|carte postale|\bcpa\b|\bcarte\b|\bmap\b|\bplan\b|flag|drapeau|armoiries|diagram|bulletin|revue|histoire de|\(IA |archive\.org|manuscrit|gravure|estampe|lithographi|scann?[ée] par|18\d\d|19[0-4]\d|\.svg|\.tif|\.pdf|\.djvu)/i;
const COMMONS_IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;

// Mappe une réponse Commons (query.pages) en candidats {url,title,credit},
// filtrés par la blocklist (blasons, logos, cartes...)
function commonsPagesToCandidates(data) {
  const out = [];
  for (const page of Object.values(data?.query?.pages || {})) {
    const info = page.imageinfo?.[0];
    if (!info?.thumburl) continue;
    const meta = info.extmetadata || {};
    const title = String(page.title || '').replace(/^File:/i, '');
    if (!COMMONS_IMAGE_EXT.test(title)) continue;
    if (COMMONS_BLOCKLIST.test(`${title} ${stripHtml(meta.Categories?.value || '')}`)) continue;
    const artist = stripHtml(meta.Artist?.value || '').slice(0, 60) || 'auteur inconnu';
    const license = meta.LicenseShortName?.value || 'licence libre';
    out.push({ url: info.thumburl, title, credit: `${artist}, Wikimedia Commons (${license})` });
  }
  return out;
}

// Interroge l'API Commons (namespace fichiers) : geosearch ou recherche texte
async function commonsQuery(params) {
  try {
    const u = new URL('https://commons.wikimedia.org/w/api.php');
    const all = { action: 'query', format: 'json', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '1024', origin: '*', ...params };
    for (const [k, v] of Object.entries(all)) u.searchParams.set(k, String(v));
    const r = await fetchWithTimeout(u.toString(), { headers: UA }, 7000);
    return r.ok ? commonsPagesToCandidates(await lireJson(r)) : [];
  } catch { return []; }
}

/* La recherche de photos PAR PROXIMITE a été retirée.

   Elle demandait à Wikimedia Commons les photos prises dans un rayon de trois
   cents mètres autour du projet, en supposant qu'une photo voisine montrerait
   au moins le quartier. Le fonds libre français n'est pas un relevé du terrain,
   c'est un album de monuments : à trois cents mètres d'un réaménagement de
   voirie il n'y a pas la rue, il y a l'église classée. Mesure sur Lyon, les
   trois seules illustrations issues de ce chemin étaient hors sujet toutes les
   trois, et le juge visuel ne pouvait pas les rattraper puisqu'on lui demandait
   de choisir la meilleure d'un lot entièrement hors sujet.
   Ce qui la remplace est la vue aérienne du lieu exact, plus bas : elle ne
   montre pas le projet, mais elle montre l'endroit, ce qui est vérifiable par
   un élu qui connaît sa commune. */

// Photos taguées au nom du lieu mais pas géolocalisées à proximité (équipements)
const commonsTextCandidates = (query) =>
  commonsQuery({ generator: 'search', gsrsearch: query, gsrnamespace: 6, gsrlimit: 6 });

/* Images de la page de la mairie qui parle DE CE projet.
   Wikimedia Commons ne contient pas les equipements municipaux francais
   (verifie : chercher « Lycee Lesage Vannes » y rend des scans de bulletins
   archeologiques du XIXe siecle). La seule source qui publie des visuels des
   projets d'une commune, c'est le site de cette commune. Encore faut-il
   rattacher chaque photo au bon projet plutot que de tout verser en vrac. */
function mairiePageImages(project, pages = []) {
  const mots = [...new Set(
    unaccentLower(`${project.geo_query || ''} ${project.place || ''} ${project.title || ''}`)
      .split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && !GENERIC_PROJECT_WORDS.test(w))
  )];
  if (!mots.length) return [];

  // Priorite absolue au BLOC : sur une page qui liste plusieurs operations,
  // seule la vignette du bloc decrivant CE projet est la bonne.
  let meilleurBloc = null;
  for (const page of pages) {
    for (const bloc of page.blocs || []) {
      const hay = unaccentLower(bloc.texte);
      const score = mots.filter((m) => hay.includes(m)).length;
      if (score >= 2 && (!meilleurBloc || score > meilleurBloc.score)) meilleurBloc = { page, bloc, score };
    }
  }
  if (meilleurBloc) {
    return meilleurBloc.bloc.images.map((url) => ({
      url,
      title: `Visuel du projet sur ${communeHost(meilleurBloc.page.url)}`,
      credit: `Source : ${communeHost(meilleurBloc.page.url)}`,
    }));
  }

  // A defaut, la page entiere : acceptable quand une page est consacree a un
  // seul projet, ce qui est le cas des pages filles du second niveau de crawl
  let best = null;
  for (const page of pages) {
    if (!page.images?.length) continue;
    const hay = unaccentLower(`${page.title || ''} ${page.text || ''}`);
    const score = mots.filter((m) => hay.includes(m)).length;
    if (score && (!best || score > best.score)) best = { page, score };
  }
  // Au moins trois mots distinctifs : sur une page multi-projets, deux mots
  // communs relevent trop souvent du hasard
  if (!best || best.score < 3) return [];
  return best.page.images.slice(0, 4).map((url) => ({
    url,
    title: `Visuel de la page « ${best.page.title} »`,
    credit: `Source : ${communeHost(best.page.url)}`,
  }));
}
const ILLUS_PAGES_PAR_PROJET = 4;
const ILLUS_PDF_PAR_PROJET = 2;
const ILLUS_TELECHARGEES_MAX = 14;
const ILLUS_JUGEES_MAX = 8;

/* ── Le juge ──
   Il reçoit les images elles-mêmes, pas leurs adresses, avec la page d'où
   chacune vient et sa légende. Il classe chaque image plutôt que de choisir
   « la meilleure » d'un lot : l'ancienne consigne acceptait « une vue
   représentative du secteur », et un cône de chantier, un tuyau ou une caméra
   passaient pour l'illustration d'une rue, d'une conduite d'eau ou d'un
   dispositif de vidéoprotection. */
const ILLUS_JUGEMENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    images: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          index: { type: 'integer' },
          montre: { type: 'string' },
          nature: { type: 'string', enum: ['projet', 'lieu', 'generique', 'autre'] },
        },
        required: ['index', 'montre', 'nature'],
      },
    },
    meilleure: { type: 'integer' },
  },
  required: ['images', 'meilleure'],
};

/* Modèle du juge des illustrations. Mesure du banc le 10/11/2026 : gpt-4o
   classait « projet » la première image d'une page même quand c'était une
   photo d'illustration (un cône de chantier), et « générique » la même image
   plus bas dans la liste. gpt-4.1 coûte moins cher par jeton d'entrée et
   compte une image en basse définition au même prix. */
const ILLUS_JUGE_MODEL = process.env.DEMO_ILLUS_JUGE_MODEL || 'gpt-4.1';

/* Le juge décrit chaque image avant de la classer : sans cette description,
   il classait « projet » un tableau de financement, une légende de carte ou
   des mains posées sur un plan, du seul fait qu'ils venaient de la page du
   projet. */
export async function jugerLesImages(project, communeNom, images, echeance = Infinity) {
  const content = [{
    type: 'input_text',
    text: `Projet à ${communeNom} : « ${project.title} ». ${project.description || ''}${project.place ? ` Lieu : ${project.place}.` : ''}

Voici ${images.length} image(s) trouvée(s) dans les sources de ce projet, numérotées de 0 à ${images.length - 1}, chacune avec la page ou le document d'où elle vient. Pour chacune, décris d'abord en quelques mots ce qu'elle montre (« montre »), puis donne sa nature :
- « projet » : elle montre ce projet-ci, à cet endroit-ci. Ce qui est construit, installé, réaménagé, restauré ou réparé, avant, pendant ou après les travaux (le bâtiment à restaurer, le pont à réparer, l'équipement construit, la rue réaménagée), son chantier, une perspective, une maquette ou un plan du projet.
- « lieu » : elle montre l'endroit concerné, reconnaissable, mais pas ce que le projet y ajoute ou y change (le toit avant la pose des panneaux, le terrain vide avant le stade, le plan des déviations pendant le chantier).
- « generique » : rien n'y permet de reconnaître ce lieu ou ce projet. Un logo, un pictogramme, une affiche, un tableau de chiffres, un texte, une légende de carte, une bannière du site, un portrait, ou une photo d'illustration qui irait aussi bien avec n'importe quel article du même genre (cône de chantier, tuyaux, caméra, mains sur un plan, engin, outil).
- « autre » : un autre lieu ou un autre projet.
Une image tirée d'un PDF vient d'une page qui parle du projet mais souvent aussi d'autres sujets (un journal, un magazine) : ne la classe « projet » que si l'image elle-même ou ce qu'elle montre permet de la rattacher à ce projet-ci.
Juge chaque image pour elle-même : sa place dans la liste ne dit rien de sa nature, et l'image principale d'une page peut être une photo d'illustration achetée à une banque d'images, ce que son nom de fichier laisse parfois deviner.
Dans « meilleure », donne l'index de l'image « projet » qui ferait le mieux comprendre le projet à un habitant qui ne le connaît pas : une perspective ou une photo de l'ouvrage ou du chantier plutôt qu'un plan, un plan plutôt qu'un document ancien. Réponds -1 s'il n'y a aucune image « projet ». Une image hors sujet sur la fiche est pire que pas d'image du tout.`,
  }];
  images.forEach((c, i) => {
    // Le nom du fichier trahit souvent une photo de banque d'images
    const fichier = c.url ? nomDeFichier(c.url) : '';
    content.push({ type: 'input_text', text: `Image ${i}, ${c.provenance}${fichier ? `, fichier « ${fichier.slice(0, 90)} »` : ''}${c.legende ? `, légende : « ${c.legende} »` : ''}` });
    content.push({ type: 'input_image', image_url: `data:${c.ct};base64,${Buffer.from(c.octets).toString('base64')}`, detail: 'low' });
  });
  const out = await openAIStructured([{ role: 'user', content }], 'jugement_images', ILLUS_JUGEMENT_SCHEMA, 120 + 60 * images.length, 30000, 0, ILLUS_JUGE_MODEL, 5, {}, echeance);
  const natures = images.map((_, i) => out.images?.find((x) => x.index === i)?.nature || 'autre');
  const montre = images.map((_, i) => out.images?.find((x) => x.index === i)?.montre || '');
  return { natures, montre, meilleure: Number.isInteger(out.meilleure) ? out.meilleure : -1 };
}

/* Pages et documents d'un projet à ouvrir pour ses images : sa source
   principale, puis ses autres sources, sauf les avis de marché (aucune image).
   Chaque document garde les citations qui le rattachent au projet, pour
   retrouver la bonne page d'un PDF. */
export function documentsDuProjet(p) {
  const docs = [];
  const ajouter = (url) => {
    if (!url || docs.some((d) => d.url === url) || docs.length >= ILLUS_PAGES_PAR_PROJET) return;
    const citations = (p.citations || []).filter((c) => c.url === url).map((c) => c.citation);
    if (url === p.source_url && p.evidence_quote) citations.push(p.evidence_quote);
    docs.push({ url, citations });
  };
  ajouter(p.source_url);
  for (const s of p.sources || []) if (s.type !== 'marche') ajouter(s.url);
  return docs;
}

/* Images candidates d'un projet, téléchargées et mesurées, dans l'ordre de
   confiance : sa page principale, ses autres pages, le bloc de la mairie qui
   le décrit, les pages des PDF qui le citent, et Wikimedia Commons en dernier
   recours, par le nom du lieu. Rend aussi le décompte de ce qui a été écarté et
   pourquoi : c'est l'entonnoir que le banc d'essai lit. */
export async function imagesDuProjet(p, communeNom, media, indexMairie, autres = new Set()) {
  const gabarit = new Set(media.gabarit || []);
  const journal = { trouvees: 0, gabarit: 0, refus: {}, pdf: 0, pdfRefus: [] };
  const refuser = (motif) => { journal.refus[motif] = (journal.refus[motif] || 0) + 1; };
  const docs = documentsDuProjet(p);
  const pistes = [];
  const pdfs = [];
  for (const d of docs) {
    const page = media.pages?.[d.url];
    if (!page) continue;
    if (page.pdf) { pdfs.push(d); continue; }
    for (const im of page.images) {
      journal.trouvees++;
      if (gabarit.has(cleImage(im.url))) { journal.gabarit++; continue; }
      pistes.push({ ...im, provenance: `page « ${page.titre || hostOf(d.url)} » (${hostOf(d.url)})`, page: d.url, principale: d.url === p.source_url });
    }
  }
  /* Le bloc de la mairie est rattaché au projet par les mots de son titre, donc
     avec une part de hasard : une image publiée sur la page d'un AUTRE projet
     revient à celui-là, pas à celui-ci. */
  const siennes = new Set(pistes.map((x) => cleImage(x.url)));
  for (const c of mairiePageImages(p, indexMairie)) {
    journal.trouvees++;
    if (gabarit.has(cleImage(c.url))) { journal.gabarit++; continue; }
    if (autres.has(cleImage(c.url)) && !siennes.has(cleImage(c.url))) { journal.ailleurs = (journal.ailleurs || 0) + 1; continue; }
    pistes.push({ url: c.url, legende: '', provenance: c.title, page: null, credit: c.credit });
  }

  const retenues = [];
  const deja = new Set();
  const garder = (img, meta) => {
    // La même image publiée sous deux adresses ne passe qu'une fois devant le juge
    const empreinte = `${img.w}x${img.h}:${img.octets.byteLength}`;
    if (deja.has(empreinte)) return;
    deja.add(empreinte);
    retenues.push({ ...img, ...meta });
  };
  const vues = new Set();
  const aOuvrir = pistes.filter((x) => !vues.has(cleImage(x.url)) && vues.add(cleImage(x.url))).slice(0, ILLUS_TELECHARGEES_MAX);
  for (let k = 0; k < aOuvrir.length && retenues.length < ILLUS_JUGEES_MAX; k += 4) {
    const lot = await Promise.all(aOuvrir.slice(k, k + 4).map(async (x) => ({ x, img: await telechargerImage(x.url, x.page) })));
    for (const { x, img } of lot) {
      if (img.refus) { refuser(img.refus); continue; }
      if (retenues.length < ILLUS_JUGEES_MAX) garder(img, { url: img.url || x.url, legende: x.legende, provenance: x.provenance, principale: !!x.principale, page: x.page, credit: x.credit || `Source : ${hostOf(x.page || x.url)}` });
    }
  }
  const tireesDesPdf = [];
  for (const d of pdfs.slice(0, ILLUS_PDF_PAR_PROJET)) {
    if (!d.citations.length) { journal.pdfRefus.push('sans citation'); continue; }
    const r = await imagesDuPdf(d.url, d.citations);
    if (r.refus) journal.pdfRefus.push(r.refus);
    for (const m of r.refusImages || []) refuser(`pdf ${m}`);
    for (const img of r.images) {
      journal.pdf++;
      tireesDesPdf.push({ ...img, url: null, pdf: d.url, page: d.url, pageDuPdf: img.page, legende: '', principale: d.url === p.source_url,
        provenance: `document PDF « ${nomDeFichier(d.url)} », page ${img.page}, qui peut traiter d'autres sujets`,
        credit: `Source : ${hostOf(d.url)}, document « ${nomDeFichier(d.url)} »` });
    }
  }
  /* Les images des PDF gardent au moins la moitié des places devant le juge :
     une page de site peut aligner huit photos d'ambiance avant que la
     perspective du projet n'apparaisse dans le document qu'il cite. */
  if (tireesDesPdf.length) {
    const pourLesPdf = Math.min(tireesDesPdf.length, ILLUS_JUGEES_MAX / 2);
    retenues.splice(ILLUS_JUGEES_MAX - pourLesPdf);
    for (const img of tireesDesPdf) if (retenues.length < ILLUS_JUGEES_MAX) garder(img, {});
  }

  /* Wikimedia Commons, par le NOM du lieu, quand aucune source du projet n'a
     donné d'image : le seul chemin vers une vraie photo d'un objet nommé (une
     église en restauration, une passerelle). Ces photos passent devant le juge
     comme les autres : aucune n'est posée sans avoir été regardée. */
  const lieu = String(p.place || p.geo_query || '').trim();
  if (!retenues.length && motsSignificatifs(lieu).size) {
    for (const c of await commonsTextCandidates(`${lieu} ${communeNom}`.trim())) {
      if (retenues.length >= ILLUS_JUGEES_MAX) break;
      const img = await telechargerImage(c.url);
      if (img.refus) { refuser(img.refus); continue; }
      garder(img, { url: img.url || c.url, legende: c.title, provenance: 'Wikimedia Commons, recherche par le nom du lieu', credit: c.credit });
    }
  }
  return { retenues, journal };
}
