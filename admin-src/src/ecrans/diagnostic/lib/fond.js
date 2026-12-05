/**
 * Le fond de la carte du diagnostic : le plan Mapbox en gris (thème
 * monochrome), sans pictogrammes, arrêts ni volumes, pour s'effacer derrière
 * les données ; de nuit en sombre. Il se pose comme les autres fonds
 * (nouvelleCarte), sa configuration seule lui est propre.
 */
export const fondDiagnostic = (sombre) => ({
  name: 'diagnostic',
  kind: 'vector',
  style_url: 'mapbox://styles/mapbox/standard',
  config: {
    theme: 'monochrome',
    lightPreset: sombre ? 'night' : 'day',
    showPointOfInterestLabels: false,
    showTransitLabels: false,
    show3dObjects: false,
  },
})

/**
 * Le fond des images de carte posées dans un document (note PDF, rapport) : le
 * Plan IGN de la Géoplateforme, passé en gris pour s'effacer derrière les
 * données. Les conditions de Mapbox interdisent ses cartes dans un document
 * imprimé ou une image figée sans droit d'impression : un document ne montre
 * donc jamais le plan Mapbox, seulement les tuiles ouvertes de l'IGN.
 */
export const FOND_DOCUMENT = {
  name: 'diagnostic-document',
  kind: 'raster',
  url: 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/png&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
  attribution: '© IGN Plan IGN',
}

/** Le gris du fond d'un document : sans couleur, éclairci. */
export const GRIS_DOCUMENT = { 'raster-saturation': -1, 'raster-brightness-min': 0.3, 'raster-contrast': -0.15 }

/** Le crédit de ce fond, écrit sous l'image comme sous une photo. */
export const CREDIT = '© IGN Plan IGN'
