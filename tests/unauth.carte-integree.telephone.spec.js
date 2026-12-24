// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * 0.140 - La carte intégrée au site d'une commune, sur un iPhone
 *
 * La commune pose la carte dans un cadre de sa page (fixture commune-hote.html,
 * sur une autre origine que la carte), souvent court : 450 pixels de haut.
 * Un doigt fait défiler la page de la commune, deux doigts déplacent la carte ;
 * le tiroir montre, sous ses onglets, le haut de chaque étape et son bouton.
 * Le module Signalement et les adresses sont simulés : rien ne part.
 */

const REGLAGE = {
  enabled: true,
  categories: [
    { category_key: 'voirie', label: 'Voirie abîmée', icon_class: 'fa-solid fa-road', color: '#DC2626', help_text: 'Un trou, une bordure cassée.', enabled: true },
    { category_key: 'eclairage', label: 'Éclairage en panne', icon_class: 'fa-solid fa-lightbulb', color: '#2563EB', help_text: '', enabled: true },
  ],
  statuts: [{ statut_key: 'nouveau', label: 'Reçu', color: '#2563EB' }],
  settings: { retention_mois: 12 },
};

/** Le Signalement et la lecture des adresses répondent sans réseau. */
async function simuler(page) {
  await page.route('https://data.geopf.fr/**', (route) => route.fulfill({
    json: { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [4.8357, 45.764] }, properties: { label: '1 Place Bellecour 69002 Lyon', name: '1 Place Bellecour', city: 'Lyon', postcode: '69002', type: 'housenumber' } }] },
  }));
  await page.route('**/api/participer/**', (route) => {
    const chemin = new URL(route.request().url()).pathname.replace('/api/participer', '');
    if (chemin === '/config') return route.fulfill({ json: REGLAGE });
    if (chemin === '/geojson') return route.fulfill({ json: { type: 'FeatureCollection', features: [] } });
    return route.fulfill({ status: 404, json: { error: 'inconnu' } });
  });
}

/** La page de la commune, la carte de `chemin` dans un cadre de 450 pixels ; rend le cadre et la frame de la carte. */
async function ouvrirCadre(page, baseURL, chemin) {
  await simuler(page);
  const { port } = new URL(baseURL);
  await page.goto(`http://127.0.0.1:${port}/tests/fixtures/commune-hote.html?h=450&src=${encodeURIComponent(chemin)}`, { waitUntil: 'domcontentloaded' });
  const cadre = page.frameLocator('#cadre');
  await expect(cadre.getByRole('navigation', { name: 'Modules de la carte' })).toBeVisible({ timeout: 30000 });
  await page.locator('#cadre').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  return cadre;
}

/** Vrai quand l'élément tient en entier dans la hauteur du cadre. */
const entierDansLeCadre = (element) => element.evaluate((el) => {
  const b = el.getBoundingClientRect();
  return b.top >= 0 && b.bottom <= window.innerHeight;
});

test.describe('0.140 - La carte intégrée au site d\'une commune, sur un iPhone', () => {

  test('0.140.1 - RÉGRESSION : un doigt sur la carte fait défiler la page de la commune, et le défilement du tiroir lui passe la main', async ({ page, baseURL }) => {
    const cadre = await ouvrirCadre(page, baseURL, '/ville/metropole-lyon/carte');
    // Le navigateur garde pour lui le glisser d'un doigt (la page défile) et laisse les deux doigts à la carte
    await expect(cadre.locator('.mapboxgl-canvas-container')).toHaveCSS('touch-action', 'pan-x pan-y');
    // Arrivé au bout du tiroir, le défilement continue dans la page de la commune
    await expect(cadre.locator('html')).toHaveCSS('overscroll-behavior-y', 'auto');
  });

  test('0.140.2 - RÉGRESSION : dans un cadre de 450 pixels, le tiroir montre le bouton de l\'étape', async ({ page, baseURL }) => {
    const cadre = await ouvrirCadre(page, baseURL, '/ville/metropole-lyon/participer');
    const signaler = cadre.getByRole('button', { name: 'Signaler un problème' });
    await expect(signaler).toBeVisible({ timeout: 20000 });
    await expect.poll(() => entierDansLeCadre(signaler)).toBe(true);
    await signaler.tap();
    const poser = cadre.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 20000 });
    await expect.poll(() => entierDansLeCadre(poser)).toBe(true);
    // L'adresse lue reste avec le bouton, au bas du tiroir (le titre de l'étape peut passer dessous)
    await expect.poll(() => entierDansLeCadre(cadre.getByText('1 Place Bellecour, 69002 Lyon', { exact: true }))).toBe(true);
    await poser.tap();
    await expect.poll(() => entierDansLeCadre(cadre.getByRole('heading', { name: 'Que se passe-t-il ?' }))).toBe(true);
  });

});
