// @ts-check
import { test, expect } from '@playwright/test';
import { numeroter } from '../admin-src/src/ecrans/diagnostic/lib/numeros.js';

/**
 * 0.124 - Diagnostic terrain : les numéros des repères de la carte
 *
 * Mapbox va chercher les caractères avant de dessiner les numéros. Deux envois
 * rapprochés, l'un avant le cadrage de la carte et l'autre après, se
 * doublaient : quatre bornes de Lyon étaient cerclées sans numéro (22/12/2026).
 * Ici, une carte factice note ce qu'on lui envoie et dit quand elle a fini.
 */

function carteFactice() {
  const envois = [], ecoutes = new Set();
  let chargee = true, presente = true;
  return {
    envois, ecoutes,
    getSource: () => (presente ? { setData: (d) => { envois.push(d); chargee = false; } } : undefined),
    isSourceLoaded: () => chargee,
    on: (_, f) => ecoutes.add(f),
    off: (_, f) => ecoutes.delete(f),
    signaler() { ecoutes.forEach((f) => f()); },
    finir() { chargee = true; this.signaler(); },
    retirerLaSource() { presente = false; },
  };
}

test.describe('0.124 - Numéros des repères', () => {
  test('0.124.1 - Pendant qu\'un envoi se dessine, les suivants attendent et un seul part, à la position du moment', () => {
    const map = carteFactice();
    let position = 'avant le cadrage';
    const poser = () => numeroter(map, 'n', position, poser);
    poser();
    position = 'pendant le cadrage'; poser();
    position = 'après le cadrage'; poser();
    map.signaler(); // une tuile arrivée, pas la dernière
    expect(map.envois).toEqual(['avant le cadrage']);
    map.finir();
    expect(map.envois).toEqual(['avant le cadrage', 'après le cadrage']);
    map.finir();
    expect(map.envois).toHaveLength(2);
    expect(map.ecoutes.size).toBe(0);
  });

  test('0.124.2 - Une carte au repos reçoit chaque envoi tout de suite', () => {
    const map = carteFactice();
    numeroter(map, 'n', 'un', () => {});
    map.finir();
    numeroter(map, 'n', 'deux', () => {});
    expect(map.envois).toEqual(['un', 'deux']);
  });

  test('0.124.3 - Une carte vidée pendant un envoi ne garde rien en attente', () => {
    const map = carteFactice();
    numeroter(map, 'n', 'un', () => {});
    map.retirerLaSource();
    map.signaler();
    expect(map.__numeros).toBeNull();
    expect(map.ecoutes.size).toBe(0);
  });
});
