/* Les garde-fous communs à la carte, aux fiches et à l'administration : ce
 * qu'un texte saisi par quelqu'un d'autre (une collectivité, un contributeur,
 * un habitant) peut devenir avant d'entrer dans une page, une requête ou un
 * fichier. La carte les lit par l'alias `@admin/securite.js`, la fonction
 * serveur de la démonstration par son chemin : chaque règle n'est écrite qu'ici.
 * Vue échappe ce qu'il affiche ; un texte rendu en HTML ne passe que par
 * `markdown.js`. */

/** Code d'un espace (colonne `ville` : city_branding, layers, contribution_uploads...). Les chiffres sont permis (`test-e2e`, `paris-14`). */
export function isValidCityCode(code) {
  return /^[a-z0-9-]+$/i.test(String(code ?? '').trim())
}

/**
 * Réplique exacte de la fonction Postgres `public.slugify()`, source de vérité
 * de `contribution_uploads.slug` et `.category_slug` (trigger
 * `trg_contribution_slugs`), lues pour bâtir les adresses
 * /fiche/{ville}/{catégorie}/{projet} :
 *
 *   substring(regexp_replace(regexp_replace(lower(unaccent(input)),
 *     '[^a-z0-9]+', '-', 'g'), '^-|-$', '', 'g'), 1, 60)
 *
 * `normalize('NFD')` ne décompose pas les ligatures, que `unaccent()` traite
 * (« Sacré-Cœur » donne « sacre-coeur ») : d'où la table de correspondance,
 * relevée sur `unaccent()` lui-même.
 */
export function slugify(input) {
  return String(input ?? '')
    .replace(/[œŒ]/g, 'oe')
    .replace(/[æÆ]/g, 'ae')
    .replace(/ß/g, 'ss')
    .replace(/[øØ]/g, 'o')
    .replace(/[łŁ]/g, 'l')
    .replace(/[đĐðÐ]/g, 'd')
    .replace(/[þÞ]/g, 'th')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

/**
 * Classe d'icône Font Awesome enregistrée par une collectivité : seuls restent
 * les caractères d'un nom de classe (audit du 11/10/2026), et `fa-solid` est
 * ajouté quand aucune famille n'est nommée.
 */
export function normalizeIconClass(iconClass, fallback) {
  const clean = (v) => String(v || '').replace(/[^\w\s-]/g, '').trim()
  const cls = clean(iconClass) || clean(fallback) || 'fa-solid fa-map-marker'
  if (cls.includes('fa-solid') || cls.includes('fa-regular') || cls.includes('fa-brands')) return cls
  return `fa-solid ${cls}`
}

/** Couleur CSS sûre dans un attribut style (hexadécimal, variable, rgb()/hsl() numériques, nom), sinon `fallback`. */
export function safeColor(value, fallback = '') {
  const v = String(value ?? '').trim()
  if (/^#[0-9a-f]{3,8}$/i.test(v)) return v
  if (/^var\(--[a-z0-9-]+\)$/i.test(v)) return v
  if (/^(rgb|hsl)a?\([\d\s.,%/]+\)$/i.test(v)) return v
  if (/^[a-z]{3,20}$/i.test(v)) return v
  return fallback
}

/** Une adresse sans `javascript:` ni `data:` : relative, http(s), mailto ou tel, sinon ''. */
export function sanitizeUrl(url) {
  if (!url) return ''
  const texte = String(url).trim()
  if (texte.startsWith('/') || texte.startsWith('#') || texte.startsWith('?')) return texte
  try {
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(new URL(texte).protocol)) return texte
  } catch {
    if (!/^[a-z][a-z0-9+.-]*:/i.test(texte)) return texte
  }
  return ''
}

/**
 * Un chemin de notre site (`/admin/participer/?espace=lyon`), tel qu'une
 * adresse de retour peut le demander, ou null. Jamais une autre origine, même
 * déguisée (`//site.fr`, `/\site.fr`, une tabulation glissée dedans) : le
 * navigateur lit l'adresse, et seul ce qu'il place sur `origine` est rendu.
 */
export function cheminInterne(adresse, origine = window.location.origin) {
  const texte = String(adresse ?? '')
  if (!texte.startsWith('/')) return null
  try {
    const url = new URL(texte, origine)
    return url.origin === new URL(origine).origin ? `${url.pathname}${url.search}${url.hash}` : null
  } catch {
    return null
  }
}

/* Une adresse saisie par quelqu'un (lien officiel, document) ne part dans un
 * href qu'après sanitizeUrl : Vue n'écarte pas « javascript: ». */
export const lienSur = (adresse) => sanitizeUrl(adresse)

/** Une adresse web complète (http ou https), telle que le serveur l'accepte. */
export function estAdresseWeb(texte) {
  try { return /^https?:$/.test(new URL(String(texte).trim()).protocol) } catch { return false }
}

/**
 * Filtre de recherche pour `.or()` : le texte saisi devient un motif `ilike`
 * sur chaque colonne, jamais de la grammaire de filtre. La virgule, les
 * parenthèses et le guillemet deviennent le joker `%` (« 12, rue » retrouve
 * « 12, rue de la Paix »). Rend '' s'il n'y a rien à chercher.
 */
export function ilikeAny(columns, search) {
  const term = String(search ?? '').replace(/[,()"\\%_]/g, '%').trim()
  if (!term.replace(/%/g, '')) return ''
  return columns.map((column) => `${column}.ilike."%${term}%"`).join(',')
}

/**
 * Cellule CSV entre guillemets. Un texte qui commence par =, +, - ou @ serait
 * lu comme une formule par le tableur : il reçoit une apostrophe en tête, sauf
 * s'il s'agit d'un simple nombre (une longitude négative reste un nombre).
 */
export function csvCell(value) {
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text) && !/^[+-]?\d+([.,]\d+)?$/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

/**
 * Ouvre une page de compte (connexion, administration). Elles ne s'affichent
 * que sur notre site et dans Phaos (frame-ancestors de _headers) : depuis une
 * carte intégrée dans un autre site, elles s'ouvrent dans un nouvel onglet.
 * `dansPhaos` dit que le cadre est celui de Phaos, qui tient la session.
 */
export function openAccountPage(path, { dansPhaos = false } = {}) {
  let ailleurs = false
  if (window.self !== window.top) {
    try { ailleurs = window.top.location.origin !== window.location.origin } catch { ailleurs = true }
  }
  if (ailleurs && !dansPhaos) window.open(path, '_blank', 'noopener')
  else window.location.href = path
}
