// @ts-check
import { test, expect } from '@playwright/test';
import { objetsDuCadre } from '../admin-src/src/ecrans/diagnostic/lib/cadrage.js';

/**
 * 0.110 - Diagnostic terrain : ce sur quoi se cadre la carte d'une réponse
 *
 * La carte se cadre sur les objets que la réponse montre au premier plan ; la
 * zone étudiée n'y entre que si elle n'est pas beaucoup plus grande qu'eux
 * (06/12/2026 : cinq quartiers de Besançon montrés à l'échelle de tout le
 * Grand Besançon, illisibles au milieu de la carte).
 */

const carre = (x, y, c) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[x, y], [x + c, y], [x + c, y + c], [x, y + c], [x, y]]] } });
const point = (x, y) => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [x, y] } });

test.describe('0.110 - Cadrage de la carte d\'une réponse', () => {
  test('0.110.1 - Quelques quartiers au milieu d\'une grande zone : le cadre ne prend qu\'eux', () => {
    const territoire = carre(5.8, 47.1, 0.4), quartiers = [carre(6.0, 47.22, 0.02), carre(6.03, 47.24, 0.02)];
    expect(objetsDuCadre({ zones: [territoire], sujet: quartiers })).toEqual(quartiers);
  });

  test('0.110.2 - Des objets qui remplissent la zone : le cadre prend la zone avec eux', () => {
    const zone = carre(6.0, 47.2, 0.01), accidents = [point(6.001, 47.201), point(6.009, 47.208)];
    expect(objetsDuCadre({ zones: [zone], sujet: accidents })).toEqual([...accidents, zone]);
  });

  test('0.110.3 - Sans objet au premier plan, la zone ; sans zone, les objets', () => {
    const zone = carre(6.0, 47.2, 0.1), ecoles = [point(6.05, 47.25)];
    expect(objetsDuCadre({ zones: [zone], sujet: [] })).toEqual([zone]);
    expect(objetsDuCadre({ zones: [], sujet: ecoles })).toEqual(ecoles);
    expect(objetsDuCadre({ zones: [{ type: 'Feature', geometry: null }], sujet: [] })).toEqual([]);
  });

  test('0.110.4 - Un sujet réduit à un point se cadre avec ce que la carte montre autour', () => {
    // Banc B10, W4 : le total des bornes de Caluire posé au centre de la commune, et ses dix bornes hors du cadre
    const total = point(4.85, 45.79), bornes = [point(4.84, 45.78), point(4.86, 45.80)];
    expect(objetsDuCadre({ zones: [], sujet: [total], contexte: bornes })).toEqual([total, ...bornes]);
    // Deux points distincts disent l'échelle : le contexte n'entre pas
    const ecoles = [point(4.85, 45.79), point(4.851, 45.791)];
    expect(objetsDuCadre({ zones: [], sujet: ecoles, contexte: bornes })).toEqual(ecoles);
  });

  test('0.110.5 - Un point seul sur un contexte qui couvre tout le territoire se cadre sur ses voisins, pas sur le territoire', () => {
    // Banc B11, X2 : une crèche de Villeurbanne et le bruit routier de toute la Métropole en fond, cadrés ensemble
    const creche = point(4.882, 45.757);
    const tuiles = []; for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) tuiles.push(carre(4.70 + i * 0.01, 45.66 + j * 0.01, 0.01));
    const cadre = objetsDuCadre({ zones: [], sujet: [creche], contexte: tuiles });
    expect(cadre[0]).toBe(creche);
    expect(cadre.length).toBe(13);
    // Toutes les tuiles gardées touchent les abords de la crèche (moins de 3 km), aucune ne vient de l'autre bout
    for (const t of cadre.slice(1)) {
      const [x, y] = t.geometry.coordinates[0][0];
      expect(Math.abs(x + 0.005 - 4.882) * 78000).toBeLessThan(3000);
      expect(Math.abs(y + 0.005 - 45.757) * 111000).toBeLessThan(3000);
    }
  });

  test('0.110.6 - Un sujet hors de la zone (les compteurs les plus proches d\'une avenue) se cadre avec elle', () => {
    // Avenue Rockefeller, 09/12/2026 : le compteur cité, à 1,3 km, et l'avenue n'étaient jamais ensemble dans le cadre.
    const avenue = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[4.878, 45.743], [4.900, 45.736]] } }
    const compteur = point(4.9008, 45.7363), voisins = [point(4.9015, 45.7368), point(4.9001, 45.7359)]
    expect(objetsDuCadre({ zones: [avenue], sujet: [compteur], contexte: voisins })).toContain(avenue)
    // Loin de tout (un objet à 30 km), le sujet seul
    const loin = point(5.25, 45.9)
    expect(objetsDuCadre({ zones: [avenue], sujet: [loin] })).not.toContain(avenue)
  })

  test('0.110.7 - Une zone faite d\'une ligne (un trajet) se cadre avec ses objets tant qu\'elle reste à leur échelle', () => {
    // Gare de Dijon - place de la Libération, 10/12/2026 : les bancs tous au bout du trajet de 1,1 km, cadrés sans lui.
    const trajet = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[5.0275, 47.3233], [5.0353, 47.3225], [5.0415, 47.3215]] } }
    const bancs = [point(5.0372, 47.3222), point(5.0401, 47.3218), point(5.0414, 47.3216)]
    expect(objetsDuCadre({ zones: [trajet], sujet: bancs })).toEqual([...bancs, trajet])
    // Une route départementale de 30 km et quelques objets sur 500 m : les objets seuls
    const route = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[4.80, 47.30], [5.20, 47.30]] } }
    const pres = [point(5.000, 47.3001), point(5.006, 47.3002)]
    expect(objetsDuCadre({ zones: [route], sujet: pres })).toEqual(pres)
  })

  test('0.110.8 - Des lignes qui filent loin de la zone ne font pas le cadre quand le sujet a des arrêts à son échelle', () => {
    // CHU de Dijon, 10/12/2026 : les arrêts autour de l'hôpital et les lignes de car qui vont jusqu'à Gray.
    const hopital = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[5.066, 47.318], [5.074, 47.318], [5.074, 47.322], [5.066, 47.322], [5.066, 47.318]]] } }
    const arrets = [point(5.067, 47.3195), point(5.0735, 47.3205)]
    const ligne = (x) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[5.02, 47.30], [5.07, 47.32], [x, 47.45]] } })
    expect(objetsDuCadre({ zones: [hopital], sujet: [...arrets, ligne(5.59)] })).toEqual([...arrets, hopital])
    // Une ligne à l'échelle de ses arrêts (le tram et ses stations) reste dans le cadre.
    const tram = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[5.066, 47.319], [5.074, 47.321]] } }
    expect(objetsDuCadre({ zones: [hopital], sujet: [...arrets, tram] })).toEqual([...arrets, tram, hopital])
  })
});
