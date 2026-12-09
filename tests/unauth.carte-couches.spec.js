// @ts-check
import { test, expect } from '@playwright/test';
import { AU_SOL, CONTEXTE, SOUS_LES_NOMS, approcher, poserCouche } from '../admin-src/src/lib/carte/outils.js';
import { enTrace } from '../admin-src/src/lib/carte/animer.js';
import { ouvrirGroupe } from '../admin-src/src/lib/carte/groupes.js';
import { reperesDe } from '../admin-src/src/lib/carte/reperes.js';
import { pointRepresentatif } from '../admin-src/src/lib/geo.js';

/**
 * La place de nos couches sur un fond, essayée en pur JS sur une carte
 * simulée. Sur un plan Mapbox, chacune prend un étage du style : les couches
 * de l'espace (transports) au milieu, au-dessus des routes et sous les
 * bâtiments ; nos tracés en haut, sous les noms des lieux ; les repères
 * par-dessus tout. Sur une photo, qui n'a pas d'étages, le même ordre se
 * tient entre nos couches. Le plan éclaire ce qu'il porte (la nuit assombrit
 * tout) : nos couches gardent leurs couleurs, sauf réglage contraire.
 */

/** Une carte réduite à sa liste de couches, avec ou sans étages. */
function carteSimulee(etages) {
  const couches = [{ id: 'fond', type: 'raster' }];
  return {
    couches,
    getSlots: () => etages,
    getLayer: (id) => couches.find((c) => c.id === id),
    getStyle: () => ({ layers: couches }),
    addLayer(couche, avant) {
      const rang = avant ? couches.findIndex((c) => c.id === avant) : -1;
      couches.splice(rang < 0 ? couches.length : rang, 0, couche);
    },
  };
}
const ids = (carte) => carte.couches.map((c) => c.id);

test.describe('0.106 - Carte : place des couches', () => {
  test('0.106.1 - Sur un plan Mapbox, transports au milieu, tracés sous les noms, repères au-dessus', () => {
    const carte = carteSimulee(['bottom', 'middle', 'top']);
    poserCouche(carte, { id: 'op-projets-ligne', type: 'line', metadata: SOUS_LES_NOMS, paint: { 'line-color': '#d00' } });
    poserCouche(carte, { id: 'op-couche-transports-ligne', type: 'line', metadata: CONTEXTE });
    poserCouche(carte, { id: 'op-repere', type: 'symbol', slot: 'bottom' });
    const etage = Object.fromEntries(carte.couches.slice(1).map((c) => [c.id, c.slot]));
    expect(etage).toEqual({ 'op-projets-ligne': 'top', 'op-couche-transports-ligne': 'middle', 'op-repere': undefined });
    // Leurs vraies couleurs, de jour comme de nuit
    expect(carte.getLayer('op-projets-ligne').paint).toEqual({ 'line-color': '#d00', 'line-emissive-strength': 1 });
    expect(carte.getLayer('op-repere').paint).toEqual({ 'icon-emissive-strength': 1, 'text-emissive-strength': 1 });
  });

  test('0.106.2 - Sur une photo, sans étages, le même ordre se tient entre nos couches', () => {
    const carte = carteSimulee([]);
    poserCouche(carte, { id: 'op-projets-ligne', type: 'line', metadata: SOUS_LES_NOMS });
    poserCouche(carte, { id: 'op-repere', type: 'circle' });
    poserCouche(carte, { id: 'op-couche-transports-ligne', type: 'line', metadata: CONTEXTE });
    poserCouche(carte, { id: 'op-projet-trace', type: 'line', metadata: SOUS_LES_NOMS });
    expect(ids(carte)).toEqual(['fond', 'op-couche-transports-ligne', 'op-projets-ligne', 'op-projet-trace', 'op-repere']);
    expect(carte.couches.every((c) => !c.slot)).toBe(true);
  });

  test('0.106.3 - Une couche se glisse sous une autre des nôtres, garde sa lumière réglée, et ne se pose qu\'une fois', () => {
    const carte = carteSimulee(['bottom', 'middle', 'top']);
    poserCouche(carte, { id: 'dg-classe', type: 'line' });
    poserCouche(carte, { id: 'dg-chaleur', type: 'heatmap' }, 'dg-classe');
    poserCouche(carte, { id: 'op-volume', type: 'fill-extrusion', paint: { 'fill-extrusion-emissive-strength': 0.6 } }, 'absente');
    poserCouche(carte, { id: 'dg-classe', type: 'circle' });
    expect(ids(carte)).toEqual(['fond', 'dg-chaleur', 'dg-classe', 'op-volume']);
    expect(carte.getLayer('op-volume').paint).toEqual({ 'fill-extrusion-emissive-strength': 0.6 });
    expect(carte.getLayer('dg-classe').type).toBe('line');
  });

  /* La démonstration pose l'emprise d'un projet et le sonar de la mairie dans
     la rue : au niveau de la rue, les bâtiments en volume les cachent comme ils
     cachent le trottoir, au lieu de les voir flotter par-dessus les toits. */
  test('0.106.4 - Une couche au sol se pose sous les bâtiments, et sous nos tracés sur une photo', () => {
    const plan = carteSimulee(['bottom', 'middle', 'top']);
    poserCouche(plan, { id: 'op-emprise-sol', type: 'fill', metadata: AU_SOL });
    expect(plan.getLayer('op-emprise-sol').slot).toBe('middle');
    const photo = carteSimulee([]);
    poserCouche(photo, { id: 'op-projets-ligne', type: 'line', metadata: SOUS_LES_NOMS });
    poserCouche(photo, { id: 'op-emprise-sol', type: 'fill', metadata: AU_SOL });
    expect(ids(photo)).toEqual(['fond', 'op-emprise-sol', 'op-projets-ligne']);
  });

  /* Le 08/12/2026 à Crémieu : le contour d'un projet en plusieurs surfaces
     restait un polygone, et le dégradé du dessin, qui ne court que le long
     d'une ligne, le peignait en noir. */
  test('0.106.5 - RÉGRESSION : le tracé dessiné d\'une surface est son contour en lignes, toutes parties comprises', () => {
    const carre = (x) => [[x, 0], [x + 1, 0], [x + 1, 1], [x, 0]];
    expect(enTrace({ type: 'Polygon', coordinates: [carre(0), carre(5)] })).toEqual({ type: 'MultiLineString', coordinates: [carre(0), carre(5)] });
    expect(enTrace({ type: 'MultiPolygon', coordinates: [[carre(0)], [carre(2), carre(3)]] })).toEqual({ type: 'MultiLineString', coordinates: [carre(0), carre(2), carre(3)] });
    const ligne = { type: 'LineString', coordinates: [[0, 0], [1, 1]] };
    expect(enTrace(ligne)).toBe(ligne);
    expect(enTrace({ type: 'Point', coordinates: [0, 0] })).toBeNull();
    expect(enTrace(null)).toBeNull();
  });

  /* Le 08/12/2026 : choisir un projet faisait reculer la carte de qui
     regardait de près. Elle s'en approche, sans reculer tant qu'il tient dans la vue. */
  test('0.106.6 - Choisir rapproche la carte sans la faire reculer, sauf si le choix déborde', () => {
    const carteA = (zoom, zoomQuiCadre) => {
      const vu = [];
      return { vu, getZoom: () => zoom, cameraForBounds: () => ({ center: [4, 45], zoom: zoomQuiCadre }), easeTo: (o) => vu.push(o.zoom) };
    };
    const projet = [{ geometry: { type: 'Point', coordinates: [4, 45] } }];
    const cas = [
      [15, 22, 17], // un petit projet vu de loin : on s'approche franchement, pas jusqu'au bout
      [15, 16, 16], // un projet qui remplit la vue à 16
      [18, 22, 18], // déjà plus près : on garde son zoom
      [15, 12.2, 12.2], // une ligne de tram qui déborde : on recule pour la voir entière
    ];
    for (const [actuel, cadre, attendu] of cas) {
      const carte = carteA(actuel, cadre);
      approcher(carte, projet);
      expect(carte.vu).toEqual([attendu]);
    }
  });

  test('0.106.7 - Chaque projet a son repère : sur ses points, sinon un seul dans sa zone ou sur sa ligne', () => {
    const f = (id, geometry) => ({ type: 'Feature', geometry, properties: { id, category: 'c' } });
    // Une zone en croissant : son centre de gravité tombe dehors, le repère reste dedans
    const croissant = [[0, 0], [4, 0], [4, 4], [0, 4], [0, 3], [3, 3], [3, 1], [0, 1], [0, 0]];
    const traces = { type: 'FeatureCollection', features: [
      f(1, { type: 'Point', coordinates: [5, 45] }),
      f(1, { type: 'LineString', coordinates: [[5, 45], [6, 45]] }),
      f(2, { type: 'LineString', coordinates: [[0, 0], [2, 0]] }),
      f(2, { type: 'LineString', coordinates: [[10, 0], [10, 0.1]] }),
      f(3, { type: 'Polygon', coordinates: [croissant] }),
      f(3, { type: 'LineString', coordinates: [[20, 20], [30, 30]] }),
      f(4, { type: 'MultiPoint', coordinates: [[1, 1], [2, 2]] }),
    ] };
    const reperes = reperesDe(traces).features.map((r) => [r.properties.id, r.geometry.coordinates.map((x) => +x.toFixed(3))]);
    expect(reperes.filter(([id]) => id === 1)).toEqual([[1, [5, 45]]]);
    expect(reperes.filter(([id]) => id === 2)).toEqual([[2, [1, 0]]]);
    const [[, dansZone]] = reperes.filter(([id]) => id === 3);
    expect(dansZone[0] > 3 || dansZone[1] < 1 || dansZone[1] > 3).toBe(true);
    expect(reperes.filter(([id]) => id === 4)).toEqual([[4, [1, 1]], [4, [2, 2]]]);
  });

  test('0.106.8 - Le point d\'une géométrie vide ou inconnue est absent, sans erreur', () => {
    expect(pointRepresentatif(null)).toBe(null);
    expect(pointRepresentatif({ type: 'LineString', coordinates: [] })).toBe(null);
    expect(pointRepresentatif({ type: 'Polygon', coordinates: [] })).toBe(null);
    expect(pointRepresentatif({ type: 'MultiLineString', coordinates: [[[0, 0], [1, 0]], [[0, 0], [0, 3]]] })).toEqual([0, 1.5]);
  });

  test('0.106.9 - RÉGRESSION : ouvrir une pastille de groupe zoome sur un nombre, et la carte reste vivante', () => {
    // Mapbox rend le zoom d'un groupe à un rappel : attendre sa valeur de retour donnait la source, et un zoom NaN figeait la carte
    const vu = [];
    const source = { getClusterExpansionZoom(id, rappel) { setTimeout(() => rappel(null, id === 7 ? 11 : NaN)); return source; } };
    const carte = { getSource: () => source, easeTo: (o) => vu.push(o) };
    ouvrirGroupe(carte, 'op-signalements', { properties: { cluster_id: 7 }, geometry: { coordinates: [6.4, 46] } });
    ouvrirGroupe(carte, 'op-signalements', { properties: { cluster_id: 8 }, geometry: { coordinates: [6.4, 46] } });
    return new Promise((fini) => setTimeout(fini, 20)).then(() => {
      expect(vu).toHaveLength(1);
      expect(vu[0].zoom).toBeCloseTo(11.3);
      expect(Number.isFinite(vu[0].zoom)).toBe(true);
    });
  });
});
