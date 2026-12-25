// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import { deLaCommune } from '../admin-src/src/lib/texte.js';

/**
 * L'écran de salon - /video
 *
 * Ce que ces tests garantissent :
 *  - la page est servie hors des moteurs, balise et en-tête compris, sans
 *    l'en-tête ni le pied de page du site ;
 *  - la vidéo tourne en boucle et démarre muette (les navigateurs refusent la
 *    lecture automatique avec le son), et le bouton du son la fait parler ;
 *  - sur un écran couché (la tablette du stand), tout tient sur une seule
 *    grille, sans défilement : le film, ce qu'on fait sur le stand juste
 *    dessous et à sa largeur, en cases égales, et les cinq modules à côté,
 *    du haut du film au bas du stand ; le film n'a pas de barre de lecture,
 *    seul le son est posé sur l'image ;
 *  - un clic sur l'image met la vidéo en pause et la relance, sans jamais
 *    passer en plein écran ; le seul plein écran vise la page entière, tient
 *    quand on ouvre un écran, revient au geste suivant après une sortie
 *    imposée, et seul son bouton le quitte ;
 *  - rien de ce que montre un écran ne fait sortir du salon : ni plein écran
 *    à lui, ni nouvel onglet, ni navigation de la page entière ; le retour du
 *    navigateur ou de la tablette referme l'écran ouvert au lieu de quitter la
 *    page, et un retour de trop reste sur l'accueil ;
 *  - chaque icône ouvre la chose elle-même sur tout l'écran, sous une seule
 *    barre : l'outil d'un module (jamais sa page de présentation), la
 *    l'essai du Diagnostic (neuf pour chaque visiteur), l'écran des
 *    communes, la carte postale, la roue, les prix ;
 *  - le seul bouton de retour remonte d'un cran, jusque dans l'écran des
 *    communes (carte ouverte, emport, construction d'une carte), dont les
 *    propres retours et l'en-tête disparaissent ;
 *  - le générateur d'arrêtés s'ouvre en mode stand : le visiteur suivant ne
 *    retrouve pas le brouillon du précédent ;
 *  - un lien qui mènerait ailleurs reste fermé et le visiteur sait pourquoi,
 *    et le lot « carte de votre commune » de la roue ouvre l'écran des
 *    communes ;
 *  - après une minute sans geste, un rappel prévient, puis tout se referme et
 *    la vidéo repart.
 *
 * Les outils (espaces de démonstration, Chantiers, générateur d'arrêtés, essai
 * du Diagnostic) et les cartes des communes sont remplacés par des coquilles :
 * aucun test ne dépend de la production ni ne démarre l'application carte
 * (l'essai en mode stand se teste dans unauth.diagnostic-essai). Les messages
 * d'un cadre d'un autre site, invisibles pour nous, ne se testent pas ici.
 */

const OUTILS = {
  Carte: 'https://openprojets.com/ville/metropole-lyon/carte',
  Travaux: 'https://openprojets.com/ville/metropole-lyon/travaux',
  Signalement: 'https://openprojets.com/ville/metropole-lyon/participer',
  Chantiers: 'https://openprojets-chantiers.com/app/?demo',
  Diagnostic: '/diagnostic/essai/?stand=1',
};

const coquille = (titre) => ({
  status: 200,
  contentType: 'text/html; charset=utf-8',
  body: `<!doctype html><html lang="fr"><body><h1>${titre}</h1></body></html>`,
});

/** Les outils en production et les cartes des communes : des coquilles */
async function coquilles(page) {
  await page.route('https://openprojets.com/**', (route) => route.fulfill(coquille('Espace de démonstration')));
  await page.route('https://openprojets-chantiers.com/**', (route) => route.fulfill(coquille('Open Projets Chantiers')));
  await page.route((url) => url.pathname.startsWith('/diagnostic/essai/'), (route) => route.fulfill(coquille('Essai de Diagnostic terrain')));
  await page.route((url) => /^\/ville\/essai-[a-z0-9-]+\/carte$/.test(url.pathname), (route) => route.fulfill(coquille('Carte')));
  await page.route('**/data.geopf.fr/**', (route) => route.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>' }));
  await page.route('**/api.qrserver.com/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: '' }));
}

/** Le vrai écran de génération, avec un flux simulé et sans sa scène WebGL
 *  (dans toutes les frames) */
async function generationSimulee(page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return /webgl/i.test(String(type)) ? null : original.call(this, type, ...args);
    };
    class FauxEventSource {
      constructor(u) { this.url = u; window.__sse = this; }
      close() { /* le double ne tient aucune connexion */ }
    }
    window.EventSource = FauxEventSource;
  });
}

const INCONNUE = { nom: 'Trifouillis-les-Oies', code: '00002', population: 12000, departement: { nom: 'Nulle part' }, centre: { type: 'Point', coordinates: [2.1, 47.2] } };

const barre = (page) => page.getByRole('dialog');
const retour = (page) => barre(page).locator('.barre button').first();

/** Ouvre « Ma commune » et attend l'écran des communes, en mode salon */
async function ouvrirCommunes(page) {
  await page.getByRole('link', { name: 'Ma commune', exact: true }).click();
  await expect(barre(page).locator('iframe')).toHaveAttribute('src', '/cartes/?kiosk=1&salon=1');
  // Le cadre reste caché jusqu'à son chargement : on n'y touche qu'ensuite, comme un visiteur
  await expect(barre(page).locator('iframe')).toBeVisible();
  const cadre = page.frameLocator('.vue iframe');
  await expect(cadre.locator('[data-scene]')).toBeAttached();
  await expect(cadre.getByRole('button', { name: /^Les \d+ cartes$/ })).toBeVisible();
  return cadre;
}

/** Dans l'écran des communes, ouvre la liste puis une carte d'essai ; rend son nom */
async function ouvrirUneCarte(cadre) {
  await cadre.getByRole('button', { name: /^Les \d+ cartes$/ }).click();
  const liste = cadre.getByRole('dialog', { name: 'Les communes qui ont déjà leur carte' });
  const choisie = liste.getByRole('listitem').getByRole('button').filter({ hasNotText: 'Métropole de Lyon' }).first();
  const nom = (await choisie.locator('span.font-medium').textContent())?.trim() || '';
  expect(nom.length).toBeGreaterThan(1);
  await choisie.click();
  await expect(cadre.locator(`iframe[title="La carte ${deLaCommune(nom).join('')}"]`)).toBeVisible();
  return nom;
}

test.describe("0.76 Écran de salon - la page /video", () => {
  test.beforeEach(async ({ page }) => {
    await coquilles(page);
    await page.goto('/video', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('video')).toBeVisible();
  });

  test('0.76.1 la page est servie hors des moteurs, sans en-tête de site', async ({ page, request }) => {
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toContain('noindex');
    const reponse = await request.get('/video');
    expect(reponse.headers()['x-robots-tag']).toContain('noindex');
    await expect(page).toHaveTitle(/écran du stand/);
    await expect(page.locator('header nav')).toHaveCount(0);
  });

  test("0.76.28 le panneau Chantiers porte le Trophée idealCO, avec la statuette d'idealCO, et rien d'autre ne l'annonce", async ({ page }) => {
    const chantiers = page.getByRole('link', { name: 'Chantiers', exact: true });
    await expect(chantiers).toContainText('Lauréat des Trophées idealCO 2026');
    await expect(chantiers).toHaveAccessibleDescription('Lauréat des Trophées idealCO 2026');
    const statuette = chantiers.locator('.panneau__statuette');
    await expect(statuette).toBeVisible();
    expect(await statuette.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.getByText('Lauréat des Trophées idealCO 2026')).toHaveCount(1);
  });

  test('0.76.2 le film du Diagnostic tourne en boucle et démarre muet', async ({ page }) => {
    const video = page.locator('video');
    await expect(video).toHaveAttribute('src', '/video/modules/diagnostic.mp4');
    await expect(video).toHaveAttribute('poster', '/video/modules/diagnostic.webp');
    const etat = await video.evaluate((v) => ({ loop: v.loop, muted: v.muted, autoplay: v.autoplay }));
    expect(etat).toEqual({ loop: true, muted: true, autoplay: true });
  });

  test('0.76.3 le bouton du son fait parler la vidéo, puis la fait taire', async ({ page }) => {
    const bouton = page.getByRole('button', { name: 'Activer le son' });
    await bouton.click();
    await expect(page.getByRole('button', { name: 'Couper le son' })).toHaveAttribute('aria-pressed', 'true');
    expect(await page.locator('video').evaluate((v) => v.muted)).toBe(false);
    await page.getByRole('button', { name: 'Couper le son' }).click();
    expect(await page.locator('video').evaluate((v) => v.muted)).toBe(true);
  });

  test("0.76.4 les icônes mènent aux outils eux-mêmes, aux écrans du stand et aux prix", async ({ page }) => {
    for (const [nom, adresse] of Object.entries(OUTILS)) {
      await expect(page.getByRole('link', { name: nom, exact: true })).toHaveAttribute('href', adresse);
    }
    await expect(page.getByRole('link', { name: 'Ma commune', exact: true })).toHaveAttribute('href', 'https://openprojets.com/kiosk');
    await expect(page.getByRole('link', { name: 'Arrêtés' })).toHaveAttribute('href', 'https://openprojets-chantiers.com/arrete/');
    await expect(page.getByRole('link', { name: 'Roue des lots' })).toHaveAttribute('href', '/roue');
    await expect(page.getByRole('link', { name: 'Tarification' })).toHaveAttribute('href', '/tarification');
    await expect(page.getByRole('link', { name: 'Films' })).toHaveAttribute('href', '/video');
  });

  test("0.76.24 les cinq modules s'ouvrent l'un après l'autre sur leur capture tant que rien n'est ouvert", async ({ page }) => {
    const modules = page.getByRole('navigation', { name: 'Les cinq modules' });
    await expect(modules.getByRole('link')).toHaveCount(5);
    const ouvert = modules.locator('.panneau--ouvert');
    await expect(ouvert).toHaveCount(1);
    await expect(ouvert.locator('.panneau__image')).toHaveAttribute('src', /\.webp$/);
    const premier = await ouvert.getAttribute('href');
    await expect.poll(() => ouvert.getAttribute('href'), { timeout: 6000 }).not.toBe(premier);
    // Chaque panneau a sa couleur sous le nom, pas seulement le premier
    const teintes = await modules.locator('.panneau').evaluateAll((liens) => liens.map((l) => getComputedStyle(l).getPropertyValue('--teinte').trim() && getComputedStyle(l.querySelector('.panneau__voile')).backgroundImage));
    for (const fond of teintes) expect(fond).toMatch(/rgb/);
  });

  test("0.76.29 couché, l'écran tient sur une grille : le stand sous le film à sa largeur, les modules à côté sur la même hauteur", async ({ page }) => {
    // La tablette du stand (1927 x 1084), puis un petit écran couché, où les noms passent sous leur icône
    for (const taille of [{ width: 1927, height: 1084 }, { width: 1024, height: 768 }]) {
      await page.setViewportSize(taille);
      const film = await page.locator('.lecteur video').boundingBox();
      const stand = await page.getByRole('navigation', { name: 'Sur le stand' }).boundingBox();
      const modules = await page.getByRole('navigation', { name: 'Les cinq modules' }).boundingBox();
      if (!film || !stand || !modules) throw new Error("l'accueil n'est pas affiché");
      const pres = (a, b) => expect(Math.abs(a - b)).toBeLessThan(1);
      // Le stand juste sous le film, exactement à sa largeur
      pres(stand.x, film.x);
      pres(stand.x + stand.width, film.x + film.width);
      expect(stand.y).toBeGreaterThan(film.y + film.height);
      // Les modules à côté, du haut du film au bas du stand
      expect(modules.x).toBeGreaterThan(film.x + film.width);
      pres(modules.y, film.y);
      pres(modules.y + modules.height, stand.y + stand.height);
      expect(await page.evaluate(() => document.scrollingElement.scrollHeight <= innerHeight)).toBe(true);
      // Six cases égales, du même fond, et aucun nom coupé
      const cases = await page.locator('.stand__lien').evaluateAll((liens) => liens.map((l) => ({
        largeur: Math.round(l.getBoundingClientRect().width),
        fond: getComputedStyle(l).backgroundColor,
        coupe: l.querySelector('.stand__nom').scrollWidth > l.querySelector('.stand__nom').clientWidth + 1,
      })));
      expect(cases).toHaveLength(6);
      expect(new Set(cases.map((c) => c.largeur)).size).toBe(1);
      expect(new Set(cases.map((c) => c.fond)).size).toBe(1);
      expect(cases.filter((c) => c.coupe)).toEqual([]);
      // Pas de barre de lecture : le son est posé sur l'image
      await expect(page.getByRole('slider')).toHaveCount(0);
      const son = await page.getByRole('button', { name: 'Activer le son' }).boundingBox();
      if (!son) throw new Error('le bouton du son manque');
      expect(son.x > film.x && son.x + son.width < film.x + film.width).toBe(true);
      expect(son.y > film.y && son.y + son.height < film.y + film.height).toBe(true);
    }
  });

  test("0.76.5 un clic sur l'image met en pause sans passer en plein écran", async ({ page }) => {
    const video = page.locator('video');
    await expect.poll(() => video.evaluate((v) => v.paused)).toBe(false);
    await video.click();
    await expect.poll(() => video.evaluate((v) => v.paused)).toBe(true);
    expect(await page.evaluate(() => !!document.fullscreenElement)).toBe(false);
    await page.getByRole('button', { name: 'Reprendre la vidéo' }).first().click();
    await expect.poll(() => video.evaluate((v) => v.paused)).toBe(false);
  });

  test("0.76.6 le plein écran vise la page entière et tient quand on ouvre un écran", async ({ page }) => {
    await page.getByRole('button', { name: 'Passer en plein écran' }).click();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement === document.documentElement)).toBe(true);
    await page.getByRole('link', { name: 'Carte', exact: true }).click();
    await expect(barre(page)).toBeVisible();
    expect(await page.evaluate(() => document.fullscreenElement === document.documentElement)).toBe(true);
    await retour(page).click();
    await page.getByRole('button', { name: 'Quitter le plein écran' }).click();
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
  });

  test("0.76.7 un module ouvre son outil sur tout l'écran, sous une seule barre, et la vidéo repart au retour", async ({ page }) => {
    const video = page.locator('video');
    await expect.poll(() => video.evaluate((v) => v.paused)).toBe(false);
    await page.getByRole('link', { name: 'Travaux', exact: true }).click();
    const ecran = page.getByRole('dialog', { name: 'Travaux du quotidien' });
    await expect(ecran).toBeVisible();
    // L'outil lui-même, jamais la page de présentation du module
    await expect(ecran.locator('iframe')).toHaveAttribute('src', OUTILS.Travaux);
    await expect(page.frameLocator('.vue iframe').locator('h1')).toHaveText('Espace de démonstration');
    await expect(ecran).toContainText('Faites glisser le curseur du calendrier');
    // Sur tout l'écran, sans marge, une fois son entrée finie
    const fenetre = page.viewportSize();
    await expect.poll(async () => {
      const b = await ecran.boundingBox();
      return [b?.x, b?.y, Math.round(b?.width || 0), Math.round(b?.height || 0)];
    }).toEqual([0, 0, fenetre?.width, fenetre?.height]);
    await expect(page).toHaveURL(/\/video\?ecran=travaux$/);
    expect(await video.evaluate((v) => v.paused)).toBe(true);
    // Un seul bouton de retour, qui a le focus
    await expect(ecran.getByRole('button')).toHaveCount(1);
    await expect(ecran.getByRole('button', { name: 'Revenir à la vidéo' })).toBeFocused();
    await ecran.getByRole('button', { name: 'Revenir à la vidéo' }).click();
    await expect(ecran).toHaveCount(0);
    await expect.poll(() => video.evaluate((v) => v.paused)).toBe(false);
  });

  test("0.76.8 le Diagnostic ouvre son essai en mode stand, et Échap rend la main au lien qui l'a ouvert", async ({ page }) => {
    const lien = page.getByRole('link', { name: 'Diagnostic', exact: true });
    await lien.click();
    const ecran = page.getByRole('dialog', { name: 'Diagnostic terrain' });
    await expect(ecran.locator('iframe')).toHaveAttribute('src', OUTILS.Diagnostic);
    await expect(page.frameLocator('.vue iframe').locator('h1')).toHaveText('Essai de Diagnostic terrain');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(lien).toBeFocused();
  });

  test("0.76.9 la page de prix s'ouvre sans l'en-tête du site, et ses liens vers ailleurs restent fermés", async ({ page }) => {
    await page.getByRole('link', { name: 'Tarification' }).click();
    const ecran = page.getByRole('dialog', { name: "Estimer le prix d'Open Projets" });
    await expect(ecran.locator('iframe')).toHaveAttribute('src', '/tarification?salon=1');
    // Le cadre reste caché jusqu'à son chargement : on ne peut rien y toucher avant
    await expect(ecran.locator('iframe')).toBeVisible();
    const cadre = page.frameLocator('.vue iframe');
    await expect(cadre.locator('h1')).toContainText('Estimez le prix');
    await expect(cadre.locator('header nav')).toHaveCount(0);
    await expect(cadre.locator('footer')).toHaveCount(0);

    const cliquer = (href) => cadre.locator('body').evaluate((body, h) => {
      const a = body.ownerDocument.createElement('a');
      a.href = h;
      a.textContent = 'essai';
      body.appendChild(a);
      a.click();
      a.remove();
    }, href);
    await cliquer('/chantiers');
    await expect(ecran.getByRole('status')).toHaveText("Cette page ne s'ouvre pas sur l'écran du stand. Revenez à la vidéo pour ouvrir un autre écran.");
    await cliquer('https://exemple.invalid/ailleurs');
    await expect(ecran.getByRole('status')).toHaveText("Ce lien mène à un autre site, qui ne s'ouvre pas sur l'écran du stand.");
    expect(await cadre.locator('body').evaluate((b) => b.ownerDocument.location.pathname)).toBe('/tarification');
  });

  test("0.76.10 le lot « carte de votre commune » de la roue ouvre l'écran des communes", async ({ page }) => {
    await page.getByRole('link', { name: 'Roue des lots' }).click();
    await expect(barre(page).locator('iframe')).toBeVisible();
    const cadre = page.frameLocator('.vue iframe');
    await expect(cadre.getByRole('button', { name: 'Lancer la roue' })).toBeVisible();
    // Le plein écran est celui du salon, pas celui de la roue
    await expect(cadre.getByRole('button', { name: 'Passer en plein écran' })).toHaveCount(0);
    // Le lien du lot, tel que la roue le pose une fois la partie gagnée. Le
    // clic part après la réponse : il remplace la roue, et son cadre avec elle.
    await cadre.locator('body').evaluate((body) => {
      const a = body.ownerDocument.createElement('a');
      a.href = 'https://openprojets.com/kiosk';
      a.textContent = 'Voir la carte de votre commune';
      body.appendChild(a);
      setTimeout(() => a.click(), 0);
    });
    await expect(page.getByRole('dialog', { name: 'Voir la carte de votre commune' })).toBeVisible();
    await expect(barre(page).locator('iframe')).toHaveAttribute('src', '/cartes/?kiosk=1&salon=1');
  });

  test("0.76.11 dans l'écran des communes, le seul retour remonte d'un cran : l'emport, la carte, la liste, la vidéo", async ({ page }) => {
    const cadre = await ouvrirCommunes(page);
    // L'écran des communes n'affiche ni son en-tête ni ses propres retours
    await expect(cadre.locator('header')).toHaveCount(0);
    await expect(retour(page)).toHaveText('Revenir à la vidéo');

    // La liste des communes
    await cadre.getByRole('button', { name: /^Les \d+ cartes$/ }).click();
    const liste = cadre.getByRole('dialog', { name: 'Les communes qui ont déjà leur carte' });
    await expect(liste).toBeVisible();
    await expect(liste.getByRole('button', { name: 'Revenir à l’accueil' })).toHaveCount(0);
    await expect(retour(page)).toHaveText('Revenir aux communes');
    await retour(page).click();
    await expect(liste).toBeHidden();
    await expect(retour(page)).toHaveText('Revenir à la vidéo');

    // Une carte ouverte : sa barre cède la place à celle du salon
    const nom = await ouvrirUneCarte(cadre);
    await expect(cadre.frameLocator('iframe[title^="La carte "]').locator('h1')).toHaveText('Carte');
    await expect(cadre.getByRole('button', { name: 'Revenir à l’accueil' })).toHaveCount(0);
    await expect(cadre.getByRole('button', { name: 'Emporter cette carte' })).toHaveCount(0);
    await expect(page.locator('#titre-vue')).toHaveText(nom);
    await expect(retour(page)).toHaveText('Revenir aux communes');

    await barre(page).getByRole('button', { name: 'Emporter cette carte' }).click();
    const emport = cadre.getByRole('dialog', { name: `Emportez la carte ${deLaCommune(nom).join('')}` });
    await expect(emport).toBeVisible();
    await expect(emport.getByRole('button', { name: 'Fermer' })).toHaveCount(0);
    await expect(retour(page)).toHaveText('Revenir à la carte');
    await expect(barre(page).getByRole('button', { name: 'Emporter cette carte' })).toHaveCount(0);

    await retour(page).click();
    await expect(emport).toBeHidden();
    await expect(retour(page)).toHaveText('Revenir aux communes');
    await retour(page).click();
    await expect(cadre.locator('iframe[title^="La carte "]')).toHaveCount(0);
    await expect(page.locator('#titre-vue')).toHaveText('Voir la carte de votre commune');
    await expect(retour(page)).toHaveText('Revenir à la vidéo');
    await retour(page).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test("0.76.12 la construction d'une carte se suit sous la barre du salon, sans le retour de l'écran de génération", async ({ page }) => {
    await generationSimulee(page);
    await page.route('**/geo.api.gouv.fr/**', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(route.request().url().includes('communes?') ? [INCONNUE] : INCONNUE),
    }));
    await page.reload({ waitUntil: 'domcontentloaded' });
    const cadre = await ouvrirCommunes(page);
    await cadre.getByRole('button', { name: /Tapez le nom de votre commune/ }).click();
    const saisie = cadre.getByRole('dialog', { name: 'Tapez le nom de votre commune' });
    await expect(saisie).toBeVisible();
    await expect(saisie.getByRole('button', { name: 'Revenir à l’accueil' })).toHaveCount(0);
    await expect(retour(page)).toHaveText('Revenir aux communes');
    await saisie.getByRole('combobox', { name: 'Nom de votre commune' }).fill('Trif');
    await cadre.getByRole('option', { name: /Trifouillis-les-Oies/ }).click();
    const construction = cadre.locator('iframe[title="La construction de la carte de la commune"]');
    await expect(construction).toBeVisible();
    const u = new URL(await construction.getAttribute('src') || '', 'http://stand.test');
    expect(u.searchParams.get('salon')).toBe('1');
    await expect(page.locator('#titre-vue')).toHaveText('Trifouillis-les-Oies');
    await expect(retour(page)).toHaveText('Revenir aux communes');
    const ecranGeneration = cadre.frameLocator('iframe[title="La construction de la carte de la commune"]');
    await expect.poll(() => ecranGeneration.locator('body').evaluate(() => !!window.__sse)).toBe(true);
    await expect(ecranGeneration.getByRole('button', { name: 'Revenir aux cartes' })).toHaveCount(0);
    await retour(page).click();
    await expect(construction).toHaveCount(0);
    await expect(retour(page)).toHaveText('Revenir à la vidéo');
  });

  test("0.76.13 la clé du stand suit jusqu'à l'écran des communes", async ({ page }) => {
    await page.goto('/video?k=stand', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('video')).toBeVisible();
    await page.getByRole('link', { name: 'Ma commune', exact: true }).click();
    await expect(barre(page).locator('iframe')).toHaveAttribute('src', '/cartes/?kiosk=1&salon=1&k=stand');
    // Elle quitte l'adresse de l'écran, qui la garde pour les ouvertures suivantes
    expect(new URL(page.url()).searchParams.get('k')).toBeNull();
  });

  test("0.76.26 l'essai du Diagnostic s'ouvre en mode stand sans clé, et la clé gardée par la tablette n'y va pas", async ({ page }) => {
    await page.goto('/video?k=stand', { waitUntil: 'domcontentloaded' });
    await expect.poll(() => new URL(page.url()).searchParams.get('k')).toBeNull();
    // Rechargée sans la clé, la tablette s'en souvient
    await page.goto('/video', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: 'Diagnostic' }).first().click();
    await expect(barre(page).locator('iframe')).toHaveAttribute('src', '/diagnostic/essai/?stand=1');
  });

  test("0.76.14 ouvert seul, l'écran des communes garde son en-tête et ses retours", async ({ page }) => {
    await page.goto('/cartes/?kiosk=1&salon=1', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('header')).toBeVisible();
    await page.getByRole('button', { name: /Tapez le nom de votre commune/ }).click();
    const saisie = page.getByRole('dialog', { name: 'Tapez le nom de votre commune' });
    await expect(saisie.getByRole('button', { name: 'Revenir à l’accueil' })).toBeVisible();
  });

  test("0.76.15 le générateur d'arrêtés s'ouvre en mode stand, sans le brouillon du visiteur précédent", async ({ page }) => {
    await page.getByRole('link', { name: 'Arrêtés' }).click();
    const ecran = page.getByRole('dialog', { name: 'Générer un arrêté de circulation ou de voirie' });
    await expect(ecran.locator('iframe')).toHaveAttribute('src', 'https://openprojets-chantiers.com/arrete/?stand=1');
    await expect(ecran).toContainText('Créer mon arrêté gratuitement');
  });

  test("0.76.25 la carte postale s'ouvre sous la barre du salon, et sa marque ne mène pas au site", async ({ page }) => {
    await page.getByRole('navigation', { name: 'Sur le stand' }).getByRole('link', { name: 'Carte postale' }).click();
    const ecran = page.getByRole('dialog', { name: 'Imprimer la carte postale de votre commune' });
    await expect(ecran.locator('iframe')).toHaveAttribute('src', '/carte-postale/?salon=1');
    await expect(ecran).toContainText('remontez le temps sur la frise');
    const cadre = page.frameLocator('.vue iframe');
    await expect(cadre.getByText('Open Projets', { exact: true })).toBeVisible();
    await expect(cadre.getByRole('link', { name: 'Open Projets' })).toHaveCount(0);
    await retour(page).click();
    await expect(ecran).toHaveCount(0);
  });

  test("0.76.16 une sortie imposée du plein écran se répare au geste suivant, et seul son bouton le quitte", async ({ page }) => {
    const enPleinEcran = () => page.evaluate(() => document.fullscreenElement === document.documentElement);
    await page.getByRole('button', { name: 'Passer en plein écran' }).click();
    await expect.poll(enPleinEcran).toBe(true);
    // L'appareil en sort de lui-même (geste retour d'Android, Échap tenu)
    await page.evaluate(() => document.exitFullscreen());
    await expect.poll(enPleinEcran).toBe(false);
    // Le geste suivant, où qu'il soit, le rétablit
    await page.getByRole('link', { name: 'Diagnostic', exact: true }).click();
    await expect.poll(enPleinEcran).toBe(true);
    await retour(page).click();
    // Quitté par son bouton, il ne revient plus de lui-même
    await page.getByRole('button', { name: 'Quitter le plein écran' }).click();
    await expect.poll(enPleinEcran).toBe(false);
    await page.getByRole('link', { name: 'Diagnostic', exact: true }).click();
    await expect(barre(page)).toBeVisible();
    expect(await enPleinEcran()).toBe(false);
  });

  test("0.76.17 un geste dans un écran d'un autre site rétablit aussi le plein écran", async ({ page }) => {
    const enPleinEcran = () => page.evaluate(() => document.fullscreenElement === document.documentElement);
    await page.getByRole('button', { name: 'Passer en plein écran' }).click();
    await expect.poll(enPleinEcran).toBe(true);
    await page.getByRole('link', { name: 'Carte', exact: true }).click();
    await expect(barre(page).locator('iframe')).toBeVisible();
    await page.evaluate(() => document.exitFullscreen());
    await expect.poll(enPleinEcran).toBe(false);
    await page.frameLocator('.vue iframe').locator('h1').click();
    await expect.poll(enPleinEcran, { timeout: 4000 }).toBe(true);
  });

  test("0.76.18 rien de ce que montre un écran ne fait sortir du salon", async ({ page }) => {
    await page.getByRole('link', { name: 'Carte', exact: true }).click();
    const cadre = barre(page).locator('iframe');
    await expect(cadre).toBeVisible();
    // Ni plein écran à lui, qui déferait celui de la page, ni nouvel onglet, ni
    // navigation de la page entière
    const sandbox = (await cadre.getAttribute('sandbox')) || '';
    expect(sandbox).toContain('allow-scripts');
    expect(sandbox).not.toMatch(/allow-popups|allow-top-navigation/);
    expect(await cadre.getAttribute('allow')).not.toContain('fullscreen');
    const outil = page.frameLocator('.vue iframe');
    expect(await outil.locator('body').evaluate(() => document.fullscreenEnabled)).toBe(false);
    await outil.locator('body').evaluate((body) => {
      for (const cible of ['_blank', '_top']) {
        const a = body.ownerDocument.createElement('a');
        a.href = 'https://exemple.invalid/ailleurs';
        a.target = cible;
        a.textContent = cible;
        body.appendChild(a);
        a.click();
      }
      window.open('https://exemple.invalid/fenetre');
    });
    await page.waitForTimeout(500);
    expect(page.context().pages()).toHaveLength(1);
    await expect(page).toHaveURL(/\/video\?ecran=carte$/);
    await expect(barre(page)).toBeVisible();
  });

  test("0.76.19 le retour du navigateur ou de la tablette referme l'écran ouvert, sans jamais quitter la page", async ({ page }) => {
    // Un écran ouvert : le retour le referme
    await page.getByRole('link', { name: 'Travaux', exact: true }).click();
    await expect(page).toHaveURL(/ecran=travaux/);
    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page).toHaveURL(/\/video$/);
    // Un retour de plus reste sur l'accueil : il garde une entrée à son adresse
    await page.goBack();
    await expect(page).toHaveURL(/\/video$/);
    await expect(page.locator('video')).toBeVisible();

    // Une carte ouverte dans l'écran des communes : le retour referme l'écran,
    // et l'accueil le retient encore
    const cadre = await ouvrirCommunes(page);
    await ouvrirUneCarte(cadre);
    await expect(retour(page)).toHaveText('Revenir aux communes');
    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/video$/);
    await expect(page.locator('video')).toBeVisible();
  });
});

test.describe("0.76 Écran de salon - les films des modules", () => {
  test.beforeEach(async ({ page }) => {
    // Les films ne se téléchargent pas pendant les essais : un fichier vide suffit
    await page.route('**/video/modules/*.mp4', (route) => route.fulfill({ status: 200, contentType: 'video/mp4', body: '' }));
    await page.goto('/video', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('video')).toBeVisible();
  });

  test("0.76.21 l'icône Films ouvre le choix des cinq films, dans l'ordre et aux noms des modules", async ({ page }) => {
    const video = page.locator('.lecteur video');
    await expect.poll(() => video.evaluate((v) => v.paused)).toBe(false);
    await page.getByRole('link', { name: 'Films' }).click();
    const ecran = page.getByRole('dialog', { name: "Regarder le film d'un module" });
    await expect(ecran).toBeVisible();
    await expect(page).toHaveURL(/\/video\?ecran=films$/);
    expect(await video.evaluate((v) => v.paused)).toBe(true);
    await expect(ecran.locator('iframe')).toHaveCount(0);
    await expect(ecran.locator('.carte-film__nom')).toHaveText([
      'Carte des projets urbains', 'Travaux du quotidien', 'Chantiers et arrêtés', 'Signalement', 'Diagnostic terrain',
    ]);
    // Chaque carte montre l'affiche de son film et sa durée
    await expect(ecran.locator('.carte-film img').first()).toHaveAttribute('src', '/video/modules/carte.webp');
    await expect(ecran.locator('.carte-film__duree').nth(1)).toHaveText('1 min 20');
    await expect(retour(page)).toHaveText('Revenir à la vidéo');
  });

  test("0.76.22 un film choisi prend l'écran avec ses sous-titres, et le retour remonte d'un cran", async ({ page }) => {
    await page.getByRole('link', { name: 'Films' }).click();
    const ecran = barre(page);
    await ecran.getByRole('button', { name: /Travaux du quotidien/ }).click();
    const film = ecran.locator('video');
    await expect(film).toHaveAttribute('src', '/video/modules/travaux.mp4');
    await expect(film.locator('track')).toHaveAttribute('src', '/video/modules/travaux.vtt');
    await expect(page.locator('#titre-vue')).toHaveText('Travaux du quotidien');
    await expect(retour(page)).toHaveText('Revenir aux films');
    // Premier cran : retour au choix des films
    await retour(page).click();
    await expect(ecran.locator('.carte-film')).toHaveCount(5);
    await expect(page.locator('#titre-vue')).toHaveText("Regarder le film d'un module");
    // Second cran : retour à la vidéo, qui repart
    await retour(page).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect.poll(() => page.locator('video').evaluate((v) => v.paused)).toBe(false);
  });

  test("0.76.23 à la fin d'un film, l'écran revient au choix ; Échap aussi remonte d'un cran", async ({ page }) => {
    await page.getByRole('link', { name: 'Films' }).click();
    const ecran = barre(page);
    await ecran.getByRole('button', { name: /Signalement/ }).click();
    await expect(ecran.locator('video')).toHaveAttribute('src', '/video/modules/participer.mp4');
    await ecran.locator('video').evaluate((v) => v.dispatchEvent(new Event('ended')));
    await expect(ecran.locator('.carte-film')).toHaveCount(5);
    await ecran.getByRole('button', { name: /Diagnostic terrain/ }).click();
    await expect(ecran.locator('video')).toHaveAttribute('src', '/video/modules/diagnostic.mp4');
    // Ses sous-titres sont dans l'image : aucune piste ne vient les doubler
    await expect(ecran.locator('video track')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(ecran.locator('.carte-film')).toHaveCount(5);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe("0.76 Écran de salon - le retour à la vidéo", () => {
  test("0.76.20 après une minute sans geste, un rappel prévient, puis tout se referme et la vidéo repart", async ({ page }) => {
    await page.clock.install();
    await page.goto('/video', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: 'Diagnostic', exact: true }).click();
    const ecran = page.getByRole('dialog', { name: 'Diagnostic terrain' });
    await expect(ecran).toBeVisible();

    await page.clock.fastForward(52_000);
    await expect(ecran.getByText(/Nous revenons à la vidéo dans \d+ secondes\./)).toBeVisible();
    await ecran.getByRole('button', { name: 'Rester sur cet écran' }).click();
    await expect(ecran.getByText(/Nous revenons à la vidéo/)).toHaveCount(0);

    await page.clock.fastForward(71_000);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect.poll(() => page.locator('video').evaluate((v) => v.paused)).toBe(false);
  });
});

test.describe("0.76 Écran de salon - gardé sur la tablette", () => {
  // Le travailleur du salon passe devant page.route : ici, rien n'est simulé
  test("0.76.27 la tablette garde la vidéo, les films et les écrans du stand, et l'accueil se rouvre sans réseau", async ({ page, context }) => {
    test.setTimeout(120_000);
    await page.addInitScript(() => localStorage.setItem('op-salon-sw-essai', '1'));
    await page.goto('/video', { waitUntil: 'domcontentloaded' });
    // Les cinq films des modules : celui de l'accueil est celui du Diagnostic terrain
    await expect.poll(() => page.evaluate(async () => {
      const films = await caches.open('salon-films-1').then((c) => c.keys());
      return films.filter((r) => r.url.endsWith('.mp4')).length;
    }), { timeout: 90_000 }).toBe(5);
    const pages = await page.evaluate(async () => (await caches.open('salon-pages-1').then((c) => c.keys())).map((r) => new URL(r.url).pathname));
    expect(pages).toEqual(expect.arrayContaining(['/video', '/carte-postale/', '/roue']));
    // Rien de ce qui passe par les fonctions ni la mesure n'est gardé
    const fichiers = await page.evaluate(async () => (await caches.open('salon-fichiers-1').then((c) => c.keys())).map((r) => new URL(r.url).pathname));
    expect(fichiers.some((p) => /^\/(api|ph)\//.test(p))).toBe(false);
    expect(fichiers.some((p) => p.startsWith('/carte-publique/assets/'))).toBe(true);

    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('link', { name: 'Carte postale' })).toBeVisible();
    // La vidéo de l'accueil se lit depuis l'appareil, par morceaux
    await expect.poll(() => page.locator('video').first().evaluate((v) => v.readyState), { timeout: 15_000 }).toBeGreaterThanOrEqual(2);
    await context.setOffline(false);
  });
});
