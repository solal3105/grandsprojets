/* Les communes, lues dans l'annuaire officiel (geo.api.gouv.fr, sans clé) :
 * les propositions pendant la frappe, une commune par son code, son contour.
 * La mairie, où la démonstration plonge, vient de l'annuaire de
 * l'administration, celui que lit aussi le serveur (lib/mairie.mjs). */
import { nombre } from '@admin/nombres.js'
import { adresseDeLaMairie, boiteDeLaCommune, positionDeLaMairie } from '@mairie'

const ANNUAIRE = 'https://geo.api.gouv.fr/communes'
/* Le temps accordé à l'annuaire de l'administration. Interrogé dès le choix
 * de la commune, pendant que son nom part en poussière, il a presque toujours
 * répondu quand la caméra s'élance. */
const ATTENTE_MAIRIE_MS = 1500

/** Les communes dont le nom commence par `nom`, les plus peuplées d'abord. Lève si l'annuaire ne répond pas. */
export async function chercherCommunes(nom, { signal } = {}) {
  const q = new URLSearchParams({ nom, fields: 'departement,population,centre,mairie,bbox', boost: 'population', limit: '6' })
  const r = await fetch(`${ANNUAIRE}?${q}`, { signal })
  if (!r.ok) throw new Error(`annuaire ${r.status}`)
  return r.json()
}

/** Une commune par son code INSEE, `null` si l'annuaire ne la connaît pas. */
export async function lireCommune(code) {
  const r = await fetch(`${ANNUAIRE}/${encodeURIComponent(code)}?fields=nom,code,population,centre,mairie,bbox`).catch(() => null)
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

// Ce que l'annuaire des communes en dit : sa mairie, d'après une adresse parfois périmée, puis son centre
const repliDe = (commune) => point(commune?.mairie) || point(commune?.centre)

const mairies = new Map()

/**
 * Le point où la plongée se pose, en { lng, lat } : la mairie que donne
 * l'annuaire de l'administration ; sans réponse à temps, celle de l'annuaire
 * des communes, puis son centre (`null` s'il ne situe pas la commune). Une
 * réponse de l'annuaire vaut pour toute la visite : la même commune choisie
 * deux fois se pose au même endroit. Ne lève jamais.
 */
export function situerMairie(commune) {
  const code = commune?.code
  if (!code) return Promise.resolve(repliDe(commune))
  if (!mairies.has(code)) mairies.set(code, lireMairie(commune))
  return mairies.get(code)
}

async function lireMairie(commune) {
  const controle = new AbortController()
  const minuteur = setTimeout(() => controle.abort(), ATTENTE_MAIRIE_MS)
  try {
    const r = await fetch(adresseDeLaMairie(commune.code, ['adresse']), { signal: controle.signal })
    const p = r.ok ? positionDeLaMairie((await r.json()).results, boiteDeLaCommune(commune.bbox)) : null
    if (p) return { lng: p.lng, lat: p.lat }
  } catch { /* annuaire injoignable ou trop lent : le repli */ } finally {
    clearTimeout(minuteur)
  }
  // Un repli ne se retient pas : au choix suivant, l'annuaire aura peut-être répondu
  mairies.delete(commune.code)
  return repliDe(commune)
}

export const habitants = (n) => `${nombre(n)} hab.`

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
