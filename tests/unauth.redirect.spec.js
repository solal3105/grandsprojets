// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

test.describe('0.1 - Redirection non-authentifié', () => {

  test('0.1.1 - /admin/ sans session → redirect /login/', async ({ page }) => {
    await page.goto('/admin/', { waitUntil: 'commit' });
    await page.waitForURL('**/login/**', { timeout: 15000 });
    const url = page.url();
    expect(url).toContain('/login/');
    expect(url).toContain('redirect=');
  });

  /** Vague 2 (compte, n° 2) : la page demandée était perdue, l'adresse de retour valait toujours /admin/. */
  test('0.1.2 - /admin/categories/ sans session → redirect /login/, la page demandée en adresse de retour', async ({ page }) => {
    await page.goto('/admin/categories/?espace=besancon', { waitUntil: 'commit' });
    await page.waitForURL('**/login/**', { timeout: 30000 });
    const url = new URL(page.url());
    expect(url.pathname).toBe('/login/');
    expect(url.searchParams.get('redirect')).toBe('/admin/categories/?espace=besancon');
  });

  test('0.1.3 - Session invalide → redirect /login/', async ({ page }) => {
    // Écrire un token invalide dans localStorage
    await page.goto('/login/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      localStorage.setItem('grandsprojets-auth', 'corrupted-token');
    });
    // Naviguer vers /admin/ avec ce token corrompu
    await page.goto('/admin/', { waitUntil: 'commit' });
    await page.waitForURL('**/login/**', { timeout: 15000 });
    expect(page.url()).toContain('/login/');
  });

});
