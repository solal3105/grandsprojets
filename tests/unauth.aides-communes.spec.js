// @ts-check
import { test, expect } from '@playwright/test';
import { accord, nombre, pluriel } from '../admin-src/src/lib/nombres.js';
import { dateCourte, dateLongue, formatDate, ilYA, jourEnClair, moisCourt } from '../admin-src/src/lib/dates.js';
import { deLaCommune } from '../admin-src/src/lib/texte.js';

/**
 * Les dates, les nombres, les pluriels et le nom d'une commune dans une phrase, écrits
 * à la française une seule fois pour l'administration, la carte, le site et les
 * fonctions serveur (admin-src/src/lib/dates.js, nombres.js et texte.js), essayés en pur JS.
 */

// L'espace des milliers de fr-FR est une espace fine insécable : on la lit comme une espace
const lu = (s) => s.replace(/ | /g, ' ');

test.describe('0.108 - Dates, nombres et pluriels communs', () => {

  test('0.108.1 - un nombre prend l\'espace des milliers et la virgule, jamais NaN', () => {
    expect(lu(nombre(1234))).toBe('1 234');
    expect(nombre(12.345, 1)).toBe('12,3');
    expect(nombre(12.5)).toBe('13');
    expect(nombre(undefined)).toBe('0');
  });

  test('0.108.2 - le pluriel commence à deux, le nombre reste écrit à la française', () => {
    expect(pluriel(0, 'projet', 'projets')).toBe('0 projet');
    expect(pluriel(1, 'projet', 'projets')).toBe('1 projet');
    expect(pluriel(2, 'projet', 'projets')).toBe('2 projets');
    expect(lu(pluriel(1500, 'chantier lu', 'chantiers lus'))).toBe('1 500 chantiers lus');
    expect(accord(1.5, 'seconde', 'secondes')).toBe('seconde');
    expect(accord(2, 'seconde', 'secondes')).toBe('secondes');
  });

  test('0.108.3 - un jour seul ne glisse pas à la veille, une date absente ne s\'écrit pas', () => {
    expect(dateLongue('2026-12-06')).toBe('6 décembre 2026');
    expect(dateLongue(new Date(2026, 0, 3, 9))).toBe('3 janvier 2026');
    expect(dateLongue(null)).toBe('');
    expect(dateLongue('pas une date')).toBe('');
    expect(dateCourte('2026-03-01')).toBe('1 mars');
    expect(formatDate('')).toBe('-');
  });

  test('0.108.4 - le mois d\'une frise s\'écrit sans point', () => {
    expect(moisCourt(new Date(2026, 0, 1))).toBe('janv');
    expect(moisCourt(new Date(2026, 4, 1))).toBe('mai');
  });

  test('0.108.5 - « il y a » accorde ses unités, puis écrit la date comme on le lui demande', () => {
    expect(ilYA(Date.now() - 60000)).toBe('il y a 1 minute');
    expect(ilYA(Date.now() - 3 * 3600000)).toBe('il y a 3 heures');
    expect(ilYA('2026-09-14')).toBe('le 14 sept. 2026');
    expect(ilYA('2026-09-14', dateLongue)).toBe('le 14 septembre 2026');
  });

  test('0.108.6 - « de » se contracte avec l’article d’une commune et s’élide devant une voyelle ou un h', () => {
    expect(deLaCommune('Le Mans')).toEqual(['du ', 'Mans']);
    expect(deLaCommune('Les Ulis').join('')).toBe('des Ulis');
    expect(deLaCommune('Annecy').join('')).toBe('d’Annecy');
    expect(deLaCommune('Évry-Courcouronnes').join('')).toBe('d’Évry-Courcouronnes');
    expect(deLaCommune('Hyères').join('')).toBe('d’Hyères');
    expect(deLaCommune('La Rochelle').join('')).toBe('de La Rochelle');
    expect(deLaCommune('L’Isle-d’Abeau').join('')).toBe('de L’Isle-d’Abeau');
    expect(deLaCommune('Villejuif').join('')).toBe('de Villejuif');
    // « Le » ne se contracte que s'il est l'article : Lens et Lempdes restent entiers
    expect(deLaCommune('Lens').join('')).toBe('de Lens');
  });

  test('0.108.7 - un jour lu dans une donnée s\'écrit en français, tout autre texte reste tel quel', () => {
    expect(jourEnClair('2023-12-28')).toBe('28 déc. 2023');
    for (const texte of ['28/12/2023', '2023-13-45', 'Blessé léger', '21-2023-12-28', '']) expect(jourEnClair(texte)).toBe(texte);
  });
});
