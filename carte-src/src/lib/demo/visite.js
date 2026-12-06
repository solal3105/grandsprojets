/* La visite des projets au niveau de la rue, pendant que la machine cherche
 * les illustrations et rédige les fiches : la caméra descend dans la ville
 * sur un projet, ses bâtiments s'allument, son nom s'affiche, puis elle file
 * au suivant. Sans carte (testé en pur JS) : l'ordre de la visite et le
 * cadrage de chaque étape.
 *
 * L'ordre : la visite s'ouvre sur un des projets qui se voient le mieux (une
 * emprise qui allume des bâtiments, puis une adresse, une photo en plus), le
 * plus proche de la mairie, puis va de proche en proche, pour que la caméra
 * glisse d'un quartier au suivant au lieu de traverser la commune à chaque
 * étape. Au-delà de douze, ceux qui se voient le moins ne sont pas visités. */
import { aireHa, SURFACE_MAX_HA } from './batiments.js'
import { distanceM, sommets, zoomPour } from './cadrage.js'

// Au plus douze étapes : la visite tourne en boucle tant que la machine travaille
export const ETAPES_MAX = 12
const ZOOM_ADRESSE = 16.5
const ZOOMS = [15.2, 16.6]
// Une emprise occupe à peu près la moitié de la zone libre
const PART_DE_L_ECRAN = 0.5

/** Ce qu'un projet montre au niveau de la rue : plus c'est haut, plus tôt il est visité. */
export function interet(projet) {
  const g = projet.geometry
  let note = 0
  if (/Polygon/.test(g?.type || '')) note = aireHa(g) <= SURFACE_MAX_HA ? 3 : 1
  else if (!g || g.type === 'Point') note = 2
  else note = 1
  return note + (projet.cover ? 1 : 0)
}

/**
 * Les étapes de la visite, dans l'ordre.
 * @param {Array<{ lng, lat, geometry?, cover?, title }>} projets
 * @param {[number, number]} depart - la mairie [lng, lat]
 */
export function ordreDeVisite(projets, depart) {
  const retenus = projets
    .filter((p) => Number.isFinite(p.lng) && Number.isFinite(p.lat))
    .map((p, rang) => ({ p, rang, note: interet(p) }))
    .sort((a, b) => b.note - a.note || a.rang - b.rang)
    .slice(0, ETAPES_MAX)
    .map((x) => x.p)
  const ordre = []
  let ici = depart
  // L'ouverture parmi les mieux notés seulement, la suite parmi tous
  let candidats = (p) => interet(p) === interet(retenus[0])
  while (retenus.length) {
    let i = -1
    for (let j = 0; j < retenus.length; j++) {
      if (!candidats(retenus[j])) continue
      if (i < 0 || distanceM(ici, [retenus[j].lng, retenus[j].lat]) < distanceM(ici, [retenus[i].lng, retenus[i].lat])) i = j
    }
    const [suivant] = retenus.splice(i, 1)
    ordre.push(suivant)
    ici = [suivant.lng, suivant.lat]
    candidats = () => true
  }
  return ordre
}

/**
 * Le cadrage d'une étape : le centre, le zoom et l'inclinaison qui montrent
 * le projet entier au niveau de la rue, dans une zone libre de `cote`
 * pixels (le plus petit côté).
 */
export function cadrageDeVisite(projet, cote) {
  const pts = sommets(projet.geometry)
  if (pts.length < 2) return { center: [projet.lng, projet.lat], zoom: ZOOM_ADRESSE, pitch: 60 }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const centre = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
  const etendue = Math.max(
    distanceM([Math.min(...xs), centre[1]], [Math.max(...xs), centre[1]]),
    distanceM([centre[0], Math.min(...ys)], [centre[0], Math.max(...ys)]),
    60,
  )
  const zoom = Math.max(ZOOMS[0], Math.min(ZOOMS[1], zoomPour(etendue, cote * PART_DE_L_ECRAN, centre[1])))
  // Plus la caméra est haute, moins elle s'incline : un grand quartier se lit mieux d'en haut
  const pitch = Math.round(48 + ((zoom - ZOOMS[0]) / (ZOOMS[1] - ZOOMS[0])) * 14)
  return { center: centre, zoom, pitch }
}
