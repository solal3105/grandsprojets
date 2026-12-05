// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import fs from 'node:fs';
import { EPOQUES, EPOQUE_DE_DEPART, accroche, epoque, inscription, suggestions } from '../carte-src/src/lib/carte-postale/epoques.js';
import { lireResultats, zoomDuLieu } from '../carte-src/src/lib/carte-postale/adresse.js';
import { adresseTuile, adresseWms, chargerTuile, sourceIgn } from '../carte-src/src/lib/carte-postale/tuiles.js';

/**
 * La carte postale (/carte-postale/, page carte-postale.html de carte-src).
 *
 * Aucun appel réel : le géocodage de la Géoplateforme et geo.api.gouv.fr
 * répondent par des données figées, les tuiles de l'IGN sont refusées (la
 * carte reste sur son fond), la mesure d'audience est remplacée par un
 * journal. Les calculs (époques, adresses, tuiles) se vérifient sans
 * navigateur, en important les modules eux-mêmes.
 */

const CITY = { nom: 'Bourgoin-Jallieu', code: '38053', population: 28000 };
const lieu = (coordonnees, proprietes) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: coordonnees }, properties: proprietes });
const FEATURES = [
  lieu([5.277663, 45.586162], { label: '12 Rue de la Liberté 38300 Bourgoin-Jallieu', name: '12 Rue de la Liberté',
    type: 'housenumber', postcode: '38300', city: CITY.nom, citycode: CITY.code }),
  lieu([5.276, 45.585], { label: 'Rue de la Liberté 38300 Bourgoin-Jallieu', name: 'Rue de la Liberté',
    type: 'street', postcode: '38300', city: CITY.nom, citycode: CITY.code }),
  // Les lieux nommés de l'IGN rendent des tableaux là où les adresses rendent des chaînes
  lieu([5.288217, 45.589966], { name: ['Stade Pierre Rajon'], toponym: 'Stade Pierre Rajon', _type: 'poi',
    postcode: ['38300'], city: [CITY.nom], citycode: [CITY.code] }),
];
const ANNEE = new Date().getFullYear();

/** La page, ses services extérieurs remplacés ; `geocodage` répond à la recherche.
 * Sans `mouvement`, la page se voit demander moins d'animations : la plongée et
 * les fondus sont instantanés. La préférence est posée sur la page elle-même :
 * `test.use({ reducedMotion })` arrive dans la fixture sans que la page la voie
 * (constaté avec Playwright 1.58). */
async function ouvrir(page, geocodage = (route) => route.fulfill({ json: { type: 'FeatureCollection', features: FEATURES } }), { mouvement = false } = {}) {
  await page.emulateMedia({ reducedMotion: mouvement ? 'no-preference' : 'reduce' });
  await page.route('**/modules/analytics.js', (route) => route.fulfill({
    contentType: 'text/javascript',
    body: 'window.__mesures = []; window.OPAnalytics = { capture: (e, p) => window.__mesures.push([e, p]), space: () => "carte-postale" };',
  }));
  await page.route('**/geo.api.gouv.fr/**', (route) => route.fulfill({ json: [CITY] }));
  await page.route('**/data.geopf.fr/wmts?*', (route) => route.abort());
  await page.route('**/data.geopf.fr/wms-r/**', (route) => route.abort());
  await page.route('**/data.geopf.fr/geocodage/search?*', geocodage);
  await page.goto('/carte-postale/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Une carte postale de votre commune' })).toBeVisible();
}

const champ = (page) => page.getByRole('combobox', { name: 'Adresse, rue ou commune' });
const options = (page) => page.locator('#lieux [role="option"]');

async function choisir(page, saisie = '12 rue de la Liberté', rang = 0) {
  await champ(page).fill(saisie);
  await expect(options(page).first()).toBeVisible();
  await options(page).nth(rang).click();
  await expect(page.locator('header')).toContainText(CITY.nom);
}

test.describe('0.40 - Carte postale : calculs', () => {
  test('0.40.1 - Chaque époque a son identifiant, sa période et ses tuiles au WMTS de l\'IGN', () => {
    expect(new Set(EPOQUES.map((e) => e.id)).size).toBe(EPOQUES.length);
    for (const e of EPOQUES) {
      expect(e.titre && e.court && e.periode).toBeTruthy();
      expect(e.tiles[0]).toMatch(/^https:\/\/data\.geopf\.fr\/wmts\?.*TILEMATRIX=\{z\}&TILEROW=\{y\}&TILECOL=\{x\}$/);
    }
    expect(epoque(EPOQUE_DE_DEPART).annee).toBe(1957);
  });

  test("0.40.2 - L'accroche compte les années, et le présent a la sienne", () => {
    expect(accroche(epoque('photo-1950'), 2026)).toBe("Cette carte a 69 ans.\nÀ vous d'écrire la suite.");
    expect(accroche(epoque('aujourdhui'), 2026)).toMatch(/^Votre commune aujourd'hui\./);
    expect(accroche(null, 2026)).toMatch(/^Votre commune a une histoire\./);
  });

  test("0.40.3 - Les inscriptions proposées reprennent la commune et l'époque", () => {
    const e = epoque('cassini');
    expect(inscription('Annecy', e, 'periode', 2026)).toBe('Annecy, XVIIIe siècle');
    for (const modele of suggestions('Annecy', e, 2026)) expect(inscription('Annecy', e, modele, 2026)).toContain('Annecy');
    expect(suggestions('Annecy', epoque('aujourdhui'), 2026)).not.toContain('age');
  });

  test('0.40.4 - Le zoom dépend du lieu : un numéro de près, une grande ville de loin', () => {
    expect(zoomDuLieu({ type: 'housenumber', commune: CITY })).toBe(17);
    expect(zoomDuLieu({ type: 'street', commune: CITY })).toBe(16);
    expect(zoomDuLieu({ type: 'municipality', commune: { population: 500000 } })).toBeLessThan(zoomDuLieu({ type: 'municipality', commune: { population: 800 } }));
  });

  test('0.40.5 - Les résultats du géocodage sont lus sans doublon ni coordonnée fausse', () => {
    const commune = lieu([5.27, 45.58], { label: 'Bourgoin-Jallieu', name: 'Bourgoin-Jallieu', type: 'municipality', city: CITY.nom, citycode: CITY.code });
    const faux = lieu(['x', 91], { label: 'Nulle part', name: 'Nulle part', type: 'street', city: CITY.nom, citycode: CITY.code });
    const lus = lireResultats([...FEATURES, commune, { ...commune }, faux]);
    expect(lus.map((l) => l.nom)).toEqual(['12 Rue de la Liberté', 'Rue de la Liberté', 'Stade Pierre Rajon', 'Bourgoin-Jallieu']);
    expect(lus[2].commune.nom).toBe(CITY.nom);
  });

  test("0.40.6 - Une tuile refusée par le WMTS est reprise au WMS, une tuile absente ne l'est pas", async () => {
    const wmts = 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS.1965-1980'
      + '&STYLE=BDORTHOHISTORIQUE&TILEMATRIXSET=PM_3_18&FORMAT=image%2Fpng&TILEMATRIX=17&TILEROW=46844&TILECOL=67460';
    const image = new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/png' } });
    const signal = new AbortController().signal;
    const appels = [];
    const reseau = (reponses) => async (adresse, options) => {
      appels.push([adresse.includes('wms-r') ? 'wms' : 'wmts', options.cache || 'normal']);
      const r = reponses.shift();
      if (r instanceof Error) throw r;
      return r.clone();
    };

    expect((await chargerTuile(wmts, signal, reseau([image]))).byteLength).toBe(3);

    appels.length = 0;
    const refus = new Response('Layer unknown', { status: 400 });
    const xml = new Response('<ServiceExceptionReport/>', { headers: { 'content-type': 'text/xml' } });
    expect((await chargerTuile(wmts, signal, reseau([refus, xml, image]))).byteLength).toBe(3);
    expect(appels).toEqual([['wmts', 'normal'], ['wms', 'normal'], ['wms', 'reload']]);

    appels.length = 0;
    await expect(chargerTuile(wmts, signal, reseau([new Response('', { status: 404 })]))).rejects.toMatchObject({ status: 404 });
    expect(appels).toHaveLength(1);

    await expect(chargerTuile(wmts, signal, reseau([new Error('réseau'), refus, refus, refus]))).rejects.toThrow(/refusée/);

    const p = new URL(adresseWms(wmts)).searchParams;
    expect(p.get('LAYERS')).toBe('ORTHOIMAGERY.ORTHOPHOTOS.1965-1980');
    expect(p.get('FORMAT')).toBe('image/png');
    expect(p.get('BBOX').split(',').map(Number)).toEqual([
      expect.closeTo(588259.4, 0), expect.closeTo(5714738.0, 0), expect.closeTo(588565.1, 0), expect.closeTo(5715043.7, 0),
    ]);
  });

  test("0.40.7 - La source d'une époque donne chaque tuile à la carte, et laisse une tuile absente à sa voisine", async () => {
    const e = epoque(EPOQUE_DE_DEPART);
    const source = sourceIgn('ign-0', e);
    expect(source).toMatchObject({ id: 'ign-0', type: 'custom', tileSize: 256, maxzoom: e.zoomMax });
    expect(adresseTuile(e.tiles[0], { z: 17, x: 67460, y: 46844 })).toMatch(/^https:\/\/data\.geopf\.fr\/wmts\?.*TILEMATRIX=17&TILEROW=46844&TILECOL=67460$/);
    // Une tuile que l'IGN n'a pas (404) : `undefined`, la carte agrandit celle du niveau au-dessus
    const reseau = globalThis.fetch;
    globalThis.fetch = async () => new Response('', { status: 404 });
    try {
      expect(await source.loadTile({ z: 17, x: 67460, y: 46844 }, { signal: new AbortController().signal })).toBeUndefined();
    } finally {
      globalThis.fetch = reseau;
    }
  });
});

test.describe('0.41 - Carte postale : recherche', () => {
  test('0.41.1 - Trois caractères ouvrent les propositions, le clavier les parcourt, Échap les ferme', async ({ page }) => {
    let demandes = 0;
    await ouvrir(page, (route) => { demandes++; return route.fulfill({ json: { type: 'FeatureCollection', features: FEATURES } }); });
    await champ(page).fill('12');
    await page.waitForTimeout(500);
    expect(demandes).toBe(0);
    await champ(page).fill('12 rue');
    await expect(options(page)).toHaveCount(3);
    await champ(page).press('ArrowDown');
    await champ(page).press('ArrowDown');
    await expect(champ(page)).toHaveAttribute('aria-activedescendant', 'lieu-1');
    await champ(page).press('Escape');
    await expect(options(page)).toHaveCount(0);
    await champ(page).press('Enter');
    await expect(options(page)).toHaveCount(3);
    await champ(page).press('ArrowDown');
    await champ(page).press('ArrowDown');
    await champ(page).press('Enter');
    await expect(champ(page)).toHaveValue('Rue de la Liberté 38300 Bourgoin-Jallieu');
    await expect(page.locator('header')).toContainText(CITY.nom);
  });

  test("0.41.2 - Un nom piégé reste du texte et une réponse tardive ne rouvre pas la liste", async ({ page }) => {
    let liberer;
    const attente = new Promise((ok) => { liberer = ok; });
    const piege = lieu([5.27, 45.58], { label: '<img src=x onerror="window.__pirate=1">', name: '<img src=x onerror="window.__pirate=1">', type: 'street', city: CITY.nom, citycode: CITY.code });
    await ouvrir(page, async (route) => {
      if (new URL(route.request().url()).searchParams.get('q') === 'lente') await attente;
      await route.fulfill({ json: { type: 'FeatureCollection', features: [piege] } }).catch(() => {});
    });
    await champ(page).fill('piège');
    await expect(options(page).first()).toContainText('<img src=x');
    expect(await page.evaluate(() => window.__pirate)).toBeUndefined();

    await champ(page).fill('lente');
    await page.waitForTimeout(400);
    await champ(page).press('Escape');
    liberer();
    await page.waitForTimeout(400);
    await expect(options(page)).toHaveCount(0);
  });

  test('0.41.3 - Aucun résultat et une panne disent quoi faire ensuite', async ({ page }) => {
    let panne = false;
    await ouvrir(page, (route) => (panne ? route.abort() : route.fulfill({ json: { type: 'FeatureCollection', features: [] } })));
    await champ(page).fill('Zzzyx');
    await expect(page.getByRole('status').filter({ hasText: 'Aucun lieu trouvé' })).toContainText('ajoutez la ville ou le code postal');
    panne = true;
    await champ(page).fill('Zzzyxw');
    await expect(page.getByRole('status').filter({ hasText: 'ne répond pas' })).toContainText('Appuyez sur Entrée pour réessayer');
  });

  test('0.41.4 - Un lieu sans commune la retrouve par ses coordonnées', async ({ page }) => {
    const sansCommune = lieu([5.28, 45.59], { name: ['Étang de Saint-Bonnet'], toponym: 'Étang de Saint-Bonnet', _type: 'poi' });
    await ouvrir(page, (route) => route.fulfill({ json: { type: 'FeatureCollection', features: [sansCommune] } }));
    await choisir(page, 'Étang');
    await expect(page.locator('#inscription')).toHaveValue(`${CITY.nom}, 1950 - 1965`);
  });
});

test.describe('0.42 - Carte postale : atelier et sortie', () => {
  test("0.42.1 - L'atelier s'ouvre sur 1957 et les flèches changent d'époque", async ({ page }) => {
    await ouvrir(page);
    await expect(page.locator('[data-epoque]')).toHaveCount(0);
    await choisir(page);
    await expect(page.locator('[data-epoque]')).toHaveCount(EPOQUES.length);
    await expect(page.locator('[data-epoque="photo-1950"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-inscription]')).toHaveText(`${CITY.nom}, 1950 - 1965`);
    await expect(page.locator('[data-carte-postale]')).toContainText(`Cette carte a ${ANNEE - 1957} ans.`);

    await page.locator('[data-epoque="photo-1950"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-epoque="photo-1965"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-inscription]')).toHaveText(`${CITY.nom}, 1965 - 1980`);
    // Dans un champ, les flèches gardent leur rôle
    await page.locator('#inscription').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('[data-epoque="photo-1965"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test("0.42.2 - Une inscription écrite reste ; une suggestion relance le suivi de l'époque", async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    await page.locator('#inscription').fill('Bons baisers de Bourgoin');
    await page.locator('[data-epoque="cassini"]').click();
    await expect(page.locator('[data-inscription]')).toHaveText('Bons baisers de Bourgoin');
    await page.getByRole('group', { name: 'Inscriptions proposées' }).getByRole('button').first().click();
    await expect(page.locator('[data-inscription]')).toHaveText(`${CITY.nom}, XVIIIe siècle`);
    await page.locator('[data-epoque="aujourdhui"]').click();
    await expect(page.locator('[data-inscription]')).toHaveText(`${CITY.nom}, aujourd'hui`);
  });

  test("0.42.3 - L'image téléchargée fait 1181 x 1748 pixels (100 x 148 mm à 300 dpi), avec ou sans bandeau", async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    const telecharger = async () => {
      const [fichier] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: "Télécharger l'image" }).click()]);
      const png = fs.readFileSync(/** @type {string} */ (await fichier.path()));
      return { nom: fichier.suggestedFilename(), largeur: png.readUInt32BE(16), hauteur: png.readUInt32BE(20) };
    };
    expect(await telecharger()).toEqual({ nom: 'carte-postale-bourgoin-jallieu-1957.png', largeur: 1181, hauteur: 1748 });

    await page.getByRole('switch').click();
    await expect(page.locator('[data-carte-postale]')).toHaveAttribute('data-bandeau', 'non');
    await expect(page.locator('[data-carte-postale]')).toContainText('openprojets.com');
    expect(await telecharger()).toMatchObject({ largeur: 1181, hauteur: 1748 });

    const mesures = await page.evaluate(() => window.__mesures.map(([e]) => e));
    expect(mesures).toEqual(['postcard_place_chosen', 'postcard_downloaded', 'postcard_downloaded']);
    const [, sortie] = await page.evaluate(() => window.__mesures.at(-1));
    expect(sortie).toEqual({ commune: CITY.nom, insee: CITY.code, epoque: 'photo-1950', bandeau: false });
  });

  test("0.42.4 - L'impression tient sur une seule page de 100 x 148 mm, sans rien d'autre que la carte", async ({ page }) => {
    await page.addInitScript(() => { window.print = () => { window.__imprime = true; }; });
    await ouvrir(page);
    await choisir(page);
    await page.getByRole('button', { name: 'Imprimer la carte' }).click();
    await expect.poll(() => page.evaluate(() => window.__imprime), { timeout: 20000 }).toBe(true);
    await expect(page.locator('body > div img[alt="Carte postale prête à imprimer"]')).toHaveCount(1);
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
    expect(pdf.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
    const [, l, h] = /\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/.exec(pdf) || [];
    // 100 x 148 mm en points PDF (1 mm = 72 / 25,4 points), à un demi-millimètre près : Chromium arrondit au pixel
    expect(Math.abs(Number(l) - 283.46)).toBeLessThan(1.5);
    expect(Math.abs(Number(h) - 419.53)).toBeLessThan(1.5);
    expect(await page.evaluate(() => window.__mesures.map(([e]) => e))).toContain('postcard_printed');
  });

  test("0.42.5 - Sans QR code, la carte n'est pas imprimée incomplète", async ({ page }) => {
    await page.route('**/assets/qr-*.svg', (route) => route.abort());
    await page.addInitScript(() => { window.print = () => { window.__imprime = true; }; });
    await ouvrir(page);
    await choisir(page);
    await page.getByRole('button', { name: 'Imprimer la carte' }).click();
    await expect(page.getByRole('alert')).toContainText("La carte postale n'a pas pu être préparée", { timeout: 20000 });
    expect(await page.evaluate(() => window.__imprime)).toBeUndefined();
  });

  test("0.42.6 - Une époque sans image à cet endroit est signalée sur la frise", async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    // Toutes les tuiles sont refusées : la photo reste sur son fond uni
    await expect(page.getByText("L'IGN n'a pas d'image de cette époque à cet endroit.")).toBeVisible({ timeout: 20000 });
    await expect(page.locator('[data-epoque="photo-1950"]')).toHaveAttribute('aria-label', /sans image ici/);
  });

  test('0.42.7 - La carte part à plat, et deux points de vue sont proposés : à plat et rasant', async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    const vues = page.getByRole('group', { name: 'Point de vue' });
    await expect(vues.getByRole('button')).toHaveText(['À plat', 'Rasant']);
    await expect(vues.getByRole('button', { name: 'À plat' })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('0.43 - Carte postale : mouvement', () => {
  /* Le 04/12/2026, Solal ne pouvait pas zoomer pendant plusieurs secondes :
   * la carte s'inclinait au survol dans un plan 3D, et Chromium donnait la
   * molette au cadre au lieu de la carte. Rien ne doit plus s'interposer. */
  test('0.43.1 - Dès le choix du lieu, pendant la plongée, la molette va à la carte', async ({ page }) => {
    await ouvrir(page, undefined, { mouvement: true });
    await choisir(page);
    const toile = page.locator('[data-carte-postale] canvas.mapboxgl-canvas');
    await toile.evaluate((el) => {
      window.__molettes = 0;
      el.addEventListener('wheel', () => { window.__molettes++; });
    });
    const boite = await page.locator('[data-carte-postale]').boundingBox();
    if (!boite) throw new Error('carte postale absente');
    const x = boite.x + boite.width * 0.7;
    const y = boite.y + boite.height * 0.25;
    await page.mouse.move(x, y, { steps: 4 });
    expect(await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.classList.contains('mapboxgl-canvas'), [x, y])).toBe(true);
    await page.mouse.wheel(0, -300);
    await expect.poll(() => page.evaluate(() => window.__molettes)).toBeGreaterThan(0);
  });

  test.describe('Téléphone', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    test("0.43.2 - L'en-tête vient d'abord, puis la recherche, et rien ne déborde", async ({ page }) => {
      await ouvrir(page);
      const enTete = await page.locator('header').boundingBox();
      const recherche = await champ(page).boundingBox();
      expect(enTete && recherche && enTete.y < recherche.y).toBe(true);
      await choisir(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      await expect(page.locator('header').getByText('Carte postale')).toBeHidden();
    });
  });
});
