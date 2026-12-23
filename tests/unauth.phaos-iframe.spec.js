// @ts-check
// Tests E2E du SSO Phaos (carte-src/src/lib/phaos.js) - comportement en iframe et en navigation directe.
//
// Couverture :
//   - Navigation directe (hors iframe) : rien n'écoute Phaos, carte chargée normalement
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


// ─────────────────────────────────────────────────────────
// 0.4.1 - Navigation directe (hors iframe)
// ─────────────────────────────────────────────────────────
test.describe('0.4.1 - SSO Phaos : navigation directe (no-op)', () => {

  test('0.4.1.1 - Carte chargée normalement sans blocage par le SSO Phaos', async ({ page }) => {
    // En navigation directe : window.self === window.top → rien n'écoute Phaos
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await waitForMapBoot(page);

    // Pas d'erreur console liée à PhaosAuth
    const phaosErrors = errors.filter(e => e.includes('PhaosAuth'));
    expect(phaosErrors).toHaveLength(0);
  });

  test('0.4.1.2 - Hors cadre, la carte n\'écoute pas Phaos', async ({ page }) => {
    const logs = [];
    page.on('console', (msg) => logs.push(msg.text()));
    await waitForMapBoot(page);
    expect(logs.filter((l) => l.includes('[PhaosAuth]'))).toEqual([]);
  });

});

// ─────────────────────────────────────────────────────────
// 0.4.2 - Mode iframe avec token invalide (résilience)
// ─────────────────────────────────────────────────────────
test.describe('0.4.2 - SSO Phaos : iframe + token invalide → résilience', () => {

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

  test('0.4.2.3 - La carte reconnaît Phaos à l\'origine de son message', async ({ page }) => {
    const logs = [];
    page.on('console', (msg) => logs.push(msg.text()));
    await page.goto('/tests/fixtures/phaos-host.html', { waitUntil: 'domcontentloaded' });
    // L'hôte d'essai envoie son jeton depuis une origine de PHAOS_ORIGINS
    await expect.poll(() => logs.some((l) => l.includes('[PhaosAuth] ID_TOKEN reçu depuis http://localhost:3001')), { timeout: 30000 }).toBe(true);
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

// ─────────────────────────────────────────────────────────
// 0.4.3 - Intégrée au site d'une commune : un bloc de sa page
// ─────────────────────────────────────────────────────────

/** La page d'une commune qui intègre `chemin` dans un cadre de 600 pixels (fixture commune-hote.html, sur une autre origine que la carte), la carte chargée et le cadre au milieu de l'écran. */
async function ouvrirHote(page, baseURL, chemin, hote = '/tests/fixtures/commune-hote.html') {
  const { port } = new URL(baseURL);
  await page.goto(`http://127.0.0.1:${port}${hote}?src=${encodeURIComponent(chemin)}`, { waitUntil: 'domcontentloaded' });
  const cadre = page.frameLocator('#cadre, #map-frame');
  await expect(cadre.getByRole('navigation', { name: 'Modules de la carte' })).toBeVisible({ timeout: 30000 });
  const carte = cadre.getByRole('region', { name: 'Carte', exact: true });
  // Chargée, et arrivée sur la ville : son premier vol fini, elle ne bouge plus
  await expect.poll(() => carte.evaluate((el) => new Promise((fait) => {
    const m = el.__carte;
    if (!m?.loaded() || m.isMoving()) return fait(false);
    const zoom = m.getZoom();
    setTimeout(() => fait(!m.isMoving() && m.getZoom() === zoom), 400);
  })), { timeout: 20000 }).toBe(true);
  const element = page.locator('#cadre, #map-frame');
  await element.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  return { cadre, carte, boite: await element.boundingBox() };
}

/** Quelques crans de molette au point donné, puis le temps que la page et la carte s'arrêtent. */
async function molette(page, x, y, crans = 5) {
  await page.mouse.move(x, y);
  for (let i = 0; i < crans; i++) await page.mouse.wheel(0, 240);
  await page.waitForTimeout(800);
}

test.describe('0.4.3 - Intégrée au site d\'une commune, la carte défile avec la page', () => {

  test('0.4.3.1 - RÉGRESSION : la molette sur la carte fait défiler la page de la commune, sans zoomer', async ({ page, baseURL }) => {
    const { carte, boite } = await ouvrirHote(page, baseURL, '/ville/metropole-lyon/carte');
    const avant = { page: await page.evaluate(() => scrollY), zoom: await carte.evaluate((el) => el.__carte.getZoom()) };
    await molette(page, boite.x + boite.width - 160, boite.y + boite.height / 2);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(avant.page + 200);
    expect(await carte.evaluate((el) => el.__carte.getZoom())).toBeCloseTo(avant.zoom, 2);
  });

  test('0.4.3.2 - RÉGRESSION : une liste arrivée au bout laisse la molette à la page de la commune', async ({ page, baseURL }) => {
    const { cadre, boite } = await ouvrirHote(page, baseURL, '/ville/metropole-lyon/carte');
    const liste = cadre.getByLabel('Panneau de la carte').locator('.defilement').first();
    await expect(liste.locator('ul > li > button').first()).toBeVisible({ timeout: 20000 });
    await liste.evaluate((el) => { el.scrollTop = el.scrollHeight; });
    const avant = await page.evaluate(() => scrollY);
    const panneau = await cadre.getByLabel('Panneau de la carte').boundingBox();
    await molette(page, panneau.x + panneau.width / 2, Math.min(panneau.y + panneau.height, boite.y + boite.height) - 80);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(avant + 200);
  });

  test('0.4.3.4 - RÉGRESSION : Partager copie l\'adresse même quand le cadre refuse le presse-papiers, et la montre quand rien ne copie', async ({ page, baseURL, context }) => {
    // Le cadre n'a pas allow="clipboard-write" : le navigateur refuse son presse-papiers
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const { cadre } = await ouvrirHote(page, baseURL, '/ville/metropole-lyon/carte');
    await cadre.getByLabel('Panneau de la carte').locator('ul > li > button').first().click();
    await cadre.getByRole('button', { name: 'Partager' }).click();
    await expect(cadre.locator('[data-sonner-toast]')).toContainText('Adresse copiée');
    const adresse = await page.frames().find((f) => f.url().includes('projet='))?.evaluate(() => location.href);
    expect(adresse).toMatch(/\/ville\/metropole-lyon\/carte\?projet=\d+/);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(adresse);

    // Aucune copie possible : l'écran le dit et montre l'adresse, jusqu'à ce qu'on le ferme
    await page.addInitScript(() => { document.execCommand = () => false; });
    await page.reload();
    await cadre.getByLabel('Panneau de la carte').locator('ul > li > button').first().click();
    await cadre.getByRole('button', { name: 'Partager' }).click();
    const avis = cadre.locator('[data-sonner-toast]').filter({ hasText: 'L\'adresse n\'a pas pu être copiée' });
    await expect(avis).toContainText(/\/ville\/metropole-lyon\/carte\?projet=\d+/);
    await avis.getByRole('button', { name: 'Fermer' }).click();
    await expect(avis).toHaveCount(0);
  });

  test('0.4.3.3 - Dans le cadre de Phaos, la carte reste une application : la molette la zoome, la page ne bouge pas', async ({ page, baseURL }) => {
    // Phaos masque son adresse (referrer vide) : la carte s'y reconnaît dans son cadre (0.4.2.4)
    const { cadre, carte, boite } = await ouvrirHote(page, baseURL, '/ville/metropole-lyon/carte', '/tests/fixtures/phaos-host-noreferrer.html');
    const avant = { page: await page.evaluate(() => scrollY), zoom: await carte.evaluate((el) => el.__carte.getZoom()) };
    await molette(page, boite.x + boite.width - 160, boite.y + boite.height / 2);
    expect(await page.evaluate(() => scrollY)).toBe(avant.page);
    expect(await carte.evaluate((el) => el.__carte.getZoom())).toBeLessThan(avant.zoom - 0.2);
    expect(await cadre.locator('html').evaluate((el) => getComputedStyle(el).overscrollBehaviorY)).toBe('none');
  });

});
