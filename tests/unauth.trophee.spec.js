// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * Le Trophée idealCO d'Open Projets Chantiers sur le site vitrine
 *
 * Ce que ces tests garantissent :
 *  - chaque page du site porte le bandeau d'encre du prix en tête, au-dessus
 *    du menu, qui mène à la bannière de la page Chantiers, et qui glisse hors
 *    de l'écran dès qu'on fait défiler la page ;
 *  - l'accueil annonce le prix au-dessus de son titre, sans retirer l'UGAP,
 *    et montre sa bannière juste sous l'ouverture, avec le bloc de marque et
 *    la statuette d'idealCO et le logo de la Communauté de communes ;
 *  - le pied de page de toutes les pages mène à la page du projet primé.
 */

const DOSSIER = 'https://trophees.idealco.fr/projet-2026/chantiers-de-voirie-un-seul-dossier-pour-7-communes/';

test.describe('0.115 Site - le Trophée idealCO', () => {
  test('0.115.1 le bandeau du prix est en tête de chaque page et mène à la bannière de Chantiers', async ({ page }) => {
    for (const adresse of ['/', '/tarification', '/a-propos']) {
      await page.goto(adresse);
      const bandeau = page.getByRole('banner').getByRole('link', { name: /lauréat des Trophées idealCO 2026/ });
      await expect(bandeau).toBeVisible();
      await expect(bandeau).toHaveAttribute('href', '/chantiers#trophee-idealco');
    }
    await page.getByRole('banner').getByRole('link', { name: /lauréat des Trophées idealCO 2026/ }).click();
    await expect(page).toHaveURL(/\/chantiers#trophee-idealco$/);
    await expect(page.locator('#trophee-idealco')).toBeInViewport();
  });

  test('0.115.2 le bandeau glisse hors de l\'écran quand on fait défiler la page, et revient en haut', async ({ page }) => {
    await page.goto('/');
    const bandeau = page.getByRole('banner').getByRole('link', { name: /lauréat des Trophées idealCO 2026/ });
    await expect(bandeau).toBeInViewport();
    await page.mouse.wheel(0, 800);
    await expect(bandeau).not.toBeInViewport();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Open Projets, accueil' })).toBeInViewport();
    await page.mouse.wheel(0, -2000);
    await expect(bandeau).toBeInViewport();
  });

  test('0.115.3 l\'accueil annonce le prix et l\'UGAP au-dessus du titre, puis montre la bannière', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Lauréat des Trophées idealCO 2026, Open Projets Chantiers' })).toHaveAttribute('href', '#trophee-idealco');
    await expect(main.getByRole('link', { name: /Au catalogue de l'UGAP/ })).toHaveAttribute('href', '#achat-public');

    const banniere = page.locator('#trophee-idealco');
    await expect(banniere.getByRole('heading', { level: 2 })).toHaveText(/Open Projets Chantiers,\s*Lauréat\s*2026\s*des Trophées idealCO/);
    await expect(banniere.getByRole('img', { name: 'Les Trophées idealCO, des héros territoriaux' })).toBeVisible();
    await expect(banniere.getByRole('img', { name: 'La statuette des Trophées idealCO' })).toBeVisible();
    await expect(banniere.getByRole('img', { name: "la Communauté de communes du Pays de l'Ozon" })).toBeVisible();
    for (const img of await banniere.getByRole('img').all()) {
      await img.scrollIntoViewIfNeeded();
      expect(await img.evaluate((el) => /** @type {HTMLImageElement} */ (el).naturalWidth)).toBeGreaterThan(0);
    }
    await expect(banniere.getByRole('link', { name: /Lire le dossier primé/ })).toHaveAttribute('href', DOSSIER);
    await expect(banniere.getByRole('link', { name: 'Découvrir Chantiers' })).toHaveAttribute('href', '/chantiers');
  });

  test('0.115.4 le pied de page mène à la page du projet primé', async ({ page }) => {
    await page.goto('/tarification');
    const lien = page.getByRole('contentinfo').getByRole('link', { name: /Lauréat des Trophées idealCO 2026/ });
    await expect(lien).toHaveAttribute('href', DOSSIER);
    await expect(lien).toHaveAttribute('target', '_blank');
  });
});
