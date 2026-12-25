/* Les propriétés que porte chaque entité des GeoJSON publics (projets de la
 * carte, chantiers des travaux), servis par contributions-geojson et
 * travaux-geojson. Un seul endroit décide de ce qui sort, et rien de ce qui
 * n'a pas de lecteur : chaque propriété recopiée sur chaque entité d'un projet
 * pèse sur toute la carte (« Voie Lyonnaise 10 » compte 85 entités). */

import { etatParDates } from '../../../admin-src/src/lib/chantiers.js';

/**
 * Décimales conservées sur les coordonnées.
 * Les sources produisent du 4.916739860490708 (15 décimales, soit 0,1 micron)
 * là où 6 décimales valent 11 cm, très en dessous de ce qu'un rendu
 * cartographique distingue. Les décimales excédentaires pesaient 94 Ko sur le
 * seul agrégat des contributions de metropole-lyon.
 */
const COORD_PRECISION = 6;

/** Arrondit récursivement une géométrie GeoJSON, en place. */
function roundCoords(c) {
  if (!Array.isArray(c)) return c;
  if (typeof c[0] === 'number') {
    for (let i = 0; i < c.length; i++) {
      if (typeof c[i] === 'number') c[i] = +c[i].toFixed(COORD_PRECISION);
    }
    return c;
  }
  for (let i = 0; i < c.length; i++) roundCoords(c[i]);
  return c;
}

/**
 * Propriétés injectées sur chaque feature d'une contribution.
 *
 * Strictement les quatre champs que la carte lit sur une feature :
 *   id           → le projet qu'on ouvre en cliquant son tracé
 *   project_name → le titre du survol
 *   category     → la couleur et le filtre de sa catégorie
 *   cover_url    → la vignette
 *
 * Tout le reste (description, article, site officiel) se lit avec le projet
 * lui-même : recopié sur chaque feature, il pesait 55 % de l'agrégat de
 * metropole-lyon. Ne rien rajouter ici sans un lecteur réel côté feature.
 *
 * @param {Object} feature - feature GeoJSON, mutée sur place
 * @param {Object} project - ligne contribution_uploads
 * @returns {Object} la feature
 */
function enrichContribution(feature, project) {
  if (!feature.properties) feature.properties = {};
  const p = feature.properties;
  p.id = project.id;
  p.project_name = project.project_name;
  p.category = project.category;
  p.cover_url = project.cover_url || '';
  roundCoords(feature.geometry && feature.geometry.coordinates);
  return feature;
}

/**
 * Propriétés injectées sur chaque feature d'un chantier travaux.
 * `created_by` n'y figure pas : c'est un UUID d'utilisateur, sans consommateur,
 * et ces GeoJSON sont servis publiquement.
 * @param {Object} feature - feature GeoJSON, mutée sur place
 * @param {Object} chantier - ligne city_travaux
 * @returns {Object} la feature
 */
function enrichTravaux(feature, chantier) {
  if (!feature.properties) feature.properties = {};
  const p = feature.properties;
  const loc = chantier.localisation || '';
  p.chantier_id = chantier.id;
  p.project_name = chantier.name;
  p.nature_travaux = chantier.nature || '';
  // L'avancement du jour, lu dans les dates comme sur la carte : la colonne etat n'en garde que celui du jour de l'enregistrement
  p.etat = etatParDates(chantier.date_debut, chantier.date_fin);
  p.date_debut = chantier.date_debut || '';
  p.date_fin = chantier.date_fin || '';
  p.last_update = chantier.last_update || '';
  p.description = chantier.description || '';
  p.icon = chantier.icon || 'fa-solid fa-person-digging';
  p.approved = chantier.approved;
  p.commune = loc;
  p.adresse = loc;
  p.code_insee = '';
  roundCoords(feature.geometry && feature.geometry.coordinates);
  return feature;
}

/** Colonnes que chaque chemin de données DOIT sélectionner pour enrichir. */
const CONTRIBUTION_COLUMNS = 'id,project_name,category,cover_url,geojson_url';
const TRAVAUX_COLUMNS = 'id,name,nature,date_debut,date_fin,last_update,description,icon,localisation,approved,geojson_url';

/**
 * Applique un enrichisseur à un GeoJSON quelconque (Feature ou FeatureCollection).
 * @param {Object} geojson
 * @param {Function} enrich - enrichContribution ou enrichTravaux
 * @param {Object} row - la ligne source
 * @returns {Array} les features enrichies
 */
function enrichGeoJSON(geojson, enrich, row) {
  if (!geojson || typeof geojson !== 'object') return [];
  if (geojson.type === 'FeatureCollection' && Array.isArray(geojson.features)) {
    return geojson.features.map(f => enrich(f, row));
  }
  if (geojson.type === 'Feature') return [enrich(geojson, row)];
  return [];
}

export { enrichContribution, enrichTravaux, enrichGeoJSON, CONTRIBUTION_COLUMNS, TRAVAUX_COLUMNS }
