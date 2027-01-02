/* Le moteur de carte (Mapbox, @admin/carte/nouvelle.js) pèse plus que tout le
 * reste de la page : il arrive à part, et l'écran s'affiche sans l'attendre.
 * Ce qui agit sur une carte déjà créée n'en a pas besoin (fond-pose.js,
 * outils.js) et s'importe normalement. */
let moteur = null

/** Le moteur, avec `nouvelleCarte` ; échoue quand le réseau ne l'apporte pas. */
export const chargerMoteur = async () => (moteur = await import('@admin/carte/nouvelle.js'))

/** Un repère à poser sur une carte : puisqu'elle existe, son moteur est là. */
export const nouveauRepere = (options) => new moteur.mapboxgl.Marker(options)
