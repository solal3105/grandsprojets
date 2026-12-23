// @ts-check
import { test, expect } from '@playwright/test';

/**
 * 0.130 - Le site vitrine sur un téléphone (Safari d'iPhone)
 *
 * Ce fichier tourne dans le projet `unauth-iphone` : WebKit, écran et toucher
 * d'un iPhone. Le menu du site y prend tout l'écran et bloque le défilement
 * de la page derrière lui : chacun de ses liens doit le refermer, y compris
 * vers la page où l'on est déjà, que le routeur ne suit pas. Les formulaires
 * y sont touchés deux fois de suite, et leurs champs sont étroits.
 */

// Les défilements sans animation : la position se lit aussitôt
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const menu = (page) => page.locator('#menu-mobile');
async function ouvrirMenu(page) {
  await page.getByRole('button', { name: 'Ouvrir le menu' }).tap();
  await expect(menu(page)).toBeVisible();
}
// Le menu ouvert pose `overflow: hidden` sur la page ; refermé, il le retire
const pageLibre = (page) => expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe('');

test.describe('0.130 - Le site vitrine sur un téléphone', () => {
  /* Non-régression : retoucher « Demander une démo » une fois au formulaire,
     ou « Accueil » sur l'accueil, laissait le menu ouvert et la page bloquée */
  test('0.130.1 - le menu se referme sur chacun de ses liens, même vers la page ouverte', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await ouvrirMenu(page);
    await menu(page).getByRole('link', { name: 'Demander une démo' }).tap();
    await expect(menu(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/#contact$/);

    // Remonter, puis retoucher le même lien : le menu se ferme et la page revient au formulaire
    await page.evaluate(() => window.scrollTo(0, 0));
    await ouvrirMenu(page);
    await menu(page).getByRole('link', { name: 'Demander une démo' }).tap();
    await expect(menu(page)).toHaveCount(0);
    await pageLibre(page);
    await expect(page.locator('#contact')).toBeInViewport();

    // « Accueil » sur l'accueil défilé : le menu se ferme et la page remonte
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    await ouvrirMenu(page);
    await menu(page).getByRole('link', { name: 'Accueil', exact: true }).tap();
    await expect(menu(page)).toHaveCount(0);
    await pageLibre(page);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  /* Non-régression : après l'envoi, le formulaire vidé gardait son bouton
     actif, et un second appui faisait surgir « Fill out this field » au-dessus
     du remerciement */
  test('0.130.2 - une demande envoyée laisse le bouton au repos jusqu\'à la saisie suivante', async ({ page }) => {
    let envois = 0;
    await page.route('**/api/contact-lead', (route) => { envois += 1; return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }); });
    await page.goto('/#contact', { waitUntil: 'domcontentloaded' });
    const formulaire = page.locator('#contact form');
    await formulaire.locator('#home-contact-name').fill('Hélène Martin');
    await formulaire.locator('#home-contact-email').fill('helene.elue@exemple.fr');
    await formulaire.locator('#home-contact-org').fill('Mairie de Trifouillis');
    const bouton = formulaire.locator('button[type="submit"]');
    await bouton.tap();
    await expect(formulaire.getByRole('status')).toContainText('Merci pour votre demande');
    await expect(bouton).toBeDisabled();
    await bouton.tap({ force: true });
    expect(envois).toBe(1);
    // Une nouvelle saisie rend le bouton, pour une autre demande
    await formulaire.locator('#home-contact-name').fill('Claire');
    await expect(bouton).toBeEnabled();
    await expect(formulaire.getByRole('status')).toHaveCount(0);
  });

  /* Non-régression : une adresse sans « .fr », que le navigateur accepte et
     que le serveur refuse, s'annonçait comme une panne de connexion */
  test('0.130.4 - le formulaire de contact dit quel champ corriger, et un refus du serveur dit le sien', async ({ page }) => {
    const envois = [];
    const refus = 'Indiquez votre nom et celui de votre organisation.';
    await page.route('**/api/contact-lead', (route) => {
      envois.push(route.request().postDataJSON());
      return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: refus }) });
    });
    await page.goto('/#contact', { waitUntil: 'domcontentloaded' });
    const formulaire = page.locator('#contact form');
    await formulaire.locator('#home-contact-name').fill('Hélène Martin');
    await formulaire.locator('#home-contact-email').fill('helene.elue+1@exemple');
    await formulaire.locator('#home-contact-org').fill('Mairie de Trifouillis');
    const bouton = formulaire.locator('button[type="submit"]');
    const alerte = page.locator('#contact').getByRole('alert');
    await bouton.tap();
    await expect(alerte).toContainText('Vérifiez votre adresse e-mail');
    expect(envois).toHaveLength(0);

    // Ce que le serveur refuse encore, ses mots le disent
    await formulaire.locator('#home-contact-email').fill('helene.elue+1@exemple.fr');
    await bouton.tap();
    await expect(alerte).toHaveText(refus);
    expect(envois).toHaveLength(1);
    await expect(formulaire.getByRole('status')).toHaveCount(0);
  });

  /* Non-régression : « Le nom de votre commune ou de votre i… » ; le texte
     d'invite plus large que son champ était coupé */
  test('0.130.3 - les textes d\'invite des recherches de la tarification tiennent dans leur champ', async ({ page }) => {
    const tient = (champ) => champ.evaluate(async (el) => {
      await document.fonts.ready;
      const s = getComputedStyle(el);
      const c = document.createElement('canvas').getContext('2d');
      c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const place = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      return { invite: el.placeholder, deborde: c.measureText(el.placeholder).width > place };
    });
    await page.goto('/tarification', { waitUntil: 'domcontentloaded' });
    const recherche = page.locator('#tarif-collectivite');
    await expect(recherche).toBeVisible();
    expect(await tient(recherche)).toMatchObject({ deborde: false });
    // Celle du parcours de Chantiers, qui demande d'abord la collectivité
    await page.locator('[data-module="chantiers"]').tap();
    const parcours = page.getByRole('dialog').locator('#parcours-territoire');
    await expect(parcours).toBeVisible();
    expect(await tient(parcours)).toMatchObject({ deborde: false });
  });
});
