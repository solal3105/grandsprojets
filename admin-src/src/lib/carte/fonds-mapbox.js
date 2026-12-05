/* PASSAGE : les fonds Mapbox, à la place des fonds OpenFreeMap et de la photo
 * Esri de basemaps_v2, lus ainsi tant que la base porte les anciennes lignes
 * (la carte actuelle en production les lit encore). La migration
 * supabase/migrations/…_fonds_mapbox.sql écrit ces mêmes fonds dans la base
 * une fois le code en ligne ; ce fichier disparaît alors. Un plan est le style Standard de Mapbox réglé par sa
 * configuration (thème, lumière), si bien que changer de thème ne recharge
 * pas la carte. Les photos de l'IGN et le fond Transports restent. */

const STANDARD = 'mapbox://styles/mapbox/standard'
const SATELLITE = 'mapbox://styles/mapbox/standard-satellite'

// Ce qui vaut pour tous les plans : sans les noms des commerces et des lieux
// d'intérêt (les projets doivent ressortir), sans volumes hors du mode 3D
const PLAN = { showPointOfInterestLabels: false, show3dObjects: false }

const ATTRIBUTION = '© Mapbox © OpenStreetMap'

const FONDS = [
  { name: 'mapbox-couleur', label: 'Couleur', icon: 'fa-palette', theme: 'light', is_default: true, config: { ...PLAN, theme: 'default', lightPreset: 'day' }, remplace: ['ofm-bright', 'ofm-liberty'] },
  { name: 'mapbox-sombre', label: 'Crépuscule', icon: 'fa-moon', theme: 'dark', config: { ...PLAN, theme: 'default', lightPreset: 'dusk' }, remplace: ['ofm-dark', 'CartoDB Dark Matter'] },
  { name: 'mapbox-claire', label: 'Claire', icon: 'fa-sun', theme: 'light', config: { ...PLAN, theme: 'monochrome', lightPreset: 'day' }, remplace: ['ofm-positron'] },
  { name: 'mapbox-nuit', label: 'Bleu nuit', icon: 'fa-compass', theme: 'dark', config: { ...PLAN, theme: 'default', lightPreset: 'night' }, remplace: ['ofm-fiord'] },
].map((f) => ({ ...f, kind: 'vector', style_url: STANDARD, attribution: ATTRIBUTION }))

const PHOTO = {
  name: 'mapbox-satellite', label: '2025', icon: 'fa-satellite', theme: null, kind: 'raster', style_url: SATELLITE,
  attribution: ATTRIBUTION, config: { showPointOfInterestLabels: false }, remplace: ['Esri World Imagery'],
}

const REMPLACES = new Map([...FONDS, PHOTO].flatMap((f) => f.remplace.map((ancien) => [ancien, f.name])))

/** Les fonds d'un espace sur Mapbox : les plans Mapbox, puis les photos (la photo Mapbox à la place d'Esri). */
export function fondsMapbox(fonds) {
  if (fonds.some((f) => f.style_url?.startsWith('mapbox://'))) return fonds
  return [...FONDS, PHOTO, ...fonds.filter((f) => !REMPLACES.has(f.name))]
}

/** Le fond préféré d'un espace, traduit vers son équivalent Mapbox. */
export const fondMapbox = (nom) => (nom && REMPLACES.get(nom)) || nom
