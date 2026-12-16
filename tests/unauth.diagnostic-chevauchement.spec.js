// @ts-check
import { test, expect } from '@playwright/test';
import { cadreDesPoints, partRecouverte, pastillesIllisibles, rayonAuZoom, ZOOM_MAX_DU_CADRE } from '../admin-src/src/ecrans/diagnostic/lib/chevauchement.js';
import { planDeCarte } from '../admin-src/src/ecrans/diagnostic/lib/carte.js';

/**
 * 0.123 - Diagnostic terrain : des pastilles qui se recouvrent passent en carte de chaleur
 *
 * La forme se décide sur la carte telle qu'elle montrera les points, pas sur leur
 * nombre (16/12/2026 : un seuil de 150 pastilles décidait seul, quelle que soit la
 * taille de la carte et l'étalement des points).
 */

const tirage = (graine = 1) => { let s = graine; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const ECRAN = { largeur: 1200, hauteur: 800, marges: { top: 96, bottom: 72, left: 80, right: 120 } };
// n points tirés dans un carré de cote degrés autour de Lyon.
const nuage = (n, cote, r = tirage()) => Array.from({ length: n }, () => [4.8 + cote * r(), 45.72 + cote * 0.7 * r()]);
// n points en grille régulière, à pas degrés l'un de l'autre.
const grille = (n, pas) => Array.from({ length: n }, (_, i) => [4.8 + pas * (i % Math.ceil(Math.sqrt(n))), 45.72 + pas * Math.floor(i / Math.ceil(Math.sqrt(n)))]);
const reponse = (points) => ({ ov: points.map((c, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: c }, properties: { layer: 'carte_1', ref: `p${i}`, nom: `Lieu ${i}` } })), labels: {}, carte: [{ key: 'carte_1', titre: 'Lieux' }], pres: {}, reglages: {} });

test.describe('0.123 - Pastilles qui se recouvrent', () => {
  test('0.123.1 - Le cadre tient les points dans la carte, marges ôtées, sans dépasser le zoom maximal', () => {
    const { zoom, pixels } = cadreDesPoints(nuage(200, 0.2), ECRAN);
    const xs = pixels.map((p) => p[0]), ys = pixels.map((p) => p[1]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(1200 - 80 - 120 + 1e-6);
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThanOrEqual(800 - 96 - 72 + 1e-6);
    expect(cadreDesPoints([[4.85, 45.75], [4.85001, 45.75001]], ECRAN).zoom).toBe(ZOOM_MAX_DU_CADRE);
    expect(zoom).toBeLessThan(ZOOM_MAX_DU_CADRE);
  });

  test('0.123.2 - Le rayon suit celui du dessin : plus grand quand la couche a peu d\'objets, plus grand quand on zoome', () => {
    expect(rayonAuZoom(12, 10)).toBe(6);
    expect(rayonAuZoom(17, 10)).toBe(10);
    expect(rayonAuZoom(12, 500)).toBe(4);
    expect(rayonAuZoom(14.5, 500)).toBeCloseTo(5.5);
  });

  test('0.123.3 - Le nombre seul ne décide plus : peu de points serrés se recouvrent, beaucoup de points étalés se lisent', () => {
    // Quarante accidents dans une même rue, sur une carte qui ne peut pas zoomer plus près que le quartier.
    const serres = nuage(40, 0.0006);
    expect(partRecouverte(serres, ECRAN)).toBeGreaterThan(0.5);
    expect(pastillesIllisibles(serres, ECRAN)).toBe(true);
    // Trois cents écoles réparties sur la métropole, chacune à plus de deux pastilles de sa voisine.
    const etales = grille(300, 0.02);
    expect(partRecouverte(etales, ECRAN)).toBe(0);
    expect(pastillesIllisibles(etales, ECRAN)).toBe(false);
  });

  test('0.123.4 - Les mêmes points se recouvrent sur une petite carte et se lisent sur une grande', () => {
    // Soixante-dix rangées de soixante-dix : sept pixels d'écart sur la petite carte, trente sur la grande.
    const points = grille(4900, 0.01);
    expect(pastillesIllisibles(points, { largeur: 2400, hauteur: 1600, marges: ECRAN.marges })).toBe(false);
    expect(pastillesIllisibles(points, { largeur: 500, hauteur: 400, marges: { top: 20, bottom: 20, left: 20, right: 20 } })).toBe(true);
  });

  test('0.123.5 - Sans taille de carte connue, rien ne passe en chaleur', () => {
    expect(pastillesIllisibles(nuage(2000, 0.001), null)).toBe(false);
  });

  test('0.123.6 - Le plan de carte prend la forme mesurée, sauf forme choisie', () => {
    const T = { nom: (k) => k };
    expect(planDeCarte(reponse(nuage(60, 0.0006)), T, ECRAN).styles.carte_1.forme).toBe('chaleur');
    expect(planDeCarte(reponse(grille(300, 0.02)), T, ECRAN).styles.carte_1.forme).toBe('pastilles');
    const choisie = { ...reponse(nuage(60, 0.0006)), carte: [{ key: 'carte_1', titre: 'Lieux', forme: 'pastilles' }] };
    expect(planDeCarte(choisie, T, ECRAN).styles.carte_1.forme).toBe('pastilles');
  });
});
