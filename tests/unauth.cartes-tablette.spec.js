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
