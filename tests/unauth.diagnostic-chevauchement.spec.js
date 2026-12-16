// @ts-check
import { test, expect } from '@playwright/test';
import { pastillesQuiSeTouchent, rayonAuZoom } from '../admin-src/src/ecrans/diagnostic/lib/chevauchement.js';
import { planDeCarte } from '../admin-src/src/ecrans/diagnostic/lib/carte.js';
import { descriptionDeCarte } from '../admin-src/src/ecrans/diagnostic/lib/carte-affichee.js';

/**
 * 0.123 - Diagnostic terrain : la page dit à l'assistant combien de pastilles se touchent, sans changer leur forme
 *
 * Jusqu'au 16/12/2026, une couche de plus de 150 pastilles passait d'office en carte de chaleur, quelle que soit la
 * taille de la carte et l'étalement des points. La page dessine désormais la forme choisie par l'assistant, et la
 * carte qu'on regarde lui dit, couche par couche, combien de pastilles en touchent une autre à l'écran.
 */

const T = { nom: (k) => k };
const reponse = (points, forme) => ({ question: 'Où sont les lieux ?', ov: points.map((c, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: c }, properties: { layer: 'carte_1', ref: `p${i}`, nom: `Lieu ${i}` } })), labels: {}, carte: [{ key: 'carte_1', titre: 'Lieux', ...(forme ? { forme } : {}) }], pres: {}, reglages: {} });
// Une carte factice : un degré vaut mille pixels, l'origine est en haut à gauche.
const ecran = (zoom) => ({ projeter: ([x, y]) => [(x - 4.8) * 1000, (45.8 - y) * 1000], zoom, largeur: 1000, hauteur: 800 });

test.describe('0.123 - Pastilles qui se touchent', () => {
  test('0.123.1 - Le rayon compté est celui du dessin : plus grand quand la couche a peu d\'objets, plus grand quand on zoome', () => {
    expect(rayonAuZoom(12, 10)).toBe(6);
    expect(rayonAuZoom(17, 10)).toBe(10);
    expect(rayonAuZoom(12, 500)).toBe(4);
    expect(rayonAuZoom(14.5, 500)).toBeCloseTo(5.5);
  });

  test('0.123.2 - Deux pastilles se touchent quand leurs centres sont plus proches que leur diamètre', () => {
    expect(pastillesQuiSeTouchent([[0, 0], [9, 0], [100, 100]], 10)).toBe(2);
    expect(pastillesQuiSeTouchent([[0, 0], [11, 0], [100, 100]], 10)).toBe(0);
    expect(pastillesQuiSeTouchent([[0, 0], [0, 0], [0, 0]], 10)).toBe(3);
  });

  test('0.123.3 - Le plan dessine la forme choisie, quel que soit le nombre de pastilles', () => {
    const mille = Array.from({ length: 1000 }, (_, i) => [4.8 + 0.0001 * (i % 40), 45.75 + 0.0001 * Math.floor(i / 40)]);
    expect(planDeCarte(reponse(mille), T).styles.carte_1.forme).toBe('pastilles');
    expect(planDeCarte(reponse(mille.slice(0, 5), 'chaleur'), T).styles.carte_1.forme).toBe('chaleur');
  });

  test('0.123.4 - La carte vue dit combien de pastilles sont à l\'écran et combien en touchent une autre', () => {
    // Trois lieux serrés et deux isolés à l'écran, un sixième hors de l'écran.
    const points = [[4.9, 45.7], [4.9005, 45.7], [4.901, 45.7], [5.0, 45.6], [5.1, 45.5], [6.0, 45.7]];
    const r = reponse(points);
    const couche = descriptionDeCarte({ r, plan: planDeCarte(r, T), T, ecran: ecran(12) }).couches[0];
    expect(couche.forme).toBe('pastilles');
    expect(couche.pastilles_a_l_ecran).toBe(5);
    expect(couche.pastilles_qui_en_touchent_une_autre).toBe(3);
  });

  test('0.123.5 - Sans carte à l\'écran, ou pour une carte de chaleur, rien n\'est compté', () => {
    const r = reponse([[4.9, 45.7], [4.9005, 45.7]]);
    expect(descriptionDeCarte({ r, plan: planDeCarte(r, T), T }).couches[0].pastilles_a_l_ecran).toBeUndefined();
    const chaleur = reponse([[4.9, 45.7], [4.9005, 45.7]], 'chaleur');
    expect(descriptionDeCarte({ r: chaleur, plan: planDeCarte(chaleur, T), T, ecran: ecran(12) }).couches[0].pastilles_a_l_ecran).toBeUndefined();
  });
});
