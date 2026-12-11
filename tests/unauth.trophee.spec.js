// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * Le Trophée idealCO d'Open Projets Chantiers sur le site vitrine
 *
 * Ce que ces tests garantissent :
 *  - l'accueil montre la bannière du prix juste sous son ouverture, avec le
 *    bloc de marque d'idealCO, le trophée en verre en 3D qui pivote et le logo de la Communauté de
 *    communes, et garde l'UGAP seule au-dessus de son titre ;
 *  - la bannière n'est qu'une fois sur le site : la page Chantiers ne la
 *    répète pas ;
 *  - le pied de page de toutes les pages mène à la page du projet primé.
 */

const DOSSIER = 'https://trophees.idealco.fr/projet-2026/chantiers-de-voirie-un-seul-dossier-pour-7-communes/';

test.describe('0.115 Site - le Trophée idealCO', () => {
  test('0.115.1 l\'accueil montre la bannière du prix sous son ouverture, l\'UGAP seule au-dessus du titre', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: /Au catalogue de l'UGAP/ })).toHaveAttribute('href', '#achat-public');
    await expect(page.getByRole('banner').getByText(/idealCO/)).toHaveCount(0);

    const banniere = page.locator('#trophee-idealco');
    await expect(banniere.getByRole('heading', { level: 2 })).toHaveText(/Open Projets Chantiers,\s*Lauréat\s*2026\s*des Trophées idealCO/);
    await expect(banniere.getByRole('img', { name: 'Les Trophées idealCO, des héros territoriaux' })).toBeVisible();
    const trophee = banniere.getByRole('img', { name: /Le trophée en verre des Trophées idealCO/ });
    await expect(trophee).toBeVisible();
    // le trophée en 3D ne se charge qu'une fois la bannière approchée, puis remplace son image fixe
    await trophee.scrollIntoViewIfNeeded();
    const toile = trophee.locator('canvas');
    await expect(toile).toHaveClass(/opacity-100/, { timeout: 20000 });
    expect(await toile.evaluate((el) => /** @type {HTMLCanvasElement} */ (el).width)).toBeGreaterThan(0);
    await expect(banniere.getByRole('img', { name: "la Communauté de communes du Pays de l'Ozon" })).toBeVisible();
    for (const img of await banniere.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      expect(await img.evaluate((el) => /** @type {HTMLImageElement} */ (el).naturalWidth)).toBeGreaterThan(0);
    }
    await expect(banniere.getByRole('link', { name: /Lire le dossier primé/ })).toHaveAttribute('href', DOSSIER);
    await expect(banniere.getByRole('link', { name: 'Découvrir Chantiers' })).toHaveAttribute('href', '/chantiers');
  });

  test('0.115.2 la page Chantiers ne répète pas la bannière', async ({ page }) => {
    await page.goto('/chantiers');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#trophee-idealco')).toHaveCount(0);
  });

  test('0.115.3 le pied de page mène à la page du projet primé', async ({ page }) => {
    await page.goto('/tarification');
    const lien = page.getByRole('contentinfo').getByRole('link', { name: /Lauréat des Trophées idealCO 2026/ });
    await expect(lien).toHaveAttribute('href', DOSSIER);
    await expect(lien).toHaveAttribute('target', '_blank');
  });
});
