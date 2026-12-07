// @ts-check
import { test, expect } from '@playwright/test';
import { geometrieDesBarres } from '../admin-src/src/ecrans/diagnostic/lib/graphique.js';

/**
 * 0.109 - Diagnostic terrain : la géométrie du graphique d'une réponse
 *
 * L'écran (GraphiqueReponse.vue) et la note PDF (note.js) dessinent les barres
 * d'après la même géométrie. L'axe part de zéro : une baisse est une barre vers
 * la gauche, jamais un zéro (06/12/2026, « −8,2 % » montré à 0 % sur l'écran).
 */

const proche = (a, b) => expect(Math.abs(a - b)).toBeLessThan(1e-9);

test.describe('0.109 - Graphique d\'une réponse', () => {
  test('0.109.1 - Une valeur négative va vers la gauche de zéro et garde son signe', () => {
    const geo = geometrieDesBarres({ barres: [{ libelle: 'Près des stations', valeur: 8.8 }, { libelle: 'Reste de la métropole', valeur: -8.2 }] });
    expect(geo.negatif).toBe(true);
    proche(geo.zero, 8.2 / 17);
    const [hausse, baisse] = geo.barres;
    expect(hausse.total).toBe(8.8);
    expect(baisse.total).toBe(-8.2);
    proche(hausse.debut, geo.zero);
    proche(hausse.largeur, 8.8 / 17);
    proche(baisse.debut, 0);
    proche(baisse.largeur, 8.2 / 17);
    proche(baisse.debut + baisse.largeur, geo.zero);
  });

  test('0.109.2 - Sans valeur négative, l\'axe est à gauche et la plus grande barre prend toute la largeur', () => {
    const geo = geometrieDesBarres({ barres: [{ valeur: 3 }, { valeur: 12 }], reference: { libelle: 'Commune', valeur: 6 } });
    expect(geo.negatif).toBe(false);
    expect(geo.zero).toBe(0);
    proche(geo.barres[1].largeur, 1);
    proche(geo.barres[0].largeur, 0.25);
    proche(geo.reference ?? -1, 0.5);
  });

  test('0.109.3 - Les séries s\'empilent de part et d\'autre de zéro, chaque segment à sa place dans sa barre', () => {
    const geo = geometrieDesBarres({ series: ['a', 'b', 'c'], barres: [{ valeurs: [4, -2, 6] }, { valeurs: [1, 1, 1] }] });
    proche(geo.zero, 2 / 12);
    const [b] = geo.barres;
    expect(b.total).toBe(8);
    proche(b.debut, 0);
    proche(b.largeur, 1);
    // Dans la barre (12 de large, de -2 à 10) : a de 0 à 4, b de -2 à 0, c de 4 à 10.
    proche(b.segments[0].debut, 2 / 12); proche(b.segments[0].largeur, 4 / 12);
    proche(b.segments[1].debut, 0); proche(b.segments[1].largeur, 2 / 12);
    proche(b.segments[2].debut, 6 / 12); proche(b.segments[2].largeur, 6 / 12);
  });

  test('0.109.4 - Une référence négative élargit l\'axe ; des valeurs toutes nulles ne divisent pas par zéro', () => {
    const geo = geometrieDesBarres({ barres: [{ valeur: 2 }], reference: { libelle: 'Territoire', valeur: -2 } });
    proche(geo.zero, 0.5);
    proche(geo.reference ?? -1, 0);
    const vide = geometrieDesBarres({ barres: [{ valeur: 0 }, { valeurs: [0, 0] }] });
    expect(vide.barres.every((b) => Number.isFinite(b.debut) && Number.isFinite(b.largeur) && b.segments.every((s) => Number.isFinite(s.debut)))).toBe(true);
  });
});
