/* Le ciel de la page des cartes : la France, puis chaque commune, vues d'en
 * haut. Des images aériennes réelles de l'IGN (Géoplateforme, sans clé), une
 * seule image par vue à la taille de l'écran plutôt qu'une mosaïque de tuiles :
 * une requête, un décodage, et le navigateur la garde 21 jours. Le service
 * limite à une requête par seconde et quarante par minute : la rotation du
 * stand en fait une toutes les douze secondes.
 *
 * Tout est en Web Mercator (EPSG:3857), le repère des images : les points des
 * communes et le contour de la France (france.js) s'y posent sans calcul. */

const IGN_WMS = 'https://data.geopf.fr/wms-r/wms'
const COUCHE_FRANCE = 'ORTHOIMAGERY.ORTHOPHOTOS'
const COUCHE_COMMUNE = 'HR.ORTHOIMAGERY.ORTHOPHOTOS'
export const CREDIT_IGN = 'Vues aériennes IGN, BD ORTHO (Géoplateforme)'

const RAYON_TERRE = 6378137

/** Web Mercator, en mètres */
export function mercator(lat, lng) {
  const la = Math.max(-85, Math.min(85, Number(lat)))
  return {
    x: RAYON_TERRE * (Number(lng) * Math.PI / 180),
    y: RAYON_TERRE * Math.log(Math.tan(Math.PI / 4 + (la * Math.PI / 180) / 2)),
  }
}

/* Les deux cadres de la France, en mètres Mercator. En paysage la France est
 * décalée vers la droite, le texte vit à gauche sur l'Atlantique ; en portrait
 * elle occupe la moitié haute, le texte vit en bas. Le contour et les points
 * servent aux deux cadres, seul le viewBox change. */
export const VUES_FRANCE = {
  paysage: { minx: -1664034, maxx: 1508251, miny: 4978026, maxy: 6762437, largeur: 1920, hauteur: 1080 },
  portrait: { minx: -709662, maxx: 1188336, miny: 3845701, maxy: 7219918, largeur: 1080, hauteur: 1920 },
}

/** viewBox SVG d'un cadre : origine en haut à gauche, y renversé */
export const viewBoxDe = (vue) => `${vue.minx} ${-vue.maxy} ${vue.maxx - vue.minx} ${vue.maxy - vue.miny}`

/** Position d'une commune dans un cadre, en fraction (0..1) de sa largeur et de sa hauteur */
export function positionDansVue(lat, lng, vue) {
  const m = mercator(lat, lng)
  return { x: (m.x - vue.minx) / (vue.maxx - vue.minx), y: (vue.maxy - m.y) / (vue.maxy - vue.miny) }
}

/** Une commune est-elle dans le cadre ? (l'outre-mer n'y est pas) */
export function dansLaVue(lat, lng, vue) {
  if (lat == null || lng == null) return false
  const p = positionDansVue(lat, lng, vue)
  return p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1
}

function urlWms(couche, bbox, largeur, hauteur) {
  const params = new URLSearchParams({
    SERVICE: 'WMS', VERSION: '1.3.0', REQUEST: 'GetMap', LAYERS: couche, STYLES: '', CRS: 'EPSG:3857',
    BBOX: bbox.map((n) => n.toFixed(0)).join(','), WIDTH: String(largeur), HEIGHT: String(hauteur), FORMAT: 'image/jpeg',
  })
  return `${IGN_WMS}?${params}`
}

/** La France vue du ciel, dans l'un des deux cadres */
export function urlFrance(orientation = 'paysage') {
  const vue = VUES_FRANCE[orientation] || VUES_FRANCE.paysage
  return urlWms(COUCHE_FRANCE, [vue.minx, vue.miny, vue.maxx, vue.maxy], vue.largeur, vue.hauteur)
}

/* Une commune vue du ciel : 2,4 km de côté sur la petite dimension de l'image,
 * assez pour lire un centre-bourg entier et le tissu d'une grande ville. */
const EMPRISE_COMMUNE_M = 2400
export function urlAerienne(lat, lng, orientation = 'paysage') {
  if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng)) || lat == null || lng == null) return ''
  const m = mercator(lat, lng)
  const paysage = orientation !== 'portrait'
  const largeur = paysage ? 1920 : 1080
  const hauteur = paysage ? 1080 : 1920
  const demiCourt = EMPRISE_COMMUNE_M / 2
  const demiLong = demiCourt * (paysage ? largeur / hauteur : hauteur / largeur)
  const bbox = paysage
    ? [m.x - demiLong, m.y - demiCourt, m.x + demiLong, m.y + demiCourt]
    : [m.x - demiCourt, m.y - demiLong, m.x + demiCourt, m.y + demiLong]
  return urlWms(COUCHE_COMMUNE, bbox, largeur, hauteur)
}
