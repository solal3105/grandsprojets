// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/*
 * La fiche d'un projet, /fiche/{ville}/{catégorie}/{projet} : le HTML servi par
 * l'edge fiche-ssr (titre, métas, données structurées, et la fiche elle-même,
 * lisible aussitôt) puis l'application (carte-src, PageFiche.vue) qui prend sa
 * place dans la même mise en page.
 */

/** Projet réel connu en base, trouvé au démarrage */
let VALID_CAT = 'velo';
let VALID_PROJECT = '';      // son slug
let VALID_PROJECT_NAME = ''; // son nom, pour les assertions de texte
let VALID_CITY = '';
let VALID_CAT_SLUG = '';
let VALID_ID = '';           // son identifiant et sa catégorie, pour les documents
let VALID_CATEGORY = '';
/** @type {{project_name: string, category_slug: string, slug: string, ville: string, markdown_url: string} | null} */
let MD_PROJECT = null;    // projet avec article (pour les tests d'article)
/** @type {{project_name: string, category_slug: string, slug: string, ville: string, markdown_url: string|null} | null} */
let NOMD_PROJECT = null;  // projet sans article (repli sur la description)

/** Ouvre une fiche et attend que l'application ait remplacé le contenu pré-rendu. */
async function waitForFicheBoot(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.getElementById('fv2-ssr-content')
    && (document.querySelector('main h1') || /pas en ligne/.test(document.body.innerText)), null, { timeout: 25000 });
}

/** Un projet publié avec article et un sans, lus en base avec le client du site. */
async function discoverValidProject(page) {
  await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__supabaseClient, null, { timeout: 20000 });
  return page.evaluate(async () => {
    const base = () => window.__supabaseClient
      .from('contribution_uploads')
      .select('id, project_name, category, category_slug, slug, ville, markdown_url')
      .eq('approved', true)
      .not('ville', 'is', null)
      .not('slug', 'ilike', 'e2e-%')
      .limit(1);
    const [withMd, withoutMd] = await Promise.all([
      base().not('markdown_url', 'is', null).maybeSingle(),
      base().is('markdown_url', null).maybeSingle(),
    ]);
    return { main: withMd.data || withoutMd.data, withMd: withMd.data, withoutMd: withoutMd.data };
  }).catch(() => null);
}

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  const discovered = await discoverValidProject(page);
  MD_PROJECT = discovered?.withMd || null;
  NOMD_PROJECT = discovered?.withoutMd || null;
  const found = discovered?.main;
  if (found) {
    VALID_PROJECT_NAME = found.project_name;
    VALID_PROJECT = found.slug || '';
    VALID_CAT_SLUG = found.category_slug || '';
    VALID_CAT = VALID_CAT_SLUG || found.category || 'velo';
    VALID_CITY = found.ville || '';
    VALID_ID = String(found.id);
    VALID_CATEGORY = found.category || '';
  }
  await page.close();
});

const SITE_DU_PROJET = 'https://www.journal-exemple.fr/actualite/un-article';
const DOCUMENT = 'https://exemple.invalid/deliberation.pdf';

/** Le projet a un lien vers un autre site, et un document de concertation. */
async function simulerLiensSortants(page) {
  await page.route(/\/rest\/v1\/contribution_uploads/, async (route) => {
    const reponse = await route.fetch();
    const lu = await reponse.json();
    const avecLien = (p) => ({ ...p, official_url: SITE_DU_PROJET });
    await route.fulfill({ response: reponse, json: Array.isArray(lu) ? lu.map(avecLien) : avecLien(lu) });
  });
  await page.route(/\/rest\/v1\/consultation_dossiers\?/, (route) => route.fulfill({
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' },
    body: JSON.stringify(/contribution_id=eq\./.test(route.request().url()) ? [{ id: 1, title: 'Délibération du conseil', pdf_url: DOCUMENT }] : []),
  }));
}

function ficheUrl(slug, catSlug, ville) {
  if (!slug || !catSlug || !ville) return '/fiche/';
  return `/fiche/${encodeURIComponent(ville)}/${encodeURIComponent(catSlug)}/${encodeURIComponent(slug)}`;
}

// ═════════════════════════════════════════════════════════
// 0.6 - Fiche : l'application
// ═════════════════════════════════════════════════════════
test.describe('0.6 - Fiche : l\'application', () => {

  test('0.6.1 - La fiche remplace le contenu pré-rendu, sans erreur', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    await expect(page.locator('main h1')).toHaveText(VALID_PROJECT_NAME);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(erreurs.filter((m) => !/WebGL|mapbox/i.test(m))).toEqual([]);
  });

  test('0.6.2 - Le titre de l\'onglet est celui du serveur : le projet, puis la collectivité', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const html = await (await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY))).text();
    const titreServeur = html.match(/<title>([^<]*)<\/title>/)?.[1].replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, '\'').replace(/&quot;/g, '"');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    await expect(page).toHaveTitle(titreServeur);
  });

  test('0.6.22 - Un titre de recherche passe dans l\'onglet, le nom du projet reste le titre de la page', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await page.route(/\/rest\/v1\/contribution_uploads\?.*slug=eq\./, async (route) => {
      const reponse = await route.fetch();
      const lignes = await reponse.json();
      await route.fulfill({ response: reponse, json: lignes.map((l) => ({ ...l, search_title: 'Un titre écrit pour la recherche' })) });
    });
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    await expect(page).toHaveTitle('Un titre écrit pour la recherche');
    await expect(page.locator('main h1')).toHaveText(VALID_PROJECT_NAME);
  });

  test('0.6.3 - Le retour mène à la carte de la ville, sur ce projet', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const retour = page.getByRole('link', { name: /Retour à la carte|^Carte$/ }).first();
    await expect(retour).toHaveAttribute('href', new RegExp(`^/ville/${VALID_CITY}/carte\\?projet=\\d+$`));
  });

  test('0.6.4 - Ouverte depuis la page des projets d\'une ville, la fiche y ramène', async ({ page, baseURL }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await page.goto(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY), {
      waitUntil: 'domcontentloaded',
      referer: new URL(`/ville/${VALID_CITY}`, baseURL).href,
    });
    await expect(page.getByRole('link', { name: 'Retour aux projets' })).toHaveAttribute('href', `/ville/${VALID_CITY}`, { timeout: 20000 });
  });

  test('0.6.5 - Le thème bascule et se mémorise', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await page.emulateMedia({ colorScheme: 'light' });
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    // Le même nom que sur la page d'une ville : c'est la même commande
    await page.getByRole('button', { name: 'Passer en thème sombre', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    await page.getByRole('button', { name: 'Passer en thème clair', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('0.6.6 - Partager copie l\'adresse de la fiche', async ({ page, context }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    await page.getByRole('button', { name: 'Partager la fiche' }).click();
    await expect(page.getByText('Adresse de la fiche copiée')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  });

  test('0.6.7 - Les projets de la même catégorie mènent à leur fiche, sans le projet ouvert', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const voisins = page.locator('section', { has: page.getByRole('heading', { name: 'Dans la même catégorie' }) }).getByRole('link');
    await voisins.first().waitFor({ timeout: 10000 }).catch(() => {});
    const liens = await voisins.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    test.skip(!liens.length, 'Aucun autre projet dans cette catégorie');
    for (const href of liens) {
      expect(href).toMatch(new RegExp(`^/fiche/${VALID_CITY}/[^/]+/[^/]+$`));
      expect(href).not.toBe(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    }
  });

  test('0.6.8 - Ouvrir un projet voisin change la fiche sans recharger la page', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const voisin = page.locator('section', { has: page.getByRole('heading', { name: 'Dans la même catégorie' }) }).getByRole('link').first();
    test.skip(!(await voisin.waitFor({ timeout: 10000 }).then(() => true).catch(() => false)), 'Aucun autre projet dans cette catégorie');
    await page.evaluate(() => { window.__memePage = true });
    const nom = (await voisin.locator('p').textContent()).trim();
    await voisin.click();
    await expect(page.locator('main h1')).toHaveText(nom, { timeout: 15000 });
    await expect(page).toHaveTitle(new RegExp(nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 20)));
    expect(await page.evaluate(() => window.__memePage)).toBe(true);
  });

  test('0.6.9 - Les liens sortants s\'ouvrent à part, sans donner la main à la page ouverte', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const sortants = await page.locator('main a[target="_blank"]').evaluateAll((as) => as.map((a) => a.getAttribute('rel') || ''));
    for (const rel of sortants) expect(rel).toContain('noopener');
  });

  test('0.6.10 - L\'article s\'affiche sous le titre, ses titres commencent au niveau 2', async ({ page }) => {
    test.skip(!MD_PROJECT, 'Aucun projet avec article en base');
    await waitForFicheBoot(page, ficheUrl(MD_PROJECT.slug, MD_PROJECT.category_slug, MD_PROJECT.ville));
    const article = page.locator('.article-projet');
    await expect(article).toBeVisible({ timeout: 15000 });
    await expect(article.locator('h1')).toHaveCount(0);
    expect((await article.innerText()).length).toBeGreaterThan(40);
  });

  test('0.6.10b - Le plus haut titre de l\'article devient un h2, quel que soit son niveau écrit (régression)', async ({ page }) => {
    // Un article qui commençait par « ## » sautait du h1 de la page à un h3
    test.skip(!MD_PROJECT, 'Aucun projet avec article en base');
    for (const [md, attendu] of [
      ['# Le projet\n\nTexte.\n\n## Le calendrier\n\nTexte.', ['H2', 'H3']],
      ['## Le projet\n\nTexte.\n\n### Le calendrier\n\nTexte.', ['H2', 'H3']],
      ['### Le projet\n\nTexte.\n\n#### Le calendrier\n\nTexte.', ['H2', 'H3']],
    ]) {
      await page.unrouteAll();
      await page.route(MD_PROJECT.markdown_url, (r) => r.fulfill({ contentType: 'text/markdown', body: md }));
      await waitForFicheBoot(page, ficheUrl(MD_PROJECT.slug, MD_PROJECT.category_slug, MD_PROJECT.ville));
      const titres = page.locator('.article-projet').locator('h1, h2, h3, h4, h5, h6');
      await expect(titres).toHaveCount(2, { timeout: 15000 });
      expect(await titres.evaluateAll((t) => t.map((x) => x.tagName)), md).toEqual(attendu);
    }
  });

  test('0.6.11 - Un article piégé n\'exécute rien', async ({ page }) => {
    test.skip(!MD_PROJECT, 'Aucun projet avec article en base');
    await page.route(MD_PROJECT.markdown_url, (r) => r.fulfill({
      contentType: 'text/markdown',
      body: '## Titre\n\n<img src="x" onerror="window.__piege=1">\n\n<script>window.__piege=2</script>\n\n[lien](javascript:window.__piege=3)\n\nTexte.',
    }));
    await waitForFicheBoot(page, ficheUrl(MD_PROJECT.slug, MD_PROJECT.category_slug, MD_PROJECT.ville));
    const article = page.locator('.article-projet');
    await expect(article).toContainText('Texte.', { timeout: 15000 });
    await article.locator('a').first().click({ trial: true }).catch(() => {});
    expect(await page.evaluate(() => window.__piege)).toBeUndefined();
    expect(await article.locator('script, [onerror], a[href^="javascript"]').count()).toBe(0);
  });

  test('0.6.12 - Sur téléphone, la fiche tient dans la largeur de l\'écran', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await page.setViewportSize({ width: 390, height: 844 });
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('0.6.13 - Le lien d\'un projet nomme le site où il mène, sans le dire officiel', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    // Le lien de bien des fiches est leur source : ici, un article de presse
    const source = 'https://www.journal-exemple.fr/actualite/un-article';
    await page.route(/\/rest\/v1\/contribution_uploads/, async (route) => {
      const reponse = await route.fetch();
      const lu = await reponse.json();
      const avecLien = (p) => ({ ...p, official_url: source });
      await route.fulfill({ response: reponse, json: Array.isArray(lu) ? lu.map(avecLien) : avecLien(lu) });
    });
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    await expect(page.getByRole('link', { name: 'En savoir plus sur journal-exemple.fr' })).toHaveAttribute('href', source);
    await expect(page.getByText(/Site officiel/)).toHaveCount(0);
    // Les lectures encore en route (projets voisins) ne survivent pas à l'essai
    await page.unrouteAll({ behavior: 'ignoreErrors' });
  });

  test('0.6.14 - Revenir aux projets d\'une ville rend la liste avec son filtre de catégorie', async ({ page }) => {
    test.skip(!VALID_PROJECT || !VALID_CAT_SLUG, 'Aucun projet trouvé en base');
    await page.goto(`/ville/${VALID_CITY}#c=${VALID_CAT_SLUG}`, { waitUntil: 'domcontentloaded' });
    const fiches = page.locator('main ul a[href^="/fiche/"]');
    await expect(fiches.first()).toBeVisible({ timeout: 20000 });
    await fiches.first().click();
    await expect(page.locator('main h1')).toBeVisible({ timeout: 20000 });
    await page.getByRole('link', { name: 'Retour aux projets' }).click();
    await expect(page).toHaveURL(new RegExp(`/ville/${VALID_CITY}#c=${VALID_CAT_SLUG}$`));
    await expect(fiches.first()).toBeVisible({ timeout: 20000 });
  });

  test('0.6.15 - Les documents de la fiche sont ceux du projet : par son identifiant, et les plus anciens par son nom, quelle qu\'en soit la casse', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    // La base répond pour les documents : un rattaché au projet par son identifiant, un plus
    // ancien qui ne porte que son nom, écrit en capitales, et qu'aucun autre projet ne porte
    const repondre = (route, lignes) => route.fulfill({
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' },
      body: JSON.stringify(lignes),
    });
    await page.route(/\/rest\/v1\/consultation_dossiers\?/, (route) => {
      const rattachement = new URL(route.request().url()).searchParams.get('contribution_id');
      if (rattachement === `eq.${VALID_ID}`) return repondre(route, [{ id: 1, title: 'Délibération du conseil', pdf_url: 'https://exemple.invalid/deliberation.pdf' }]);
      if (rattachement === 'is.null') return repondre(route, [{ id: 2, title: 'Étude préalable', pdf_url: 'https://exemple.invalid/etude.pdf', project_name: VALID_PROJECT_NAME.toUpperCase(), category: VALID_CATEGORY }]);
      return repondre(route, []);
    });
    await page.route(/\/rest\/v1\/contribution_uploads\?.*project_name=ilike\./, (route) => repondre(route, [{ id: Number(VALID_ID), project_name: VALID_PROJECT_NAME, category: VALID_CATEGORY }]));
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const documents = page.getByRole('region', { name: 'Documents de concertation' }).getByRole('link');
    await expect(documents).toHaveCount(2, { timeout: 15000 });
    await expect(documents.nth(0)).toHaveAccessibleName(/^Délibération du conseil \(PDF/);
    await expect(documents.nth(1)).toHaveAccessibleName(/^Étude préalable \(PDF/);
  });

  test('0.6.16 - RÉGRESSION : imprimée sans avoir défilé, la fiche sort entière, sans ses commandes ni sa carte', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    // Un écran bas : l'article et les repères sont sous le bord, jamais venus à l'écran
    await page.setViewportSize({ width: 1280, height: 400 });
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    await expect(page.locator('main article')).toBeAttached();
    await page.emulateMedia({ media: 'print' });
    // Ce qui paraît au défilement est sur le papier : l'impression ne fait pas défiler la page
    const opacites = await page.locator('main article, main dl').evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(opacites).toEqual(['1', '1']);
    // L'en-tête reste en tête de la première page, sans ses commandes
    expect(await page.locator('header').first().evaluate((el) => getComputedStyle(el).position)).toBe('static');
    await expect(page.getByRole('button', { name: 'Partager la fiche' })).toBeHidden();
    await expect(page.getByRole('button', { name: /^Passer en thème/ })).toBeHidden();
    await expect(page.getByRole('link', { name: /^Retour/ })).toBeHidden();
    // Le plan de Mapbox ne va pas sur le papier, ni le lien qui y mène
    await expect(page.locator('.mapboxgl-map')).toBeHidden();
    await expect(page.getByRole('link', { name: 'Voir sur la carte des projets' })).toBeHidden();
  });

  test('0.6.17 - RÉGRESSION : sur le papier, un lien vers un autre site imprime son adresse', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await simulerLiensSortants(page);
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    await expect(page.getByRole('link', { name: /^Délibération du conseil/ })).toBeVisible({ timeout: 15000 });
    // À l'écran, le lien suffit
    await expect(page.getByText(SITE_DU_PROJET, { exact: true })).toBeHidden();
    await expect(page.getByText(DOCUMENT, { exact: true })).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByText(SITE_DU_PROJET, { exact: true })).toBeVisible();
    await expect(page.getByText(DOCUMENT, { exact: true })).toBeVisible();
    await page.unrouteAll({ behavior: 'ignoreErrors' });
  });

  test('0.6.18 - RÉGRESSION : un lien qui ouvre un autre onglet le dit, et un document son format', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await simulerLiensSortants(page);
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const lienDocument = page.getByRole('link', { name: /^Délibération du conseil/ });
    await expect(lienDocument).toHaveAccessibleName('Délibération du conseil (PDF, s\'ouvre dans un nouvel onglet)', { timeout: 15000 });
    await expect(page.getByRole('region', { name: 'Documents de concertation' })).toContainText('Chaque document est un fichier PDF et s\'ouvre dans un nouvel onglet.');
    await expect(page.getByRole('link', { name: 'En savoir plus sur journal-exemple.fr (s\'ouvre dans un nouvel onglet)', exact: true })).toBeVisible();
    // Aucun lien de la fiche ne change d'onglet sans le dire (ceux de la carte sont ceux de Mapbox)
    for (const lien of await page.locator('main a[target="_blank"]:not(.mapboxgl-map *)').all()) {
      await expect(lien).toHaveAccessibleName(/s'ouvre dans un nouvel onglet\)$/);
    }
    await page.unrouteAll({ behavior: 'ignoreErrors' });
  });

  test('0.6.19 - RÉGRESSION : la fiche servie se lit sans attendre l\'application', async ({ page }) => {
    test.skip(!MD_PROJECT, 'Aucun projet avec article en base');
    // Le titre attendait le moteur de carte et la base : ici, aucun script n'arrive jamais
    await page.route('**/carte-publique/**/*.js', (route) => route.abort());
    await page.goto(ficheUrl(MD_PROJECT.slug, MD_PROJECT.category_slug, MD_PROJECT.ville), { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1, name: MD_PROJECT.project_name })).toBeVisible();
    await expect(page.locator('.article-projet').first()).toBeVisible();
    await expect(page.getByRole('link', { name: /carte/i }).first()).toBeVisible();
  });

  for (const [ecran, viewport] of Object.entries({ téléphone: { width: 390, height: 844 }, ordinateur: { width: 1280, height: 800 } })) {
    test(`0.6.20 - RÉGRESSION : l'application prend la place de la fiche servie sans rien déplacer (${ecran})`, async ({ page }) => {
      test.skip(!MD_PROJECT, 'Aucun projet avec article en base');
      await page.setViewportSize(viewport);
      // La base ne répond qu'une fois la fiche servie mesurée
      let repondre = () => {};
      const mesuree = new Promise((r) => { repondre = () => r(undefined); });
      await page.route('**/rest/v1/**', async (route) => { await mesuree; await route.continue(); });
      await page.goto(ficheUrl(MD_PROJECT.slug, MD_PROJECT.category_slug, MD_PROJECT.ville), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      /** Où sont le titre, la grande image et les premiers textes de l'article. */
      const places = (racine) => page.locator(racine).evaluate((el) => [
        el.querySelector('h1'), el.querySelector('img[fetchpriority], main section + div img'), ...[...el.querySelectorAll('.article-projet > *')].slice(0, 4),
      ].map((e) => {
        if (!e) return null;
        const { x, y, width, height } = e.getBoundingClientRect();
        return [e.tagName, ...[x, y, width, height].map(Math.round)];
      }));
      const servie = await places('#fv2-ssr-content');
      expect(servie[0]?.[0]).toBe('H1');
      repondre();
      await expect(page.locator('#fv2-ssr-content')).toHaveCount(0, { timeout: 25000 });
      // Rien n'entre une seconde fois : ce qui se lisait reste lisible, à la même place
      expect(await places('#app')).toEqual(servie);
      expect(await page.locator('#app h1').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    });
  }

  test('0.6.21 - Le moteur de carte ne se charge qu\'à l\'approche de la carte', async ({ page }) => {
    test.skip(!MD_PROJECT, 'Aucun projet avec article en base');
    await page.setViewportSize({ width: 390, height: 844 });
    // Un long article : la carte de la fiche est plusieurs écrans plus bas
    await page.route(MD_PROJECT.markdown_url, (r) => r.fulfill({ contentType: 'text/markdown', body: 'Un paragraphe du projet.\n\n'.repeat(80) }));
    const moteur = [];
    page.on('request', (r) => { if (/mapbox/i.test(r.url())) moteur.push(r.url()); });
    await waitForFicheBoot(page, ficheUrl(MD_PROJECT.slug, MD_PROJECT.category_slug, MD_PROJECT.ville));
    const versLaCarte = page.getByRole('link', { name: 'Voir sur la carte des projets' });
    await expect(versLaCarte).toBeAttached({ timeout: 15000 });
    expect(moteur).toEqual([]);
    await versLaCarte.scrollIntoViewIfNeeded();
    await expect(page.locator('.mapboxgl-map')).toBeVisible({ timeout: 20000 });
  });
});

// ═════════════════════════════════════════════════════════
// 0.7 - Fiche : SEO et méta-données
// ═════════════════════════════════════════════════════════
test.describe('0.7 - Fiche : SEO et méta-données', () => {

  test('0.7.1 - Le titre de la page contient le nom du projet', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const title = await page.title();
    expect(title).toContain(VALID_PROJECT_NAME);
  });

  test('0.7.2 - La meta description est renseignée', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const desc = await page.getAttribute('meta[name="description"]', 'content');
    expect(desc).toBeTruthy();
    expect(desc.length).toBeGreaterThan(10);
  });

  test('0.7.3 - OG title contient le nom du projet', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const ogTitle = await page.getAttribute('meta[property="og:title"]', 'content');
    expect(ogTitle).toContain(VALID_PROJECT_NAME);
  });

  test('0.7.4 - OG image est définie', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const ogImage = await page.getAttribute('meta[property="og:image"]', 'content');
    expect(ogImage).toBeTruthy();
    expect(ogImage).toMatch(/^https?:\/\//);
  });

  test('0.7.5 - OG url contient le canonical avec cat et project', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const ogUrl = await page.getAttribute('meta[property="og:url"]', 'content');
    // L'URL canonique doit utiliser le format /fiche/{ville}/{cat}/{slug}
    expect(ogUrl).toContain(`/fiche/`);
    expect(ogUrl).toContain(encodeURIComponent(VALID_CITY));
    expect(ogUrl).toContain(encodeURIComponent(VALID_PROJECT));
  });

  test('0.7.6 - Twitter card est summary_large_image', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const card = await page.getAttribute('meta[name="twitter:card"]', 'content');
    expect(card).toBe('summary_large_image');
  });

  test('0.7.7 - Twitter title contient le nom du projet', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const twTitle = await page.getAttribute('meta[name="twitter:title"]', 'content');
    expect(twTitle).toContain(VALID_PROJECT_NAME);
  });

  test('0.7.8 - Canonical URL est bien définie et pointe vers openprojets.com', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const canonical = await page.getAttribute('link[rel="canonical"]', 'href');
    expect(canonical).toContain('openprojets.com/fiche/');
    // L'URL canonique doit utiliser le format /fiche/{ville}/{cat}/{slug}
    expect(canonical).toContain(`/fiche/`);
    expect(canonical).toContain(encodeURIComponent(VALID_CITY));
    expect(canonical).toContain(encodeURIComponent(VALID_PROJECT));
  });

  test('0.7.9 - JSON-LD Article est présent et valide', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const jsonLd = await page.evaluate(() => {
      const el = document.getElementById('fiche-jsonld');
      if (!el) return null;
      try { return JSON.parse(el.textContent); } catch { return null; }
    });
    expect(jsonLd).toBeTruthy();
    expect(jsonLd['@type']).toBe('Article');
    expect(jsonLd.headline).toBe(VALID_PROJECT_NAME);
    expect(jsonLd.url).toContain('/fiche/');
    expect(jsonLd.publisher).toBeTruthy();
    expect(jsonLd.publisher['@type']).toBe('Organization');
  });

  test('0.7.10 - Alternate hreflang=fr est défini', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const alt = await page.getAttribute('link[rel="alternate"][hreflang="fr"]', 'href');
    expect(alt).toContain('/fiche/');
  });

  test('0.7.11 - OG description est renseignée côté client', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const ogDesc = await page.getAttribute('meta[property="og:description"]', 'content');
    expect(ogDesc).toBeTruthy();
    expect(ogDesc.length).toBeGreaterThan(5);
  });

  test('0.7.12 - Twitter description est renseignée côté client', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const twDesc = await page.getAttribute('meta[name="twitter:description"]', 'content');
    expect(twDesc).toBeTruthy();
    expect(twDesc.length).toBeGreaterThan(5);
  });

  test('0.7.13 - La meta theme-color est présente', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const tc = await page.getAttribute('meta[name="theme-color"]', 'content');
    expect(tc).toBeTruthy();
    expect(tc).toMatch(/^#[0-9a-fA-F]{6}$/);
  });

  test('0.7.14 - OG type est article', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const ogType = await page.getAttribute('meta[property="og:type"]', 'content');
    expect(ogType).toBe('article');
  });

  test('0.7.15 - OG locale est fr_FR', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    await waitForFicheBoot(page, ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const locale = await page.getAttribute('meta[property="og:locale"]', 'content');
    expect(locale).toBe('fr_FR');
  });
});

// ═════════════════════════════════════════════════════════
// 0.8 - Fiche : SSR (pré-rendu serveur)
// ═════════════════════════════════════════════════════════
test.describe('0.8 - Fiche : SSR', () => {

  test('0.8.1 - Le bloc SSR est injecté par l\'edge function (contient <h1>)', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    // On fait un fetch brut HTTP pour obtenir le HTML servi avant JS
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    expect(html).toContain('id="fv2-ssr-content"');
    expect(html).toContain('itemprop="headline"');
    expect(html).toContain(VALID_PROJECT);
  });

  test('0.8.2 - Le SSR contient le fil d\'Ariane (breadcrumb)', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    expect(html).toContain('fv2-ssr__breadcrumb');
    expect(html).toContain('Fil d\'Ariane');
  });

  test('0.8.3 - Le SSR contient un JSON-LD BreadcrumbList', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    expect(html).toContain('"@type":"BreadcrumbList"');
  });

  test('0.8.5 - Le SSR injecte les meta OG côté serveur', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    // OG title doit contenir le nom du projet dans le HTML brut (avant JS)
    const ogTitleMatch = html.match(/property="og:title"\s+content="([^"]*)"/);
    expect(ogTitleMatch).toBeTruthy();
    expect(ogTitleMatch[1]).toContain(VALID_PROJECT_NAME);
  });

  test('0.8.6 - Le SSR injecte la canonical URL côté serveur', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    const canonicalMatch = html.match(/rel="canonical"\s+href="([^"]*)"/);
    expect(canonicalMatch).toBeTruthy();
    expect(canonicalMatch[1]).toContain('openprojets.com/fiche/');
    // Le canonical utilise le format /fiche/{ville}/{catSlug}/{slug}
    expect(canonicalMatch[1]).toContain(encodeURIComponent(VALID_PROJECT));
  });

  test('0.8.7 - Le SSR injecte le <title> dynamique', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    const titleMatch = html.match(/<title>([^<]*)<\/title>/);
    expect(titleMatch).toBeTruthy();
    expect(titleMatch[1]).toContain(VALID_PROJECT_NAME);
  });

  test('0.8.8 - Sans paramètre project, pas de SSR injecté', async ({ page }) => {
    const response = await page.request.get('/fiche/');
    const html = await response.text();
    // Pas de bloc SSR quand il n'y a pas de projet
    expect(html).not.toContain('id="fv2-ssr-content"');
  });

  test('0.8.9 - Le SSR contient la description ou l\'article complet', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    // Projet avec markdown → article complet ; sans markdown → description seule
    const hasContent = html.includes('itemprop="articleBody"') || html.includes('itemprop="description"');
    expect(hasContent).toBe(true);
  });

  test('0.8.10 - Le SSR contient les projets similaires en maillage interne', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    // Le SSR doit contenir « Projets similaires » si des projets existent dans la même catégorie
    if (html.includes('Projets similaires')) {
      // Vérifier que les liens related pointent vers /fiche/{ville}/{cat}/{slug}
      expect(html).toMatch(/href="\/fiche\/[^/]+\/[^/]+\/[^/"]+"/);
    }
  });

  test('0.8.11 - Le SSR contient la cover image si disponible', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    // Si le SSR contient une image itemprop="image", elle doit avoir un src
    const imgMatch = html.match(/itemprop="image"\s+src="([^"]*)"/);
    if (imgMatch) {
      expect(imgMatch[1]).toMatch(/^https?:\/\//);
    }
  });

  test('0.8.12 - Le SSR contient le lien officiel si official_url existe', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    // Si le SSR porte le lien du projet, il s'ouvre sans donner la main à la page
    if (html.includes('En savoir plus')) {
      expect(html).toMatch(/rel="noopener noreferrer"/);
    }
  });

  test('0.8.13 - Projet avec markdown : l\'article complet est rendu côté serveur', async ({ page }) => {
    const proj = MD_PROJECT;
    test.skip(!proj, 'Aucun projet avec article markdown en base');
    if (!proj) return;
    const response = await page.request.get(ficheUrl(proj.slug, proj.category_slug, proj.ville));
    const html = await response.text();
    expect(html).toContain('fv2-ssr__article');
    expect(html).toContain('itemprop="articleBody"');
    const article = html.match(/<section class="fv2-ssr__article[^"]*"[\s\S]*?<\/section>/)?.[0] || '';
    expect(article.length).toBeGreaterThan(0);
    const text = article.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    // Le texte servi aux crawlers doit refléter le contenu réel du markdown
    // (comparaison en longueur : au moins la moitié du texte brut, plafonné à 100)
    const mdResp = await page.request.get(proj.markdown_url);
    const rawMd = await mdResp.text();
    const plainMd = rawMd
      .replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*/, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[#>*_`[\]()|-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    expect(text.length).toBeGreaterThanOrEqual(Math.min(100, Math.floor(plainMd.length / 2)));
  });

  test('0.8.14 - Projet avec markdown : pas de h1 dans l\'article (titres décalés)', async ({ page }) => {
    const proj = MD_PROJECT;
    test.skip(!proj, 'Aucun projet avec article markdown en base');
    if (!proj) return;
    const response = await page.request.get(ficheUrl(proj.slug, proj.category_slug, proj.ville));
    const html = await response.text();
    const article = html.match(/<section class="fv2-ssr__article[^"]*"[\s\S]*?<\/section>/)?.[0] || '';
    expect(article.length).toBeGreaterThan(0);
    // Le seul h1 SSR est le nom du projet dans le header - l'article démarre à h2
    expect(article).not.toContain('<h1');
    // Le HTML brut éventuel du markdown doit être échappé, jamais interprété
    expect(article).not.toContain('<script');
  });

  test('0.8.16 - Doublon (même ville, nom, catégorie) : canonical vers la page de référence', async ({ page }) => {
    // Cherche un groupe de doublons en base ; sans doublon, le test est sauté
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    const pair = await page.evaluate(async () => {
      try {
        // Les espaces retirés des moteurs (city_branding.indexable = false)
        // n'ont aucune adresse dans le plan du site : un doublon pris chez eux
        // ferait échouer la dernière assertion sans rien prouver.
        const { data: horsIndex } = await window.__supabaseClient
          .from('city_branding')
          .select('ville')
          .eq('indexable', false);
        const exclues = new Set((horsIndex || []).map(r => r.ville));

        const { data } = await window.__supabaseClient
          .from('contribution_uploads')
          .select('project_name, category_slug, slug, ville, created_at')
          .eq('approved', true)
          .not('ville', 'is', null)
          .not('slug', 'is', null)
          .not('category_slug', 'is', null)
          .order('created_at', { ascending: true })
          .limit(1000);
        const seen = new Map();
        for (const r of data || []) {
          if (exclues.has(r.ville)) continue;
          const key = `${r.ville}|${String(r.project_name).trim().toLowerCase()}|${r.category_slug}`;
          if (seen.has(key) && seen.get(key).slug !== r.slug) return { ref: seen.get(key), dup: r };
          if (!seen.has(key)) seen.set(key, r);
        }
      } catch { /* pas de client */ }
      return null;
    });
    test.skip(!pair, 'Aucun doublon en base');
    if (!pair) return;
    const refUrl = ficheUrl(pair.ref.slug, pair.ref.category_slug, pair.ref.ville);
    const dupHtml = await (await page.request.get(ficheUrl(pair.dup.slug, pair.dup.category_slug, pair.dup.ville))).text();
    const canonical = dupHtml.match(/rel="canonical"\s+href="([^"]*)"/)?.[1];
    expect(canonical).toBe(`https://openprojets.com${refUrl}`);
    // La page de référence se désigne elle-même, et le doublon reste indexable
    const refHtml = await (await page.request.get(refUrl)).text();
    expect(refHtml.match(/rel="canonical"\s+href="([^"]*)"/)?.[1]).toBe(`https://openprojets.com${refUrl}`);
    const sitemap = await (await page.request.get('/sitemap-fiches.xml')).text();
    expect(sitemap).toContain(`https://openprojets.com${refUrl}</loc>`);
    expect(sitemap).not.toContain(`https://openprojets.com${ficheUrl(pair.dup.slug, pair.dup.category_slug, pair.dup.ville)}</loc>`);
  });

  test('0.8.15 - Projet sans markdown : fallback sur la description seule', async ({ page }) => {
    const proj = NOMD_PROJECT;
    test.skip(!proj, 'Aucun projet sans markdown en base');
    if (!proj) return;
    const response = await page.request.get(ficheUrl(proj.slug, proj.category_slug, proj.ville));
    const html = await response.text();
    expect(html).toContain('id="fv2-ssr-content"');
    expect(html).not.toContain('fv2-ssr__article');
  });
});

// ═════════════════════════════════════════════════════════
// 0.9 - Fiche : états d'erreur
// ═════════════════════════════════════════════════════════
test.describe('0.9 - Fiche : états d\'erreur', () => {

  test('0.9.1 - Sans projet, la page le dit et mène aux cartes des collectivités', async ({ page }) => {
    await waitForFicheBoot(page, '/fiche/');
    await expect(page.getByText('Ce projet n\'est pas en ligne')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Voir la carte des projets' })).toHaveAttribute('href', '/ville/');
  });

  test('0.9.3 - Projet inexistant d\'une ville connue : retour à la carte de cette ville', async ({ page }) => {
    await waitForFicheBoot(page, '/fiche/metropole-lyon/velo/projet-qui-nexiste-pas-xyz-999');
    await expect(page.getByText('Ce projet n\'est pas en ligne')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Voir la carte des projets' })).toHaveAttribute('href', '/ville/metropole-lyon/carte');
  });

  test('0.9.4 - RÉGRESSION : un projet inconnu répond 404, hors index partout, sous le titre de son écran', async ({ page }) => {
    // Même réponse pour une catégorie écrite en majuscules ou accentuée : l'adresse n'est pas celle du projet
    for (const adresse of ['/fiche/metropole-lyon/mobilite/projet-inconnu-xyz', '/fiche/metropole-lyon/URBANISME/parc-aux-herissons']) {
      const response = await page.request.get(adresse, { maxRedirects: 0 });
      expect(response.status()).toBe(404);
      expect(response.headers()['x-robots-tag']).toContain('noindex');
      const html = await response.text();
      expect(html).toContain('<title>Ce projet n’est pas en ligne | Open Projets</title>');
      expect(html).toContain('<meta property="og:title" content="Ce projet n’est pas en ligne | Open Projets">');
      expect(html).toMatch(/<meta name="robots" content="noindex">/);
      expect(html).not.toContain('rel="canonical"');
      expect(html).not.toContain('og:url');
    }
    // L'application s'exécute sur la page en 404 et le dit
    await waitForFicheBoot(page, '/fiche/metropole-lyon/mobilite/projet-inconnu-xyz');
    await expect(page.getByText('Ce projet n\'est pas en ligne')).toBeVisible();
  });

  test('0.9.5 - Ville inconnue : même écran, sans erreur', async ({ page }) => {
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    await waitForFicheBoot(page, '/fiche/test-xyz/categorie-bizarre/rien');
    await expect(page.getByText('Ce projet n\'est pas en ligne')).toBeVisible();
    expect(erreurs).toEqual([]);
  });

  test('0.9.11 - RÉGRESSION : une base qui ne répond pas ne se dit pas « projet retiré », et la fiche se relit sans recharger', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet publié trouvé');
    const url = ficheUrl(VALID_PROJECT, VALID_CAT_SLUG, VALID_CITY);
    // Le serveur n'a pas pu lire la base non plus : il sert la page sans la fiche
    const coquille = await (await page.request.get('/fiche/')).text();
    await page.route(url, (route) => route.fulfill({ contentType: 'text/html', body: coquille }));
    // La connexion coupée pour les lectures de la base, le temps de leurs relances
    const couper = (route) => route.abort('internetdisconnected');
    await page.route('**/rest/v1/**', couper);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('La fiche ne se charge pas')).toBeVisible({ timeout: 30000 });
    await expect(page.getByText('Ce projet n\'est pas en ligne')).toHaveCount(0);
    // Le réseau revient : « Réessayer » relit la fiche sur place
    await page.unroute('**/rest/v1/**', couper);
    await page.getByRole('button', { name: 'Réessayer' }).click();
    await expect(page.locator('main h1')).toHaveText(VALID_PROJECT_NAME, { timeout: 20000 });
  });

  test('0.9.12 - La fiche servie reste lisible quand la base ne répond plus au navigateur', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet publié trouvé');
    await page.route('**/rest/v1/**', (route) => route.abort('internetdisconnected'));
    await page.goto(ficheUrl(VALID_PROJECT, VALID_CAT_SLUG, VALID_CITY), { waitUntil: 'domcontentloaded' });
    // L'application a renoncé, derrière la fiche : elle ne la remplace pas par une erreur
    await expect(page.getByText('La fiche ne se charge pas')).toBeAttached({ timeout: 30000 });
    await expect(page.getByText('La fiche ne se charge pas')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: VALID_PROJECT_NAME })).toBeVisible();
  });

  test('0.9.6 - /fiche/ sans projet est servie en noindex (jamais canonical des anciennes adresses)', async ({ page }) => {
    const response = await page.request.get('/fiche/');
    expect(response.status()).toBe(200);
    expect(response.headers()['x-robots-tag']).toContain('noindex');
  });

  test('0.9.7 - Ancienne adresse ?cat=&project=&city= → 301 vers la fiche', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const legacy = `/fiche/?cat=${encodeURIComponent(VALID_CAT)}&project=${encodeURIComponent(VALID_PROJECT_NAME)}&city=${encodeURIComponent(VALID_CITY)}`;
    const response = await page.request.get(legacy, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers()['location']).toBe(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
  });

  test('0.9.8 - Ancienne adresse sans ville → 301 vers la fiche du même nom', async ({ page }) => {
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const legacy = `/fiche/?project=${encodeURIComponent(VALID_PROJECT_NAME)}`;
    const response = await page.request.get(legacy, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers()['location']).toMatch(/^\/fiche\/[^/]+\/[^/]+\/[^/]+$/);
  });

  test('0.9.9 - Ancienne adresse d\'un projet inconnu → page servie en noindex, pas de redirection', async ({ page }) => {
    const response = await page.request.get('/fiche/?cat=velo&project=projet-inconnu-xyz-999', { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()['x-robots-tag']).toContain('noindex');
  });

  test('0.9.10 - Fiche retirée ou fusionnée → 301 vers la page qui la remplace', async ({ page }) => {
    // Une redirection réelle de la base, lue avec le client du site
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.__supabaseClient, null, { timeout: 20000 });
    const redirection = await page.evaluate(async () => (await window.__supabaseClient
      .from('fiche_redirections').select('ville, category_slug, slug, cible').limit(1).maybeSingle()).data);
    test.skip(!redirection, 'Aucune fiche redirigée en base');
    const response = await page.request.get(
      `/fiche/${redirection.ville}/${redirection.category_slug}/${redirection.slug}`, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers()['location']).toBe(redirection.cible);
  });
});

// ═════════════════════════════════════════════════════════
// 0.28 - Fiche → hub ville : recâblage du flow (§1)
// ═════════════════════════════════════════════════════════
test.describe('0.28 - Fiche → hub ville', () => {

  test('0.28.1 - Le fil d\'Ariane SSR pointe vers le hub de la ville', async ({ page }) => {
    test.skip(!VALID_PROJECT || !VALID_CITY, 'Projet ou ville indisponible');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    const bc = html.match(/<nav[^>]*fv2-ssr__breadcrumb[\s\S]*?<\/nav>/)?.[0] || '';
    expect(bc).toContain(`href="/ville/${VALID_CITY}"`);
    // Le niveau catégorie mène au hub filtré
    expect(bc).toContain(`/ville/${VALID_CITY}#c=${VALID_CAT_SLUG}`);
  });

  test('0.28.2 - Le JSON-LD BreadcrumbList remonte vers /ville/{ville}', async ({ page }) => {
    test.skip(!VALID_PROJECT || !VALID_CITY, 'Projet ou ville indisponible');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    const ld = html.match(/"@type":"BreadcrumbList"[\s\S]*?\}\]\}/)?.[0] || '';
    expect(ld).toContain(`https://openprojets.com/ville/${VALID_CITY}`);
    // Plus aucun renvoi vers la carte paramétrée /?city= dans le fil d'Ariane
    expect(ld).not.toContain('/?city=');
  });

  test('0.28.3 - Le SSR contient un lien « Tous les projets de la ville »', async ({ page }) => {
    test.skip(!VALID_PROJECT || !VALID_CITY, 'Projet ou ville indisponible');
    const response = await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY));
    const html = await response.text();
    expect(html).toContain('fv2-ssr__hub');
    const hub = html.match(/<nav class="fv2-ssr__hub"[\s\S]*?<\/nav>/)?.[0] || '';
    expect(hub).toContain(`href="/ville/${VALID_CITY}"`);
  });
});

// ─────────────────────────────────────────────────────────
// 0.29 - Couleur de marque servie par le SSR
//
// La barre du navigateur prend la couleur de la collectivité dès le HTML servi,
// sans attendre que l'application lise l'espace (même règle que ville-hub).
// ─────────────────────────────────────────────────────────
test.describe('0.29 - Fiche : couleur de marque servie par le SSR', () => {

  /** Couleur de marque de la ville, lue en base (source de vérité). */
  async function brandColorOf(page, ville) {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.__supabaseClient, { timeout: 15000 });
    return page.evaluate(async (v) => {
      const { data } = await window.__supabaseClient
        .from('city_branding').select('primary_color').eq('ville', v).maybeSingle();
      return data?.primary_color || null;
    }, ville);
  }

  test('0.29.1 - Le theme-color servi est celui de la ville, pas le vert par défaut', async ({ page }) => {
    test.skip(!VALID_PROJECT || !VALID_CITY, 'Projet ou ville indisponible');
    const couleur = await brandColorOf(page, VALID_CITY);
    test.skip(!couleur || !/^#[0-9A-Fa-f]{6}$/.test(couleur), 'Ville sans couleur de marque valide');

    // HTML brut, avant tout JavaScript : c'est bien le SSR qu'on teste
    const html = await (await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY))).text();
    const servi = html.match(/name="theme-color"\s+content="([^"]*)"/)?.[1];

    expect(servi?.toUpperCase()).toBe(couleur.toUpperCase());
  });

  test('0.29.3 - Une couleur invalide en base n\'est jamais injectée', async ({ page }) => {
    // safeHexColor() n'accepte que #RRGGBB : une valeur bidon doit être ignorée,
    // pas recopiée telle quelle dans le HTML (injection de style).
    test.skip(!VALID_PROJECT, 'Aucun projet trouvé en base');
    const html = await (await page.request.get(ficheUrl(VALID_PROJECT, VALID_CAT, VALID_CITY))).text();
    const servi = html.match(/name="theme-color"\s+content="([^"]*)"/)?.[1];
    expect(servi).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });
});
