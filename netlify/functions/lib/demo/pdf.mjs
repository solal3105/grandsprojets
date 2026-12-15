/* ============================================================================
   LES PDF DU GÉNÉRATEUR

   pdf.js est chargé une fois, les PDF sont lus l'un après l'autre, et chaque
   document n'est téléchargé et découpé en pages qu'une fois : l'exploration,
   les images et les articles relisent la même lecture.
   ============================================================================ */

import { PDF_OCTETS_MAX } from './reglages.mjs';
import { fetchCapped, UA } from './reseau.mjs';
import { unaccentLower } from './texte.mjs';

/* pdf.js est chargé une fois, et les PDF sont lus l'un après l'autre. Lancées
   ensemble, les premières lectures chargeaient chacune pdf.js, et l'une
   d'elles finissait par un rejet que rien ne rattrapait (« Invalid PDF
   structure »), ce qui faisait tomber tout le processus : mesure sur le Vallon
   de Saint-Genis-Laval, six PDF de 2 à 4 Mo. En série, la mémoire reste aussi
   bornée à un document ouvert à la fois. */
let _pdfjs = null;
let _filePdf = Promise.resolve();
export const pdfjs = () => (_pdfjs ||= import('unpdf').then(async (m) => { await m.getResolvedPDFJS(); return m; }));
/* Un travail sur un PDF, à son tour dans la file : il commence quand le
   précédent est fini, qu'il ait réussi ou non. */
export function enFilePdf(travail) {
  const tour = _filePdf.then(travail);
  _filePdf = tour.catch(() => null);
  return tour;
}

const nettoyer = (texte) => String(texte || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

/* Télécharge un PDF et le découpe en pages. Un PDF reçu à moitié (serveur
   lent, lecture coupée) n'est pas lu : pdf.js le rejette par une erreur que
   rien ne rattrape, ce qui faisait tomber tout le processus (Vallon de
   Saint-Genis-Laval, quatre PDF de 2 à 4 Mo lus ensemble). */
async function lireLePdf(url) {
  const r = await fetchCapped(url, { headers: UA }, 20000, PDF_OCTETS_MAX, true);
  if (!r?.data || r.data.byteLength >= PDF_OCTETS_MAX) return { refus: 'chargement' };
  const annonce = Number(r.headers?.get?.('content-length'));
  if (annonce && r.data.byteLength < annonce) return { refus: 'chargement' };
  const octets = new Uint8Array(r.data);
  if (String.fromCharCode(...octets.slice(0, 5)) !== '%PDF-') return { refus: 'pas un pdf' };
  return enFilePdf(async () => {
    let pdf = null;
    try {
      const { extractText, getDocumentProxy } = await pdfjs();
      // pdf.js peut prendre possession du tampon qu'on lui donne : il en reçoit une copie
      pdf = await getDocumentProxy(octets.slice());
      const { text } = await extractText(pdf, { mergePages: false });
      const pages = Array.isArray(text) ? text.map(String) : [String(text || '')];
      let publiee = '';
      try {
        const meta = await pdf.getMetadata();
        const c = /^D:(\d{4})(\d{2})(\d{2})/.exec(meta?.info?.CreationDate || '');
        if (c) publiee = `${c[1]}-${c[2]}-${c[3]}`;
      } catch { /* pas de métadonnées */ }
      return { octets, pages, texte: nettoyer(pages.join('\n')), publiee };
    } catch (e) {
      console.warn(`[demo-generate] PDF illisible : ${url} :: ${e?.message}`);
      return { refus: 'illisible' };
    } finally {
      try { await pdf?.destroy(); } catch { /* déjà libéré */ }
    }
  });
}

/* UN PDF LU UNE FOIS. Le magazine municipal est cité par plusieurs projets,
   pour leurs images puis pour leurs articles. À Villefranche-sur-Saône, le
   15/12/2026, celui de 12 Mo était téléchargé et relu en entier pour chaque
   projet qui le citait, l'un après l'autre : les illustrations ont pris 2 min
   52 s sur une génération de 6 min 14 s. Sa lecture (octets et texte de chaque
   page) est donc gardée pour le processus, les plus récentes seulement, et
   rend { octets, pages, texte, publiee } ou { refus }. */
const PDF_GARDES_MAX = 4;
const _pdfLus = new Map();
export function pdfLu(url) {
  const deja = _pdfLus.get(url);
  if (deja) {
    _pdfLus.delete(url);
    _pdfLus.set(url, deja);
    return deja;
  }
  const lecture = lireLePdf(url).catch(() => ({ refus: 'chargement' }));
  _pdfLus.set(url, lecture);
  if (_pdfLus.size > PDF_GARDES_MAX) _pdfLus.delete(_pdfLus.keys().next().value);
  return lecture;
}

/* Pages d'un PDF (numérotées à partir de 1) qui contiennent une citation. Le
   texte est comparé sans espaces ni ponctuation, parce que l'extraction coupe
   les mots en fin de ligne (« sco-\nlaire ») ; trois fenêtres de quarante
   signes prises dans la citation suffisent à la reconnaître sans exiger
   qu'elle soit d'un seul tenant. */
const compacter = (s) => unaccentLower(s).replace(/[^a-z0-9]+/g, '');
export function pagesDeLaCitation(textesDesPages, citations) {
  const fenetres = [];
  for (const c of citations) {
    const k = compacter(c);
    if (k.length < 30) continue;
    const L = Math.min(40, k.length);
    for (const debut of [0, Math.floor((k.length - L) / 2), k.length - L]) fenetres.push(k.slice(debut, debut + L));
  }
  if (!fenetres.length) return [];
  const pages = [];
  textesDesPages.forEach((t, i) => {
    const k = compacter(t);
    if (fenetres.some((f) => k.includes(f))) pages.push(i + 1);
  });
  return pages;
}

/* Les pages d'un long document qui parlent d'un projet : celles qui le
   citent et leurs voisines (un article déborde souvent sur la page d'à côté).
   Le rédacteur recevait le magazine entier, 20 000 à 28 000 jetons par
   article à Villefranche-sur-Saône pour en écrire 500, dont un paragraphe
   seulement parlait du projet. Un document court, ou dont aucune page ne
   porte la citation, reste entier. */
const PAGES_SANS_TRI_MAX = 4;
export function passagesDuProjet(lu, citations) {
  if (!lu.pages || lu.pages.length <= PAGES_SANS_TRI_MAX) return lu.texte;
  const citees = pagesDeLaCitation(lu.pages, citations);
  if (!citees.length) return lu.texte;
  const gardees = [...new Set(citees.flatMap((n) => [n - 1, n, n + 1]))]
    .filter((n) => n >= 1 && n <= lu.pages.length)
    .sort((a, b) => a - b);
  return gardees.map((n) => `[page ${n}]\n${nettoyer(lu.pages[n - 1])}`).join('\n\n');
}
