// @ts-check
import { test, expect } from '@playwright/test';
import { SEQUENCE, confondues, lisibles, titreDitDeja, planDeCarte, texteCondition } from '../admin-src/src/ecrans/diagnostic/lib/carte.js';

/**
 * 0.111 - Diagnostic terrain : la légende et l'échelle de couleur de la carte d'une réponse
 *
 * Les cas viennent des cartes du banc jugées le 06/12/2026 : une légende disait
 * trois fois la même chose (le titre de l'assistant, le nom du champ, la
 * taille) avec des mots un peu différents, et le bout sombre du dégradé, un
 * brun presque noir en aplat translucide, salissait les couleurs.
 */

test.describe('0.111 - Légende et dégradé de la carte d\'une réponse', () => {
  test('0.111.1 - Un nom de champ que le titre dit déjà avec d\'autres mots ne se répète pas', () => {
    // B7 : « passages entre 7 h et 9 h » sous un titre qui dit « passages de 7 h à 9 h »
    expect(titreDitDeja('Arrêts de bus et de tram, passages de 7 h à 9 h', 'passages entre 7 h et 9 h')).toBe(true);
    // B7, troisième tour : la taille selon les habitants à 300 m est dans le titre, pas les heures des passages
    const titre = 'Arrêts avec au moins 10 passages, taille selon les habitants à moins de 300 m';
    expect(titreDitDeja(titre, 'habitants à moins de 300 m')).toBe(true);
    expect(titreDitDeja(titre, 'passages programmés de 7 h à 9 h')).toBe(false);
    // L4 : l'unité ne compte pas, les accents et les pluriels non plus
    expect(titreDitDeja('Part des ménages sans voiture en 2023', 'Part des menage sans voitures (%)')).toBe(true);
    // Un nom sans nombre n'est dit que si tous ses mots longs sont dans le titre
    expect(titreDitDeja('Mesure par îlot', 'Niveau mesuré (dB)')).toBe(false);
    expect(titreDitDeja('Accidents de nuit, 2023, taille selon l’année de l’accident', 'année de l’accident')).toBe(true);
    // Sans titre, ou un nom sans rien de comparable : rien n'est dit
    expect(titreDitDeja('', 'passages')).toBe(false);
    expect(titreDitDeja('Arrêts', 'mode')).toBe(false);
  });

  test('0.111.2 - Le dégradé va du jaune clair au rouge franc, chaque marche plus foncée, sans brun ni bordeaux', () => {
    // Clarté perçue (OKLab) de chaque teinte
    const clarte = (hex) => {
      const lin = (c) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
      const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16)));
      const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      return 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    };
    const ls = SEQUENCE.map(clarte);
    for (let i = 1; i < ls.length; i++) expect(ls[i]).toBeLessThan(ls[i - 1] - 0.05);
    // Le plus foncé reste un rouge franc : ni le brun presque noir d'avant, ni le bordeaux des anciens classements
    expect(ls.at(-1)).toBeGreaterThanOrEqual(clarte('#b91c1c') - 0.001);
    expect(SEQUENCE).not.toContain('#9b1c31');
  });

  test('0.111.4 - Quand les petites valeurs sont les défavorables, le rouge va aux plus petites', () => {
    // Banc B2, L8 : les communes « les moins bien équipées » en bornes de recharge étaient en jaune pâle, les mieux
    // équipées en rouge.
    const ov = Array.from({ length: 12 }, (_, i) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[i, 0], [i + 1, 0], [i + 1, 1], [i, 0]]] }, properties: { layer: 'carte_1', v: i + 1 } }));
    const degrade = (inverse) => planDeCarte({ ov, labels: {}, carte: [{ key: 'carte_1', titre: 'Équipement', couleur_par: 'v', ...(inverse ? { degrade_inverse: true } : {}) }], pres: {}, reglages: {} }, { nom: (k) => k }).degrade('carte_1');
    expect(degrade(false).paliers[0]).toEqual([1, SEQUENCE[0]]);
    expect(degrade(true).paliers[0]).toEqual([1, SEQUENCE.at(-1)]);
    expect(degrade(true).paliers.at(-1)).toEqual([12, SEQUENCE[0]]);
  });

  test('0.111.5 - L\'unité d\'un nom de champ suit ses valeurs, sans couper un mot comme dB(A)', () => {
    const T = { champ: (k) => k, valeur: (k, v) => v };
    // L4 : l'unité entre parenthèses passe après les valeurs
    expect(texteCondition({ champ: 'part', valeurs: ['25'] }, T, { part: 'Part des ménages sans voiture (%)' })).toBe('part des ménages sans voiture : 25 %');
    // Banc B3, N8 : la légende disait « bruit routier sur 24 heures, dB : 70 A »
    expect(texteCondition({ champ: 'db', valeurs: ['70'] }, T, { db: 'bruit routier sur 24 heures, dB(A)' })).toBe('bruit routier sur 24 heures, dB(A) : 70');
  });

  test('0.111.3 - Une couleur imposée qu\'on confondrait avec la zone étudiée ou avec une autre valeur est remplacée', () => {
    // L6 : un violet voisin de celui de la zone, et un presque noir à côté d'un gris foncé
    expect(confondues('#7c3aed', '#7546cc')).toBe(true);
    expect(confondues('#4b5563', '#0f172a')).toBe(true);
    expect(confondues('#2563eb', '#7546cc')).toBe(false);
    expect(confondues('#4b5563', '#1d4ed8')).toBe(false);
    const c = lisibles({ 'Plein jour': '#4b5563', 'Nuit avec éclairage': '#1d4ed8', 'Nuit sans éclairage': '#0f172a', 'Nuit, éclairage non allumé': '#7c3aed' });
    expect(c['Plein jour']).toBe('#4b5563');
    expect(c['Nuit avec éclairage']).toBe('#1d4ed8');
    const toutes = Object.values(c);
    for (let i = 0; i < toutes.length; i++) {
      expect(confondues(toutes[i], '#7546cc')).toBe(false);
      for (let j = i + 1; j < toutes.length; j++) expect(confondues(toutes[i], toutes[j])).toBe(false);
    }
    // Une couleur nommée n'est pas jugée : elle reste
    expect(lisibles({ a: 'red' }).a).toBe('red');
  });
});
