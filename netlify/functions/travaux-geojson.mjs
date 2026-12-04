// Netlify Function - Agrège les GeoJSON travaux côté serveur
// Évite N+1 requêtes client : 1 seule requête → FeatureCollection complète
//
// Le squelette (CORS, validation ville, requête, lots, agrégation) est partagé
// avec contributions-geojson.mjs ; les propriétés de chaque entité sont
// décidées par lib/feature-enrich.mjs.

import { createGeoJSONAggregator } from './lib/geojson-aggregate.mjs';
import { enrichTravaux, TRAVAUX_COLUMNS } from './lib/feature-enrich.mjs';

export const handler = createGeoJSONAggregator({
  table: 'city_travaux',
  select: TRAVAUX_COLUMNS,
  enrich: enrichTravaux,
  batchSize: 20,
});
