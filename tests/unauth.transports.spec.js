// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import { reseauEnGeojson } from '../netlify/functions/lib/transit-osm.mjs';

/**
 * Couche réseau de transport en commun (lib/transit-osm.mjs + carte).
 *
 * Le fichier de réseau est construit depuis OpenStreetMap : chaque tracé porte
 * sa couleur (`_color`, lue nativement par le rendu) et son nom. Plus aucune
 * table de correspondance de couleurs par ville : ces tests figent le contrat
 * de la donnée, puis vérifient que la carte expose la catégorie et son message.
 *
 * La construction est testée hors réseau, sur des réponses Overpass forgées :
 * le service public sature par vagues, un test qui l'appellerait serait
 * intermittent par construction.
 */

/** Réponse Overpass minimale : une relation de ligne avec ses tronçons. */
function relation(id, tags, ways) {
  return {
    type: 'relation',
    id,
    tags,
    members: ways.map(([wayId, geometry]) => ({ type: 'way', ref: wayId, geometry })),
  };
}

const SEG_A = [{ lat: 45.76, lon: 4.88 }, { lat: 45.761, lon: 4.881 }];
const SEG_B = [{ lat: 45.761, lon: 4.881 }, { lat: 45.762, lon: 4.882 }];

test.describe('0.64 - Réseau de transport : construction du fichier', () => {

  test('0.64.1 - Seules les lignes à couleur officielle sont retenues', () => {
    const fc = reseauEnGeojson({
      elements: [
        relation(1, { route: 'bus', ref: 'C3', colour: '#8A5FA0', network: 'TCL' }, [[10, SEG_A]]),
        relation(2, { route: 'bus', ref: 'JD141', network: 'TCL' }, [[11, SEG_B]]),
        relation(3, { route: 'bus', ref: 'X', colour: 'javascript:alert(1)', network: 'TCL' }, [[12, SEG_B]]),
      ],
    });
    expect(fc.features).toHaveLength(1);
    expect(fc.features[0].properties.ref).toBe('C3');
  });

  test('0.64.2 - Deux sens d\'une même ligne ne font qu\'une entité, chaque rue comptée une fois', () => {
    const fc = reseauEnGeojson({
      elements: [
        relation(1, { route: 'bus', ref: '69', colour: '#662782', network: 'TCL' }, [[10, SEG_A], [11, SEG_B]]),
        relation(2, { route: 'bus', ref: '69', colour: '#662782', network: 'TCL' }, [[11, SEG_B], [10, SEG_A]]),
      ],
    });
    expect(fc.features).toHaveLength(1);
    expect(fc.features[0].geometry.coordinates).toHaveLength(2);
  });

  test('0.64.3 - La couleur voyage dans la donnée (_color) et le nom porte le mode', () => {
    const fc = reseauEnGeojson({
      elements: [
        relation(1, { route: 'subway', ref: 'A', colour: '#E4001C', network: 'TCL' }, [[10, SEG_A]]),
      ],
    });
    const p = fc.features[0].properties;
    expect(p._color).toBe('#E4001C');
    expect(p.colour).toBe('#E4001C');
    expect(p.name).toBe('Métro A');
    expect(p.mode).toBe('rail');
  });

  test('0.64.4 - Une géométrie découpée est coupée au trou, jamais reliée par un trait fantôme', () => {
    const troue = [SEG_A[0], SEG_A[1], null, SEG_B[0], SEG_B[1]];
    const fc = reseauEnGeojson({
      elements: [
        relation(1, { route: 'bus', ref: '5', colour: '#0080C0', network: 'Rubis' }, [[10, troue]]),
      ],
    });
    expect(fc.features[0].geometry.coordinates).toHaveLength(2);
  });

  test('0.64.5 - Même numéro sur deux réseaux distincts = deux lignes', () => {
    const fc = reseauEnGeojson({
      elements: [
        relation(1, { route: 'bus', ref: '1', colour: '#004080', network: 'Rubis' }, [[10, SEG_A]]),
        relation(2, { route: 'bus', ref: '1', colour: '#AA0000', network: 'Saônibus' }, [[11, SEG_B]]),
      ],
    });
    expect(fc.features).toHaveLength(2);
  });

  test('0.64.6 - Le rail est trié après les bus (dessiné au-dessus sur la carte)', () => {
    const fc = reseauEnGeojson({
      elements: [
        relation(1, { route: 'tram', ref: 'T1', colour: '#95368C', network: 'TCL' }, [[10, SEG_A]]),
        relation(2, { route: 'bus', ref: 'C3', colour: '#8A5FA0', network: 'TCL' }, [[11, SEG_B]]),
      ],
    });
    expect(fc.features.map((f) => f.properties.mode)).toEqual(['road', 'rail']);
  });

});

test.describe('0.65 - Réseau de transport : la carte expose le filtre', () => {

  /** La carte de metropole-lyon, sa liste de projets et ses catégories. */
  async function ouvrirCategories(page) {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    const groupe = page.getByRole('group', { name: 'Catégories de projets' });
    await expect(groupe).toBeVisible({ timeout: 20000 });
    return groupe;
  }

  test('0.65.1 - La catégorie du réseau apparaît, raccordée à sa couche', async ({ page }) => {
    // Sans fiche, une catégorie ne paraît que si elle porte des couches
    const groupe = await ouvrirCategories(page);
    await expect(groupe.getByRole('button', { name: /transports en commun/i })).toBeVisible({ timeout: 10000 });
  });

  test('0.65.2 - Une catégorie sans fiches mais avec des couches le dit, au lieu d\'annoncer un vide', async ({ page }) => {
    const groupe = await ouvrirCategories(page);
    const puce = groupe.getByRole('button', { name: /transports en commun/i });
    await puce.click();
    await expect(puce).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Ces informations s\'affichent directement sur la carte.')).toBeVisible({ timeout: 10000 });
  });

});
