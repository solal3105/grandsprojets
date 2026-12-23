/* Le tracé d'un élément choisi se dessine de son début à sa fin, puis reste.
 * La couche porte un dégradé le long de la ligne (`line-progress`, source en
 * `lineMetrics`) dont on avance la limite image par image. */

/** Le dégradé d'une ligne dessinée jusqu'à `t` (de 0 à 1). */
export const degradeJusqua = (couleur, t) => (t >= 1
  ? ['interpolate', ['linear'], ['line-progress'], 0, couleur, 1, couleur]
  : ['interpolate', ['linear'], ['line-progress'], 0, couleur, Math.max(0.0001, t), couleur, Math.max(0.0002, t + 0.0001), 'rgba(0,0,0,0)'])

/** Le tracé qui se dessine pour une géométrie : la ligne elle-même, ou le
 * contour d'une surface ; rien pour un point. Le dégradé du dessin
 * (line-progress) ne court que le long d'une ligne, jamais sur le bord d'un
 * polygone, que Mapbox peindrait alors en noir. */
export function enTrace(geometrie) {
  const g = geometrie
  if (!g || /Point/.test(g.type)) return null
  if (g.type === 'Polygon') return { type: 'MultiLineString', coordinates: g.coordinates }
  if (g.type === 'MultiPolygon') return { type: 'MultiLineString', coordinates: g.coordinates.flat() }
  return g
}

/**
 * Anime le dessin d'une couche de ligne ; rend la fonction qui l'arrête.
 * @param {boolean} sansAnimation - la ligne paraît d'un coup
 */
export function dessinerLigne(map, couche, couleur, { duree = 1100, sansAnimation = false } = {}) {
  if (sansAnimation) {
    map.setPaintProperty(couche, 'line-gradient', degradeJusqua(couleur, 1))
    return () => {}
  }
  let image = 0
  const debut = performance.now()
  // Arrêté par l'appelant, ou par la carte retirée avant la fin du dessin
  const arreter = () => { cancelAnimationFrame(image); map.off('remove', arreter) }
  const pas = (maintenant) => {
    if (!map.getLayer(couche)) return
    const t = Math.min(1, (maintenant - debut) / duree)
    map.setPaintProperty(couche, 'line-gradient', degradeJusqua(couleur, 1 - (1 - t) ** 3))
    if (t < 1) image = requestAnimationFrame(pas)
    else map.off('remove', arreter)
  }
  image = requestAnimationFrame(pas)
  map.once('remove', arreter)
  return arreter
}

/* L'arrivée des couches d'une vue : elles se fondent sur la carte et les
 * repères descendent se poser, d'un seul mouvement. Seules les valeurs fixes
 * s'animent (Mapbox ne fait pas glisser une expression) ; la transition
 * propre à chaque couche est rendue une fois l'arrivée faite. */
const OPACITES = {
  line: ['line-opacity'],
  fill: ['fill-opacity'],
  circle: ['circle-opacity', 'circle-stroke-opacity'],
  symbol: ['icon-opacity', 'text-opacity'],
  'fill-extrusion': ['fill-extrusion-opacity'],
}
const CHUTE = [0, -10]

export function faireEntrer(map, ids, { duree = 700, delai = 120 } = {}) {
  const mouvements = []
  for (const id of ids) {
    const couche = map.getLayer(id)
    if (!couche) continue
    const proprietes = OPACITES[couche.type] || []
    for (const prop of proprietes) {
      const valeur = map.getPaintProperty(id, prop)
      if (valeur !== undefined && typeof valeur !== 'number') continue
      mouvements.push({ id, prop, depart: 0, arrivee: valeur ?? 1 })
    }
    if (couche.type === 'symbol' && map.getLayoutProperty(id, 'icon-image') && map.getPaintProperty(id, 'icon-translate') === undefined) {
      mouvements.push({ id, prop: 'icon-translate', depart: CHUTE, arrivee: [0, 0] })
    }
  }
  if (!mouvements.length) return
  const transitions = new Map(mouvements.map((m) => [m, map.getPaintProperty(m.id, `${m.prop}-transition`)]))
  for (const m of mouvements) {
    map.setPaintProperty(m.id, `${m.prop}-transition`, { duration: 0, delay: 0 })
    map.setPaintProperty(m.id, m.prop, m.depart)
  }
  // Une carte retirée en route (la page quittée) ne s'interroge plus : Mapbox lève alors sur toute question
  let image = 0
  let minuterie = 0
  const arreter = () => { cancelAnimationFrame(image); clearTimeout(minuterie) }
  map.once('remove', arreter)
  // Le point de départ doit avoir été dessiné avant que le mouvement parte
  map.once('render', () => { image = requestAnimationFrame(() => {
    for (const m of mouvements) {
      if (!map.getLayer(m.id)) continue
      map.setPaintProperty(m.id, `${m.prop}-transition`, { duration: duree, delay: delai })
      map.setPaintProperty(m.id, m.prop, m.arrivee)
    }
    minuterie = setTimeout(() => {
      map.off('remove', arreter)
      for (const [m, transition] of transitions) {
        if (map.getLayer(m.id)) map.setPaintProperty(m.id, `${m.prop}-transition`, transition ?? { duration: 300, delay: 0 })
      }
    }, duree + delai + 50)
  }) })
  map.triggerRepaint()
}

/* L'arrivée sur une ville : la carte part d'un peu plus haut, inclinée, puis
 * se pose. La connexion mène son vol jusqu'à ce point de départ : on passe
 * d'une page à l'autre sans saut. */
export const cameraDArrivee = (espace) => ({ center: espace.centre, zoom: espace.zoom - 1.4, pitch: 28, bearing: -14 })
