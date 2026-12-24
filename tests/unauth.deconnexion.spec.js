// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * La déconnexion, à l'adresse /logout/ : la session se ferme puis la personne
 * revient sur le site. Si le serveur ne répond pas, la session se ferme quand
 * même sur cet appareil, et la page dit qu'elle reste peut-être ouverte ailleurs.
 *
 * Section : 0.104 - Déconnexion
 */
test.describe('0.104 - Déconnexion', () => {
  test('0.104.1 - La session fermée, la page ramène au site', async ({ page }) => {
    await page.goto('/logout/', { waitUntil: 'domcontentloaded' });
    await page.waitForURL((url) => url.pathname === '/', { timeout: 15000 });
  });

  /**
   * Vague 2 (compte, n° 4 et 5) : quand le serveur ne répondait pas, la session
   * restait ouverte sur le PC partagé, et « Réessayer » échouait de même.
   */
  test('0.104.2 - Le serveur ne répond pas : la session se ferme sur cet appareil, et la page le dit', async ({ page }) => {
    // Une session ouverte, gardée là où le client la cherche, et un serveur de connexion injoignable
    await page.addInitScript(() => { if (!sessionStorage.getItem('pose')) { sessionStorage.setItem('pose', '1'); localStorage.setItem('grandsprojets-auth', JSON.stringify({
      access_token: 'jeton-factice', refresh_token: 'renouvellement-factice', token_type: 'bearer',
      expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id: 'moi', aud: 'authenticated', role: 'authenticated', email: 'agent@ville-exemple.fr' },
    })); } });
    await page.route('**/auth/v1/logout**', (route) => route.abort());
    await page.goto('/logout/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Session fermée sur cet appareil' })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('votre session reste peut-être ouverte sur vos autres appareils')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Réessayer' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Retour au site' })).toHaveAttribute('href', '/');
    expect(await page.evaluate(() => localStorage.getItem('grandsprojets-auth'))).toBeNull();
  });
});
