// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import { deLaCommune } from '../admin-src/src/lib/texte.js';

/**
 * L'écran des communes du stand (/cartes/?kiosk=1, carte-src : PageStand.vue).
 * Les adresses (sans kiosk=1, /cartes/ mène à /ville/ : la page du site qui
 * doublait l'index des villes est retirée), le catalogue embarqué par l'edge
 * `cartes` hors des moteurs, puis l'écran : rotation des scènes, veille,
 * cartes ouvertes en couche, saisie plein écran, panneau pour emporter la
 * carte, génération d'une nouvelle carte par l'écran /demo/ ouvert en couche
 * (jamais à la place de la page : la tablette sortirait du plein écran).
 *
 * Aucune vraie génération n'est lancée : le flux du serveur est un double
 * d'EventSource, l'annuaire des communes, le QR code et /api/demo-lead des
 * réponses écrites ici, les vues aériennes un pixel. Les cartes ouvertes en
 * couche sont des coquilles, sauf là où l'on vérifie que la destination sert
 * la vraie application.
 *
 * Section : 0.38 - Les cartes des communes
 */

const STAND = '/cartes/?kiosk=1';

// Un JPEG d'un pixel tient lieu de vue aérienne : le service de l'IGN n'est jamais appelé
const PIXEL_JPEG = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=', 'base64');

const INCONNUE = { nom: 'Trifouillis-les-Oies', code: '00002', population: 12000, departement: { nom: 'Nulle part' }, centre: { type: 'Point', coordinates: [2.1, 47.2] } };

/** Une carte et une fiche ouvertes en couche : des coquilles */
const estUneCarte = (url) => /^\/ville\/(essai-[a-z0-9-]+|metropole-lyon)\/carte$/.test(url.pathname);
async function coquilles(page) {
  await page.route(estUneCarte, (route) => route.fulfill({
    status: 200,
    contentType: 'text/html; charset=utf-8',
    body: `<!doctype html><html lang="fr"><body><h1>Carte</h1>
      <a id="dehors" href="https://exemple.invalid/ailleurs" target="_blank">Ailleurs</a>
      <a id="dedans" href="/fiche/essai-test/cat/projet" target="_blank">Une fiche</a></body></html>`,
  }));
  await page.route((url) => url.pathname.startsWith('/fiche/essai-test/'), (route) => route.fulfill({
    status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><html lang="fr"><body><h1>Fiche</h1></body></html>',
  }));
}

/** Les doubles communs : le ciel, le QR code, le flux de génération dans
 *  toutes les frames (`window.__envoyer` y joue le serveur), la scène WebGL
 *  de l'écran de génération coupée */
async function preparer(page) {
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
    window.__envoyer = (o) => window.__sse?.onmessage?.({ data: JSON.stringify(o) });
  });
  await page.route('**/data.geopf.fr/**', (route) => route.fulfill({ status: 200, contentType: 'image/jpeg', body: PIXEL_JPEG }));
  await page.route('**/api.qrserver.com/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: '' }));
}

const annuaire = (page, communes) => page.route('**/geo.api.gouv.fr/**', (route) => {
  const url = route.request().url();
  const corps = url.includes('geometry=contour') ? { type: 'Feature', properties: {}, geometry: null }
    : url.includes('communes?') ? communes : (communes[0] || {});
  return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(corps) });
});

/** Le catalogue tel que l'edge le pose dans l'écran du stand */
async function catalogueServi(request) {
  const reponse = await request.get(STAND);
  const html = await reponse.text();
  const brut = html.match(/<script type="application\/json" id="cartes-catalogue">([\s\S]*?)<\/script>/)?.[1] || '{}';
  return { reponse, html, catalogue: JSON.parse(brut) };
}

/** Le chemin et la requête d'une redirection */
const cible = (reponse) => {
  const u = new URL(reponse.headers().location || '', 'http://x');
  return u.pathname + u.search;
};

/** Une commune du catalogue que l'annuaire rendrait sous le même nom, au même endroit */
const slugDeCommune = (nom) => String(nom || '').replace(/[œŒ]/g, 'oe').replace(/[æÆ]/g, 'ae').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const communeConnue = (catalogue) => catalogue.villes.find((v) => v.lat != null && v.lng != null && v.slug === `essai-${slugDeCommune(v.nom)}`);
const commeAnnuaire = (v) => ({ nom: v.nom, code: '00001', population: 30000, departement: { nom: v.departement || 'Quelque part' }, centre: { type: 'Point', coordinates: [v.lng, v.lat] } });

const champ = (lieu) => lieu.getByRole('combobox', { name: 'Nom de votre commune' });
const scene = (page) => page.locator('[data-scene]');
const couche = (page) => page.locator('iframe[title^="La carte "]');
const generation = (page) => page.locator('iframe[title="La construction de la carte de la commune"]');
const porte = (page) => page.getByRole('button', { name: /Tapez le nom de votre commune/ });
const saisie = (page) => page.getByRole('dialog', { name: 'Tapez le nom de votre commune' });

async function ouvrirStand(page, url = STAND) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__cartes && window.__cartes.vitrine().length > 0);
}

/** Lance depuis la saisie du stand la génération d'une commune inconnue et
 *  rend la frame de l'écran de génération, prête à recevoir des messages */
async function lancerGeneration(page) {
  await annuaire(page, [INCONNUE]);
  await porte(page).click();
  await champ(page).fill('Trif');
  await page.getByRole('option', { name: /Trifouillis-les-Oies/ }).click();
  await expect(generation(page)).toBeVisible();
  const frame = await (await generation(page).elementHandle()).contentFrame();
  expect(frame).toBeTruthy();
  await frame.waitForURL(/\/demo\//);
  await frame.waitForFunction(() => window.__sse);
  return frame;
}

const DONE = (slug, nom) => ({
  type: 'done', url: `/ville/${slug}/carte`, ville: slug, communeNom: nom, communeInsee: '00002', projectsCount: 7,
  stats: { sources: 20, verified: 7, precise: 7, illustrated: 4 },
});

/** Finit la génération dans la frame et clique « Découvrir la carte » */
async function decouvrir(frame, slug, nom) {
  await frame.evaluate((m) => window.__envoyer(m), DONE(slug, nom));
  await frame.getByLabel(/Votre adresse e-mail/).fill('vazy');
  await frame.getByRole('button', { name: 'Ouvrir la carte' }).click();
  await frame.getByRole('link', { name: 'Découvrir la carte' }).click();
}

// ═════════════════════════════════════════════════════════
// 0.38 - Les adresses et le catalogue
// ═════════════════════════════════════════════════════════
test.describe('0.38 - Les cartes des communes : adresses et catalogue', () => {
  test('0.38.1 - sans kiosk=1, /cartes/ mène à l\'index des villes', async ({ page, request }) => {
    for (const adresse of ['/cartes/', '/cartes', '/cartes/?utm_source=flyer', '/cartes/?kiosk=0']) {
      const reponse = await request.get(adresse, { maxRedirects: 0 });
      expect(reponse.status(), adresse).toBe(301);
      // Netlify garde la requête d'origine (les utm_* d'un lien imprimé voyagent avec)
      expect(new URL(reponse.headers().location || '', 'http://x').pathname, adresse).toBe('/ville/');
    }
    // Dans un navigateur, l'ancienne adresse ouvre la page des villes
    await page.goto('/cartes/', { waitUntil: 'domcontentloaded' });
    await page.waitForURL((u) => u.pathname === '/ville/');
  });

  test('0.38.2 - l\'écran du stand embarque le catalogue, hors des moteurs', async ({ request }) => {
    const { reponse, html, catalogue } = await catalogueServi(request);
    expect(reponse.status()).toBe(200);
    // Un aperçu de Netlify ajoute son propre noindex : on ne vérifie que le nôtre
    expect(reponse.headers()['x-robots-tag']).toContain('nofollow');
    expect(html).toMatch(/<meta name="robots" content="noindex, nofollow">/);
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('application/ld+json');
    expect(catalogue.villes.length).toBeGreaterThan(10);
    expect(catalogue.totaux.communes).toBe(catalogue.villes.length);
    expect(catalogue.lyon?.nom).toBe('Métropole de Lyon');
    // Les images de notre stockage sont demandées réduites, sans recadrage :
    // sans resize=contain, le service garde la hauteur d'origine et rogne
    const images = [...catalogue.villes, catalogue.lyon].flatMap((v) => [v.logo, ...v.fiches.map((f) => f.image)]).filter((u) => u.includes('supabase.co'));
    expect(images.length).toBeGreaterThan(10);
    for (const u of images) expect(u).toMatch(/\/render\/image\/public\/.*width=\d+&resize=contain/);
  });

  test('0.38.3 - une seule adresse pour le stand : /cartes et /kiosk y mènent', async ({ request }) => {
    const sansBarre = await request.get('/cartes?kiosk=1', { maxRedirects: 0 });
    expect(sansBarre.status()).toBe(301);
    expect(cible(sansBarre)).toBe('/cartes/?kiosk=1');
    const kiosque = await request.get('/kiosk', { maxRedirects: 0 });
    expect(kiosque.status()).toBe(301);
    expect(kiosque.headers().location).toMatch(/\/cartes\/\?kiosk=1$/);
  });
});

// ═════════════════════════════════════════════════════════
// 0.38 - Le stand
// ═════════════════════════════════════════════════════════
test.describe('0.38 - Les cartes des communes : le stand', () => {
  // Les animations courtes : `reducedMotion` n'est une option de test.use que dans contextOptions
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('0.38.4 - les scènes se relaient toutes seules et reviennent à l\'accueil', async ({ page }) => {
    await page.clock.install();
    await preparer(page);
    await ouvrirStand(page);
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
    await expect(page.getByRole('heading', { level: 1, name: 'Voyez la carte des projets de votre commune' })).toBeVisible();
    const vitrine = await page.evaluate(() => window.__cartes.vitrine());

    // Après l'accueil, trois communes de la vitrine, chacune sur sa vue du ciel ;
    // chaque scène attend son image avant d'armer la suivante
    await page.clock.runFor(15500);
    for (let i = 0; i < 3; i += 1) {
      if (i) await page.clock.runFor(12500);
      await expect(scene(page)).toHaveAttribute('data-scene', 'ville');
      const nom = await scene(page).getAttribute('aria-label');
      await expect(scene(page).getByRole('button', { name: `Ouvrir la carte ${deLaCommune(nom).join('')}`, exact: true })).toBeVisible();
    }
    expect(vitrine.length).toBeGreaterThan(3);
    // Puis comment la carte se construit, puis l'accueil de nouveau
    await page.clock.runFor(12500);
    await expect(scene(page)).toHaveAttribute('data-scene', 'comment');
    await expect(page.getByRole('heading', { name: 'Comment la carte se construit' })).toBeVisible();
    await page.clock.runFor(11500);
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
  });

  test('0.38.5 - un geste retient la scène, puis la rotation repart de l\'accueil', async ({ page }) => {
    await page.clock.install();
    await preparer(page);
    await ouvrirStand(page);
    await page.clock.runFor(2000);
    await page.mouse.click(640, 200);
    // Sans ce geste, l'accueil aurait cédé la place à 15 s
    await page.clock.runFor(17000);
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
    // Vingt secondes de calme : la rotation reprend, toujours depuis l'accueil
    await page.clock.runFor(5000);
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
    await page.clock.runFor(15500);
    await expect(scene(page)).toHaveAttribute('data-scene', 'ville');
  });

  test('0.38.6 - une commune de la liste s\'ouvre en couche, rien n\'en sort, et elle se referme', async ({ page }) => {
    await preparer(page);
    await coquilles(page);
    await ouvrirStand(page);
    await page.getByRole('button', { name: /^Les \d+ cartes$/ }).click();
    const liste = page.getByRole('dialog', { name: 'Les communes qui ont déjà leur carte' });
    await expect(liste).toBeVisible();
    // Sur le stand, une commune est un bouton : aucun lien ne quitte la page
    await expect(liste.locator('a')).toHaveCount(0);
    const nom = (await liste.locator('ul button').nth(1).locator('span.truncate').first().textContent())?.trim() || '';
    await liste.locator('ul button').nth(1).click();
    await expect(liste).toBeHidden();
    await expect(couche(page)).toHaveAttribute('title', `La carte ${deLaCommune(nom).join('')}`);
    await expect(couche(page)).toHaveAttribute('src', /^\/ville\/essai-[a-z0-9-]+\/carte$/);
    expect(new URL(page.url()).pathname).toBe('/cartes/');

    // Un lien vers un autre site est neutralisé, et le visiteur sait pourquoi ;
    // un nouvel onglet est ramené dans le cadre
    const cadre = page.frameLocator('iframe[title^="La carte "]');
    await expect(cadre.locator('h1')).toHaveText('Carte');
    await cadre.locator('#dehors').click();
    await expect(cadre.locator('h1')).toHaveText('Carte');
    await expect(page.getByRole('status').filter({ hasText: 'Les autres sites ne s’ouvrent pas sur cet écran' })).toBeVisible();
    await cadre.locator('#dedans').click();
    await expect(cadre.locator('h1')).toHaveText('Fiche');
    expect(page.context().pages()).toHaveLength(1);

    await page.getByRole('button', { name: 'Revenir à l’accueil' }).click();
    await expect(couche(page)).toHaveCount(0);
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
  });

  test('0.38.7 - sans geste, une carte ouverte prévient puis rend l\'écran à l\'accueil', async ({ page }) => {
    await page.clock.install();
    await preparer(page);
    await coquilles(page);
    await ouvrirStand(page, `${STAND}&ouvrir=essai-trifouillis&nom=Trifouillis`);
    await expect(couche(page)).toBeVisible();
    const rappel = page.getByRole('status').filter({ hasText: 'revient à l’accueil' });
    await page.clock.runFor(60000);
    await expect(rappel).toHaveCount(0);
    await page.clock.runFor(7000);
    await expect(rappel).toBeVisible();
    // Un geste suffit à rester
    await page.getByText('Trifouillis', { exact: true }).click();
    await page.clock.runFor(2000);
    await expect(rappel).toHaveCount(0);
    // Puis, plus rien : la carte se referme, l'accueil reprend
    await page.clock.runFor(76000);
    await expect(couche(page)).toHaveCount(0);
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
  });

  test('0.38.8 - la saisie plein écran distingue une carte déjà construite d\'une carte à construire', async ({ page, request }) => {
    const { catalogue } = await catalogueServi(request);
    const connue = communeConnue(catalogue);
    await preparer(page);
    await coquilles(page);
    await annuaire(page, [commeAnnuaire(connue), INCONNUE]);
    await ouvrirStand(page);
    await porte(page).click();
    await expect(saisie(page)).toBeVisible();
    // Le focus est donné dans le geste : Android n'ouvre son clavier qu'ainsi
    await expect(champ(page)).toBeFocused();
    await champ(page).fill('Tri');
    const options = page.getByRole('option');
    await expect(options).toHaveCount(2);
    await expect(options.nth(0)).toContainText('Sa carte existe');
    await expect(options.nth(1)).toContainText('3 à 4 minutes');
    await options.nth(0).click();
    await expect(saisie(page)).toBeHidden();
    await expect(couche(page)).toHaveAttribute('src', `/ville/${connue.slug}/carte`);
    await page.getByRole('button', { name: 'Revenir à l’accueil' }).click();
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
  });

  test('0.38.9 - une commune sans carte se construit en couche, la page reste en place, puis sa carte s\'ouvre', async ({ page }) => {
    await preparer(page);
    await coquilles(page);
    await ouvrirStand(page, `${STAND}&k=stand`);
    const frame = await lancerGeneration(page);
    // L'écran de génération est ouvert PAR-DESSUS la page, jamais à sa place
    expect(new URL(page.url()).pathname).toBe('/cartes/');
    const u = new URL(await generation(page).getAttribute('src') || '', 'http://stand.test');
    expect(u.pathname).toBe('/demo/');
    expect(u.searchParams.get('commune')).toBe('00002');
    expect(u.searchParams.get('auto')).toBe('1');
    expect(u.searchParams.get('kiosk')).toBe('1');
    expect(u.searchParams.get('k')).toBe('stand');
    expect(u.searchParams.get('retour')).toBe('/cartes/?kiosk=1&k=stand');
    await expect(saisie(page)).toBeHidden();

    // « Découvrir la carte » ouvre la carte construite en couche, dans la page des cartes
    await decouvrir(frame, 'essai-trifouillis-les-oies', 'Trifouillis-les-Oies');
    await expect(generation(page)).toHaveCount(0);
    await expect(couche(page)).toHaveAttribute('title', 'La carte de Trifouillis-les-Oies');
    await expect(couche(page)).toHaveAttribute('src', '/ville/essai-trifouillis-les-oies/carte');
    expect(new URL(page.url()).pathname).toBe('/cartes/');
    expect(page.context().pages()).toHaveLength(1);
  });

  test('0.38.10 - pendant une construction, « Revenir aux cartes » referme la couche et la rotation repart', async ({ page }) => {
    await preparer(page);
    await ouvrirStand(page);
    const frame = await lancerGeneration(page);
    await frame.locator('header[aria-label="Construction de la carte"]').getByRole('button', { name: 'Revenir aux cartes' }).click();
    await expect(generation(page)).toHaveCount(0);
    await expect(couche(page)).toHaveCount(0);
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
    expect(new URL(page.url()).pathname).toBe('/cartes/');
  });

  test('0.38.11 - emporter une carte : un code à scanner, et le lien par e-mail', async ({ page }) => {
    await preparer(page);
    await coquilles(page);
    let recu = null;
    await page.route('**/api/demo-lead', (route) => {
      recu = route.request().postDataJSON();
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, stored: true, mailed: true }) });
    });
    await ouvrirStand(page, `${STAND}&ouvrir=essai-trifouillis&nom=Trifouillis`);
    await page.getByRole('button', { name: 'Emporter cette carte' }).click();
    const panneau = page.getByRole('dialog');
    await expect(panneau).toBeVisible();
    const qr = await panneau.getByRole('img', { name: /Code à scanner/ }).getAttribute('src');
    expect(decodeURIComponent(qr || '')).toContain('https://openprojets.com/ville/essai-trifouillis/carte');
    // Une adresse incomplète est refusée sur place, sans rien envoyer
    const email = panneau.getByLabel('Ou recevez le lien par e-mail');
    await email.fill('maire@ville');
    await panneau.getByRole('button', { name: 'Recevoir le lien' }).click();
    await expect(panneau.getByRole('alert')).toBeVisible();
    expect(recu).toBeNull();
    await email.fill('maire@ville.fr');
    await panneau.getByRole('button', { name: 'Recevoir le lien' }).click();
    await expect(panneau.getByRole('status')).toHaveText('Merci, le lien part sur votre adresse.');
    expect(recu.ville).toBe('essai-trifouillis');
    expect(recu.kiosk).toBe(true);
  });

  test('0.38.12 - la Métropole de Lyon s\'emporte par le code seulement', async ({ page }) => {
    await preparer(page);
    await coquilles(page);
    await ouvrirStand(page, `${STAND}&ouvrir=metropole-lyon&nom=M%C3%A9tropole%20de%20Lyon`);
    await expect(couche(page)).toHaveAttribute('title', 'La carte de Métropole de Lyon');
    await page.getByRole('button', { name: 'Emporter cette carte' }).click();
    const panneau = page.getByRole('dialog');
    await expect(panneau.getByRole('img', { name: /Code à scanner/ })).toBeVisible();
    await expect(panneau.getByLabel('Ou recevez le lien par e-mail')).toHaveCount(0);
  });

  test('0.38.13 - au retour de l\'écran de génération, la carte demandée s\'ouvre, puis l\'adresse est nettoyée', async ({ page }) => {
    await preparer(page);
    await coquilles(page);
    await ouvrirStand(page, `${STAND}&ouvrir=essai-trifouillis&nom=Trifouillis`);
    await expect(couche(page)).toHaveAttribute('src', '/ville/essai-trifouillis/carte');
    await page.getByRole('button', { name: 'Revenir à l’accueil' }).click();
    await expect(couche(page)).toHaveCount(0);
    // Un rechargement ne rouvrirait pas cette carte
    expect(new URL(page.url()).search).toBe('?kiosk=1');
    // Seules les cartes d'essai et la Métropole s'ouvrent par l'adresse
    await ouvrirStand(page, `${STAND}&ouvrir=grenoble&nom=Grenoble`);
    await expect(couche(page)).toHaveCount(0);
  });

  test('0.38.14 - sur le stand, la marque n\'est pas un lien', async ({ page }) => {
    await preparer(page);
    await ouvrirStand(page);
    await expect(page.getByRole('link')).toHaveCount(0);
  });

  test('0.38.15 - après génération, la destination sert la vraie application carte', async ({ page, request }) => {
    const ville = (await catalogueServi(request)).catalogue.villes[0];
    await preparer(page);
    await ouvrirStand(page);
    const frame = await lancerGeneration(page);
    await decouvrir(frame, ville.slug, ville.nom);
    await expect(couche(page)).toHaveAttribute('src', `/ville/${ville.slug}/carte`);
    const carte = page.frameLocator('iframe[title^="La carte "]');
    await expect(carte.locator('script[src^="/carte-publique/assets/"]').first()).toBeAttached({ timeout: 20000 });
    expect(new URL(page.url()).pathname).toBe('/cartes/');
    expect(page.context().pages()).toHaveLength(1);
  });

  test('0.38.16 - changer de format conserve la saisie puis la génération en cours', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 1280 });
    await preparer(page);
    await annuaire(page, [INCONNUE]);
    await ouvrirStand(page);
    await porte(page).click();
    await champ(page).fill('Trif');
    // Un clavier peut réduire la hauteur au point de changer de forme
    await page.setViewportSize({ width: 800, height: 480 });
    await expect(saisie(page)).toBeVisible();
    await expect(champ(page)).toHaveValue('Trif');
    await page.getByRole('option', { name: /Trifouillis-les-Oies/ }).click();
    await expect(generation(page)).toBeVisible();
    await page.setViewportSize({ width: 800, height: 1280 });
    await expect(generation(page)).toBeVisible();
  });

  test('0.38.17 - la recherche distingue une panne de l\'annuaire et permet de réessayer', async ({ page }) => {
    await preparer(page);
    await page.route('**/geo.api.gouv.fr/**', (route) => route.fulfill({ status: 503, body: '' }));
    await ouvrirStand(page);
    await porte(page).click();
    await champ(page).fill('Trif');
    await expect(saisie(page).getByText('L’annuaire des communes ne répond pas pour le moment.')).toBeVisible();
    await page.unroute('**/geo.api.gouv.fr/**');
    await annuaire(page, [INCONNUE]);
    await champ(page).fill('Trifou');
    await expect(page.getByRole('option', { name: /Trifouillis-les-Oies/ })).toBeVisible();
  });

  test('0.38.18 - sans geste, la saisie et la liste rendent l\'écran à l\'accueil', async ({ page }) => {
    await page.clock.install();
    await preparer(page);
    await ouvrirStand(page);
    await porte(page).click();
    await expect(saisie(page)).toBeVisible();
    await page.clock.runFor(46000);
    await expect(saisie(page)).toBeHidden();
    await page.getByRole('button', { name: /^Les \d+ cartes$/ }).click();
    const liste = page.getByRole('dialog', { name: 'Les communes qui ont déjà leur carte' });
    await expect(liste).toBeVisible();
    await page.clock.runFor(46000);
    await expect(liste).toBeHidden();
    await expect(scene(page)).toHaveAttribute('data-scene', 'accueil');
  });

  for (const [width, height] of [[800, 480], [600, 960]]) {
    test(`0.38.19 - emporter la carte reste utilisable à ${width} x ${height}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height });
      await preparer(page);
      await coquilles(page);
      await ouvrirStand(page, `${STAND}&ouvrir=essai-vandoeuvre-les-nancy&nom=Vand%C5%93uvre-l%C3%A8s-Nancy`);
      for (const nom of ['Revenir à l’accueil', 'Emporter cette carte']) {
        const box = await page.getByRole('button', { name: nom }).boundingBox();
        expect.soft(box.x).toBeGreaterThanOrEqual(0);
        expect.soft(box.x + box.width).toBeLessThanOrEqual(width);
      }
      await page.getByRole('button', { name: 'Emporter cette carte' }).click();
      const panneau = page.getByRole('dialog');
      await expect(panneau).toBeVisible();
      for (const controle of [panneau.getByRole('button', { name: 'Fermer' }), panneau.getByLabel('Ou recevez le lien par e-mail'), panneau.getByRole('button', { name: 'Recevoir le lien' })]) {
        await controle.scrollIntoViewIfNeeded();
        const box = await controle.boundingBox();
        expect.soft(box.x).toBeGreaterThanOrEqual(0);
        expect.soft(box.x + box.width).toBeLessThanOrEqual(width);
        expect.soft(box.y).toBeGreaterThanOrEqual(0);
        expect.soft(box.y + box.height).toBeLessThanOrEqual(height);
      }
      await page.screenshot({ path: testInfo.outputPath(`emporter-${width}.png`) });
      await panneau.getByRole('button', { name: 'Fermer' }).click();
      await expect(panneau).toBeHidden();
    });
  }
});
