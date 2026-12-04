/* Les communes, lues dans l'annuaire officiel (geo.api.gouv.fr, sans clé) :
 * les propositions pendant la frappe, une commune par son code, son contour. */

const ANNUAIRE = 'https://geo.api.gouv.fr/communes'

/** Les communes dont le nom commence par `nom`, les plus peuplées d'abord. Lève si l'annuaire ne répond pas. */
export async function chercherCommunes(nom, { signal } = {}) {
  const q = new URLSearchParams({ nom, fields: 'departement,population,centre', boost: 'population', limit: '6' })
  const r = await fetch(`${ANNUAIRE}?${q}`, { signal })
  if (!r.ok) throw new Error(`annuaire ${r.status}`)
  return r.json()
}

/** Une commune par son code INSEE, `null` si l'annuaire ne la connaît pas. */
export async function lireCommune(code) {
  const r = await fetch(`${ANNUAIRE}/${encodeURIComponent(code)}?fields=nom,code,population,centre`).catch(() => null)
  return r?.ok ? r.json() : null
}

/** Le contour de la commune (GeoJSON), `null` s'il manque : il n'est qu'un décor. */
export async function lireContour(code) {
  const r = await fetch(`${ANNUAIRE}/${encodeURIComponent(code)}?format=geojson&geometry=contour`).catch(() => null)
  const f = r?.ok ? await r.json().catch(() => null) : null
  return f?.geometry || null
}

/** Le centre d'une commune de l'annuaire, en { lng, lat }. */
export function centreDe(commune) {
  const c = commune?.centre?.coordinates
  return Array.isArray(c) ? { lng: c[0], lat: c[1] } : null
}

export const habitants = (n) => `${(Number(n) || 0).toLocaleString('fr-FR')} hab.`
