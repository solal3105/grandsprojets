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

/** Le crédit du fond, écrit sous une image de la carte comme sous une photo. */
export const CREDIT = '© Mapbox © OpenStreetMap'
