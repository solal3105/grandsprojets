/**
 * Pose les numéros des repères dans la source `id`, un envoi à la fois.
 *
 * Mapbox va chercher les caractères avant de les dessiner. Quand la carte se
 * cadre pendant ce temps, l'envoi d'avant le cadrage peut finir après le
 * suivant : les numéros restent là où ils étaient, loin de leur pastille
 * (quatre bornes de Lyon cerclées sans numéro, 22/12/2026). Un envoi demandé
 * pendant que le précédent se dessine attend donc qu'il soit affiché, puis
 * `replacer` pose les repères à leur position du moment, une seule fois.
 */
export function numeroter(map, id, numeros, replacer) {
  if (map.__numeros) { map.__numeros.encore = true; return }
  const envoi = map.__numeros = { encore: false }
  const suivre = () => {
    if (map.getSource(id) && !map.isSourceLoaded(id)) return
    map.off('sourcedata', suivre)
    map.__numeros = null
    if (envoi.encore) replacer()
  }
  map.getSource(id).setData(numeros)
  map.on('sourcedata', suivre)
}
