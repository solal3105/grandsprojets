/* Le fond des cartes, commun à la carte publique et à l'administration :
 * celui que l'espace a choisi (city_branding.default_basemap), sinon celui de
 * la base pour le thème (basemaps_v2). Un plan est un style Mapbox réglé par
 * sa configuration (thème, lumière) ; une photo est une image posée seule
 * (nouvelle.js, styleDe). */

// Sans aucun fond lisible dans la base, le plan Mapbox tel quel
const REPLI = {
  name: 'mapbox-standard',
  kind: 'vector',
  style_url: 'mapbox://styles/mapbox/standard',
  config: { showPointOfInterestLabels: false, show3dObjects: false },
}

/**
 * Choisit le fond de carte : basemap configurée de la ville en priorité (elle prime
 * sur le thème, comme sur la carte publique), sinon heuristiques de thème.
 */
export function pickBasemap(basemaps, { preferred, theme = 'light' } = {}) {
  const list = Array.isArray(basemaps) ? basemaps : []
  const lc = (s) => String(s || '').toLowerCase()

  if (preferred) {
    const bm = list.find((b) => lc(b.name) === lc(preferred) || lc(b.label) === lc(preferred))
    if (bm) return bm
  }
  // Parmi les fonds du thème, celui marqué `is_default` prime sur l'ordre de tri
  const sameTheme = list.filter((b) => lc(b.theme) === theme)
  let bm = sameTheme.find((b) => b.is_default) || sameTheme[0]
  if (bm) return bm
  const darkKeys = ['dark', 'noir', 'sombre', 'night', 'nuit']
  const lightKeys = ['light', 'clair', 'day', 'jour', 'positron', 'osm', 'streets', 'standard']
  const keys = theme === 'dark' ? darkKeys : lightKeys
  bm = list.find((b) => keys.some((k) => lc(b.label).includes(k) || lc(b.name).includes(k)))
  if (bm) return bm
  return list.find((b) => b.is_default) || list[0] || REPLI
}

/** Le fond à montrer : celui choisi par le visiteur, sinon celui de l'espace pour le thème. */
export function choisirFond(espace, theme, nomChoisi) {
  const choisi = nomChoisi && espace.fonds.find((f) => f.name === nomChoisi)
  return choisi || pickBasemap(espace.fonds, { preferred: espace.fondPrefere, theme })
}

/** Les fonds proposés au visiteur : un plan par thème, puis les photos aériennes. */
export function fondsProposes(espace) {
  return espace.fonds.filter((f) => f.kind === 'raster' || f.is_default || f.theme === 'dark')
}
