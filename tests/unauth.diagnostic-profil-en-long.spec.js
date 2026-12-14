// @ts-check
import { test, expect } from '@playwright/test';
import { CLASSES, TONS, chiffresDuProfil, geometrieDuProfil, graduations, jalonA, legendeDuProfil, nomsDesCroisements, phraseDuJalon } from '../admin-src/src/ecrans/diagnostic/lib/profil-en-long.js';

/**
 * 0.119 - Diagnostic terrain : le profil en long d'une voie sous une réponse
 *
 * Le moteur envoie les altitudes lues le long d'une voie (RGE ALTI de l'IGN)
 * et ses tronçons de pente homogène ; l'écran (ProfilEnLong.vue) les dessine
 * d'après ces calculs purs. Rien n'y est recalculé que des positions : un
 * passage sur un pont n'a pas de tracé, une pente douteuse est dite telle.
 */

// Une montée de 400 m lue tous les 10 m : 100 m à 2 %, un pont de 100 m (terrain 12 m plus bas), 200 m à 8 % dont un
// bout douteux, telle que le moteur l'envoie.
const points = Array.from({ length: 41 }, (_, i) => {
  const s = i * 10, z = s <= 100 ? 200 + s * 0.02 : s < 200 ? 190 : 204 + (s - 200) * 0.08;
  return [s, z, 4.83 + i * 0.0001, 45.77 + i * 0.00005];
});
const PROFIL = {
  ref: 'relief_1', titre: 'Montée d\'essai (Ville exemple)', de: 'Rue du Bas', vers: 'Place du Haut', longueur_m: 400, pas_m: 10, classes_pct: [2, 5, 8, 12], source: 'IGN, RGE ALTI (Géoplateforme)',
  points,
  troncons: [
    { troncon: 1, ref: 'relief_1#0', de_m: 0, a_m: 100, longueur_m: 100, altitude_debut_m: 200, altitude_fin_m: 202, denivele_m: 2, pente_pct: 2, classe: 1, du: 'Rue du Bas' },
    { troncon: 2, ref: 'relief_1#1', de_m: 100, a_m: 200, longueur_m: 100, non_mesure: 'pont' },
    { troncon: 3, ref: 'relief_1#2', de_m: 200, a_m: 360, longueur_m: 160, altitude_debut_m: 204, altitude_fin_m: 216.8, denivele_m: 12.8, pente_pct: 8, classe: 3 },
    { troncon: 4, ref: 'relief_1#3', de_m: 360, a_m: 400, longueur_m: 40, altitude_debut_m: 216.8, altitude_fin_m: 220, denivele_m: 3.2, pente_pct: 8, classe: 3, douteux: true, au: 'Place du Haut' },
  ],
  croisements: [{ s_m: 2, nom: 'Rue du Bas' }, { s_m: 6, nom: 'Impasse du Lavoir' }, { s_m: 210, nom: 'Rue du Milieu' }, { s_m: 398, nom: 'Place du Haut' }],
  chiffres: { longueur_mesuree_m: 260, altitude_depart_m: 200, altitude_arrivee_m: 220, altitude_min_m: 200, altitude_max_m: 216.8, denivele_positif_m: 14.8, denivele_negatif_m: 0, pente_moyenne_pct: 5.7, pente_max_pct: 8, pente_max_sur_m: 160, pente_max_troncon: 3 },
};

test.describe('0.119 - Profil en long d\'une voie', () => {

  test('0.119.1 - Graduations rondes, en nombre borné', () => {
    expect(graduations(0, 400, 7)).toEqual([0, 100, 200, 300, 400]);
    expect(graduations(0, 3480, 4)).toEqual([0, 1000, 2000, 3000]);
    expect(graduations(178.2, 221.4, 4)).toEqual([180, 200, 220]);
  });

  test('0.119.2 - L\'échelle : la distance en abscisse sur toute la largeur, l\'altitude du sol en ordonnée', () => {
    const g = geometrieDuProfil(PROFIL, { largeur: 640, hauteur: 200 });
    expect(g.x(0)).toBe(g.cadre.x0);
    expect(g.x(400)).toBe(g.cadre.x1);
    expect(g.x(200)).toBeCloseTo((g.cadre.x0 + g.cadre.x1) / 2, 5);
    // Plus haut, plus près du haut du cadre ; tout le sol mesuré tient dans le cadre.
    expect(g.y(220)).toBeLessThan(g.y(200));
    expect(g.y(220)).toBeGreaterThanOrEqual(g.cadre.y0);
    expect(g.y(200)).toBeLessThanOrEqual(g.cadre.y1);
    // Le terrain sous le pont (190 m) ne règle pas l'échelle : il se rabat sur le bas du cadre.
    expect(g.y(190)).toBe(g.cadre.y1);
    expect(g.altitudes.map((a) => a.texte)).toEqual(['200 m', '205 m', '210 m', '215 m', '220 m'].filter((t) => g.altitudes.some((a) => a.texte === t)));
    expect(g.distances.map((d) => d.texte)).toEqual(['0', '100 m', '200 m', '300 m', '400 m']);
    expect(g.exageration).toBeGreaterThan(1);
  });

  test('0.119.3 - Le tracé : plein sur le sol mesuré, pointillé sur le douteux, absent sur le pont', () => {
    const g = geometrieDuProfil(PROFIL, { largeur: 640, hauteur: 200 });
    expect(g.lignes.sol).toHaveLength(2);
    expect(g.lignes.douteux).toHaveLength(1);
    expect(g.aires).toHaveLength(3);
    // Aucun point du tracé entre les deux bouts du pont
    const xs = [...g.lignes.sol, ...g.lignes.douteux].flatMap((d) => [...d.matchAll(/[ML]([\d.]+) /g)].map((m) => Number(m[1])));
    expect(xs.filter((v) => v > g.x(100) + 0.5 && v < g.x(200) - 0.5)).toEqual([]);
  });

  test('0.119.4 - La bande des pentes : une case par tronçon, l\'encre plus dense avec la pente, la valeur écrite quand elle tient', () => {
    const g = geometrieDuProfil(PROFIL, { largeur: 640, hauteur: 200 });
    expect(g.bande.map((b) => b.etat)).toEqual(['sol', 'pont', 'sol', 'douteux']);
    expect(g.bande.map((b) => b.texte)).toEqual(['↗ 2 %', 'pont', '↗ 8 %', '↗ 8 %']);
    expect(g.bande[0].ton).toBe(TONS[1]);
    expect(g.bande[2].ton).toBe(TONS[3]);
    expect(g.bande[2].fonce).toBe(true);
    // Ni le pont ni le douteux n'ont de ton de pente
    expect(g.bande[1].ton).toBe(0);
    expect(g.bande[3].ton).toBe(0);
    // Les cases se suivent sans trou sur toute la largeur
    expect(g.bande[0].x).toBe(g.cadre.x0);
    expect(g.bande.at(-1).x + g.bande.at(-1).w).toBeCloseTo(g.cadre.x1, 5);
    // Sur un écran étroit, une case trop petite n'écrit que sa valeur, ou rien
    const etroit = geometrieDuProfil(PROFIL, { largeur: 300, hauteur: 170 });
    expect(etroit.bande[3].texte).toBe('8');
    expect(TONS).toHaveLength(CLASSES.length);
  });

  test('0.119.5 - Rues croisées : les deux bouts nommés d\'abord, un nom qui toucherait son voisin n\'est pas écrit', () => {
    const g = geometrieDuProfil(PROFIL, { largeur: 640, hauteur: 200 });
    const ecrits = g.croisements.filter((c) => c.texte).map((c) => c.texte);
    expect(ecrits).toEqual(['Rue du Bas', 'Rue du Milieu', 'Place du Haut']);
    // Chaque rue croisée garde son repère, écrite ou non
    expect(g.croisements).toHaveLength(4);
    // Un nom long est abrégé, et son nom entier reste pour l'infobulle
    const long = nomsDesCroisements([{ s_m: 200, nom: 'Boulevard des Canuts et de la Croix-Rousse' }], (s) => s, { x0: 0, x1: 400 });
    expect(long[0].texte.endsWith('…')).toBe(true);
    expect(long[0].complet).toBe('Boulevard des Canuts et de la Croix-Rousse');
  });

  test('0.119.6 - Le jalon survolé : sa position pour la carte, et une phrase qui dit ce qui est mesuré', () => {
    const j = jalonA(PROFIL, 252);
    expect(j.s).toBe(250);
    expect([j.lon, j.lat]).toEqual([points[25][2], points[25][3]]);
    expect(phraseDuJalon(j)).toBe('À 250 m : 208 m d\'altitude, tronçon 3, montée de 8 % sur 160 m.');
    expect(phraseDuJalon(jalonA(PROFIL, 150))).toBe('À 150 m : sur un pont, le terrain lu est sous la voie.');
    expect(phraseDuJalon(jalonA(PROFIL, 380))).toContain('pente douteuse (8 %)');
    expect(phraseDuJalon(jalonA(PROFIL, 4))).toContain('au croisement de Rue du Bas');
    expect(jalonA({ points: [] }, 10)).toBeNull();
  });

  test('0.119.7 - Chiffres et légende : ce que le moteur a mesuré, écrit à la française', () => {
    expect(chiffresDuProfil(PROFIL).map((c) => `${c.libelle} : ${c.valeur}`)).toEqual([
      'Altitude : 200 m → 220 m', 'Montée cumulée : 15 m', 'Descente cumulée : 0 m', 'Pente moyenne : 5,7 %', 'Tronçon le plus raide : 8 % sur 160 m',
    ]);
    expect(chiffresDuProfil({ troncons: [] })).toEqual([]);
    const l = legendeDuProfil(PROFIL);
    expect(l.classes.map((c) => c.libelle)).toEqual(['2 à 5 %', '8 à 12 %']);
    expect(l.nonMesure).toBe(true);
    expect(l.douteux).toBe(true);
  });

  test('0.119.8 - Une rue presque plate ne remplit pas le cadre de ses 2 m de relief', () => {
    const plat = { ...PROFIL, points: points.map((p) => [p[0], 170 + p[0] * 0.005, p[2], p[3]]), troncons: [{ troncon: 1, de_m: 0, a_m: 400, longueur_m: 400, pente_pct: 0.5, classe: 0 }] };
    const g = geometrieDuProfil(plat, { largeur: 640, hauteur: 200 });
    // 2 m de relief sur 10 m de hauteur de cadre au moins : moins du quart de la hauteur
    expect(g.y(170) - g.y(172)).toBeLessThan((g.cadre.y1 - g.cadre.y0) / 4);
    expect(g.bande[0].texte).toBe('0,5 %');
  });

  test('0.119.9 - Une longue rue plate : 7 m de relief sur 3,5 km ne se dessinent pas comme une côte', () => {
    const pts = Array.from({ length: 351 }, (_, i) => [i * 10, 166 + 3.5 * Math.sin(i / 20), 4.85 + i * 1e-5, 45.75]);
    const long = { ...PROFIL, longueur_m: 3500, points: pts, croisements: [], troncons: [{ troncon: 1, de_m: 0, a_m: 3500, longueur_m: 3500, pente_pct: 0.1, classe: 0 }] };
    const g = geometrieDuProfil(long, { largeur: 760, hauteur: 280 });
    // Le cadre garde 1 % de la longueur en hauteur (35 m) : 7 m de relief en prennent moins du quart.
    expect(g.y(162.5) - g.y(169.5)).toBeLessThan((g.cadre.y1 - g.cadre.y0) / 4);
    expect(g.exageration).toBeLessThan(60);
  });
});
