/**
 * Des pastilles qui se recouvrent, mesuré sur la carte telle qu'elle les montrera et non sur leur nombre : quarante
 * accidents serrés dans une rue se couvrent déjà, six cents écoles étalées sur une métropole se lisent encore une à une.
 *
 * La couche est cadrée au plus près de ses points (comme le fait cadrer de dessin.js, marges et zoom maximal compris),
 * dans la taille réelle de la carte ; chaque pastille y prend le rayon que dessin.js lui donne à ce zoom. Deux pastilles
 * se recouvrent quand leurs centres sont plus proches que deux rayons. La couche passe en carte de chaleur quand la
 * plupart de ses pastilles en recouvrent une autre : on n'y distinguerait plus les objets un à un.
 *
 * Le cadre au plus près des points est le plus serré possible : une carte cadrée plus large (sur toute la zone étudiée)
 * les rapproche encore, si bien que la mesure ne fait jamais passer en chaleur une couche qui se lirait en pastilles.
 */

// Le rayon d'une pastille au premier plan selon le zoom, partagé avec dessin.js : [zoom, rayon en pixels] aux deux bouts
// d'une interpolation linéaire, plus grand quand la couche a peu d'objets.
export const ZOOMS_DU_RAYON = [12, 17]
export const RAYONS = { peu: [6, 10], nombreux: [4, 7] }
// En dessous, une couche a « peu » d'objets et ses pastilles sont dessinées plus grandes (dessin.js).
export const PEU_D_OBJETS = 60
// Le zoom le plus proche auquel cadrer amène une réponse (dessin.js, cadrer).
export const ZOOM_MAX_DU_CADRE = 15.5
// La taille d'une tuile de Mapbox GL : un monde de 512 pixels au zoom 0.
const TUILE = 512

/** Le rayon en pixels d'une pastille du premier plan à ce zoom, comme dessin.js le dessine. */
export function rayonAuZoom(zoom, n) {
  const [r0, r1] = n < PEU_D_OBJETS ? RAYONS.peu : RAYONS.nombreux
  const [z0, z1] = ZOOMS_DU_RAYON
  const t = Math.min(1, Math.max(0, (zoom - z0) / (z1 - z0)))
  return r0 + t * (r1 - r0)
}

// Web Mercator, en fraction du monde (0 à 1), comme Mapbox.
const mercator = ([lon, lat]) => {
  const s = Math.sin((Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180)
  return [(lon + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]
}

/**
 * Le zoom auquel ces points tiennent dans la carte, marges ôtées, et leurs positions en pixels à ce zoom.
 * `vue` : { largeur, hauteur, marges: { top, bottom, left, right } }, en pixels.
 */
export function cadreDesPoints(points, vue) {
  const xy = points.map(mercator)
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of xy) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y }
  const m = vue.marges || {}
  const l = Math.max(1, vue.largeur - (m.left || 0) - (m.right || 0)), h = Math.max(1, vue.hauteur - (m.top || 0) - (m.bottom || 0))
  const parLargeur = x1 > x0 ? Math.log2(l / ((x1 - x0) * TUILE)) : Infinity
  const parHauteur = y1 > y0 ? Math.log2(h / ((y1 - y0) * TUILE)) : Infinity
  const zoom = Math.min(ZOOM_MAX_DU_CADRE, parLargeur, parHauteur)
  const echelle = TUILE * 2 ** zoom
  return { zoom, pixels: xy.map(([x, y]) => [x * echelle, y * echelle]) }
}

/** La part des pastilles qui en recouvrent une autre, sur la carte cadrée sur elles (0 à 1). */
export function partRecouverte(points, vue) {
  if (points.length < 2) return 0
  const { zoom, pixels } = cadreDesPoints(points, vue)
  const d = 2 * rayonAuZoom(zoom, points.length), d2 = d * d
  // Une grille de cases de la taille d'une pastille entière : un voisin qui la touche est dans la même case ou une voisine.
  const grille = new Map(), cle = (i, j) => `${i}:${j}`
  pixels.forEach(([x, y], n) => { const k = cle(Math.floor(x / d), Math.floor(y / d)); (grille.get(k) || grille.set(k, []).get(k)).push(n) })
  let recouvertes = 0
  pixels.forEach(([x, y], n) => {
    const i = Math.floor(x / d), j = Math.floor(y / d)
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      for (const o of grille.get(cle(i + a, j + b)) || []) {
        if (o === n) continue
        const dx = pixels[o][0] - x, dy = pixels[o][1] - y
        if (dx * dx + dy * dy < d2) { recouvertes++; return }
      }
    }
  })
  return recouvertes / points.length
}

/** Vrai quand la plupart des pastilles de ces points en recouvrent une autre sur la carte de cette taille. */
export const pastillesIllisibles = (points, vue) => Boolean(vue?.largeur && vue?.hauteur) && partRecouverte(points, vue) > 0.5
