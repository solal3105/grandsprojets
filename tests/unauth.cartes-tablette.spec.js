// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * L'écran du stand sur une tablette (/cartes/?kiosk=1, PageStand.vue) : sur
 * six formats, de 800 × 480 à 1920 × 1080, dont deux en portrait, chaque
 * scène reste entre l'en-tête et la barre du bas, les boutons se touchent
 * (44 px au moins, rien par-dessus), le texte de la porte de saisie tient en
 * entier ; puis le thème, la saisie et le plein écran.
 *
 * Section : 0.39 - Les cartes des communes sur la tablette
 */

test.use({ hasTouch: true, contextOptions: { reducedMotion: 'reduce' } });

async function ouvrirStand(page, viewport) {
  await page.setViewportSize(viewport);
  // Les vues aériennes n'influencent pas les dimensions des contrôles
  await page.route('**/data.geopf.fr/**', (route) => route.fulfill({
    contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><path fill="#345" d="M0 0h10v10H0z"/></svg>',
  }));
  await page.goto('/cartes/?kiosk=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__cartes && window.__cartes.vitrine().length > 0);
  await page.evaluate(async () => {
    window.__cartes.arreter();
    await document.fonts.ready;
  });
}

for (const [width, height] of [[800, 480], [960, 600], [1280, 800], [600, 960], [800, 1280], [1920, 1080]]) {
  test(`0.39.1 - Le stand garde ses zones accessibles à ${width} x ${height}`, async ({ page }, testInfo) => {
    await ouvrirStand(page, { width, height });
    // La commune de la vitrine au nom le plus long : le cas le plus serré
    const nomLong = await page.evaluate(() => {
      const brut = document.getElementById('cartes-catalogue')?.textContent || '';
      const vitrine = new Set(window.__cartes.vitrine());
      try {
        return JSON.parse(brut).villes.filter((v) => vitrine.has(v.slug)).sort((a, b) => b.nom.length - a.nom.length)[0]?.slug;
      } catch {
        return window.__cartes.vitrine()[0];
      }
    });
    for (const [type, slug] of [['accueil'], ['ville'], ['ville', nomLong], ['comment']]) {
      await page.evaluate(({ type, slug }) => window.__cartes.montrer(type, slug), { type, slug });
      await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene', type);
      if (slug) await expect(page.locator('[data-scene]')).toHaveAttribute('aria-label', /.+/);
      // Les images des tirages et le texte sont posés
      await page.waitForFunction(() => [...document.querySelectorAll('[data-scene] img')].every((i) => i.complete));
      const mesure = await page.evaluate(() => {
        const boite = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
        const entete = document.querySelector('header');
        const porte = [...document.querySelectorAll('button[aria-haspopup="dialog"]')].find((b) => b.textContent.includes('Tapez le nom'));
        const bas = porte.closest('[data-ciel-evite]');
        const texte = [...porte.querySelectorAll('span')].find((s) => s.textContent.trim() === 'Tapez le nom de votre commune');
        const boutons = [...entete.querySelectorAll('button'), ...bas.querySelectorAll('button')].map((b) => {
          const r = boite(b);
          return { nom: b.getAttribute('aria-label') || b.textContent.trim(), ...r,
            touchable: b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) };
        });
        const contenu = [...document.querySelectorAll('[data-scene] :is(h1, h2, h3, p, dl, ol, button)')]
          .filter((el) => el.getBoundingClientRect().width > 0)
          .map((el) => ({ quoi: el.tagName + ' ' + el.textContent.trim().slice(0, 30), ...boite(el) }));
        return {
          entete: boite(entete), bas: boite(bas), boutons, contenu,
          texteEntier: texte.scrollWidth <= texte.clientWidth + 1,
        };
      });
      if ([960, 600].includes(width)) await page.screenshot({ path: testInfo.outputPath(`stand-${type}${slug ? '-nom-long' : ''}-${width}.png`) });
      for (const b of mesure.boutons) {
        expect.soft(b.touchable, `${type} : « ${b.nom} » se touche`).toBe(true);
        expect.soft(b.width, `${type} : « ${b.nom} » assez large`).toBeGreaterThanOrEqual(44);
        expect.soft(b.height, `${type} : « ${b.nom} » assez haut`).toBeGreaterThanOrEqual(44);
      }
      expect.soft(mesure.texteEntier, `${type} : le texte de la porte tient en entier`).toBe(true);
      expect.soft(mesure.bas.bottom).toBeLessThanOrEqual(height + 1);
      for (const c of mesure.contenu) {
        expect.soft(c.top, `${type} : ${c.quoi} reste sous l’en-tête`).toBeGreaterThanOrEqual(mesure.entete.bottom - 1);
        expect.soft(c.bottom, `${type} : ${c.quoi} reste au-dessus de la barre du bas`).toBeLessThanOrEqual(mesure.bas.top + 1);
        expect.soft(c.left, `${type} : ${c.quoi} dans l’écran`).toBeGreaterThanOrEqual(-1);
        expect.soft(c.right, `${type} : ${c.quoi} dans l’écran`).toBeLessThanOrEqual(width + 1);
      }
    }

    // Le thème se bascule, et la saisie s'ouvre au doigt avec le clavier
    await page.getByRole('button', { name: 'Passer en thème clair', exact: true }).tap();
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
    await page.getByRole('button', { name: 'Passer en thème sombre', exact: true }).tap();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await page.getByRole('button', { name: /Tapez le nom de votre commune/ }).tap();
    const saisie = page.getByRole('dialog', { name: 'Tapez le nom de votre commune' });
    await expect(saisie).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Nom de votre commune' })).toBeFocused();
    await saisie.getByRole('button', { name: 'Revenir à l’accueil', exact: true }).tap();
    await expect(saisie).toBeHidden();
  });
}

test('0.39.2 - Le bouton de plein écran reste disponible pour revenir à la fenêtre', async ({ page }) => {
  // Le passage natif dépend du navigateur : on vérifie ici le contrat de l’API
  await page.addInitScript(() => {
    let active = null;
    Object.defineProperty(document, 'fullscreenEnabled', { value: true });
    Object.defineProperty(document, 'fullscreenElement', { get: () => active });
    Element.prototype.requestFullscreen = async function () {
      active = this;
      document.dispatchEvent(new Event('fullscreenchange'));
    };
    document.exitFullscreen = async () => {
      active = null;
      document.dispatchEvent(new Event('fullscreenchange'));
    };
  });
  await ouvrirStand(page, { width: 960, height: 600 });
  await page.getByRole('button', { name: 'Passer en plein écran', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Quitter le plein écran', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Quitter le plein écran', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Passer en plein écran', exact: true })).toBeVisible();
});

/** Ouvre en couche la première commune de la liste, sur la vraie application de la carte ; rend sa frame et le conteneur de la carte. */
async function ouvrirUneCarte(page) {
  await page.getByRole('button', { name: /^Les \d+ cartes$/ }).tap();
  await page.getByRole('dialog', { name: 'Les communes qui ont déjà leur carte' }).locator('ul button').first().tap();
  const cadre = page.frameLocator('iframe[title^="La carte "]');
  const carte = cadre.locator('.mapboxgl-map');
  await expect(carte.locator('.mapboxgl-canvas-container')).toBeAttached({ timeout: 30000 });
  await expect.poll(() => carte.evaluate((el) => Boolean(el.__carte?.isStyleLoaded())), { timeout: 30000 }).toBe(true);
  return { cadre, carte };
}

/** Un glissé d'un doigt, comme sur l'écran (Chromium) */
async function glisser(page, x1, y1, x2, y2) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + ((x2 - x1) * i) / 8, y: y1 + ((y2 - y1) * i) / 8 }] });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test.describe('0.39.3 - Une carte ouverte sur le stand', () => {
  test('0.39.3.1 - RÉGRESSION : la carte suit un doigt, comme la carte ouverte seule', async ({ page, baseURL }) => {
    // Une origine que Phaos ne connaît pas, quel que soit le port des essais : le stand et sa carte la partagent
    const { port } = new URL(baseURL);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.route('**/data.geopf.fr/**', (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>' }));
    await page.goto(`http://127.0.0.1:${port}/cartes/?kiosk=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__cartes && window.__cartes.vitrine().length > 0);
    await page.evaluate(() => window.__cartes.arreter());
    const { cadre, carte } = await ouvrirUneCarte(page);
    // La carte n'est pas un bloc de la page d'une commune : ni gestes à deux doigts, ni défilement passé à la page
    await expect(cadre.locator('html')).not.toHaveAttribute('data-cadre', /.*/);
    await expect(carte.locator('.mapboxgl-canvas-container')).toHaveCSS('touch-action', 'none');
    const avant = await carte.evaluate((el) => el.__carte.getCenter().toArray());
    const boite = await page.locator('iframe[title^="La carte "]').boundingBox();
    const x = boite.x + boite.width * 0.7;
    const y = boite.y + boite.height / 2;
    await glisser(page, x, y, x - 220, y - 120);
    await expect.poll(() => carte.evaluate((el) => el.__carte.getCenter().toArray()), { timeout: 5000 }).not.toEqual(avant);
  });

  test('0.39.3.2 - RÉGRESSION : Partager n\'ouvre pas la feuille de partage de la tablette et renvoie à « Emporter cette carte »', async ({ page }) => {
    // La feuille du système, telle que le navigateur l'offre : notée au lieu de s'ouvrir
    await page.addInitScript(() => {
      Navigator.prototype.share = async function (donnees) { window.top.__partages = [...(window.top.__partages || []), donnees]; };
    });
    await ouvrirStand(page, { width: 1280, height: 800 });
    const { cadre } = await ouvrirUneCarte(page);
    expect(await cadre.locator('html').evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
    await cadre.getByLabel('Panneau de la carte').locator('ul > li > button').first().tap({ timeout: 20000 });
    await cadre.getByRole('button', { name: 'Partager' }).tap();
    await expect(page.getByRole('status').filter({ hasText: 'Le partage ne s’ouvre pas sur cet écran. Touchez « Emporter cette carte »' })).toBeVisible();
    expect(await page.evaluate(() => window.__partages)).toBeUndefined();
    await expect(cadre.locator('[data-sonner-toast]')).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe('/cartes/');
  });
});

test.describe('0.39.4 - Les filets de la veille attendent que la page puisse revenir', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('0.39.4.1 - RÉGRESSION : un script en erreur pendant une coupure ne recharge la page qu\'au retour du réseau', async ({ page, context }) => {
    await page.clock.install();
    await ouvrirStand(page, { width: 1280, height: 800 });
    await page.evaluate(() => { window.__avant = true; });
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new ErrorEvent('error', { message: 'essai' })));
    await page.clock.runFor(65000);
    // Sans réseau, la page reste en place : le navigateur n'y met pas sa page d'erreur (le temps réel qu'une navigation partie aboutisse)
    await page.waitForTimeout(1500);
    expect(new URL(page.url()).pathname).toBe('/cartes/');
    expect(await page.evaluate(() => window.__avant)).toBe(true);
    await context.setOffline(false);
    await page.clock.runFor(3000);
    await page.waitForFunction(() => !window.__avant && window.__cartes, null, { timeout: 15000 });
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe('/cartes/?kiosk=1');
  });

  test('0.39.4.2 - RÉGRESSION : après trois heures, la page ne se recharge que si le site répond', async ({ page }) => {
    await page.clock.install();
    await ouvrirStand(page, { width: 1280, height: 800 });
    await page.evaluate(() => { window.__avant = true; });
    // Le réseau est là, mais le site ne répond pas
    const enPanne = (url) => url.pathname === '/cartes/' && url.searchParams.get('kiosk') === '1';
    await page.route(enPanne, (route) => route.fulfill({ status: 503, body: '' }));
    await page.clock.fastForward('03:00:01');
    await page.clock.runFor(3000);
    expect(await page.evaluate(() => window.__avant)).toBe(true);
    await page.unroute(enPanne);
    await page.clock.runFor(2000);
    await page.waitForFunction(() => !window.__avant && window.__cartes, null, { timeout: 15000 });
  });
});
