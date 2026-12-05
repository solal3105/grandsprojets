// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, ecrits, messages } from './fixtures/administration-simulee.js';

/**
 * 20.6 - Administration en Vue : Structure
 *
 * Nom, logos, boutons de la carte, espaces du sélecteur, fond et couleur, sur
 * la base simulée (tests/fixtures/administration-simulee.js).
 */

const SVG = { name: 'icone.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#14AE5C"/></svg>') };
const TEXTE = { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('pas une image') };

const barre = (page) => page.getByText('Modifications non enregistrées');
const enregistrer = (page) => page.getByRole('button', { name: 'Enregistrer les modifications' }).click();
const nom = (page) => page.getByLabel('Nom de l\'espace');
const champErreur = (page, texte) => page.locator('[data-slot="field-error"]').filter({ hasText: texte });

/** La dernière écriture de la structure, une fois qu'il y en a `n`. */
async function derniereEcriture(page, n) {
  await expect.poll(async () => (await ecrits(page, 'update', 'city_branding')).length).toBe(n);
  const [, , egalites, corps] = (await ecrits(page, 'update', 'city_branding')).at(-1);
  expect(egalites).toEqual({ ville: 'ville-exemple' });
  return corps;
}

test.describe('20.6 - Structure', () => {

  test('20.6.1 - Lecture de la structure de l\'espace', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await expect(nom(page)).toHaveValue('Ville exemple');
    await expect(page.locator('img[alt="Logo de l\'espace sur fond clair"]')).toBeVisible();
    await expect(page.locator('img[alt="Logo de l\'espace sur fond sombre"]')).toBeVisible();
    await expect(page.locator('#st-enabled-cities li')).toHaveCount(2);
    await expect(page.locator('#st-enabled-cities').getByText('Agglomération exemple')).toBeVisible();
    await expect(barre(page)).toHaveCount(0);
    await expect(page.locator('#st-map-link')).toHaveAttribute('href', /\/ville\/ville-exemple\/carte$/);
  });

  test('20.6.2 - Annuler rétablit, retirer puis garder un logo ne laisse rien à enregistrer', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await nom(page).fill('Autre nom');
    await expect(barre(page)).toBeVisible();
    await page.getByRole('button', { name: 'Annuler les modifications' }).click();
    await expect(nom(page)).toHaveValue('Ville exemple');
    await expect(barre(page)).toHaveCount(0);

    await page.locator('#st-sect-logos figure').nth(1).getByRole('button', { name: 'Retirer' }).click();
    await expect(page.getByText('L\'image actuelle sera retirée à l\'enregistrement.')).toBeVisible();
    await expect(barre(page)).toBeVisible();
    await page.getByRole('button', { name: 'La garder' }).click();
    await expect(barre(page)).toHaveCount(0);
  });

  test('20.6.3 - Nouveau logo et nouveau nom : enregistrés, repris par le menu', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await page.locator('#st-logo').setInputFiles(TEXTE);
    await expect(messages(page).filter({ hasText: 'L\'image doit être un fichier PNG, SVG, WebP ou JPG.' })).toBeVisible();

    await page.locator('#st-logo').setInputFiles(SVG);
    await expect(page.getByText('icone.svg')).toBeVisible();
    await nom(page).fill('Ville modèle');
    await enregistrer(page);
    await expect(messages(page).filter({ hasText: 'Structure enregistrée.' })).toBeVisible();
    const d = await derniereEcriture(page, 1);
    expect(d.brand_name).toBe('Ville modèle');
    expect(d.logo_url).toMatch(/^https:\/\/wqqsuybmyqemhojsamgq\.supabase\.co\/storage\/v1\/object\/public\/uploads\/branding\/ville-exemple\/logo-\d+\.\w+$/);
    expect(d.dark_logo_url).toBe('/img/logos/square_white-4.png');
    // Les boutons gardent leur ordre, et celui que le catalogue ne connaît pas reste
    expect(d.enabled_toggles).toEqual(['filters', 'basemap', 'theme', 'search', 'location', 'city', 'info', 'contribute']);
    expect(d.enabled_cities).toEqual(['ville-exemple', 'agglo-exemple']);
    expect(d.primary_color).toBe('#1B5FA8');
    await expect(barre(page)).toHaveCount(0);
    await expect(page.locator('[data-sidebar="sidebar"]').getByText('Ville modèle').first()).toBeVisible();
  });

  test('20.6.4 - Espaces du sélecteur : code inconnu, doublon, liste vide refusés', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    const champ = page.getByLabel('Ajouter un espace');
    await champ.fill('inconnu');
    await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await expect(champErreur(page, 'Aucun espace ne porte le code « inconnu ».')).toBeVisible();
    await champ.fill('Agglo-Exemple');
    await champ.press('Enter');
    await expect(champErreur(page, 'Cet espace est déjà dans la liste.')).toBeVisible();
    await champ.fill('besancon');
    await champ.press('Enter');
    await expect(page.locator('#st-enabled-cities').getByText('Besançon')).toBeVisible();
    await expect(champ).toHaveValue('');

    for (const espace of ['Ville exemple', 'Agglomération exemple', 'Besançon']) {
      await page.getByRole('button', { name: `Retirer ${espace} du sélecteur` }).click();
    }
    await enregistrer(page);
    await expect(champErreur(page, 'Ajoutez au moins un espace, ou masquez le sélecteur d\'espace.')).toBeVisible();
    expect(await ecrits(page, 'update', 'city_branding')).toHaveLength(0);

    // Masquer le sélecteur vide sa liste
    await page.locator('#st-toggle-city').click();
    await expect(page.getByLabel('Ajouter un espace')).toHaveCount(0);
    await enregistrer(page);
    const d = await derniereEcriture(page, 1);
    expect(d.enabled_toggles).not.toContain('city');
    expect(d.enabled_cities).toBeNull();
  });

  test('20.6.5 - Fond de carte et couleur', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await page.locator('#st-basemap').click();
    await page.getByRole('option', { name: 'Crépuscule' }).click();
    await page.locator('#st-color-picker').fill('#f5e663');
    await expect(page.locator('#st-color-warning')).toBeVisible();
    await enregistrer(page);
    let d = await derniereEcriture(page, 1);
    expect(d.default_basemap).toBe('mapbox-sombre');
    expect(d.primary_color).toBe('#F5E663');
    await expect(barre(page)).toHaveCount(0);

    await page.locator('#st-basemap').click();
    await page.getByRole('option', { name: 'Celui de la plateforme (Couleur)' }).click();
    await page.locator('#st-color-picker').fill('#1b5fa8');
    await expect(page.locator('#st-color-warning')).toHaveCount(0);
    await enregistrer(page);
    d = await derniereEcriture(page, 2);
    expect(d.default_basemap).toBeNull();
  });

  test('20.6.6 - Un refus de la base est dit, la nouvelle tentative n\'envoie l\'image qu\'une fois', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await page.locator('#st-favicon').setInputFiles(SVG);
    await page.evaluate(() => { window.__stRefus = true; });
    await enregistrer(page);
    await expect(messages(page).filter({ hasText: 'La structure n\'a pas été enregistrée : new row violates row-level security policy' })).toBeVisible();
    await expect(barre(page)).toBeVisible();

    await page.evaluate(() => { window.__stRefus = false; });
    await enregistrer(page);
    const d = await derniereEcriture(page, 2);
    expect(d.favicon_url).toMatch(/\/uploads\/branding\/ville-exemple\/favicon-\d+\.svg$/);
    const depots = (await ecrits(page, 'depot', 'uploads')).filter((l) => l[2].startsWith('branding/ville-exemple/favicon-'));
    expect(depots).toEqual([['depot', 'uploads', d.favicon_url.split('/uploads/')[1], 'image/svg+xml']]);
  });

  test('20.6.7 - Lecture en échec, puis Réessayer', async ({ page }) => {
    await page.addInitScript(() => { window.__stEnPanne = true; });
    await ouvrirAdministration(page, '/admin/structure/');
    await expect(page.getByText('La structure ne s\'est pas chargée')).toBeVisible();
    await expect(nom(page)).toHaveCount(0);
    await page.evaluate(() => { window.__stEnPanne = false; });
    await page.getByRole('button', { name: 'Réessayer' }).click();
    await expect(nom(page)).toHaveValue('Ville exemple');
  });

  test('20.6.8 - Catalogue de boutons illisible : les boutons de l\'espace sont gardés tels quels', async ({ page }) => {
    await page.addInitScript(() => { window.__stSansBoutons = true; });
    await ouvrirAdministration(page, '/admin/structure/');
    await expect(page.getByText('La liste des boutons ne s\'est pas chargée.')).toBeVisible();
    await nom(page).fill('Ville modèle');
    await enregistrer(page);
    const d = await derniereEcriture(page, 1);
    expect(d.enabled_toggles).toEqual(['filters', 'basemap', 'theme', 'search', 'location', 'city', 'info', 'contribute']);
  });
});
