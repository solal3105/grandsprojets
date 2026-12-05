// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * La déconnexion, à l'adresse /logout/ : la session se ferme puis la personne
 * revient sur le site ; si elle n'a pas pu se fermer, la page le dit et
 * propose de réessayer.
 *
 * Section : 0.104 - Déconnexion
 */
test.describe('0.104 - Déconnexion', () => {
  test('0.104.1 - La session fermée, la page ramène au site', async ({ page }) => {
    await page.goto('/logout/', { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/', { timeout: 15000 });
  });

  test('0.104.2 - Sans client de session, la page le dit et propose de réessayer', async ({ page }) => {
    await page.route('**/supabase.min.js', (route) => route.abort());
    await page.goto('/logout/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: "La déconnexion n'a pas abouti" })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: 'Réessayer' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Retour au site' })).toHaveAttribute('href', '/');
  });
});
