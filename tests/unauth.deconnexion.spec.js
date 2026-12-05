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

  test('0.104.2 - Une session que le serveur ne ferme pas : la page le dit et propose de réessayer', async ({ page }) => {
    // Une session ouverte, gardée là où le client la cherche, et un serveur de connexion injoignable
    await page.addInitScript(() => localStorage.setItem('grandsprojets-auth', JSON.stringify({
      access_token: 'jeton-factice', refresh_token: 'renouvellement-factice', token_type: 'bearer',
      expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id: 'moi', aud: 'authenticated', role: 'authenticated', email: 'agent@ville-exemple.fr' },
    })));
    await page.route('**/auth/v1/logout**', (route) => route.abort());
    await page.goto('/logout/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: "La déconnexion n'a pas abouti" })).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: 'Réessayer' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Retour au site' })).toHaveAttribute('href', '/');
  });
});
