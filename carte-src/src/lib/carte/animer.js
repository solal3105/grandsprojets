/* Le tracé d'un élément choisi se dessine de son début à sa fin, puis reste.
 * La couche porte un dégradé le long de la ligne (`line-progress`, source en
 * `lineMetrics`) dont on avance la limite image par image. */

/** Le dégradé d'une ligne dessinée jusqu'à `t` (de 0 à 1). */
export const degradeJusqua = (couleur, t) => (t >= 1
  ? ['interpolate', ['linear'], ['line-progress'], 0, couleur, 1, couleur]
  : ['interpolate', ['linear'], ['line-progress'], 0, couleur, Math.max(0.0001, t), couleur, Math.max(0.0002, t + 0.0001), 'rgba(0,0,0,0)'])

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
  const pas = (maintenant) => {
    if (!map.getLayer(couche)) return
    const t = Math.min(1, (maintenant - debut) / duree)
    map.setPaintProperty(couche, 'line-gradient', degradeJusqua(couleur, 1 - (1 - t) ** 3))
    if (t < 1) image = requestAnimationFrame(pas)
  }
  image = requestAnimationFrame(pas)
  return () => cancelAnimationFrame(image)
}
