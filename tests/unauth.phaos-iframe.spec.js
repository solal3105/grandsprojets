// @ts-check
// Tests E2E du module phaos-auth.js - comportement en iframe et en navigation directe.
//
// Couverture :
//   - Navigation directe (hors iframe) : PhaosAuth n'écoute rien, carte chargée normalement
//   - Mode iframe avec postMessage token invalide : échange échoué, la carte se charge quand même
//
// Non testé en E2E (voir phaos-integration.md) :
//   - Flow renouvellement TOKEN_EXPIRED → ID_TOKEN (nécessite un vrai token Azure)
//   - Session active après échange réussi (nécessite un vrai token Azure)
//
// Section : 0.4 - SSO Phaos / Module iframe

import { test, expect } from './fixtures/mapbox-simule.js';

// ── Helpers ──────────────────────────────────────────────────────────────────

/** La carte chargée en navigation directe : ses modules et son fond. */
async function waitForMapBoot(page) {
  await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('navigation', { name: 'Modules de la carte' })).toBeVisible({ timeout: 20000 });
}

/** La carte visible dans l'iframe embarquée : elle n'attend jamais la session. */
async function waitForIframeBoot(frame) {
  await expect(frame.getByRole('navigation', { name: 'Modules de la carte' })).toBeVisible({ timeout: 30000 });
  await expect(frame.getByRole('region', { name: 'Carte', exact: true })).toBeAttached({ timeout: 10000 });
}

/** PhaosAuth de la carte embarquée, lu depuis la page hôte. */
const phaosDuCadre = (page) => page.evaluate(() => {
  try {
    const p = document.querySelector('#map-frame')?.contentWindow?.PhaosAuth;
    return p ? { isHost: p.isHost() } : null;
  } catch { return null; }
});

// ─────────────────────────────────────────────────────────
// 0.4.1 - Navigation directe (hors iframe)
// ─────────────────────────────────────────────────────────
test.describe('0.4.1 - PhaosAuth : navigation directe (no-op)', () => {

  test('0.4.1.1 - Carte chargée normalement sans blocage phaos-auth', async ({ page }) => {
    // En navigation directe : window.self === window.top → PhaosAuth n'écoute rien
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await waitForMapBoot(page);

    // Pas d'erreur console liée à PhaosAuth
    const phaosErrors = errors.filter(e => e.includes('PhaosAuth'));
    expect(phaosErrors).toHaveLength(0);
  });

  test('0.4.1.2 - window.PhaosAuth exposé, et la carte ne se croit pas dans Phaos', async ({ page }) => {
    await waitForMapBoot(page);
    await page.waitForFunction(() => typeof window.PhaosAuth?.isHost === 'function', null, { timeout: 10000 });
    expect(await page.evaluate(() => window.PhaosAuth.isHost())).toBe(false);
  });

});

// ─────────────────────────────────────────────────────────
// 0.4.2 - Mode iframe avec token invalide (résilience)
// ─────────────────────────────────────────────────────────
test.describe('0.4.2 - PhaosAuth : iframe + token invalide → résilience', () => {

  test('0.4.2.1 - Carte chargée en mode iframe même si échange token échoue', async ({ page }) => {
    // La fixture phaos-host.html simule l'app Phaos :
    //   - Embarque la carte dans une iframe
    //   - Envoie un faux ID_TOKEN via postMessage (origin localhost:3001)
    //   - Le token est invalide → /api/auth/token retourne 400
    //   - la carte ne l'attend jamais : elle se charge hors session
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.goto('/tests/fixtures/phaos-host.html', { waitUntil: 'domcontentloaded' });

    const frame = page.frameLocator('#map-frame');
    await waitForIframeBoot(frame);

    // Pas d'erreur critique (erreurs WebGL/Mapbox en headless sont normales)
    const criticalErrors = errors.filter(e =>
      !e.includes('WebGL') &&
      !e.includes('mapboxgl') &&
      !e.includes('Failed to initialize WebGL')
    );
    expect(criticalErrors).toHaveLength(0);
  });

  test('0.4.2.2 - Aucun chargement infini après échec de l\'échange du jeton', async ({ page }) => {
    await page.goto('/tests/fixtures/phaos-host.html', { waitUntil: 'domcontentloaded' });
    const frame = page.frameLocator('#map-frame');
    await waitForIframeBoot(frame);
    // La liste des projets arrive : rien n'attend la session refusée
    await expect(frame.getByLabel('Panneau de la carte').locator('ul > li > button').first()).toBeVisible({ timeout: 20000 });
    await expect(frame.locator('[aria-busy="true"]')).toHaveCount(0);
  });

  test('0.4.2.3 - window.PhaosAuth reconnaît Phaos à l\'origine de son message', async ({ page }) => {
    await page.goto('/tests/fixtures/phaos-host.html', { waitUntil: 'domcontentloaded' });
    // L'hôte d'essai envoie son jeton depuis une origine de PHAOS_ORIGINS
    await expect.poll(() => phaosDuCadre(page), { timeout: 30000 }).toEqual({ isHost: true });
  });

  test('0.4.2.4 - Mode iframe détecté même avec document.referrer vide (régression Phaos QA/prod)', async ({ page }) => {
    // Régression : en prod, Phaos applique une Referrer-Policy stricte → document.referrer
    // est "" dans l'iframe. L'ancienne détection (PHAOS_ORIGINS.includes(referrer)) renvoyait
    // alors false → module no-op → le postMessage ID_TOKEN n'était jamais écouté → SSO cassé.
    // La détection ne doit plus dépendre du referrer : la sécurité vient de event.origin.
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));

    await page.goto('/tests/fixtures/phaos-host-noreferrer.html', { waitUntil: 'domcontentloaded' });

    const frame = page.frameLocator('#map-frame');
    await waitForIframeBoot(frame);

    // Précondition : le referrer est bien vide dans l'iframe (sinon le test ne prouve rien)
    const childFrame = page.frames().find(f => f.url().includes('/ville/metropole-lyon/carte'));
    const referrer = await childFrame?.evaluate(() => document.referrer);
    expect(referrer).toBe('');

    // Malgré le referrer vide, le listener postMessage doit être actif et avoir reçu le token.
    // (avec l'ancien code, aucun log "[PhaosAuth] …" n'apparaissait car le module était no-op)
    await expect
      .poll(() => logs.some(l => l.includes('[PhaosAuth] ID_TOKEN reçu')), { timeout: 15000 })
      .toBe(true);
  });

});
