// @ts-check
import { test, expect } from '@playwright/test';
import { NOYAU, intensiteDeChaleur, rayonDeChaleur } from '../admin-src/src/ecrans/diagnostic/lib/chaleur.js';

/**
 * 0.112 - Diagnostic terrain : l'intensité d'une carte de chaleur
 *
 * L'intensité se règle sur la densité des points, à chaque zoom : les endroits
 * les plus denses atteignent le haut de l'échelle, quel que soit le nombre de
 * points et leur étalement (07/12/2026, banc B5 : 1 500 accidents de piétons
 * étalés sur Lyon faisaient un voile presque blanc).
 */

// Des points pseudo-aléatoires reproductibles
const tirage = (graine = 1) => { let s = graine; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const ville = (n, r = tirage()) => Array.from({ length: n }, () => [4.8 + 0.1 * r(), 45.72 + 0.08 * r()]);
const arrets = (e) => Object.fromEntries(e.slice(3).reduce((a, v, i, t) => (i % 2 ? a : [...a, [t[i], t[i + 1]]]), []));

test.describe('0.112 - Intensité d\'une carte de chaleur', () => {
  test('0.112.1 - Dix fois plus de points étalés de la même façon : une intensité bien plus basse aux petits zooms, la même tache au final', () => {
    const peu = arrets(intensiteDeChaleur(ville(1500))), beaucoup = arrets(intensiteDeChaleur(ville(15000)));
    expect(Object.keys(peu)).toEqual(['10', '12', '14', '16']);
    expect(peu[10] / beaucoup[10]).toBeGreaterThan(5);
    expect(peu[10] / beaucoup[10]).toBeLessThan(15);
  });

  test('0.112.2 - Un point chaud serré : l\'intensité baisse au zoom où il remplit les cases, pour que lui seul atteigne le haut', () => {
    const r = tirage(7), etale = ville(1500, r), chaud = [...ville(1000, r), ...Array.from({ length: 500 }, () => [4.85 + 0.002 * r(), 45.76 + 0.002 * r()])];
    expect(arrets(intensiteDeChaleur(chaud))[16]).toBeLessThan(arrets(intensiteDeChaleur(etale))[16] / 2);
  });

  test('0.112.3 - Quelques points isolés : chacun atteint le haut de l\'échelle', () => {
    const e = arrets(intensiteDeChaleur([[4.80, 45.72], [4.85, 45.75], [4.89, 45.79]]));
    for (const v of Object.values(e)) expect(v * NOYAU).toBeCloseTo(0.85, 2);
  });

  test('0.112.5 - Les endroits les plus denses atteignent le haut de l\'échelle, comptés comme Mapbox les dessine', () => {
    // La densité de Mapbox en un point : la somme des noyaux des points voisins, 0,4 × intensité × exp(-4,5 d² / r²).
    // Mesurée sur les points eux-mêmes, son 95e centile doit tomber près de 0,85 (banc B5 : 0,3 avant, un voile pâle).
    const r = tirage(3), axes = Array.from({ length: 600 }, (_, i) => [4.82 + 0.06 * r(), 45.74 + 0.004 * (i % 6) + 0.0006 * r()]);
    const pts = [...axes, ...ville(200, r)], e = arrets(intensiteDeChaleur(pts));
    const cos = Math.cos((45.76 * Math.PI) / 180), m = (p) => [p[0] * 111320 * cos, p[1] * 111320];
    for (const [z, rayon] of [[12, 8 + (8 * 1) / 3], [14, 16]]) {
      const rm = rayon * (40075016 * cos) / (512 * 2 ** z), xy = pts.map(m);
      const densites = xy.map(([x, y]) => xy.reduce((t, [u, v]) => { const d2 = (x - u) ** 2 + (y - v) ** 2; return d2 > rm * rm ? t : t + 0.3989 * e[z] * Math.exp((-4.5 * d2) / (rm * rm)); }, 0)).sort((a, b) => a - b);
      const p95 = densites[Math.floor(0.95 * densites.length)];
      expect(p95, `zoom ${z}`).toBeGreaterThan(0.6);
      expect(p95, `zoom ${z}`).toBeLessThan(1.6);
    }
  });

  test('0.112.4 - Sans point lisible, l\'intensité par défaut ; le rayon du noyau suit le zoom', () => {
    expect(intensiteDeChaleur([[NaN, 1], [null, null]])).toBe(1);
    expect(rayonDeChaleur()).toEqual(['interpolate', ['linear'], ['zoom'], 11, 8, 14, 16, 17, 26]);
  });
});
