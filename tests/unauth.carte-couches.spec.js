// @ts-check
import { test, expect } from '@playwright/test';
import { garderNosCouches } from '../admin-src/src/lib/carte/outils.js';

/**
 * L'ordre de nos couches sur un fond, essayé en pur JS : nos tracés passent
 * au-dessus de tout ce que le fond dessine (bâtiments, routes) et sous ses noms,
 * les couches de l'espace (transports) sous les projets. Certains fonds glissent
 * un nom avant leurs dessins (le style « dark » d'OpenFreeMap nomme les eaux
 * avant les bâtiments) : nos couches ne s'y rangent pas.
 */

const fond = (...couches) => ({ version: 8, sources: {}, layers: couches.map(([id, type]) => ({ id, type })) });
const ordre = (style) => style.layers.map((c) => c.id);

test.describe('0.106 - Carte : ordre des couches', () => {
  test('0.106.1 - Les transports passent au-dessus des bâtiments, même quand un nom les précède', () => {
    const avant = {
      version: 8,
      sources: { 'op-couche-transports': {}, 'op-projets': {} },
      layers: [
        { id: 'op-projets-ligne', type: 'line', metadata: { 'op:place': 'sous' } },
        { id: 'op-couche-transports-ligne', type: 'line', metadata: { 'op:place': 'contexte' } },
        { id: 'op-repere', type: 'circle' },
      ],
    };
    const apres = fond(['fond', 'background'], ['eau', 'fill'], ['nom-eau', 'symbol'], ['batiment', 'fill'], ['route', 'line'], ['nom-route', 'symbol'], ['ville', 'symbol']);
    expect(ordre(garderNosCouches(avant, apres))).toEqual([
      'fond', 'eau', 'nom-eau', 'batiment', 'route',
      'op-couche-transports-ligne', 'op-projets-ligne',
      'nom-route', 'ville',
      'op-repere',
    ]);
  });

  test('0.106.2 - Sur un fond sans noms (photo aérienne), nos couches vont au-dessus', () => {
    const avant = { version: 8, sources: {}, layers: [{ id: 'op-couche-t-ligne', type: 'line', metadata: { 'op:place': 'contexte' } }] };
    expect(ordre(garderNosCouches(avant, fond(['photo', 'raster'])))).toEqual(['photo', 'op-couche-t-ligne']);
  });
});
