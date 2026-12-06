/* Les communes, lues dans l'annuaire officiel (geo.api.gouv.fr, sans clé) :
 * les propositions pendant la frappe, une commune par son code, son contour.
 * L'annuaire situe aussi la mairie : la démonstration plonge droit dessus. */

const ANNUAIRE = 'https://geo.api.gouv.fr/communes'

/** Les communes dont le nom commence par `nom`, les plus peuplées d'abord. Lève si l'annuaire ne répond pas. */
export async function chercherCommunes(nom, { signal } = {}) {
  const q = new URLSearchParams({ nom, fields: 'departement,population,centre,mairie', boost: 'population', limit: '6' })
  const r = await fetch(`${ANNUAIRE}?${q}`, { signal })
  if (!r.ok) throw new Error(`annuaire ${r.status}`)
  return r.json()
}

/** Une commune par son code INSEE, `null` si l'annuaire ne la connaît pas. */
export async function lireCommune(code) {
  const r = await fetch(`${ANNUAIRE}/${encodeURIComponent(code)}?fields=nom,code,population,centre,mairie`).catch(() => null)
  return r?.ok ? r.json() : null
}

/** Le contour de la commune (GeoJSON), `null` s'il manque : il n'est qu'un décor. */
export async function lireContour(code) {
  const r = await fetch(`${ANNUAIRE}/${encodeURIComponent(code)}?format=geojson&geometry=contour`).catch(() => null)
  const f = r?.ok ? await r.json().catch(() => null) : null
  return f?.geometry || null
}

const point = (p) => (Array.isArray(p?.coordinates) && Number.isFinite(p.coordinates[0]) && Number.isFinite(p.coordinates[1])
  ? { lng: p.coordinates[0], lat: p.coordinates[1] }
  : null)

/** Le centre d'une commune de l'annuaire, en { lng, lat }. */
export const centreDe = (commune) => point(commune?.centre)

/** La mairie d'une commune de l'annuaire, en { lng, lat }, `null` s'il ne la situe pas. */
export const mairieDe = (commune) => point(commune?.mairie)

export const habitants = (n) => `${(Number(n) || 0).toLocaleString('fr-FR')} hab.`

/* La durée d'une génération selon la taille de la commune : mesures relevées
 * sur les générations réelles (docs/demo.md), une petite commune en trois à
 * quatre minutes, une métropole en six à huit. Annoncée dans les propositions
 * du champ et dans la première étape de la génération. */
export function dureeEstimee(population) {
  const p = Number(population) || 0
  if (p < 3000) return { min: 3, max: 3, texte: 'environ 3 minutes' }
  if (p < 20000) return { min: 3, max: 4, texte: '3 à 4 minutes' }
  if (p < 100000) return { min: 4, max: 6, texte: '4 à 6 minutes' }
  return { min: 6, max: 8, texte: '6 à 8 minutes' }
}
