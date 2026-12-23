/* ============================================================================
   Helpers partagés des edge functions de pré-rendu SEO (fiche-ssr, ville-hub,
   carte-seo).

   Ces deux fonctions partageaient 46 lignes significatives strictement
   identiques : échappement, troncature, humanisation d'un slug, nettoyage
   markdown, validation d'URL et de couleur, constantes Supabase, et l'accès
   PostgREST. ville-hub avait introduit un `fetchRows` générique que fiche-ssr
   n'avait jamais repris - il est ici pour les deux.

   Ce fichier est dans un sous-dossier : Netlify n'enregistre comme edge function
   que les fichiers à la racine de netlify/edge-functions/, et les routes de ce
   projet sont de toute façon déclarées explicitement dans netlify.toml.
   ============================================================================ */

import { fetchProjectResponse } from '../../lib/project-seo.mjs';
import { fitTitle } from '../../lib/titres-pages.mjs';
import { SUPABASE_URL, ANON_HEADERS } from '../../lib/supabase-public.mjs';

export const BASE_ORIGIN = 'https://openprojets.com';

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' };

/** Échappement pour contenu HTML. */
export function escHtml(str) {
  return String(str || '').replace(/[&<>"']/g, c => ESC_MAP[c]);
}

/**
 * Échappement pour valeur d'attribut. Identique à escHtml (l'apostrophe comprise :
 * sans elle, un attribut en guillemets simples serait vulnérable au breakout).
 * Conservé séparé comme marqueur d'intention sur les sinks d'attribut.
 */
export function escAttr(str) {
  return escHtml(str);
}

/** Tronque un texte à ~maxLen caractères sur une coupure de mot. */
export function truncate(text, maxLen = 160) {
  if (!text || text.length <= maxLen) return text || '';
  const cut = text.lastIndexOf(' ', maxLen);
  return text.slice(0, cut > 0 ? cut : maxLen) + '…';
}

/** Nombre à la française : 2089 → 2 089, avec l'espace fine insécable. */
export function frNumber(value) {
  return String(Number(value) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
}

/**
 * Résumé destiné à une meta description : on s'arrête à la fin d'une phrase
 * entière quand il y en a une dans la limite, plutôt que de couper un mot.
 * Sans phrase assez courte, on coupe au dernier mot et on pose les points de
 * suspension, qui sont alors honnêtes : le texte continue vraiment.
 */
export function summarize(text, maxLen = 160) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;

  // Fin de phrase la plus tardive qui tient dans la limite. On l'exige au-delà
  // de la moitie du budget, sinon la description perdrait l'essentiel.
  let end = -1;
  const sentenceEnd = /[.!?](?=\s|$)/g;
  let match;
  while ((match = sentenceEnd.exec(clean)) !== null && match.index < maxLen) end = match.index;
  if (end >= maxLen / 2) return clean.slice(0, end + 1);

  const cut = clean.lastIndexOf(' ', maxLen);
  return clean.slice(0, cut > 0 ? cut : maxLen).replace(/[\s,;:(«]+$/, '') + '…';
}

// Le titre d'une page : partagé avec l'application de la carte (titres-pages.mjs)
export { fitTitle };

/** Transforme un slug en label lisible : "sport-culture" → "Sport Culture". */
export function humanize(slug) {
  if (!slug) return '';
  return String(slug).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/** Supprime les marqueurs markdown pour obtenir du texte brut. */
export function stripMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/!\[.*?\]\(.*?\)/g, '')         // images
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // liens → texte seul
    .replace(/#{1,6}\s*/g, '')                // titres
    .replace(/(\*\*|__)(.*?)\1/g, '$2')       // gras
    .replace(/(\*|_)(.*?)\1/g, '$2')          // italique
    .replace(/`{1,3}[^`]*`{1,3}/g, '')        // code inline/bloc
    .replace(/>\s*/g, '')                     // blockquotes
    .replace(/[-*+]\s+/g, '')                 // listes
    .replace(/\n{2,}/g, ' ')                  // sauts de ligne multiples
    .replace(/\s+/g, ' ')
    .trim();
}

/** Valide une URL avant injection en href/src. Bloque javascript:, data:, //host. */
export function safeUrl(url) {
  const u = String(url || '').trim();
  if (/^(https?:|mailto:|#)/i.test(u)) return u;
  // Chemins relatifs au site - mais pas les URLs protocol-relative (//host)
  if (u.startsWith('/') && !/^\/[/\\]/.test(u)) return u;
  return '';
}

/** URL absolue http(s) - pour og:image (les scrapers ignorent le relatif). */
export function absUrl(url) {
  const u = safeUrl(url);
  if (!u) return '';
  if (/^https?:/i.test(u)) return u;
  return u.startsWith('/') ? `${BASE_ORIGIN}${u}` : '';
}

/** Valide une couleur hex venant de la base. */
export function safeHexColor(color) {
  const c = String(color || '').trim();
  return /^#[0-9A-Fa-f]{6}$/.test(c) ? c : '';
}

/** Le code d'un espace : la règle de la carte et de l'administration, écrite une fois. */
export { isValidCityCode } from '../../../admin-src/src/lib/securite.js';

/**
 * Lecture PostgREST. Une réponse en erreur (RLS, colonne absente) rend un
 * tableau vide : le rendu SEO se dégrade, il n'échoue pas. Une panne du
 * réseau lève.
 * @param {string} path - nom de la table
 * @param {Object} params - paramètres PostgREST (select, eq, order, limit…)
 * @param {{ strict?: boolean }} [options] - strict : une réponse en erreur lève
 *   aussi. Aucune ligne veut alors dire que la base a répondu qu'il n'y en a
 *   pas : une page inconnue n'est servie en 404 que sur cette réponse-là.
 * @returns {Promise<Array>}
 */
export async function fetchRows(path, params, { strict = false } = {}) {
  const url = new URL(`/rest/v1/${path}`, SUPABASE_URL);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const resp = await (path === 'contribution_uploads' ? fetchProjectResponse : fetch)(url.toString(), { headers: ANON_HEADERS });
  if (!resp.ok) {
    if (strict) throw new Error(`${path} ${resp.status}`);
    return [];
  }
  const rows = await resp.json();
  return Array.isArray(rows) ? rows : [];
}

/**
 * Lecture PostgREST complète, page par page. PostgREST plafonne chaque
 * réponse à 1 000 lignes sans le signaler : une lecture en un seul appel
 * s'arrête au premier millier, silencieusement. Lève en cas d'erreur HTTP.
 * @param {string} path - nom de la table
 * @param {Object} params - paramètres PostgREST (le tri doit être stable)
 * @param {number} [maxRows] - garde-fou
 * @returns {Promise<Array>}
 */
export async function fetchAllRows(path, params, maxRows = 20000) {
  const PAGE = 1000;
  const rows = [];
  for (let offset = 0; offset < maxRows; offset += PAGE) {
    const url = new URL(`/rest/v1/${path}`, SUPABASE_URL);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    url.searchParams.set('limit', String(PAGE));
    url.searchParams.set('offset', String(offset));
    const resp = await fetch(url.toString(), { headers: ANON_HEADERS });
    if (!resp.ok) throw new Error(`${path} ${resp.status}`);
    const chunk = await resp.json();
    if (!Array.isArray(chunk)) break;
    rows.push(...chunk);
    if (chunk.length < PAGE) break;
  }
  return rows;
}

/**
 * Une page inconnue (une ville, un projet) : la coquille de l'application, qui
 * dit elle-même que la page n'existe pas et mène ailleurs. Le serveur la sert
 * en 404 et hors des moteurs, sous un titre qui le dit aussi (onglet, partage,
 * h1 masqué), sans adresse canonique ni adresse de partage. Un 404 rendu par une edge function
 * arrive tel quel au navigateur (comme celui de lien-court).
 * @param {Response} response - la coquille, servie par context.next()
 * @param {string} heading - ce que dit l'écran (titres-pages.mjs, PAGE_INCONNUE)
 * @returns {Promise<Response>}
 */
export async function notFoundPage(response, heading) {
  if (!(response.headers.get('content-type') || '').includes('text/html')) return response;
  const title = fitTitle(heading, 'Open Projets');
  const html = (await response.text())
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escHtml(title)}</title>`)
    .replace(/(<meta\s+(?:property="og:title"|name="twitter:title")\s+content=")[^"]*"/g, (_, p1) => `${p1}${escAttr(title)}"`)
    .replace(/(<h1 class="visually-hidden">)[^<]*/, (_, p1) => `${p1}${escHtml(heading)}`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/, () => '<meta name="robots" content="noindex">')
    .replace(/<link\s+rel="(?:canonical|alternate)"[^>]*>\s*/g, '')
    .replace(/<meta\s+property="og:url"[^>]*>\s*/, '');
  const headers = new Headers(response.headers);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  headers.set('X-Robots-Tag', 'noindex');
  return new Response(html, { status: 404, headers });
}
