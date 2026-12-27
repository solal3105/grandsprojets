// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * Les pages des villes : /ville/ (toutes les villes, rangées par région) et
 * /ville/{ville} (les projets d'une ville). Deux pages de carte-src
 * (ville.html) dont l'edge function ville-hub pose les balises, le contenu
 * pour les robots (#vh-ssr) et, pour la liste, les villes rangées (#vh-villes).
 * 0.26 lit ce que reçoivent les robots, 0.27 parcourt les pages.
 */

/** @type {{ville: string} | null} */
let CITY = null; // ville réelle découverte en base (avec au moins 1 projet publié)

async function discoverCity(page) {
  await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__supabaseClient, null, { timeout: 15000 }).catch(() => {});
  // Mêmes contraintes que l'edge function ville-hub (sinon la ville découverte
  // pourrait être servie en noindex et toute la suite échouerait) : ville,
  // category_slug et slug non nuls, hors entrées e2e et test, slug en
  // minuscules, espace ouvert aux moteurs (city_branding.indexable)
  return page.evaluate(async () => {
    const client = window.__supabaseClient;
    if (!client) return null;
    try {
      const { data: hidden } = await client.from('city_branding').select('ville').eq('indexable', false);
      const horsIndex = new Set((hidden || []).map((b) => String(b.ville || '').toLowerCase()));
      const { data } = await client
        .from('contribution_uploads')
        .select('ville, category_slug, slug, project_name')
        .eq('approved', true)
        .not('ville', 'is', null)
        .not('category_slug', 'is', null)
        .not('slug', 'is', null)
        .not('slug', 'ilike', 'e2e-%')
        .not('slug', 'ilike', 'test%')
        .not('project_name', 'ilike', 'e2e%')
        .not('project_name', 'ilike', 'test%')
        .limit(200);
      const row = Array.isArray(data)
        ? data.find((r) => r.ville && r.ville === r.ville.toLowerCase() && !horsIndex.has(r.ville))
        : null;
      return row ? { ville: row.ville } : null;
    } catch {
      return null;
    }
  });
}

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  CITY = await discoverCity(page);
  await page.close();
});

const hubUrl = () => `/ville/${encodeURIComponent(CITY?.ville || '')}`;
const villesDe = (html) => JSON.parse(html.match(/<script type="application\/json" id="vh-villes">([\s\S]*?)<\/script>/)?.[1] || '[]');
const contenuRobots = (html) => html.match(/<div id="vh-ssr">([\s\S]*?)\n<\/div>/)?.[1] || '';

// ═════════════════════════════════════════════════════════
// 0.26 - Pages des villes : ce que reçoivent les robots (edge ville-hub)
// ═════════════════════════════════════════════════════════
test.describe('0.26 - Pages des villes : pré-rendu', () => {

  test('0.26.1 - Page d\'une ville : titre, canonical et robots posés par le serveur', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    const response = await page.request.get(hubUrl());
    // Pas toContain('index') : 'noindex' le contiendrait aussi
    expect(response.headers()['x-robots-tag']).toMatch(/^index/);
    const html = await response.text();
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || '';
    expect(title).toContain('projets urbains');
    expect(title).toContain('Open Projets');
    const canonical = html.match(/rel="canonical"\s+href="([^"]*)"/)?.[1] || '';
    expect(canonical).toBe(`https://openprojets.com/ville/${encodeURIComponent(CITY.ville)}`);
    expect(html).toMatch(/<meta name="robots" content="index, follow/);
  });

  test('0.26.2 - Page d\'une ville : JSON-LD CollectionPage, ItemList des fiches et fil d\'Ariane', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    const html = await (await page.request.get(hubUrl())).text();
    expect(html).toContain('"@type":"CollectionPage"');
    expect(html).toContain('"@type":"ItemList"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).toMatch(/"url":"https:\/\/openprojets\.com\/fiche\/[^"]+"/);
  });

  test('0.26.3 - Page d\'une ville : un titre, la carte et des liens vers chaque fiche pour les robots', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    const html = await (await page.request.get(hubUrl())).text();
    const contenu = contenuRobots(html);
    expect((html.match(/<h1[^>]*>/g) || []).length).toBe(1);
    expect(contenu).toMatch(/<h1>[^<]+<\/h1>/);
    expect(contenu).toContain(`href="/ville/${encodeURIComponent(CITY.ville)}/carte"`);
    const fiches = contenu.match(new RegExp(`href="/fiche/${CITY.ville}/[^"]+"`, 'g')) || [];
    expect(fiches.length).toBeGreaterThan(0);
    // Chaque projet a son titre et son texte, pas seulement son nom dans une liste
    expect((contenu.match(/<h2><a href="\/fiche\/[^>]+>[^<]+<\/a><\/h2>/g) || []).length).toBe(fiches.length);
    // L'application masque ce contenu avant de se monter, puis le retire
    expect(html).toMatch(/\.js #vh-ssr\s*\{\s*display:\s*none/);
  });

  test('0.26.4 - Ville inconnue : 404, jamais indexée, sous le titre de son écran', async ({ page }) => {
    const response = await page.request.get('/ville/ville-inexistante-xyz-999');
    expect(response.status()).toBe(404);
    expect(response.headers()['x-robots-tag']).toContain('noindex');
    const html = await response.text();
    expect(html).toContain('<title>Cette carte n’existe pas | Open Projets</title>');
    expect(html).toMatch(/<meta name="robots" content="noindex">/);
    expect(html).not.toContain('rel="canonical"');
    // L'application s'exécute sur la page en 404 et le dit
    await page.goto('/ville/ville-inexistante-xyz-999', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Cette carte n\'existe pas')).toBeVisible({ timeout: 20000 });
  });

  test('0.26.5 - Toutes les villes : indexable, une ItemList, la ville découverte reliée', async ({ page }) => {
    const response = await page.request.get('/ville/');
    expect(response.status()).toBe(200);
    expect(response.headers()['x-robots-tag']).toMatch(/^index/);
    const html = await response.text();
    expect(html).toMatch(/<meta name="robots" content="index/);
    expect(html).toContain('<link rel="canonical" href="https://openprojets.com/ville/">');
    expect(html).toMatch(/<title>[^<]*par ville[^<]*<\/title>/);
    expect(html).toMatch(/"@type":"ItemList","numberOfItems":\d+/);
    const contenu = contenuRobots(html);
    expect((html.match(/<h1[^>]*>/g) || []).length).toBe(1);
    if (CITY) expect(contenu).toContain(`href="/ville/${encodeURIComponent(CITY.ville)}"`);
    // La page ne compte ni les villes ni les projets du site
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
    expect(description).not.toMatch(/\d/);
  });

  test('0.26.6 - Toutes les villes : rangées par région, la plus fournie en tête, chacune reliée', async ({ page }) => {
    const html = await (await page.request.get('/ville/')).text();
    const regions = villesDe(html);
    expect(regions.length).toBeGreaterThan(1);
    expect(new Set(regions.map((r) => r.code)).size).toBe(regions.length);
    // De la plus fournie à la moins fournie, les villes sans région connue en dernier
    const connues = regions.filter((r) => r.code !== 'zz').map((r) => r.villes.length);
    expect([...connues].sort((a, b) => b - a)).toEqual(connues);
    const contenu = contenuRobots(html);
    // Un titre par région pour les robots aussi
    expect((contenu.match(/<h2>[^<]+<\/h2>/g) || []).length).toBe(regions.length);
    for (const r of regions) {
      for (const v of r.villes) {
        expect(v.slug).toMatch(/^[a-z0-9-]+$/);
        expect(v.count).toBeGreaterThan(0);
        expect(contenu).toContain(`href="/ville/${v.slug}"`);
      }
    }
    // Les villes situées ont leurs coordonnées : la carte de France les place
    expect(regions.flatMap((r) => r.villes).some((v) => typeof v.lat === 'number' && typeof v.lng === 'number')).toBe(true);
  });

  test('0.26.7 - Toutes les villes : chaque ville reliée répond en 200 et indexable (échantillon)', async ({ page }) => {
    const villes = villesDe(await (await page.request.get('/ville/')).text()).flatMap((r) => r.villes.map((v) => v.slug));
    expect(villes.length).toBeGreaterThan(1);
    for (const v of villes.slice(0, 3)) {
      const r = await page.request.get(`/ville/${v}`);
      expect(r.status(), v).toBe(200);
      expect(r.headers()['x-robots-tag'], v).toMatch(/^index/);
    }
  });

  test('0.26.8 - Le sitemap référence la page de la ville', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    const xml = await (await page.request.get('/sitemap-villes.xml')).text();
    expect(xml).toContain(`https://openprojets.com/ville/${encodeURIComponent(CITY.ville)}`);
  });

  test('0.26.9 - JSON-LD et liste des villes : les < sont échappés (pas de sortie de <script>)', async ({ page }) => {
    for (const adresse of ['/ville/', ...(CITY ? [hubUrl()] : [])]) {
      const html = await (await page.request.get(adresse)).text();
      const blocs = html.match(/<script type="application\/(?:ld\+)?json"[^>]*>([\s\S]*?)<\/script>/g) || [];
      expect(blocs.length, adresse).toBeGreaterThanOrEqual(2);
      for (const b of blocs) expect(b.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, ''), adresse).not.toContain('<');
    }
  });

  test('0.26.10 - og:image est une URL absolue', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    const html = await (await page.request.get(hubUrl())).text();
    expect(html.match(/property="og:image"\s+content="([^"]*)"/)?.[1] || '').toMatch(/^https:\/\//);
  });

  test('0.26.11 - /ville sans barre finale mène à /ville/, et la carte d\'une ville reste la carte', async ({ page }) => {
    const r = await page.request.get('/ville?q=1', { maxRedirects: 0 });
    expect(r.status()).toBe(301);
    expect(new URL(r.headers().location, 'http://x').pathname + new URL(r.headers().location, 'http://x').search).toBe('/ville/?q=1');
    // Les pages des villes ne prennent pas les adresses des modules
    const carte = await (await page.request.get('/ville/metropole-lyon/carte')).text();
    expect(carte).not.toContain('id="vh-ssr"');
    expect(carte).not.toMatch(/assets\/ville-[^"]+\.js/);
  });

  // Le cas « percent-encoding invalide » (/ville/%zz) est géré par un
  // try/catch autour de decodeURIComponent dans l'edge function, mais n'est
  // pas testable ici : netlify-cli (dev) plante lui-même sur ces adresses, en
  // amont de la fonction. En production, le runtime edge les route normalement.
});

// ═════════════════════════════════════════════════════════
// 0.27 - Pages des villes : dans le navigateur
// ═════════════════════════════════════════════════════════
test.describe('0.27 - Pages des villes : parcours', () => {

  const lignesVilles = (page) => page.locator('main section a[href^="/ville/"]');
  const lignesProjets = (page) => page.locator('main ul a[href^="/fiche/"]');

  test('0.27.1 - Toutes les villes : l\'application remplace le contenu des robots, une section par région', async ({ page }) => {
    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Les projets urbains, ville par ville');
    await expect(page.locator('#vh-ssr')).toHaveCount(0);
    expect(await page.getByRole('heading', { level: 2 }).count()).toBeGreaterThan(1);
    expect(await lignesVilles(page).count()).toBeGreaterThan(5);
  });

  test('0.27.2 - Toutes les villes : la recherche filtre, et un nom absent propose de construire la carte', async ({ page }) => {
    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    await expect(lignesVilles(page).first()).toBeVisible();
    const total = await lignesVilles(page).count();
    const champ = page.getByRole('searchbox', { name: 'Chercher une ville' });

    const nom = (await lignesVilles(page).first().locator('.font-medium').textContent()).trim();
    await champ.fill(nom);
    await expect.poll(() => lignesVilles(page).count()).toBeLessThan(total);
    expect(await lignesVilles(page).count()).toBeGreaterThan(0);

    await champ.fill('Zzzzville');
    await expect(lignesVilles(page)).toHaveCount(0);
    await expect(page.getByText('Aucune ville de la liste ne s\'appelle « Zzzzville ».')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Construire la carte de cette commune' })).toHaveAttribute('href', '/demo/?q=Zzzzville');

    await page.getByRole('button', { name: 'Effacer la recherche' }).click();
    await expect(lignesVilles(page)).toHaveCount(total);
  });

  test('0.27.3 - Toutes les villes : choisir une région ne garde qu\'elle', async ({ page }) => {
    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    const regions = page.getByRole('group', { name: 'Régions' });
    const toutes = regions.getByRole('button', { name: 'Toutes les régions' });
    await expect(toutes).toHaveAttribute('aria-pressed', 'true');
    const sections = await page.getByRole('heading', { level: 2 }).count();

    const region = regions.getByRole('button').nth(1);
    const nom = (await region.textContent()).trim();
    await region.click();
    await expect(region).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(nom);

    await toutes.click();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(sections);
  });

  test('0.27.4 - Page d\'une ville : son nom, ses projets reliés à leur fiche, ses modules', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    await page.goto(hubUrl(), { waitUntil: 'domcontentloaded' });
    // Les titres que Google lit une fois la page exécutée : le même h1 que le
    // contenu servi, et chaque projet de la liste en h2
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/\u00a0: les projets urbains\s*$/);
    await expect(page.locator('#vh-ssr')).toHaveCount(0);
    await expect(lignesProjets(page).first().getByRole('heading', { level: 2 })).toHaveText(/\S/);
    await expect(page.locator('main').getByRole('heading', { level: 2 })).toHaveCount(await lignesProjets(page).count());
    await expect(page.getByRole('link', { name: 'Ouvrir la carte' })).toHaveAttribute('href', `/ville/${CITY.ville}/carte`);
    await expect(page.getByRole('navigation', { name: 'Fil d\'Ariane' }).getByRole('link', { name: 'Villes' })).toHaveAttribute('href', '/ville/');
    await expect(lignesProjets(page).first()).toBeVisible();
    await expect(lignesProjets(page).first()).toHaveAttribute('href', new RegExp(`^/fiche/${CITY.ville}/`));
    // La carte de la ville se pose à côté de la liste (Mapbox chargé)
    await expect(page.locator('canvas.mapboxgl-canvas')).toBeAttached({ timeout: 30000 });
  });

  test('0.27.5 - Page d\'une ville : une catégorie filtre la liste, le compte et l\'adresse', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    await page.goto(hubUrl(), { waitUntil: 'domcontentloaded' });
    await expect(lignesProjets(page).first()).toBeVisible();
    const categories = page.getByRole('group', { name: 'Catégories de projets' });
    test.skip(!(await categories.count()), 'Une seule catégorie : pas de filtre');
    const total = await lignesProjets(page).count();

    const puce = categories.getByRole('button').nth(1);
    const attendu = Number((await puce.textContent()).trim().match(/(\d+)$/)?.[1]);
    await puce.click();
    await expect(puce).toHaveAttribute('aria-pressed', 'true');
    await expect(lignesProjets(page)).toHaveCount(attendu);
    await expect(page.getByRole('status')).toHaveText(new RegExp(`^${attendu} projets? sur ${total}$`));
    expect(page.url()).toMatch(/#c=[a-z0-9-]+$/);

    // L'adresse rouvre le même filtre
    const adresse = page.url();
    await page.goto('about:blank');
    await page.goto(adresse, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('group', { name: 'Catégories de projets' }).getByRole('button').nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(lignesProjets(page)).toHaveCount(attendu);

    // « Tout » rend toute la liste et retire le filtre de l'adresse
    await page.getByRole('group', { name: 'Catégories de projets' }).getByRole('button', { name: 'Tout' }).click();
    await expect(lignesProjets(page)).toHaveCount(total);
    expect(page.url()).not.toContain('#c=');
  });

  test('0.27.6 - Page d\'une ville : une recherche sans résultat le dit et ramène à tous les projets', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    await page.goto(hubUrl(), { waitUntil: 'domcontentloaded' });
    await expect(lignesProjets(page).first()).toBeVisible();
    const total = await lignesProjets(page).count();
    await page.getByRole('searchbox', { name: 'Chercher un projet' }).fill('zzzzxxxqqq');
    await expect(lignesProjets(page)).toHaveCount(0);
    await expect(page.getByText('Aucun projet ne correspond à « zzzzxxxqqq ».')).toBeVisible();
    await expect(page.getByRole('status')).toHaveText(new RegExp(`^0 projet sur ${total}$`));
    await page.getByRole('button', { name: 'Voir tous les projets' }).click();
    await expect(lignesProjets(page)).toHaveCount(total);
  });

  test('0.27.7 - Le bouton de thème bascule la page', async ({ page }) => {
    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    const html = page.locator('html');
    const avant = await html.getAttribute('data-theme');
    await page.getByRole('button', { name: /^Passer en thème/ }).click();
    const apres = avant === 'dark' ? 'light' : 'dark';
    await expect(html).toHaveAttribute('data-theme', apres);
    // La charte suit par la classe dark
    if (apres === 'dark') await expect(html).toHaveClass(/\bdark\b/);
    else await expect(html).not.toHaveClass(/\bdark\b/);
  });

  test('0.27.8 - Ville inconnue : la page le dit et mène à la liste des villes', async ({ page }) => {
    await page.goto('/ville/ville-inexistante-xyz-999', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Cette carte n\'existe pas')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Voir les villes' })).toHaveAttribute('href', '/ville/');
  });

  // Le pointeur parcourt la carte jusqu'à passer sur un tracé : aucun repère
  // n'est lisible depuis la page, c'est le geste d'une personne qui cherche
  async function survolerUnTrace(page) {
    const carte = await page.locator('canvas.mapboxgl-canvas').first().boundingBox();
    for (let ligne = 0.5, n = 0; n < 15; n++, ligne = 0.5 + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.04) {
      const y = carte.y + carte.height * ligne;
      for (let x = carte.x + 40; x < carte.x + carte.width - 40; x += 6) {
        await page.mouse.move(x, y);
        if (await page.locator('[data-apercu]').count()) return { x, y };
      }
    }
    return null;
  }

  test('0.27.9 - Page d\'une ville : survoler un tracé montre l\'aperçu du projet, le cliquer ouvre sa fiche', async ({ page }) => {
    test.skip(!CITY, 'Aucune ville trouvée en base');
    await page.goto(hubUrl(), { waitUntil: 'domcontentloaded' });
    await expect(lignesProjets(page).first()).toBeVisible();
    await expect(page.locator('canvas.mapboxgl-canvas')).toBeAttached({ timeout: 30000 });
    // La carte s'est posée sur les projets
    await page.waitForTimeout(3500);
    const point = await survolerUnTrace(page);
    expect(point, 'aucun tracé trouvé sous le pointeur').not.toBeNull();

    const apercu = page.locator('[data-apercu]');
    await expect(apercu).toContainText('Ouvrir la fiche');
    // Le titre de l'aperçu est celui d'un projet de la liste, qui mène à sa fiche
    const titre = (await apercu.locator('p.font-semibold').textContent()).trim();
    await expect(lignesProjets(page).filter({ hasText: titre }).first()).toBeAttached();
    // L'aperçu est décoratif : les lecteurs d'écran lisent la liste
    await expect(apercu.locator('xpath=ancestor::*[@aria-hidden="true"]')).toHaveCount(1);

    // Quitter la carte l'efface, y revenir puis cliquer ouvre la fiche
    await page.mouse.move(5, 5);
    await expect(apercu).toHaveCount(0);
    await page.mouse.move(point.x, point.y);
    await expect(apercu).toBeVisible();
    await page.mouse.click(point.x, point.y);
    await expect(page).toHaveURL(new RegExp(`/fiche/${CITY.ville}/`), { timeout: 15000 });
  });

  /** Les villes de la liste, telles que ville-hub les range. */
  const regionsDeLaListe = async (page) => villesDe(await (await page.request.get('/ville/')).text());
  const sansAccent = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  test('0.27.10 - Toutes les villes : tiret ou espace, « œ » ou « oe », apostrophe droite, courbe ou absente trouvent la même ville', async ({ page }) => {
    const villes = (await regionsDeLaListe(page)).flatMap((r) => r.villes);
    // Pour un nom à tiret, un nom à apostrophe et un nom à « œ » de la liste, ce qu'on tape au clavier
    const essais = [
      villes.find((v) => /\p{L}-\p{L}/u.test(v.label) && !/['’œ]/i.test(v.label)),
      villes.find((v) => /['’]/.test(v.label)),
      villes.find((v) => /œ/i.test(v.label)),
    ].filter(Boolean).flatMap((v) => [...new Set([
      sansAccent(v.label).replace(/-/g, ' '),
      v.label.replace(/'/g, '’'),
      sansAccent(v.label).replace(/['’]/g, ''),
      sansAccent(v.label).replace(/œ/g, 'oe'),
    ])].map((saisie) => ({ saisie, nom: v.label })));
    test.skip(!essais.length, 'Aucun nom composé dans la liste');

    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    const champ = page.getByRole('searchbox', { name: 'Chercher une ville' });
    for (const { saisie, nom } of essais) {
      await champ.fill(saisie);
      await expect(lignesVilles(page).filter({ hasText: nom }).first(), `« ${saisie} »`).toBeVisible();
    }
  });

  test('0.27.11 - Toutes les villes : le nom d\'une région ne fait pas entrer toutes ses villes', async ({ page }) => {
    const regions = await regionsDeLaListe(page);
    // Une région dont le nom n'est celui d'aucune ville ni d'aucun département de la liste
    const noms = regions.flatMap((r) => r.villes.map((v) => sansAccent(`${v.label} ${v.departement}`)));
    const region = regions.find((r) => r.code !== 'zz' && r.villes.length > 1 && !noms.some((n) => n.includes(sansAccent(r.nom))));
    test.skip(!region, 'Aucune région à essayer');

    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    await expect(lignesVilles(page).first()).toBeVisible();
    await page.getByRole('searchbox', { name: 'Chercher une ville' }).fill(region.nom);
    await expect(lignesVilles(page)).toHaveCount(0);
  });

  test('0.27.12 - Toutes les villes : la ville cherchée hors de la région choisie est annoncée, un clic la montre', async ({ page }) => {
    const regions = (await regionsDeLaListe(page)).filter((r) => r.villes.length);
    test.skip(regions.length < 2, 'Une seule région dans la liste');
    const [choisie, autre] = regions;
    const nomsChoisie = choisie.villes.map((v) => sansAccent(`${v.label} ${v.departement}`));
    const ville = autre.villes.find((v) => !nomsChoisie.some((n) => n.includes(sansAccent(v.label))));
    test.skip(!ville, 'Aucune ville propre à une autre région');

    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    const regionsBarre = page.getByRole('group', { name: 'Régions' });
    await regionsBarre.getByRole('button', { name: choisie.nom, exact: true }).click();
    await page.getByRole('searchbox', { name: 'Chercher une ville' }).fill(ville.label);
    await expect(page.getByText(`Aucune ville de la région choisie ne s'appelle « ${ville.label} ».`)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Construire la carte de cette commune' })).toHaveCount(0);

    await page.getByRole('button', { name: 'Chercher dans toutes les régions' }).click();
    await expect(regionsBarre.getByRole('button', { name: 'Toutes les régions' })).toHaveAttribute('aria-pressed', 'true');
    await expect(lignesVilles(page).filter({ hasText: ville.label }).first()).toBeVisible();
  });

  test('0.27.13 - Toutes les villes : les régions ne prennent qu\'un arrêt de Tab, et Entrée mène à la première ville trouvée', async ({ page }) => {
    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    await expect(lignesVilles(page).first()).toBeVisible();
    const champ = page.getByRole('searchbox', { name: 'Chercher une ville' });
    const regionsBarre = page.getByRole('group', { name: 'Régions' });

    // Du champ, Tab mène à la région choisie, les flèches passent aux autres,
    // et le Tab suivant sur la première ville
    await champ.focus();
    await page.keyboard.press('Tab');
    await expect(regionsBarre.getByRole('button', { name: 'Toutes les régions' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(regionsBarre.getByRole('button').nth(1)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(lignesVilles(page).first()).toBeFocused();

    const nom = (await lignesVilles(page).nth(1).locator('.font-medium').textContent()).trim();
    await champ.fill(nom);
    await champ.press('Enter');
    await expect(lignesVilles(page).first()).toBeFocused();
  });

  test('0.27.14 - Toutes les villes : une carte d\'essai et l\'espace de démonstration se disent dans la liste', async ({ page }) => {
    const villes = (await regionsDeLaListe(page)).flatMap((r) => r.villes);
    const essai = villes.find((v) => v.slug.startsWith('essai-'));
    test.skip(!essai, 'Aucune carte d\'essai dans la liste');
    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Une carte d\'essai est construite par Open Projets à partir de sources publiques, sans participation de la commune.')).toBeVisible();
    await expect(page.locator(`main section a[href="/ville/${essai.slug}"]`)).toContainText('carte d\'essai');
    const demo = page.locator('main section a[href="/ville/metropole-lyon"]');
    if (await demo.count()) await expect(demo).toContainText('espace de démonstration');
  });
});
