// Netlify Function - Agrège les GeoJSON contributions côté serveur
// Évite N+1 requêtes client : 1 seule requête → FeatureCollection complète
//
// Le squelette (CORS, validation ville, requête, lots, agrégation) est partagé
// avec travaux-geojson.mjs ; les propriétés de chaque entité sont décidées par
// lib/feature-enrich.mjs.

import { createGeoJSONAggregator } from './lib/geojson-aggregate.mjs';
import { enrichContribution, CONTRIBUTION_COLUMNS } from './lib/feature-enrich.mjs';

export const handler = createGeoJSONAggregator({
  table: 'contribution_uploads',
  select: CONTRIBUTION_COLUMNS,
  enrich: enrichContribution,
  batchSize: 30,
});
