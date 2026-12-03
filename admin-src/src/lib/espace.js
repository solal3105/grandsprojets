/* Ce que les cartes d'un écran lisent de l'espace : sa marque (centre, zoom,
 * fond par défaut) et les fonds de carte. */

// Lues une fois par espace, et relues après un changement de sa marque (oublierEspace)
const espaces = new Map()
export function donneesEspace(api, ville) {
  if (!espaces.has(ville)) {
    espaces.set(ville, Promise.all([
      api.getBranding().catch(() => null),
      api.getBasemaps().catch(() => []),
    ]).then(([marque, fonds]) => ({ marque, fonds })))
  }
  return espaces.get(ville)
}

/** La page Structure a changé la marque de l'espace : la prochaine carte la relit. */
export function oublierEspace(ville) {
  espaces.delete(ville)
}

/** Le centre et le zoom de l'espace, ceux de sa carte publique. */
export function vueEspace(marque) {
  return {
    centre: [parseFloat(marque?.center_lng) || 4.835, parseFloat(marque?.center_lat) || 45.764],
    zoom: parseFloat(marque?.zoom) || 12,
  }
}
