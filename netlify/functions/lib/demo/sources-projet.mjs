/* ============================================================================
   LES SOURCES D'UN PROJET

   Le texte des pages et des PDF qui attestent un projet, lu une fois par
   génération et réparti dans la place que le rédacteur peut lire.
   ============================================================================ */

import { nomDeFichier } from './lecture.mjs';
import { collectPdfLinks, looksLikeCode } from './liens.mjs';
import { lireLeTexteDuPdf } from './pdf.mjs';
import { fetchCapped, isSafePublicUrl, UA } from './reseau.mjs';
import { stripHtml } from './texte.mjs';

// Bornes de lecture d'un projet : de quoi tenir dans un appel du petit modèle
const SOURCES_LUES_MAX = 8;
const PDF_PAR_PROJET_MAX = 6;
const CORPUS_CHARS = 90000;
export const SOURCE_PAGE_OCTETS = 800000;
const SOURCE_PDF_OCTETS = 15000000;

// Date de publication déclarée par la page (Open Graph, schema.org, <time>)
export function dateDePublication(html) {
  const m = /property=["']article:published_time["'][^>]*content=["']([^"']+)/i.exec(html)
    || /content=["']([^"']+)["'][^>]*property=["']article:published_time/i.exec(html)
    || /"datePublished"\s*:\s*"([^"]+)"/i.exec(html)
    || /<time[^>]+datetime=["']([^"']+)/i.exec(html);
  const d = m ? new Date(m[1]) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : '';
}

/* Date de dernière mise à jour déclarée par la page. Une page de rubrique
   (« Finances et marchés », « Travaux en cours ») est publiée une fois et
   complétée pendant des années : sa date de publication seule la ferait passer
   pour ancienne (Noyal, publiée en 2022, mise à jour en septembre 2026). */
export function dateDeMiseAJour(html) {
  const m = /property=["']article:modified_time["'][^>]*content=["']([^"']+)/i.exec(html)
    || /content=["']([^"']+)["'][^>]*property=["']article:modified_time/i.exec(html)
    || /"dateModified"\s*:\s*"([^"]+)"/i.exec(html);
  const d = m ? new Date(m[1]) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : '';
}

// Titre de la page : le <h1> d'abord, qui nomme l'article et non le site
export function titreDeLaPage(html) {
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  const og = /property=["']og:title["'][^>]*content=["']([^"']+)/i.exec(html);
  const titre = h1 ? stripHtml(h1[1]) : og ? stripHtml(og[1]) : '';
  return titre.slice(0, 140);
}

/* Texte d'un PDF, avec sa date de création. Rendu vide pour un document
   scanné, qui n'a pas de couche texte. */
async function lirePdfSource(url) {
  const r = await fetchCapped(url, { headers: UA }, 20000, SOURCE_PDF_OCTETS, true);
  if (!r?.data || r.data.byteLength >= SOURCE_PDF_OCTETS) return null;
  /* Un PDF lu à moitié (serveur lent, lecture coupée à l'échéance) n'est pas
     un PDF : sa lecture échoue dans pdf.js par un rejet que rien ne rattrape,
     et qui faisait tomber tout le processus (mesure sur le Vallon de
     Saint-Genis-Laval, quatre PDF de 2 à 4 Mo lus ensemble). */
  const annonce = Number(r.headers?.get?.('content-length'));
  if (annonce && r.data.byteLength < annonce) return null;
  const octets = new Uint8Array(r.data);
  if (String.fromCharCode(...octets.slice(0, 5)) !== '%PDF-') return null;
  return lireLeTexteDuPdf(url, octets);
}

/* Une page source : son contenu principal, sa date, son titre et les PDF
   qu'elle lie. Le contenu principal est la balise <main> quand le site en pose
   une : sur Noyal, 773 signes d'article au lieu de 6 000 de menus, et les PDF
   des encadrés voisins ne sont plus pris pour ceux du projet. */
async function lirePageSource(url) {
  const r = await fetchCapped(url, { headers: UA }, 8000, SOURCE_PAGE_OCTETS, true);
  if (!r?.data) return null;
  const octets = new Uint8Array(r.data);
  if (String.fromCharCode(...octets.slice(0, 5)) === '%PDF-') return lirePdfSource(url);
  const html = new TextDecoder('utf-8', { fatal: false }).decode(octets);
  const principal = /<main[\s>][\s\S]*?<\/main>/i.exec(html)?.[0] || html;
  const texte = stripHtml(principal);
  if (!texte || looksLikeCode(texte)) return null;
  return { texte, publiee: dateDePublication(html), modifiee: dateDeMiseAJour(html), titre: titreDeLaPage(html), pdfs: collectPdfLinks(principal, r.url || url) };
}

// Une lecture par adresse et par invocation, partagée entre les projets qui citent la même page
const _sourcesLues = new Map();
export function lireSource(url) {
  if (!_sourcesLues.has(url)) {
    const lecture = !isSafePublicUrl(url) ? Promise.resolve(null)
      : (/\.pdf(\?|#|$)/i.test(url) ? lirePdfSource(url) : lirePageSource(url)).catch(() => null);
    _sourcesLues.set(url, lecture);
  }
  return _sourcesLues.get(url);
}

/* Place de lecture répartie entre les sources : chacune sa part, puis le
   reliquat des sources courtes aux longues, dans l'ordre (la page d'origine
   d'abord). Couper chaque source au même nombre de signes amputait les longues
   alors que le paquet restait à moitié vide. */
function repartirLaPlace(sources, total) {
  /* Partage équitable : chaque source reçoit sa part, celles qui en demandent
     moins la rendent, et ce qui est rendu se partage à nouveau entre les
     sources encore coupées, à parts égales. Le reliquat allait auparavant à la
     première source longue de la liste : sur l'accueil de loisirs de Noyal, la
     maquette du budget 2026 (290 000 signes de tableaux) en prenait 62 000, et
     la note de présentation qui dit l'équipement ouvert le 4 février 2026 n'en
     gardait que 7 000. */
  for (const s of sources) s.place = 0;
  let reste = total;
  let ouvertes = sources.filter((s) => s.texte.length > 0);
  while (reste > 0 && ouvertes.length) {
    const part = Math.floor(reste / ouvertes.length);
    if (part < 1) break;
    for (const s of ouvertes) {
      const plus = Math.min(part, s.texte.length - s.place);
      s.place += plus; reste -= plus;
    }
    ouvertes = ouvertes.filter((s) => s.place < s.texte.length);
  }
  for (const s of sources) s.lu = s.texte.slice(0, s.place);
}

/* Toutes les sources lisibles d'un projet : ses pages, puis les PDF de ces
   pages (ceux que l'exploration a retenus, puis les autres liens de document
   de la page). Repli sur l'extrait relevé à l'exploration quand la page
   d'origine ne répond plus : c'est le texte qui a fondé la fiche. */
export async function sourcesDuProjet(projet, tousLesPdfs) {
  const pages = [...new Set([projet.source_url, ...(projet.sources || []).map((s) => s.url)]
    .filter((u) => /^https?:\/\//.test(u || '')))].slice(0, SOURCES_LUES_MAX);
  const lues = await Promise.all(pages.map(lireSource));
  const sources = [];
  /* Une même page revient sous deux adresses qui ne diffèrent que par un
     paramètre : au banc du 13/11/2026, la page de la chapelle de Chuzelles
     était lue deux fois et prenait deux parts de la place. Un texte déjà lu
     n'est pas relu. */
  const dejaLu = (texte) => sources.some((s) => s.texte === texte);
  pages.forEach((url, i) => {
    if (lues[i]?.texte) {
      if (!dejaLu(lues[i].texte)) sources.push({ url, nature: /\.pdf(\?|#|$)/i.test(url) ? 'pdf' : 'page', ...lues[i] });
    } else if (url === projet.source_url && projet.source_excerpt) sources.push({ url, nature: 'page', texte: projet.source_excerpt, publiee: '', titre: '', pdfs: [] });
  });
  const pagesLues = new Set(pages);
  const candidats = [
    ...(tousLesPdfs || []).filter((d) => pagesLues.has(d.page)),
    ...sources.flatMap((s) => s.pdfs || []),
  ];
  const pdfs = [];
  for (const d of candidats) {
    if (pdfs.length >= PDF_PAR_PROJET_MAX) break;
    if (!pagesLues.has(d.url) && !pdfs.some((p) => p.url === d.url)) pdfs.push(d);
  }
  const pdfsLus = await Promise.all(pdfs.map((d) => lireSource(d.url)));
  pdfs.forEach((d, i) => {
    if (pdfsLus[i]?.texte && !dejaLu(pdfsLus[i].texte)) sources.push({ ...pdfsLus[i], url: d.url, nature: 'pdf', titre: d.label || nomDeFichier(d.url) });
  });
  sources.forEach((s, i) => { s.id = `S${i + 1}`; });
  repartirLaPlace(sources, CORPUS_CHARS);
  return sources;
}
