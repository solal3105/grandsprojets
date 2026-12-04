/* ============================================================================
   Le catalogue des cartes des communes - netlify/lib/catalogue-cartes.mjs

   Toutes les cartes construites par la démo (les espaces `essai-*`) et
   l'espace de démonstration de la Métropole de Lyon : leur identité, leur
   département, leurs fiches illustrées. Une seule règle de sélection pour
   l'edge function `cartes`, qui pré-rend /cartes/ pour les robots et y
   embarque le catalogue, et pour la page elle-même (carte-src, alias
   `@catalogue`), qui le relit si le pré-rendu a manqué. La démonstration le
   lit aussi, pour allumer ces communes sur le globe.

   Aucune dépendance et aucun accès au DOM : le fichier tourne tel quel sous
   Deno (edge) et dans le navigateur.
   ============================================================================ */

export const SUPABASE_URL = 'https://wqqsuybmyqemhojsamgq.supabase.co';
// Clé publique (RLS protège les données) : la même que dans supabaseservice.js
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndxcXN1eWJteXFlbWhvanNhbWdxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzAxNDYzMDQsImV4cCI6MjA0NTcyMjMwNH0.OpsuMB9GfVip2BjlrERFA_CpCOLsjNGn-ifhqwiqLl0';

// Les cartes construites par la démo portent toutes ce préfixe ; l'espace de
// démonstration de la Métropole de Lyon est le seul autre espace montré.
export const PREFIXE_ESSAI = 'essai-';
export const VILLE_LYON = 'metropole-lyon';

// Une même adresse pour les liens, les cadres du stand et les QR codes.
export const urlCarte = (slug) => `/ville/${encodeURIComponent(slug)}/carte`;

/* Vitrine : une commune n'y entre qu'avec au moins ce nombre de fiches
   illustrées. En dessous, elle reste dans la liste complète (un passant
   cherche d'abord la sienne) mais on ne la met pas en scène : trois tirages
   sans photo font moins envie qu'aucun. */
export const VITRINE_MIN_ILLUSTREES = 6;
// Fiches embarquées par commune pour la mise en scène
export const FICHES_PAR_VILLE = 4;
// Couleur posée par défaut sur un espace dont le site n'a livré aucune couleur :
// elle n'identifie pas la commune, la page ne la montre pas.
const COULEUR_PAR_DEFAUT = '#14ae5c';
// Le logo d'Open Projets, posé par défaut sur un espace sans logo : ce n'est pas celui de la commune
const LOGO_PAR_DEFAUT = /classic_color\.png$/i;
// Largeurs demandées au service d'images de Supabase (redimensionnement à la
// volée, seule façon de ne pas envoyer 1 Mo par photo à une tablette modeste)
const LARGEUR_FICHE = 800;
const LARGEUR_LOGO = 160;

/* ─── Utilitaires ─── */

/** Couleur hexadécimale valide, en minuscules, ou '' */
export function couleurSure(couleur) {
  const c = String(couleur || '').trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(c) ? c : '';
}

/** Seules les adresses http(s) sont gardées */
function urlSure(url) {
  const u = String(url || '').trim();
  return /^https?:\/\//i.test(u) ? u : '';
}

/** « août 2026 » depuis une date ISO, '' si inconnue */
function moisEnLettres(iso) {
  const d = new Date(iso || '');
  if (Number.isNaN(d.getTime())) return '';
  const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  return `${mois[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/* Version réduite d'une image hébergée dans notre stockage Supabase : le point
   d'accès `render/image` redimensionne à la volée. Sans `resize=contain`, il
   garde la hauteur d'origine et recadre au centre : un logo large en perdait
   ses bords, une photo sa moitié. Une image venue d'ailleurs est rendue
   telle quelle. */
function imageReduite(url, largeur) {
  const u = urlSure(url);
  if (!u) return '';
  const prefixe = `${SUPABASE_URL}/storage/v1/object/public/`;
  if (!u.startsWith(prefixe)) return u;
  const chemin = u.slice(prefixe.length).split('?')[0];
  return `${SUPABASE_URL}/storage/v1/render/image/public/${chemin}?width=${largeur}&resize=contain&quality=72`;
}

/** Mêmes exclusions que le sitemap : entrées de test e2e */
function estEntreeDeTest(nom, categorie) {
  const n = String(nom || '').toLowerCase();
  const c = String(categorie || '').toLowerCase();
  return n.startsWith('e2e-') || n.startsWith('e2e_') || n.startsWith('test ') || n === 'test'
    || c.startsWith('e2e-') || c.startsWith('e2e_');
}

export function nomDepuisSlug(slug) {
  return String(slug || '')
    .replace(new RegExp(`^${PREFIXE_ESSAI}`), '')
    .split('-')
    .map((m) => (m ? m.charAt(0).toUpperCase() + m.slice(1) : m))
    .join(' ');
}

/** Code département d'un code INSEE : 2A/2B en Corse, 3 chiffres outre-mer (même règle que ville-hub) */
function departementCode(insee) {
  const s = String(insee || '').trim().toUpperCase();
  if (!/^(?:[0-9]{2}|2A|2B)[0-9]{3}$/.test(s)) return '';
  return s.startsWith('97') || s.startsWith('98') ? s.slice(0, 3) : s.slice(0, 2);
}

/* ─── Lecture des données ─── */

const enTetes = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  Accept: 'application/json',
};

/* PostgREST plafonne chaque réponse à 1 000 lignes : les fiches des communes
   d'essai dépassent ce nombre, on lit donc par pages jusqu'à la dernière. */
async function lireTout(table, params, fetchImpl) {
  const PAGE = 1000;
  const lignes = [];
  for (let offset = 0; offset < 20000; offset += PAGE) {
    const url = new URL(`/rest/v1/${table}`, SUPABASE_URL);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    url.searchParams.set('limit', String(PAGE));
    url.searchParams.set('offset', String(offset));
    const r = await fetchImpl(url.toString(), { headers: enTetes });
    if (!r.ok) throw new Error(`${table} : ${r.status}`);
    const page = await r.json();
    if (!Array.isArray(page)) break;
    lignes.push(...page);
    if (page.length < PAGE) break;
  }
  return lignes;
}

/**
 * Charge tout ce que la page montre : l'identité des espaces (couleur, logo,
 * centre, commune), leurs fiches approuvées et les départements. Lève en cas
 * d'échec réseau, sauf pour les départements, qui ne sont qu'un repère :
 * l'appelant décide de la dégradation.
 */
export async function chargerCatalogue({ fetchImpl = fetch } = {}) {
  const perimetre = `(ville.like.${PREFIXE_ESSAI}*,ville.eq.${VILLE_LYON})`;
  const [identites, fiches, departements] = await Promise.all([
    lireTout('city_branding', {
      select: 'ville,brand_name,logo_url,dark_logo_url,primary_color,center_lat,center_lng,insee',
      or: perimetre,
      order: 'ville.asc',
    }, fetchImpl),
    lireTout('contribution_uploads', {
      select: 'ville,project_name,category,category_slug,slug,cover_url,created_at',
      approved: 'eq.true',
      or: perimetre,
      order: 'created_at.desc',
    }, fetchImpl),
    lireTout('fr_departements', { select: 'code,nom,region_nom', order: 'code.asc' }, fetchImpl).catch(() => []),
  ]);
  return construireCatalogue(identites, fiches, departements);
}

/**
 * Assemble le catalogue à partir des lignes brutes. Fonction pure : c'est elle
 * que les tests exercent.
 * @returns {{ villes: Array, lyon: Object|null, totaux: {communes:number, projets:number, illustrees:number} }}
 */
export function construireCatalogue(identites, fiches, departements = []) {
  const parVille = new Map();
  for (const f of fiches || []) {
    const ville = String(f?.ville || '').toLowerCase();
    if (!ville || !f?.project_name || estEntreeDeTest(f.project_name, f.category)) continue;
    if (!parVille.has(ville)) parVille.set(ville, []);
    parVille.get(ville).push(f);
  }
  const parDepartement = new Map((departements || []).map((d) => [String(d.code), d]));

  const villes = [];
  let lyon = null;
  for (const id of identites || []) {
    const slug = String(id?.ville || '').toLowerCase();
    if (!/^[a-z0-9-]+$/.test(slug)) continue;
    const estLyon = slug === VILLE_LYON;
    if (!estLyon && !slug.startsWith(PREFIXE_ESSAI)) continue;
    const projets = parVille.get(slug) || [];
    if (projets.length === 0) continue;

    // Les fiches arrivent triées de la plus récente à la plus ancienne ; on
    // embarque les plus récentes qui ont une image, notre stockage d'abord
    // (lui seul se redimensionne à la volée).
    const illustrees = projets.filter((p) => urlSure(p.cover_url));
    const chezNous = illustrees.filter((p) => String(p.cover_url).startsWith(SUPABASE_URL));
    const ailleurs = illustrees.filter((p) => !String(p.cover_url).startsWith(SUPABASE_URL));
    const retenues = [...chezNous, ...ailleurs].slice(0, FICHES_PAR_VILLE).map((p) => ({
      titre: String(p.project_name).trim(),
      image: imageReduite(p.cover_url, LARGEUR_FICHE),
      lien: p.category_slug && p.slug
        ? `/fiche/${encodeURIComponent(slug)}/${encodeURIComponent(p.category_slug)}/${encodeURIComponent(p.slug)}`
        : '',
    }));

    const couleur = couleurSure(id.primary_color);
    const logo = [id.logo_url, id.dark_logo_url].find((u) => urlSure(u) && !LOGO_PAR_DEFAUT.test(u)) || '';
    const derniere = projets.reduce((max, p) => (String(p.created_at || '') > max ? String(p.created_at) : max), '');
    const departement = parDepartement.get(departementCode(id.insee));
    const v = {
      slug,
      // L'espace de démonstration porte en base un libellé de travail : à
      // l'écran, c'est le nom de la collectivité
      nom: estLyon ? 'Métropole de Lyon' : (String(id.brand_name || '').trim() || nomDepuisSlug(slug)),
      departement: departement?.nom || '',
      region: departement?.region_nom || '',
      // La couleur par défaut n'est pas celle de la commune : on ne la montre pas
      couleur: couleur && couleur !== COULEUR_PAR_DEFAUT ? couleur : '',
      logo: imageReduite(logo, LARGEUR_LOGO),
      lat: Number.isFinite(Number(id.center_lat)) ? Number(id.center_lat) : null,
      lng: Number.isFinite(Number(id.center_lng)) ? Number(id.center_lng) : null,
      total: projets.length,
      illustrees: illustrees.length,
      genere: moisEnLettres(derniere),
      vitrine: !estLyon && illustrees.length >= VITRINE_MIN_ILLUSTREES,
      fiches: retenues,
    };
    if (estLyon) lyon = v;
    else villes.push(v);
  }

  villes.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  const totaux = {
    communes: villes.length,
    projets: villes.reduce((s, v) => s + v.total, 0),
    illustrees: villes.reduce((s, v) => s + v.illustrees, 0),
  };
  return { villes, lyon, totaux };
}

/** Les communes de la vitrine, les plus illustrées d'abord */
export function vitrineDe(catalogue) {
  return [...(catalogue?.villes || [])]
    .filter((v) => v.vitrine && v.fiches.some((f) => f.image))
    .sort((a, b) => b.illustrees - a.illustrees || a.nom.localeCompare(b.nom, 'fr'));
}
