// @ts-check
import { test, expect } from '@playwright/test';
import {
  CONTRIBUTION_COLUMNS, TRAVAUX_COLUMNS, enrichContribution, enrichGeoJSON, enrichTravaux,
} from '../netlify/functions/lib/feature-enrich.mjs';

/**
 * Contrat d'enrichissement des GeoJSON publics (contributions-geojson,
 * travaux-geojson) : ce que les fonctions servent est ce que la carte lit.
 * Le module est pur : ses règles se vérifient sans navigateur, les réponses
 * des fonctions par une simple requête.
 */

/** Une ligne où chaque colonne déclarée vaut son propre nom. */
const ligneDe = (colonnes) => Object.fromEntries(colonnes.split(',').map((c) => [c, c]));
const nue = () => ({ type: 'Feature', geometry: null, properties: {} });

test.describe('0.21 - Contrat d\'enrichissement des features', () => {

  test('0.21.1 - Le module partagé expose les enrichisseurs et leurs colonnes', () => {
    for (const fn of [enrichContribution, enrichTravaux, enrichGeoJSON]) expect(typeof fn).toBe('function');
    expect(CONTRIBUTION_COLUMNS).toContain('project_name');
    expect(TRAVAUX_COLUMNS).toContain('name');
  });

  test('0.21.2 - Le GeoJSON des projets porte ce que la carte lit (identifiant, catégorie, nom)', async ({ request }) => {
    // La carte relie un tracé à son projet par id, le colore par category et nomme sa bulle par project_name
    const enrichi = enrichContribution(nue(), { id: 7, project_name: 'X', category: 'velo', ville: 'metropole-lyon' });
    expect(enrichi.properties).toMatchObject({ id: 7, project_name: 'X', category: 'velo' });

    const servi = await (await request.get('/.netlify/functions/contributions-geojson?ville=metropole-lyon')).json();
    expect(servi.features?.length, 'aucune contribution servie').toBeGreaterThan(0);
    for (const f of servi.features.slice(0, 20)) {
      expect(f.properties.id, 'id manquant').not.toBeUndefined();
      expect(f.properties.category, 'category manquante').toBeTruthy();
      expect(f.properties.project_name, 'project_name manquant').toBeTruthy();
    }
  });

  test('0.21.3 - Les colonnes sélectionnées couvrent ce que l\'enrichisseur lit', () => {
    // Si l'enrichisseur lit une colonne absente du SELECT, la propriété sort vide
    const vides = (f) => Object.entries(f.properties).filter(([, v]) => v === '' || v === undefined).map(([k]) => k);
    expect(vides(enrichContribution(nue(), ligneDe(CONTRIBUTION_COLUMNS)))).toEqual([]);
    // code_insee est vide par construction ; commune et adresse dérivent de localisation
    expect(vides(enrichTravaux(nue(), ligneDe(TRAVAUX_COLUMNS)))).toEqual(['code_insee']);
  });

  test('0.21.5 - RÉGRESSION : l\'avancement d\'un chantier servi se lit dans ses dates, pas dans la colonne figée au jour de l\'enregistrement', () => {
    // La colonne etat garde la valeur du jour où le chantier a été enregistré : ici, toujours « à venir »
    const servi = (dates) => enrichTravaux(nue(), { id: 1, name: 'x', etat: 'a_venir', ...dates }).properties.etat;
    expect(servi({ date_debut: '2020-03-02', date_fin: '2020-06-30' })).toBe('termine');
    expect(servi({ date_debut: '2020-03-02', date_fin: '2099-06-30' })).toBe('en_cours');
    expect(servi({ date_debut: '2099-03-02' })).toBe('a_venir');
    // Sans dates, un chantier est en cours chaque jour, comme sur la carte publique
    expect(servi({})).toBe('en_cours');
    expect(TRAVAUX_COLUMNS.split(',')).not.toContain('etat');
  });

  test('0.21.4 - created_by n\'est jamais exposé dans un GeoJSON public', async ({ request }) => {
    const f = enrichTravaux(nue(), { id: 1, name: 'x', created_by: 'uuid-secret' });
    expect('created_by' in f.properties).toBe(false);
    for (const fn of ['contributions-geojson', 'travaux-geojson']) {
      const j = await (await request.get(`/.netlify/functions/${fn}?ville=keolis`)).json();
      expect((j.features || []).some((x) => 'created_by' in (x.properties || {})), fn).toBe(false);
    }
  });
});
