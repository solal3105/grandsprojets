// @ts-check
import { test, expect, simulerMapbox } from './fixtures/mapbox-simule.js';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { EPOQUES, EPOQUE_DE_DEPART, accroche, epoque, etiquette, inscription, suggestions } from '../carte-src/src/lib/carte-postale/epoques.js';
import { lireResultats, zoomDuLieu } from '../carte-src/src/lib/carte-postale/adresse.js';
import { PROTOCOLE, adresseWms, chargerTuile, demanderAuProtocole, sourceIgn } from '../carte-src/src/lib/carte-postale/tuiles.js';
import { BORNES, PARTS, borner, decoupe } from '../carte-src/src/lib/carte-postale/comparaison.js';
import { FORMAT } from '../carte-src/src/lib/carte-postale/format.js';

/**
 * La carte postale (/carte-postale/, page carte-postale.html de carte-src).
 *
 * Aucun appel réel : le géocodage de la Géoplateforme et geo.api.gouv.fr
 * répondent par des données figées, les tuiles de l'IGN sont un damier écrit
 * ici (une photo reconnaissable, qui n'est pas un aplat), la mesure d'audience
 * est remplacée par un journal. Les calculs (époques, adresses, tuiles) se vérifient sans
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
  await page.route('**/data.geopf.fr/wmts?*', (route) => route.fulfill({ contentType: 'image/png', body: TUILE }));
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

/** L'image téléchargée : son nom, sa taille lue dans l'en-tête du PNG, ses octets. */
async function telecharger(page) {
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: "Télécharger l'image" }).click()]);
  const png = fs.readFileSync(/** @type {string} */ (await fichier.path()));
  return { nom: fichier.suggestedFilename(), largeur: png.readUInt32BE(16), hauteur: png.readUInt32BE(20), png };
}

/** La couleur de quelques points d'une image PNG, lue par le navigateur. */
const couleurs = (page, png, points) => page.evaluate(async ({ octets, points }) => {
  const image = await createImageBitmap(new Blob([Uint8Array.from(atob(octets), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  const toile = new OffscreenCanvas(image.width, image.height);
  const ctx = /** @type {OffscreenCanvasRenderingContext2D} */ (toile.getContext('2d'));
  ctx.drawImage(image, 0, 0);
  return points.map(([x, y]) => Array.from(ctx.getImageData(x, y, 1, 1).data.subarray(0, 3)));
}, { octets: png.toString('base64'), points });
const teinte = ([r, , b]) => (r > b + 60 ? 'rouge' : b > r + 60 ? 'bleu' : 'autre');
// La teinte d'un point de la photo, s'il n'est assombri par rien de posé dessus (l'ombre la plus forte du damier en garde 70 %)
const vive = (c) => (Math.max(...c) >= 140 ? teinte(c) : 'assombri');

/* Une tuile PNG de 256 x 256 points en damier d'une couleur et de sa version
 * plus sombre : une époque reconnaissable sur l'image composée, qui ne passe
 * pas pour une tuile vide (un aplat est lu comme « pas d'image ici »). */
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (octets) => {
  let c = 0xffffffff;
  for (const o of octets) c = CRC[(c ^ o) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function tuileDamier([r, g, b]) {
  const bloc = (type, donnees) => {
    const corps = Buffer.concat([Buffer.from(type, 'ascii'), donnees]);
    const bord = Buffer.alloc(8);
    bord.writeUInt32BE(donnees.length, 0);
    bord.writeUInt32BE(crc32(corps), 4);
    return Buffer.concat([bord.subarray(0, 4), corps, bord.subarray(4)]);
  };
  const entete = Buffer.alloc(13);
  entete.writeUInt32BE(256, 0);
  entete.writeUInt32BE(256, 4);
  entete[8] = 8; // 8 bits par canal
  entete[9] = 2; // RVB
  const lignes = [];
  for (let y = 0; y < 256; y++) {
    const ligne = Buffer.alloc(1 + 256 * 3);
    for (let x = 0; x < 256; x++) {
      const f = ((x >> 4) + (y >> 4)) % 2 ? 0.7 : 1;
      ligne.set([r * f, g * f, b * f].map(Math.round), 1 + x * 3);
    }
    lignes.push(ligne);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloc('IHDR', entete),
    bloc('IDAT', zlib.deflateSync(Buffer.concat(lignes))),
    bloc('IEND', Buffer.alloc(0)),
  ]);
}

// La tuile de chaque essai qui n'en demande pas d'autre
const TUILE = tuileDamier([120, 130, 110]);

const comparer = (page, forme) => page.getByRole('group', { name: 'Comparer deux époques' }).getByRole('button', { name: forme }).click();
const seconde = (page) => page.locator('[data-seconde-epoque]');
const bascule = (page) => page.getByRole('group', { name: 'Partie de la carte que change la frise' });
/** L'époque que la bascule montre pour chaque partie : la première, puis la seconde. */
const epoquesDesParties = (page) => bascule(page).locator('[data-cote]').evaluateAll((parties) => parties.map((p) => p.lastElementChild?.textContent?.trim()));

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
    expect(accroche(epoque('photo-1950'), 2026)).toBe('Cette carte a 69\u00a0ans.\nÀ vous d’écrire la suite.');
    expect(accroche(epoque('aujourdhui'), 2026)).toMatch(/^Votre commune aujourd’hui\./);
    expect(accroche(null, 2026)).toMatch(/^Votre commune a une histoire\./);
  });

  test("0.40.3 - Les inscriptions proposées reprennent la commune et l'époque", () => {
    const e = epoque('cassini');
    expect(inscription('Annecy', e, 'periode', 2026)).toBe('Annecy, XVIIIe\u00a0siècle');
    for (const { texte } of suggestions('Annecy', e, 2026)) expect(texte).toContain('Annecy');
    expect(suggestions('Annecy', epoque('aujourdhui'), 2026).map((p) => p.id)).not.toContain('age');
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

  test('0.40.11 - RÉGRESSION : une commune est proposée une fois, à son bourg, et ses homonymes se distinguent par leur département', () => {
    // La réponse du géocodage pour « Cremieu » : la commune de la BD TOPO (son centre, dans les champs), son bourg, puis celle de la Base Adresse Nationale
    const centre = lieu([5.260265, 45.730605], { name: ['Crémieu'], toponym: 'Crémieu', category: ['administratif', 'commune'], postcode: ['38460'], citycode: ['38138'], depcode: ['38'], extrafields: { population: '3536' }, _type: 'poi' });
    const bourg = lieu([5.246186, 45.725815], { name: ['Crémieu'], toponym: 'Crémieu', category: ['lieu-dit habité', "zone d'habitation"], city: ['Crémieu'], postcode: ['38460'], citycode: ['38138'], _type: 'poi' });
    const ban = lieu([5.255956, 45.729427], { label: 'Crémieu', name: 'Crémieu', type: 'municipality', city: 'Crémieu', citycode: '38138', postcode: '38460', population: 3536, context: '38, Isère, Auvergne-Rhône-Alpes', _type: 'address' });
    const voisin = lieu([5.294165, 45.730976], { name: ['Plateau de Crémieu'], toponym: 'Plateau de Crémieu', category: ['plaine'], city: ['Siccieu-Saint-Julien-et-Carisieu'], postcode: ['38460'], citycode: ['38488'], _type: 'poi' });
    const lus = lireResultats([centre, bourg, ban, voisin]);
    expect(lus.map((l) => l.nom)).toEqual(['Crémieu', 'Plateau de Crémieu']);
    expect(lus[0]).toMatchObject({ lng: 5.246186, lat: 45.725815, type: 'municipality', contexte: '38460 · 38, Isère, Auvergne-Rhône-Alpes', commune: { nom: 'Crémieu', code: '38138', population: 3536 } });

    // Deux communes du même nom, que la BD TOPO seule propose : chacune dit son département
    const homonyme = (cp, insee, dep) => lieu([1, 45], { name: ['Saint-Hippolyte'], toponym: 'Saint-Hippolyte', category: ['administratif', 'commune'], postcode: [cp], citycode: [insee], depcode: [dep], _type: 'poi' });
    expect(lireResultats([homonyme('17430', '17346', '17'), homonyme('66510', '66176', '66')]).map((l) => l.contexte))
      .toEqual(['17430 · département 17', '66510 · département 66']);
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

  test("0.40.7 - La source d'une époque passe par le protocole des tuiles de l'IGN, et laisse une tuile absente à sa voisine", async () => {
    const e = epoque(EPOQUE_DE_DEPART);
    const source = sourceIgn(e);
    expect(source).toEqual({ type: 'raster', tiles: [e.tiles[0].replace('https:', `${PROTOCOLE}:`)], tileSize: 256, maxzoom: e.zoomMax });
    // Le détail de l'impression : des tuiles affichées plus petites, donc d'un zoom plus fin
    expect(sourceIgn(e, 64).tileSize).toBe(64);
    // MapLibre remplit le modèle et demande la tuile au protocole, qui la demande à l'IGN à son adresse réelle
    const tuile = { url: source.tiles[0].replace('{z}', '17').replace('{x}', '67460').replace('{y}', '46844') };
    const reseau = globalThis.fetch;
    const demandees = [];
    try {
      globalThis.fetch = async (adresse) => {
        demandees.push(adresse);
        return new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/png' } });
      };
      expect((await demanderAuProtocole(tuile, new AbortController())).data.byteLength).toBe(3);
      expect(demandees).toHaveLength(1);
      expect(demandees[0]).toMatch(/^https:\/\/data\.geopf\.fr\/wmts\?.*TILEMATRIX=17&TILEROW=46844&TILECOL=67460$/);
      // Une tuile que l'IGN n'a pas : un échec 404, que MapLibre ne tient pas pour une panne
      // (il agrandit alors celle du niveau au-dessus)
      globalThis.fetch = async () => new Response('', { status: 404 });
      await expect(demanderAuProtocole(tuile, new AbortController())).rejects.toMatchObject({ status: 404 });
    } finally {
      globalThis.fetch = reseau;
    }
  });

  test("0.40.8 - Deux époques comparées se disent dans l'ordre du temps, sans se couper en fin de ligne", () => {
    const [cassini, photo, present] = ['cassini', 'photo-1950', 'aujourdhui'].map(epoque);
    expect([etiquette(photo), etiquette(present)]).toEqual(['1950 - 1965', 'Aujourd’hui']);
    // Dans l'inscription, la période garde ses espaces et son trait d'union insécables
    const periode = '1950\u00a0\u2011\u00a01965';
    expect(inscription('Annecy', present, 'periode', 2026, photo)).toBe(`Annecy, ${periode} et aujourd’hui`);
    expect(inscription('Annecy', photo, 'periode', 2026, present)).toBe(`Annecy, ${periode} et aujourd’hui`);
    expect(inscription('Annecy', photo, 'ecart', 2026, cassini)).toBe('Annecy, 197\u00a0ans plus tard');
    expect(accroche(present, 2026, photo)).toBe('69\u00a0ans entre ces deux vues.\nÀ vous d’écrire la suite.');
    expect(suggestions('Annecy', photo, 2026, present).map((p) => p.id)).toEqual(['periode', 'ecart', 'nom']);
  });

  test("0.40.9 - La part de la seconde époque reste dans ses bornes, à l'écran comme sur le papier", () => {
    expect(borner('curseur', { x: 0.05 }, 1)).toEqual({ x: BORNES.curseur[0] });
    expect(borner('curseur', { x: 0.95 }, 1)).toEqual({ x: BORNES.curseur[1] });
    // Le cercle reste entier dans la photo, à une marge du bord
    const rapport = 1224 / 1181;
    const cercle = borner('cercle', { x: 0, y: 2, r: 1 }, rapport);
    expect(cercle.r).toBe(BORNES.rayon[1]);
    expect(cercle.x - cercle.r).toBeGreaterThanOrEqual(FORMAT.marge - 1e-9);
    expect((1 - cercle.y) * rapport - cercle.r).toBeGreaterThanOrEqual(FORMAT.marge - 1e-9);
    expect(borner('cercle', { ...PARTS.cercle, r: 0 }, rapport).r).toBe(BORNES.rayon[0]);
    // La découpe reste fermée tant que la seconde époque n'est pas arrivée
    expect(decoupe('curseur', { x: 0.25 }, 400, true)).toBe('inset(0 0 0 25%)');
    expect(decoupe('curseur', { x: 0.25 }, 400, false)).toBe('inset(0 0 0 100%)');
    expect(decoupe('cercle', { x: 0.5, y: 0.5, r: 0.25 }, 400, true)).toBe('circle(100px at 50% 50%)');
  });

  test("0.40.10 - Les tuiles attendent quand l'IGN freine, et une couche que le WMTS refuse passe au WMS", async () => {
    const tuile = (couche, x) => 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0'
      + `&LAYER=${couche}&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image%2Fpng&TILEMATRIX=17&TILEROW=46844&TILECOL=${x}`;
    const image = () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/png' } });
    const signal = new AbortController().signal;
    const appels = [];
    const reseau = (...reponses) => async (adresse) => {
      appels.push(adresse.includes('wms-r') ? 'wms' : 'wmts');
      return reponses.shift()();
    };

    // Trop de demandes (429) : la même tuile repart après l'attente demandée
    const freine = () => new Response('', { status: 429, headers: { 'retry-after': '0' } });
    expect((await chargerTuile(tuile('ESSAI.DEBIT', 0), signal, reseau(freine, image))).byteLength).toBe(3);
    expect(appels).toEqual(['wmts', 'wmts']);

    // Le WMTS a refusé à tort la moitié des dix dernières tuiles : la couche passe au WMS...
    const refus = () => new Response('Layer unknown', { status: 400 });
    for (let x = 0; x < 5; x++) await chargerTuile(tuile('ESSAI.REFUS', x), signal, reseau(refus, image));
    appels.length = 0;
    await chargerTuile(tuile('ESSAI.REFUS', 5), signal, reseau(image));
    expect(appels).toEqual(['wms']);
    // ... et une tuile sur dix retente le WMTS
    appels.length = 0;
    for (let x = 6; x < 15; x++) await chargerTuile(tuile('ESSAI.REFUS', x), signal, reseau(image));
    expect(appels.filter((service) => service === 'wmts')).toHaveLength(1);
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
    await expect(page.locator('#inscription')).toHaveValue(inscription(CITY.nom, epoque('photo-1950'), 'periode', ANNEE));
  });
});

test.describe('0.42 - Carte postale : atelier et sortie', () => {
  test("0.42.1 - L'atelier s'ouvre sur 1957 et les flèches changent d'époque", async ({ page }) => {
    await ouvrir(page);
    await expect(page.locator('[data-epoque]')).toHaveCount(0);
    await choisir(page);
    await expect(page.locator('[data-epoque]')).toHaveCount(EPOQUES.length);
    await expect(page.locator('[data-epoque="photo-1950"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-inscription]')).toHaveText(inscription(CITY.nom, epoque('photo-1950'), 'periode', ANNEE));
    await expect(page.locator('[data-carte-postale]')).toContainText(`Cette carte a ${ANNEE - 1957} ans.`);

    await page.locator('[data-epoque="photo-1950"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-epoque="photo-1965"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-inscription]')).toHaveText(inscription(CITY.nom, epoque('photo-1965'), 'periode', ANNEE));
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
    await expect(page.locator('[data-inscription]')).toHaveText(`${CITY.nom}, aujourd’hui`);
  });

  test("0.42.3 - L'image téléchargée fait 1181 x 1748 pixels (100 x 148 mm à 300 dpi), avec ou sans bandeau", async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    expect(await telecharger(page)).toMatchObject({ nom: 'carte-postale-bourgoin-jallieu-1957.png', largeur: 1181, hauteur: 1748 });

    await page.getByRole('switch').click();
    await expect(page.locator('[data-carte-postale]')).toHaveAttribute('data-bandeau', 'non');
    await expect(page.locator('[data-carte-postale]')).toContainText('openprojets.com');
    expect(await telecharger(page)).toMatchObject({ largeur: 1181, hauteur: 1748 });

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
    // L'IGN n'a aucune tuile ici (404) : la photo reste sur son fond uni
    await page.route('**/data.geopf.fr/wmts?*', (route) => route.fulfill({ status: 404, body: '' }));
    await choisir(page);
    await expect(page.getByText("L'IGN n'a pas d'image de cette époque à cet endroit.")).toBeVisible({ timeout: 20000 });
    await expect(page.locator('[data-epoque="photo-1950"]')).toHaveAttribute('aria-label', /sans image ici/);
  });

  test("0.42.9 - RÉGRESSION : l'IGN en panne se dit comme une panne, et la carte postale ne s'imprime pas sans sa photo", async ({ page }) => {
    await page.addInitScript(() => { window.print = () => { window.__imprime = true; }; });
    await ouvrir(page);
    await page.route('**/data.geopf.fr/wmts?*', (route) => route.fulfill({ status: 503, body: '' }));
    await page.route('**/data.geopf.fr/wms-r/**', (route) => route.fulfill({ status: 503, body: '' }));
    await choisir(page);
    await expect(page.getByRole('status').filter({ hasText: "Le service de l'IGN ne répond pas pour le moment" })).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("L'IGN n'a pas d'image de cette époque")).toHaveCount(0);
    await expect(page.locator('[data-epoque="photo-1950"]')).not.toHaveAttribute('aria-label', /sans image ici/);
    await page.getByRole('button', { name: 'Imprimer la carte' }).click();
    await expect(page.getByRole('alert')).toContainText("la carte postale n'aurait pas sa photo", { timeout: 20000 });
    expect(await page.evaluate(() => window.__imprime)).toBeUndefined();

    // Le service revenu, la même demande imprime : la capture redemande ses tuiles
    for (const service of ['**/data.geopf.fr/wmts?*', '**/data.geopf.fr/wms-r/**']) {
      await page.unroute(service);
      await page.route(service, (route) => route.fulfill({ contentType: 'image/png', body: TUILE }));
    }
    await page.getByRole('button', { name: 'Imprimer la carte' }).click();
    await expect.poll(() => page.evaluate(() => window.__imprime), { timeout: 20000 }).toBe(true);
  });

  test("0.42.10 - RÉGRESSION : quand l'IGN traîne, la carte postale ne s'imprime pas avant que sa photo soit là", async ({ page }) => {
    await page.addInitScript(() => { window.print = () => { window.__imprime = true; }; });
    await ouvrir(page);
    // Les tuiles ne répondent pas : la photo n'arrive jamais pendant l'essai
    await page.route('**/data.geopf.fr/wmts?*', () => {});
    await choisir(page);
    await page.getByRole('button', { name: 'Imprimer la carte' }).click();
    await expect(page.getByRole('alert')).toContainText("La photo de l'IGN n'est pas encore arrivée", { timeout: 25000 });
    expect(await page.evaluate(() => window.__imprime)).toBeUndefined();
  });

  test('0.42.11 - RÉGRESSION : imprimée par le navigateur sans le bouton, la page dit comment obtenir la carte postale', async ({ page }) => {
    await page.addInitScript(() => { window.print = () => { window.__imprime = true; }; });
    await ouvrir(page);
    await choisir(page);
    const consigne = page.getByText('Cette page ne s\'imprime pas telle quelle. Annulez cette impression, puis touchez « Imprimer la carte »');
    await page.emulateMedia({ media: 'print' });
    await expect(consigne).toBeVisible();
    await page.emulateMedia({ media: 'screen' });
    await expect(consigne).toBeHidden();
    // La carte composée par le bouton s'imprime seule
    await page.getByRole('button', { name: 'Imprimer la carte' }).click();
    await expect.poll(() => page.evaluate(() => window.__imprime), { timeout: 20000 }).toBe(true);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('img[alt="Carte postale prête à imprimer"]')).toBeVisible();
    await expect(consigne).toBeHidden();
  });

  test("0.42.12 - RÉGRESSION : le nom long d'une commune se coupe sur le papier comme dans l'aperçu, sans sortir de la photo", async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    await page.getByRole('textbox', { name: 'Inscription' }).fill('Saint-Remy-en-Bouzemont-Saint-Genest-et-Isson, 1950 - 1965 et aujourd’hui');
    const { png, largeur } = await telecharger(page);
    // Le blanc de l'inscription ne déborde pas dans la marge de droite de la photo
    const marge = Math.round(largeur * FORMAT.marge);
    const hauteurPhoto = Math.round(1748 * FORMAT.image);
    const blancs = await page.evaluate(async ({ octets, x0, h }) => {
      const image = await createImageBitmap(new Blob([Uint8Array.from(atob(octets), (c) => c.charCodeAt(0))], { type: 'image/png' }));
      const toile = new OffscreenCanvas(image.width, image.height);
      const ctx = /** @type {OffscreenCanvasRenderingContext2D} */ (toile.getContext('2d'));
      ctx.drawImage(image, 0, 0);
      const { data } = ctx.getImageData(x0, 0, image.width - x0, h);
      let n = 0;
      for (let i = 0; i < data.length; i += 4) if (Math.min(data[i], data[i + 1], data[i + 2]) > 235) n++;
      return n;
    }, { octets: png.toString('base64'), x0: largeur - marge + 4, h: hauteurPhoto });
    expect(blancs).toBe(0);
  });

  test('0.42.7 - La carte part à plat, et deux points de vue sont proposés : à plat et rasant', async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    const vues = page.getByRole('group', { name: 'Point de vue' });
    await expect(vues.getByRole('button')).toHaveText(['À plat', 'Rasant']);
    await expect(vues.getByRole('button', { name: 'À plat' })).toHaveAttribute('aria-pressed', 'true');
  });

  test("0.42.8 - L'image prend les tuiles d'un zoom plus fin que l'écran, puis la carte revient aux siennes", async ({ page }) => {
    await ouvrir(page);
    const zooms = [];
    const tuile = tuileDamier([120, 130, 110]);
    await page.route('**/data.geopf.fr/wmts?*', (route) => {
      zooms.push(Number(new URL(route.request().url()).searchParams.get('TILEMATRIX')));
      return route.fulfill({ contentType: 'image/png', body: tuile });
    });
    // Une rue (zoom 16) vue aujourd'hui : l'IGN a des tuiles jusqu'au zoom 19, deux crans sous l'écran
    await choisir(page, '12 rue de la Liberté', 1);
    zooms.length = 0;
    await page.locator('[data-epoque="aujourdhui"]').click();
    // L'écran a ses tuiles : plus aucune demande pendant une seconde
    await expect.poll(async () => {
      const avant = zooms.length;
      await page.waitForTimeout(1000);
      return zooms.length > 0 && zooms.length === avant;
    }, { timeout: 20000 }).toBe(true);
    const ecran = Math.max(...zooms);

    zooms.length = 0;
    expect(await telecharger(page)).toMatchObject({ largeur: 1181, hauteur: 1748 });
    // Une tuile de l'écran couvrirait trois fois plus de points du papier : l'image prend celles de deux zooms plus loin
    expect(Math.max(...zooms)).toBeGreaterThanOrEqual(ecran + 2);

    // La capture finie, la carte déplacée ne demande plus que les tuiles de l'écran
    zooms.length = 0;
    await page.locator('[data-carte-postale] .maplibregl-canvas').first().focus();
    for (let pas = 0; pas < 3; pas++) await page.keyboard.press('ArrowRight');
    await expect.poll(() => zooms.length, { timeout: 10000 }).toBeGreaterThan(0);
    await page.waitForTimeout(1000);
    expect(Math.max(...zooms)).toBeLessThanOrEqual(ecran);
  });
});

test.describe('0.43 - Carte postale : mouvement', () => {
  /* Le 04/12/2026, Solal ne pouvait pas zoomer pendant plusieurs secondes :
   * la carte s'inclinait au survol dans un plan 3D, et Chromium donnait la
   * molette au cadre au lieu de la carte. Rien ne doit plus s'interposer. */
  test('0.43.1 - Dès le choix du lieu, pendant la plongée, la molette va à la carte', async ({ page }) => {
    await ouvrir(page, undefined, { mouvement: true });
    await choisir(page);
    const toile = page.locator('[data-carte-postale] canvas.maplibregl-canvas');
    await toile.evaluate((el) => {
      window.__molettes = 0;
      el.addEventListener('wheel', () => { window.__molettes++; });
    });
    const boite = await page.locator('[data-carte-postale]').boundingBox();
    if (!boite) throw new Error('carte postale absente');
    const x = boite.x + boite.width * 0.7;
    const y = boite.y + boite.height * 0.25;
    await page.mouse.move(x, y, { steps: 4 });
    expect(await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.classList.contains('maplibregl-canvas'), [x, y])).toBe(true);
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

test.describe('0.44 - Carte postale : deux époques', () => {
  const [PHOTO, PRESENT, CASSINI] = ['photo-1950', 'aujourdhui', 'cassini'].map(epoque);

  test("0.44.1 - Le curseur partage la carte : la vue d'aujourd'hui à droite, l'inscription et l'accroche nomment les deux", async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    await comparer(page, 'Curseur');
    await expect(seconde(page)).toHaveCSS('clip-path', 'inset(0px 0px 0px 50%)');
    // Sur la photo, rien que l'inscription : aucune étiquette de date (choix de Solal, 06/12/2026)
    await expect(page.locator('[data-carte-postale] .photo')).toHaveText(inscription(CITY.nom, PHOTO, 'periode', ANNEE, PRESENT));
    // La frise change la partie de droite ; l'époque de gauche y garde sa marque
    await expect(bascule(page).getByRole('button', { name: `À gauche : ${etiquette(PHOTO)}` })).toHaveAttribute('aria-pressed', 'false');
    await expect(bascule(page).getByRole('button', { name: `À droite : ${etiquette(PRESENT)}` })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-epoque="aujourdhui"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-epoque="photo-1950"]')).toHaveAttribute('aria-label', /époque de l'autre partie/);

    await expect(page.locator('[data-inscription]')).toHaveText(inscription(CITY.nom, PHOTO, 'periode', ANNEE, PRESENT));
    await expect(page.locator('[data-carte-postale]')).toContainText(`${ANNEE - 1957} ans entre ces deux vues.`);
    await expect(page.getByRole('group', { name: 'Inscriptions proposées' }).getByRole('button'))
      .toHaveText(suggestions(CITY.nom, PHOTO, ANNEE, PRESENT).map((p) => p.texte));
    const [evenement, proprietes] = await page.evaluate(() => window.__mesures.at(-1));
    expect([evenement, proprietes]).toEqual(['postcard_comparison_chosen', { comparaison: 'curseur' }]);
  });

  test("0.44.2 - La frise change la partie choisie ; l'époque de l'autre partie, ou le bouton, échange les deux", async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    await comparer(page, 'Curseur');
    const montrees = () => epoquesDesParties(page);
    await page.locator('[data-epoque="cassini"]').click();
    await expect.poll(montrees).toEqual([etiquette(PHOTO), etiquette(CASSINI)]);
    expect(await page.evaluate(() => window.__mesures.at(-1))).toEqual(['postcard_era_chosen', { epoque: 'cassini', partie: 'seconde' }]);

    // L'époque de l'autre partie, choisie : les deux changent de côté
    await page.locator('[data-epoque="photo-1950"]').click();
    await expect.poll(montrees).toEqual([etiquette(CASSINI), etiquette(PHOTO)]);
    await page.getByRole('button', { name: 'Échanger les deux époques' }).click();
    await expect.poll(montrees).toEqual([etiquette(PHOTO), etiquette(CASSINI)]);

    // La partie de gauche choisie, les flèches font avancer son époque
    await bascule(page).getByRole('button', { name: /^À gauche/ }).click();
    await expect(page.locator('[data-epoque="photo-1950"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-epoque="photo-1950"]').focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(montrees).toEqual([etiquette(epoque('photo-1965')), etiquette(CASSINI)]);
  });

  test('0.44.3 - Le curseur se règle au clavier et à la souris, entre 30 et 70 % de la largeur', async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    await comparer(page, 'Curseur');
    const poignee = page.locator('[data-poignee="curseur"]');
    await expect(poignee).toHaveAttribute('aria-valuenow', '50');
    await poignee.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(poignee).toHaveAttribute('aria-valuenow', '48');
    await page.keyboard.press('End');
    await expect(poignee).toHaveAttribute('aria-valuenow', '70');
    await page.keyboard.press('Home');
    await expect(poignee).toHaveAttribute('aria-valuenow', '30');
    // Les flèches du curseur ne changent pas d'époque
    await expect(page.locator('[data-epoque="aujourdhui"]')).toHaveAttribute('aria-pressed', 'true');

    // À la souris, la découpe suit le trait
    const photo = await seconde(page).boundingBox();
    const boite = await poignee.boundingBox();
    if (!photo || !boite) throw new Error('curseur absent');
    const y = boite.y + boite.height / 2;
    await page.mouse.move(boite.x + boite.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(photo.x + photo.width * 0.6, y, { steps: 6 });
    await page.mouse.up();
    await expect(poignee).toHaveAttribute('aria-valuenow', '60');
    await expect(seconde(page)).toHaveCSS('clip-path', /^inset\(0px 0px 0px 60(\.\d+)?%\)$/);
  });

  test('0.44.4 - Le cercle se déplace et change de taille sans sortir de la photo', async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    await comparer(page, 'Cercle');
    const cercle = page.locator('[data-poignee="cercle"]');
    await expect(seconde(page)).toHaveCSS('clip-path', /^circle\(\d/);
    const glisser = async (poignee, dx, dy) => {
      const b = await poignee.boundingBox();
      if (!b) throw new Error('poignée absente');
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 6 });
      await page.mouse.up();
    };
    const avant = await cercle.boundingBox();
    await glisser(cercle, 20, 15);
    const apres = await cercle.boundingBox();
    if (!avant || !apres) throw new Error('cercle absent');
    expect(apres.x - avant.x).toBeCloseTo(20, 0);
    expect(apres.y - avant.y).toBeCloseTo(15, 0);

    // Tiré loin, le point de la taille plafonne le cercle, qui reste entier dans la photo
    await glisser(page.locator('[data-poignee="taille"]'), 120, 120);
    const photo = await seconde(page).boundingBox();
    const grand = await cercle.boundingBox();
    if (!photo || !grand) throw new Error('cercle absent');
    expect(grand.width).toBeCloseTo(photo.width * 2 * BORNES.rayon[1], 0);
    expect(grand.x).toBeGreaterThanOrEqual(photo.x);
    expect(grand.y + grand.height).toBeLessThanOrEqual(photo.y + photo.height);

    // Au clavier, les flèches le déplacent
    await cercle.focus();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(async () => (await cercle.boundingBox())?.x ?? Infinity).toBeLessThan(grand.x);
  });

  test("0.44.5 - L'image téléchargée montre chaque époque dans sa part, et son nom porte les deux années", async ({ page }) => {
    await ouvrir(page);
    // Deux époques reconnaissables : la vue de 1950-1965 en rouge, celle d'aujourd'hui en bleu
    const TUILES = { 'ORTHOIMAGERY.ORTHOPHOTOS.1950-1965': tuileDamier([210, 40, 40]), 'ORTHOIMAGERY.ORTHOPHOTOS': tuileDamier([40, 60, 210]) };
    await page.route('**/data.geopf.fr/wmts?*', (route) => {
      const tuile = TUILES[new URL(route.request().url()).searchParams.get('LAYER') || ''];
      return tuile ? route.fulfill({ contentType: 'image/png', body: tuile }) : route.abort();
    });
    await choisir(page);
    await comparer(page, 'Curseur');
    await expect(seconde(page)).toHaveCSS('clip-path', 'inset(0px 0px 0px 50%)');

    const curseur = await telecharger(page);
    expect(curseur).toMatchObject({ nom: 'carte-postale-bourgoin-jallieu-1957-aujourdhui.png', largeur: 1181, hauteur: 1748 });
    // La photo fait 1181 x 1224 au-dessus du bandeau : à gauche du trait la première époque, à droite la seconde,
    // jusque dans les coins du haut, où se posaient les étiquettes des dates
    expect((await couleurs(page, curseur.png, [[200, 420], [980, 420], [110, 105], [1070, 105]])).map(vive))
      .toEqual(['rouge', 'bleu', 'rouge', 'bleu']);
    expect(await page.evaluate(() => window.__mesures.at(-1))).toEqual(['postcard_downloaded', {
      commune: CITY.nom, insee: CITY.code, epoque: 'photo-1950', bandeau: true, comparaison: 'curseur', epoque_comparee: 'aujourdhui',
    }]);

    // Dans le cercle, la seconde ; autour, la première
    await comparer(page, 'Cercle');
    await expect(seconde(page)).toHaveCSS('clip-path', /^circle\(\d/);
    const cercle = await telecharger(page);
    // Le haut du cercle, où se posait l'étiquette de la seconde époque, montre la seconde
    expect((await couleurs(page, cercle.png, [[590, 551], [150, 300], [590, 265]])).map(vive)).toEqual(['bleu', 'rouge', 'bleu']);
  });

  test('0.44.6 - Revenir à une seule époque referme la part de la seconde', async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    await comparer(page, 'Cercle');
    await expect(seconde(page)).toHaveCSS('clip-path', /^circle\(\d/);
    await comparer(page, 'Non');
    await expect(seconde(page)).toHaveCSS('clip-path', /^circle\(0px/);
    await expect(bascule(page)).toHaveCount(0);
    await expect(page.locator('[data-inscription]')).toHaveText(inscription(CITY.nom, PHOTO, 'periode', ANNEE));
    expect(await page.evaluate(() => window.__mesures.at(-1))).toEqual(['postcard_comparison_chosen', { comparaison: 'aucune' }]);
  });

  test.describe('Téléphone', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    test('0.44.7 -Choisir une comparaison ramène à la carte, et le doigt glisse le curseur sans faire défiler la page', async ({ page, context }) => {
      await ouvrir(page);
      await choisir(page);
      const bouton = page.getByRole('group', { name: 'Comparer deux époques' }).getByRole('button', { name: 'Curseur' });
      await bouton.scrollIntoViewIfNeeded();
      await bouton.tap();
      const poignee = page.locator('[data-poignee="curseur"]');
      await expect(poignee).toBeInViewport();
      const defilement = await page.evaluate(() => scrollY);

      const boite = await poignee.boundingBox();
      if (!boite) throw new Error('curseur absent');
      const cdp = await context.newCDPSession(page);
      const doigt = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
      const [x, y] = [boite.x + boite.width / 2, boite.y + boite.height / 2];
      await doigt('touchStart', [{ x, y }]);
      for (let i = 1; i <= 6; i++) await doigt('touchMove', [{ x: x - 10 * i, y: y + 5 * i }]);
      await doigt('touchEnd', []);
      await expect(poignee).not.toHaveAttribute('aria-valuenow', '50');
      expect(await page.evaluate(() => scrollY)).toBe(defilement);
    });
  });

  /* Les poignées prennent le pointeur au-dessus de la carte : une molette
   * tournée sur l'une d'elles doit zoomer la carte comme ailleurs, et la carte,
   * en la prenant, empêche la page de défiler en plus. */
  test('0.44.8 - Une molette tournée sur une poignée zoome la carte', async ({ page }) => {
    await ouvrir(page);
    await choisir(page);
    await page.locator('[data-carte-postale] canvas.maplibregl-canvas').first().evaluate((el) => {
      window.__molettes = [];
      el.addEventListener('wheel', () => window.__molettes.push('carte'));
      // La molette de la personne, une fois passée par la poignée : prise par la carte, ou laissée à la page
      window.addEventListener('wheel', (e) => { if (e.isTrusted) window.__molettes.push(e.defaultPrevented ? 'prise' : 'libre'); });
    });
    for (const [forme, poignee] of [['Cercle', 'cercle'], ['Curseur', 'curseur']]) {
      await comparer(page, forme);
      const prise = page.locator(`[data-poignee="${poignee}"]`);
      await expect(prise).toBeVisible();
      const boite = await prise.boundingBox();
      if (!boite) throw new Error(`poignée ${poignee} absente`);
      await page.evaluate(() => { window.__molettes = []; });
      await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
      await page.mouse.wheel(0, -200);
      await expect.poll(() => page.evaluate(() => window.__molettes)).toEqual(['carte', 'prise']);
    }
  });

  /* Le 06/12/2026, Solal : « retire le logo mapbox partout c'est pour une carte
   * postale ». Mapbox exige son logo sur toute carte que dessine son logiciel :
   * la carte postale, faite des seules tuiles de l'IGN, est dessinée par
   * MapLibre, sans logo ni chargement facturé, comparaison comprise. */
  test('0.44.9 - La carte postale ne demande rien à Mapbox et ne porte aucun logo, même en comparant', async ({ page }) => {
    const mapbox = await simulerMapbox(page);
    await ouvrir(page);
    await choisir(page);
    await comparer(page, 'Cercle');
    await expect(page.locator('[data-carte-postale] canvas.maplibregl-canvas')).toHaveCount(2);
    await expect(page.locator('[class*="ctrl-logo"], [class*="ctrl-attrib"]')).toHaveCount(0);
    expect(mapbox).toEqual([]);
  });
});
