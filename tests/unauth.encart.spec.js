// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * L'encart des espaces de démonstration et des cartes d'essai
 * (carte-src/src/components/coque/EncartDemo.vue).
 *
 * Contrat :
 *   - variante « démonstration » sur l'espace de démonstration (metropole-lyon)
 *   - variante « carte d'essai » sur les cartes générées (/ville/essai-*)
 *   - rien sur l'espace d'une collectivité, jamais dans un cadre (Phaos)
 *   - fermer le replie en pastille, jamais ne le fait disparaître ; le choix
 *     se retient (gp-invite-collapsed)
 *   - sur téléphone, il attend replié : la carte a peu de place
 */

const CLE = 'gp-invite-collapsed';
const DEMO = '/ville/metropole-lyon/carte';
// Une carte d'essai réellement présente en base
const ESSAI = '/ville/essai-auray/carte';

/** La carte chargée ; l'encart paraît une fois la carte dessinée. Son panneau, et
 * non les onglets des modules : un espace d'un seul module n'en a pas (Auray, Lumières). */
async function ouvrir(page, chemin) {
  await page.goto(chemin, { waitUntil: 'domcontentloaded' });
  await expect(page.getByLabel('Panneau de la carte').first()).toBeVisible({ timeout: 20000 });
}

const encart = (page) => page.getByRole('complementary', { name: 'À propos de cette carte' });
const reduire = (page) => encart(page).getByRole('button', { name: 'Réduire l\'encart' });
const pastille = (page) => encart(page).getByRole('button', { name: 'Rouvrir les informations sur cette carte' });

test.describe('0.35.1 - Encart : variante démonstration', () => {

  test('0.35.1.1 - Visible sur la carte de démonstration, avec sa demande de démo', async ({ page }) => {
    await ouvrir(page, DEMO);
    await expect(encart(page)).toContainText('Démonstration', { timeout: 10000 });
    await expect(encart(page).getByRole('link', { name: /Demander une démo/ }))
      .toHaveAttribute('href', 'https://openprojets.com/?ref=demo-banner#contact');
  });

  test('0.35.1.2 - Visible en arrivant par l\'ancienne adresse ?city=metropole-lyon', async ({ page }) => {
    await ouvrir(page, '/?city=metropole-lyon');
    expect(new URL(page.url()).pathname).toBe(DEMO);
    await expect(encart(page)).toContainText('Démonstration', { timeout: 10000 });
  });

  test('0.35.1.3 - Le texte ne promet pas « sans inscription » (régression)', async ({ page }) => {
    await ouvrir(page, DEMO);
    await expect(encart(page)).toBeVisible({ timeout: 10000 });
    expect((await encart(page).innerText()).toLowerCase()).not.toContain('sans inscription');
  });
});

test.describe('0.35.2 - Encart : variante carte d\'essai', () => {

  test('0.35.2.1 - Visible sur une carte d\'essai, avec ses deux destinations', async ({ page }) => {
    await ouvrir(page, ESSAI);
    await expect(encart(page)).toContainText('Carte d\'essai', { timeout: 10000 });
    await expect(encart(page).getByRole('link', { name: /Découvrir Open Projets/ }))
      .toHaveAttribute('href', 'https://openprojets.com/?ref=essai-invite');
    // L'espace de démonstration se nomme comme tel : la Métropole de Lyon ne l'alimente pas
    await expect(encart(page).getByRole('link', { name: /Voir l'espace de démonstration/ }))
      .toHaveAttribute('href', 'https://openprojets.com/ville/metropole-lyon/carte');
  });

  test('0.35.2.2 - La carte dit qu\'elle est faite sans la commune, à partir de sources publiques', async ({ page }) => {
    // Une carte bâtie sans la collectivité ne se présente jamais comme officielle
    await ouvrir(page, ESSAI);
    await expect(encart(page)).toBeVisible({ timeout: 10000 });
    const texte = (await encart(page).innerText()).toLowerCase();
    expect(texte).toContain('sources publiques');
    expect(texte).toContain('sans la commune');
  });

  test('0.35.2.3 - RÉGRESSION : sur le papier, il dit sous la liste ce qu\'est la carte, sans la couvrir ni ses boutons', async ({ page }) => {
    await ouvrir(page, ESSAI);
    await expect(encart(page)).toContainText('Carte d\'essai', { timeout: 10000 });
    await page.emulateMedia({ media: 'print' });
    await expect(encart(page)).toContainText('Cette carte a été générée automatiquement');
    const bas = await page.getByLabel('Panneau de la carte').first().evaluate((el) => el.getBoundingClientRect().bottom);
    const haut = await encart(page).evaluate((el) => el.getBoundingClientRect().top);
    expect(haut).toBeGreaterThanOrEqual(bas);
    await expect(reduire(page)).toBeHidden();
    await expect(encart(page).getByRole('link', { name: /Découvrir Open Projets/ })).toBeHidden();
  });
});

test.describe('0.35.3 - Encart : jamais ailleurs', () => {

  test('0.35.3.1 - Absent de l\'espace d\'une collectivité', async ({ page }) => {
    await ouvrir(page, '/ville/lumieres/carte');
    await page.waitForTimeout(2500);
    await expect(encart(page)).toHaveCount(0);
  });

  test('0.35.3.2 - Absent dans un cadre (espace intégré, Phaos)', async ({ page, baseURL }) => {
    await page.setContent(`<iframe src="${baseURL}${DEMO}" style="width:1000px;height:700px"></iframe>`);
    const cadre = page.frameLocator('iframe');
    await expect(cadre.getByRole('navigation', { name: 'Modules de la carte' })).toBeVisible({ timeout: 30000 });
    await page.waitForTimeout(2500);
    await expect(cadre.getByRole('complementary', { name: 'À propos de cette carte' })).toHaveCount(0);
  });
});

test.describe('0.35.4 - Encart : repli réversible', () => {

  test('0.35.4.1 - Fermer replie en pastille, la pastille le rouvre', async ({ page }) => {
    await ouvrir(page, ESSAI);
    await reduire(page).click({ timeout: 10000 });
    await expect(pastille(page)).toBeVisible();
    await expect(reduire(page)).toHaveCount(0);
    await pastille(page).click();
    await expect(reduire(page)).toBeVisible();
    expect(await page.evaluate((k) => localStorage.getItem(k), CLE)).toBe('0');
  });

  test('0.35.4.2 - Le repli est retenu au rechargement', async ({ page }) => {
    await ouvrir(page, ESSAI);
    await reduire(page).click({ timeout: 10000 });
    expect(await page.evaluate((k) => localStorage.getItem(k), CLE)).toBe('1');
    await ouvrir(page, ESSAI);
    await expect(pastille(page)).toBeVisible({ timeout: 10000 });
  });

  test.describe('sur un téléphone', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

    test('0.35.4.3 - Il attend replié, sous la barre de l\'espace', async ({ page }) => {
      await ouvrir(page, DEMO);
      await expect(pastille(page)).toBeVisible({ timeout: 10000 });
      const boite = await pastille(page).boundingBox();
      expect(boite.y).toBeGreaterThan(60);
      expect(boite.x + boite.width).toBeLessThanOrEqual(390);
    });
  });
});
