// @ts-check
import { test, expect, PLAN_SIMULE } from './fixtures/mapbox-simule.js';

/**
 * La carte publique (application Vue de carte-src/, servie sous
 * /ville/{ville}/{module}) : chargement, modules, projets, recherche,
 * réglages et Signalement.
 *
 * Les projets et les chantiers sont lus sur la vraie base (metropole-lyon,
 * l'espace de démonstration). Le module Signalement passe par les routes
 * /api/participer/*, toutes simulées ici : aucun essai ne dépose ni ne
 * demande de retrait réel, et aucun e-mail ne part. Les adresses de la
 * Géoplateforme sont simulées aussi, pour ne dépendre d'aucun service tiers.
 */

const VILLE = 'metropole-lyon';
const CARTE = `/ville/${VILLE}/carte`;
const SIGNALEMENT = `/ville/${VILLE}/participer`;

/** Les erreurs de la page, à relire en fin d'essai. */
function erreursDe(page) {
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  return erreurs;
}

/** Aucune requête vers la Géoplateforme : une adresse fixe, ou aucune. */
async function simulerAdresses(page) {
  await page.route('https://data.geopf.fr/**', (route) => route.fulfill({
    json: { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [4.8357, 45.764] }, properties: { label: '1 Place Bellecour 69002 Lyon', name: '1 Place Bellecour', city: 'Lyon', postcode: '69002', type: 'housenumber' } }] },
  }));
}

/** La carte d'une ville, panneau et liste chargés. */
async function ouvrirCarte(page, chemin = CARTE) {
  await simulerAdresses(page);
  await page.goto(chemin, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('region', { name: 'Carte', exact: true })).toBeAttached({ timeout: 20000 });
  await expect(page.getByRole('navigation', { name: 'Modules de la carte' })).toBeVisible({ timeout: 20000 });
}

/** Les boutons de la liste des projets (une ligne par projet). */
const lignesProjets = (page) => page.getByLabel('Panneau de la carte').locator('ul > li > button');

/** Ce que tient la carte Mapbox elle-même, lu depuis son conteneur. */
const lireCarte = (page, lire) => page.getByRole('region', { name: 'Carte', exact: true }).evaluate(lire);

/** Les familles de nos couches posées (projets, signalements...), ou null tant que le style se charge. */
const couchesPosees = (page) => lireCarte(page, (el) => {
  try {
    return [...new Set(el.__carte.getStyle().layers.map((c) => c.id).filter((id) => id.startsWith('op-')).map((id) => id.split('-')[1]))];
  } catch { return null; }
});

// ─── Signalement simulé ────────────────────────────────────────────────

const REGLAGE = {
  enabled: true,
  categories: [
    { category_key: 'voirie', label: 'Voirie abîmée', icon_class: 'fa-solid fa-road', color: '#DC2626', help_text: 'Un trou, une bordure cassée.', enabled: true },
    { category_key: 'eclairage', label: 'Éclairage en panne', icon_class: 'fa-solid fa-lightbulb', color: '#2563EB', help_text: '', enabled: true },
  ],
  statuts: [
    { statut_key: 'nouveau', label: 'Reçu', color: '#2563EB' },
    { statut_key: 'resolu', label: 'Résolu', color: '#16A34A' },
  ],
  settings: { retention_mois: 12 },
};

const PIEGE = '<img src=x onerror="window.__piege=1">';
const SIGNALEMENTS = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', geometry: { type: 'Point', coordinates: [4.8357, 45.764] }, properties: { id: 'sig-1', reference: 'MET-2026-0001', category_key: 'voirie', statut_key: 'nouveau', description: PIEGE, adresse: 'Place Bellecour', photo_url: null, created_at: '2026-11-20T10:00:00Z' } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [4.8325, 45.767] }, properties: { id: 'sig-2', reference: 'MET-2026-0002', category_key: 'eclairage', statut_key: 'resolu', description: 'Le lampadaire clignote.', adresse: 'Rue de la République', photo_url: null, created_at: '2026-11-18T10:00:00Z' } },
  ],
};
const SUIVI = [
  { type: 'creation', created_at: '2026-11-20T10:00:00Z' },
  { type: 'publication', created_at: '2026-11-20T11:00:00Z' },
];

/**
 * Simule les routes du module Signalement. Rend la liste des corps reçus
 * par /submit et /retrait, pour vérifier ce qui serait parti.
 */
async function simulerSignalement(page, { depots = [] } = {}) {
  const envois = [];
  await page.route('**/api/participer/**', async (route) => {
    const url = new URL(route.request().url());
    const chemin = url.pathname.replace('/api/participer', '');
    if (chemin === '/config') return route.fulfill({ json: REGLAGE });
    if (chemin === '/geojson') return route.fulfill({ json: SIGNALEMENTS });
    if (chemin === '/detail' && url.searchParams.get('token')) {
      if (url.searchParams.get('token') !== 'jeton-essai') return route.fulfill({ status: 404, json: { error: 'Lien inconnu' } });
      return route.fulfill({ json: {
        signalement: { id: 'sig-perso', reference: 'MET-2026-0099', category_key: 'voirie', statut_key: 'nouveau', description: 'Mon signalement', adresse: 'Quai Claude Bernard', lat: 45.75, lng: 4.84, created_at: '2026-12-01T09:00:00Z', email_confirmed: true, published: false },
        events: [{ type: 'creation', created_at: '2026-12-01T09:00:00Z' }],
      } });
    }
    if (chemin === '/detail') return route.fulfill({ json: { signalement: {}, events: SUIVI } });
    if (chemin === '/submit' || chemin === '/retrait') {
      envois.push({ chemin, corps: route.request().postDataJSON() });
      const depot = depots[envois.filter((e) => e.chemin === '/submit').length - 1] || { ok: true, etat: 'attente' };
      return route.fulfill({ json: chemin === '/submit' ? depot : { ok: true } });
    }
    return route.fulfill({ status: 404, json: { error: 'inconnu' } });
  });
  return envois;
}

// ─────────────────────────────────────────────────────────
// 0.2 - Chargement
// ─────────────────────────────────────────────────────────
test.describe('0.2 - Carte : chargement', () => {

  test('0.2.1 - La carte d\'une ville s\'ouvre sans erreur, sous le titre du serveur', async ({ page, request }) => {
    const erreurs = erreursDe(page);
    const servi = (await (await request.get(CARTE)).text()).match(/<title>([^<]*)<\/title>/)?.[1];
    await ouvrirCarte(page);
    await expect(page.getByLabel('Panneau de la carte')).toBeVisible();
    await expect(lignesProjets(page).first()).toBeVisible({ timeout: 20000 });
    expect(servi).toBeTruthy();
    await expect(page).toHaveTitle(servi.replace(/&#39;|&apos;/g, '\'').replace(/&amp;/g, '&'));
    expect(erreurs).toEqual([]);
  });

  test('0.2.2 - Une ville inconnue le dit et mène à la liste des villes, hors index', async ({ page }) => {
    const reponse = await page.goto('/ville/nexistepas-xyz/carte', { waitUntil: 'domcontentloaded' });
    expect(reponse?.status()).toBe(404);
    expect(reponse?.headers()['x-robots-tag'] || '').toContain('noindex');
    await expect(page.getByText('Cette carte n\'existe pas')).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('link', { name: 'Voir les villes' })).toHaveAttribute('href', '/ville/');
  });

  test('0.2.6 - Une adresse en majuscules ouvre la carte de la ville, écrite en minuscules', async ({ page }) => {
    await ouvrirCarte(page, '/ville/Metropole-Lyon/carte');
    await expect(page).toHaveURL(new RegExp(`/ville/${VILLE}/carte$`));
    await expect(lignesProjets(page).first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('Cette carte n\'existe pas')).toHaveCount(0);
  });

  test('0.2.3 - L\'ancienne adresse ?city= mène à la carte de la ville', async ({ page }) => {
    await ouvrirCarte(page, `/?city=${VILLE}`);
    expect(new URL(page.url()).pathname).toBe(CARTE);
  });

  test.describe('sur un téléphone', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

    test('0.2.4 - Le tiroir porte les modules et la page tient dans la largeur', async ({ page }) => {
      await ouvrirCarte(page);
      await expect(page.getByRole('region', { name: 'Panneau de la carte' })).toBeVisible();
      await expect(page.getByRole('button', { name: /Agrandir le panneau|Réduire le panneau/ })).toBeVisible();
      const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(largeur).toBeLessThanOrEqual(390);
    });

    test('0.2.5 - Le logo de Mapbox reste visible au-dessus du tiroir', async ({ page }) => {
      await ouvrirCarte(page);
      const tiroir = page.getByRole('region', { name: 'Panneau de la carte' });
      const logo = page.locator('.mapboxgl-ctrl-logo');
      await expect(tiroir).toBeVisible();
      await expect(logo).toBeVisible({ timeout: 20000 });
      // Le tiroir se pose, puis le logo monte avec lui
      await expect.poll(async () => {
        const [l, t] = await Promise.all([logo.boundingBox(), tiroir.boundingBox()]);
        return l.y + l.height <= t.y;
      }, { timeout: 5000 }).toBe(true);
    });

    test('0.2.7 - RÉGRESSION : après le choix d\'un fond, aucune infobulle ne couvre le bouton du thème, qui répond au premier toucher', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await ouvrirCarte(page);
      await page.getByRole('button', { name: /^Fond/ }).tap();
      await page.getByRole('button', { name: 'Satellite', exact: true }).tap();
      await expect(page.getByRole('button', { name: 'Satellite', exact: true })).toBeHidden();
      await page.getByRole('button', { name: 'Passer en sombre' }).tap({ timeout: 5000 });
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.getByRole('tooltip')).toHaveCount(0);
    });
  });
});

// ─────────────────────────────────────────────────────────
// 0.3 - Modules
// ─────────────────────────────────────────────────────────
test.describe('0.3 - Carte : modules', () => {

  test('0.3.1 - L\'onglet du module ouvert est marqué, et les noms sont ceux de l\'interface', async ({ page }) => {
    await ouvrirCarte(page);
    const onglets = page.getByRole('navigation', { name: 'Modules de la carte' }).getByRole('link');
    expect(await onglets.count()).toBeGreaterThan(1);
    const actif = page.getByRole('navigation', { name: 'Modules de la carte' }).locator('[aria-current="page"]');
    await expect(actif).toHaveCount(1);
    await expect(actif).toHaveAttribute('href', CARTE);
    // Plus aucun « Participer » ni « Menu » : Signalement et Carte partout
    await expect(page.getByRole('navigation', { name: 'Modules de la carte' })).not.toContainText('Participer');
  });

  test('0.3.2 - Changer de module change l\'adresse, sans recharger la page', async ({ page }) => {
    await ouvrirCarte(page);
    await page.evaluate(() => { window.__memePage = true; });
    const travaux = page.getByRole('navigation', { name: 'Modules de la carte' }).locator(`a[href="/ville/${VILLE}/travaux"]`);
    test.skip(!(await travaux.count()), 'Travaux non activé sur cet espace');
    await travaux.click();
    await expect(page).toHaveURL(new RegExp(`/ville/${VILLE}/travaux`));
    await expect(travaux).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText('Chantiers', { exact: true }).first()).toBeVisible({ timeout: 20000 });
    expect(await page.evaluate(() => window.__memePage)).toBe(true);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${CARTE}$`));
  });

  test('0.3.3 - Un module de l\'administration seule, activé, ne prend pas d\'onglet sur la carte', async ({ page }) => {
    // Le Diagnostic terrain s'active dans Modules comme les autres : sa ligne de
    // city_modules est ajoutée à la réponse de la vraie base, en tête de liste
    await page.route('**/rest/v1/city_modules?**', async (route) => {
      const reponse = await route.fetch();
      const lignes = await reponse.json();
      await route.fulfill({
        response: reponse,
        json: [{ module_key: 'diagnostic', label: 'Diagnostic terrain', icon_class: 'fa-solid fa-chart-line', sort_order: -1, enabled: true, config: {} }, ...lignes],
      });
    });
    const erreurs = erreursDe(page);
    await ouvrirCarte(page);
    const onglets = page.getByRole('navigation', { name: 'Modules de la carte' }).getByRole('link');
    await expect(onglets.first()).toBeVisible();
    for (const href of await onglets.evaluateAll((liens) => liens.map((a) => a.getAttribute('href')))) {
      expect(href).toMatch(new RegExp(`^/ville/${VILLE}/(carte|travaux|participer)$`));
    }
    await expect(page.getByRole('navigation', { name: 'Modules de la carte' })).not.toContainText('Diagnostic');
    await expect(page).toHaveURL(new RegExp(`${CARTE}$`));
    expect(erreurs).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────
// 0.4 - Projets
// ─────────────────────────────────────────────────────────
test.describe('0.4 - Carte : projets', () => {

  test('0.4.1 - Ouvrir un projet le montre, l\'inscrit dans l\'adresse, et le retour referme', async ({ page }) => {
    await ouvrirCarte(page);
    const ligne = lignesProjets(page).first();
    await expect(ligne).toBeVisible({ timeout: 20000 });
    await ligne.click();
    await expect(page).toHaveURL(/[?&]projet=\d+/);
    const fiche = page.getByRole('link', { name: /Lire la fiche du projet/ });
    await expect(fiche).toBeVisible();
    expect(await fiche.getAttribute('href')).toMatch(new RegExp(`^/fiche/${VILLE}/[^/]+/[^/]+$`));
    await page.getByRole('button', { name: 'Tous les projets' }).click();
    await expect(page).not.toHaveURL(/projet=/);
    await expect(ligne).toBeVisible();
  });

  test('0.4.2 - L\'adresse d\'un projet rouvre la carte sur lui, et son ancienne adresse aussi', async ({ page }) => {
    await ouvrirCarte(page);
    await lignesProjets(page).first().click();
    await expect(page).toHaveURL(/[?&]projet=\d+/);
    const adresse = page.url();
    const fiche = await page.getByRole('link', { name: /Lire la fiche du projet/ }).getAttribute('href');
    const [, , , cat, slug] = fiche.split('/');

    await page.goto(adresse, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('link', { name: /Lire la fiche du projet/ })).toHaveAttribute('href', fiche, { timeout: 20000 });

    // L'adresse partagée depuis la carte d'avant : ?cat=…&project=…
    await page.goto(`${CARTE}?cat=${cat}&project=${slug}`, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(new RegExp(`[?&]projet=${new URL(adresse).searchParams.get('projet')}`), { timeout: 20000 });
    await expect(page).not.toHaveURL(/project=/);
    await expect(page.getByRole('link', { name: /Lire la fiche du projet/ })).toHaveAttribute('href', fiche);
  });

  test('0.4.3 - Une catégorie filtre la liste et se combine, « Tout » la rend entière', async ({ page }) => {
    await ouvrirCarte(page);
    await expect(lignesProjets(page).first()).toBeVisible({ timeout: 20000 });
    const total = await lignesProjets(page).count();
    const puces = page.getByRole('group', { name: 'Catégories de projets' }).getByRole('button');
    const puce = puces.nth(1);
    const nom = (await puce.innerText()).replace(/\d+\s*$/, '').trim();
    await puce.click();
    await expect(puce).toHaveAttribute('aria-pressed', 'true');
    await expect(puces.first()).toHaveAttribute('aria-pressed', 'false');
    const filtrees = lignesProjets(page);
    const n = await filtrees.count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(total);
    for (let i = 0; i < Math.min(n, 5); i++) await expect(filtrees.nth(i)).toContainText(nom);
    await puces.first().click();
    await expect(lignesProjets(page)).toHaveCount(total);
  });
});

// ─────────────────────────────────────────────────────────
// 0.5 - Recherche
// ─────────────────────────────────────────────────────────
test.describe('0.5 - Carte : recherche', () => {

  test('0.5.1 - Chercher un projet par son nom l\'ouvre sur la carte', async ({ page }) => {
    await ouvrirCarte(page);
    const premier = lignesProjets(page).first();
    await expect(premier).toBeVisible({ timeout: 20000 });
    // La ligne porte le nom du projet, puis sa catégorie
    const nom = (await premier.innerText()).split('\n').map((l) => l.trim()).find(Boolean);
    await premier.click();
    const id = new URL(page.url()).searchParams.get('projet');
    await page.getByRole('button', { name: 'Tous les projets' }).click();

    await page.getByRole('button', { name: /Chercher un projet/ }).click();
    const dialogue = page.getByRole('dialog');
    await expect(dialogue).toBeVisible();
    await page.keyboard.type(nom.slice(0, 18));
    const option = dialogue.getByRole('option', { name: new RegExp(nom.slice(0, 18).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }).first();
    await expect(option).toBeVisible({ timeout: 10000 });
    await option.click();
    await expect(dialogue).toBeHidden();
    await expect(page).toHaveURL(new RegExp(`[?&]projet=${id}`));
  });

  test('0.5.2 - Une adresse trouvée par la Géoplateforme est proposée', async ({ page }) => {
    await ouvrirCarte(page);
    await page.getByRole('button', { name: /Chercher un projet/ }).click();
    await page.keyboard.type('place bellecour');
    await expect(page.getByRole('dialog').getByRole('option', { name: /1 Place Bellecour/ })).toBeVisible({ timeout: 10000 });
  });

  test('0.5.3 - RÉGRESSION : Entrée choisit le premier résultat, celui de la frappe comme l\'adresse arrivée après elle', async ({ page }) => {
    await ouvrirCarte(page);
    // Un projet loin des projets récents, que la recherche montre avant la frappe
    const ligne = lignesProjets(page).nth(7);
    await expect(ligne).toBeVisible({ timeout: 20000 });
    const nom = (await ligne.innerText()).split('\n').map((l) => l.trim()).find(Boolean);
    const dialogue = page.getByRole('dialog');
    const adresse = dialogue.getByRole('option', { name: /1 Place Bellecour/ });

    await page.keyboard.press('Control+k');
    await expect(dialogue).toBeVisible();
    await page.keyboard.type(nom, { delay: 50 });
    // L'adresse simulée arrive la dernière : la liste est complète
    await expect(adresse).toBeVisible({ timeout: 10000 });
    const premier = (await dialogue.getByRole('option').first().innerText()).split('\n')[0].trim();
    await page.keyboard.press('Enter');
    await expect(dialogue).toBeHidden();
    await expect(page).toHaveURL(/[?&]projet=/);
    await expect(page.getByLabel('Panneau de la carte').getByRole('heading', { name: premier })).toBeVisible();

    // Une adresse seule : elle arrive après la frappe, et c'est elle qu'Entrée choisit
    await page.getByRole('button', { name: 'Tous les projets' }).click();
    await page.keyboard.press('Control+k');
    await page.keyboard.type('quai imaginaire', { delay: 50 });
    await expect(adresse).toHaveAttribute('data-highlighted', '', { timeout: 10000 });
    await page.keyboard.press('Enter');
    await expect(dialogue).toBeHidden();
    await expect(page.locator('.repere-adresse')).toBeAttached();
  });

  test('0.5.4 - RÉGRESSION : les adresses se cherchent dans le département de l\'espace, plus dans toute la France', async ({ page }) => {
    await ouvrirCarte(page);
    const tape = 'combe aux loups';
    const demande = page.waitForRequest((r) => r.url().startsWith('https://data.geopf.fr/geocodage/search')
      && new URL(r.url()).searchParams.get('q') === tape);
    await page.keyboard.press('Control+k');
    await page.keyboard.type(tape);
    const params = new URL((await demande).url()).searchParams;
    // La Métropole de Lyon (city_branding.insee 69123) : le Rhône, et d'abord autour du centre de l'espace
    expect(params.get('depcode')).toBe('69');
    expect(Number(params.get('lon'))).toBeGreaterThan(4);
    expect(Number(params.get('lat'))).toBeGreaterThan(45);
  });
});

// ─────────────────────────────────────────────────────────
// 0.6 - Réglages de la carte
// ─────────────────────────────────────────────────────────
test.describe('0.6 - Carte : réglages', () => {

  test('0.6.1 - Le thème bascule, se retient et suit au rechargement', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await ouvrirCarte(page);
    await page.getByRole('button', { name: 'Passer en sombre' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Passer en clair' })).toBeVisible({ timeout: 20000 });
  });

  test('0.6.2 - Les commandes de la carte sont là et nommées', async ({ page }) => {
    await ouvrirCarte(page);
    for (const nom of ['Zoomer', 'Dézoomer', 'Me situer']) {
      await expect(page.getByRole('button', { name: nom, exact: true })).toBeVisible();
    }
  });

  test('0.6.6 - Le fond choisi est dit aux lecteurs d\'écran, pas seulement coché', async ({ page }) => {
    await ouvrirCarte(page);
    const fonds = page.getByRole('button', { name: /^Fond/ });
    const selonTheme = page.getByRole('button', { name: 'Selon le thème' });
    const satellite = page.getByRole('button', { name: 'Satellite', exact: true });
    await fonds.click();
    await expect(selonTheme).toHaveAttribute('aria-pressed', 'true');
    await expect(satellite).toHaveAttribute('aria-pressed', 'false');
    await satellite.click();
    await fonds.click();
    await expect(satellite).toHaveAttribute('aria-pressed', 'true');
    await expect(selonTheme).toHaveAttribute('aria-pressed', 'false');
  });

  test('0.6.4 - La carte s\'ouvre en volume, et le bouton l\'incline franchement puis la redresse', async ({ page }) => {
    await ouvrirCarte(page);
    const incliner = page.getByRole('button', { name: 'Incliner la carte' });
    await expect(incliner).toHaveAttribute('aria-pressed', 'false');
    await incliner.click();
    await expect(incliner).toHaveAttribute('aria-pressed', 'true');
    await incliner.click();
    await expect(incliner).toHaveAttribute('aria-pressed', 'false');
  });

  test('0.6.3 - Le fond est le plan Mapbox, que le thème règle sans le recharger, et aucun autre fournisseur', async ({ page }) => {
    const fonds = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (/mapbox\.com$|openfreemap|arcgisonline|openstreetmap|memomaps|amazonaws|geopf\.fr$/.test(u.host) && !u.pathname.startsWith('/geocodage')) fonds.push(u.host + u.pathname);
    });
    await page.emulateMedia({ colorScheme: 'light' });
    await ouvrirCarte(page);
    await expect.poll(() => fonds.filter((f) => f.startsWith('api.mapbox.com/styles/')).length, { timeout: 20000 }).toBe(1);
    await expect(page.locator('.mapboxgl-ctrl-logo')).toBeVisible();
    await page.getByRole('button', { name: 'Passer en sombre' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(1000);
    // Clair et sombre sont deux réglages du même plan : le style n'est pas redemandé
    expect(fonds.filter((f) => f.startsWith('api.mapbox.com/styles/'))).toEqual(['api.mapbox.com/styles/v1/mapbox/standard']);
    expect(fonds.filter((f) => !/^(api|events)\.mapbox\.com\//.test(f))).toEqual([]);
  });
  /* Le 08/12/2026 à Crémieu : la vue du ciel se chargeait encore quand on a
     quitté Signalement pour la Carte. Le nouveau fond a reposé les couches de
     la vue fermée, et celles de la vue ouverte ne se sont pas posées. */
  test('0.6.5 - RÉGRESSION : changer de module pendant qu\'un autre fond se charge montre le module ouvert', async ({ page }) => {
    const erreurs = erreursDe(page);
    await simulerSignalement(page);
    let fondServi = false;
    await page.route(/api\.mapbox\.com\/styles\/v1\/mapbox\/standard-satellite/, async (route) => {
      await new Promise((fin) => setTimeout(fin, 1500));
      fondServi = true;
      await route.fulfill({ json: PLAN_SIMULE });
    });
    await ouvrirCarte(page, SIGNALEMENT);
    await expect.poll(() => couchesPosees(page), { timeout: 20000 }).toContain('signalements');
    await page.getByRole('button', { name: /^Fond/ }).click();
    await page.getByRole('button', { name: 'Satellite', exact: true }).click();
    await page.getByRole('navigation', { name: 'Modules de la carte' }).locator(`a[href="${CARTE}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${CARTE}$`));
    await expect.poll(() => fondServi, { timeout: 20000 }).toBe(true);
    await expect.poll(() => lireCarte(page, (el) => el.__carte.isStyleLoaded()), { timeout: 20000 }).toBe(true);
    await expect.poll(() => couchesPosees(page), { timeout: 20000 }).toContain('projets');
    expect(await couchesPosees(page)).not.toContain('signalements');
    expect(erreurs).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────
// 0.7 - Signalement (routes simulées : rien ne part)
// ─────────────────────────────────────────────────────────
test.describe('0.7 - Carte : Signalement', () => {

  test('0.7.1 - Les signalements publiés sont listés, et un détail montre son suivi', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, SIGNALEMENT);
    await expect(page.getByRole('button', { name: 'Signaler un problème' })).toBeVisible({ timeout: 20000 });
    await page.getByRole('button', { name: /tout voir/ }).click();
    const ligne = page.getByLabel('Panneau de la carte').locator('ul > li > button', { hasText: 'Éclairage en panne' });
    await expect(ligne).toBeVisible();
    await ligne.click();
    await expect(page).toHaveURL(/[?&]signalement=sig-2/);
    await expect(page.getByRole('button', { name: 'Tous les signalements' })).toBeVisible();
    const suivi = page.getByRole('region', { name: 'Suivi du signalement' });
    await expect(suivi).toContainText('Signalement déposé');
    await expect(suivi).toContainText('Publié sur la carte');
  });

  test('0.7.2 - RÉGRESSION : une description piégée reste du texte', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signalement=sig-1`);
    await expect(page.getByRole('button', { name: 'Tous les signalements' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(PIEGE)).toBeVisible();
    expect(await page.evaluate(() => window.__piege)).toBeUndefined();
    await expect(page.locator('img[src="x"]')).toHaveCount(0);
  });

  test('0.7.3 - Déposer un signalement : lieu, catégorie, précisions, e-mail', async ({ page }) => {
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, SIGNALEMENT);
    await page.getByRole('button', { name: 'Signaler un problème' }).click({ timeout: 20000 });
    await expect(page).toHaveURL(/[?&]signaler=1/);
    await expect(page.getByText('Où est-ce ?')).toBeVisible();
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 15000 });
    await poser.click();
    await page.getByRole('radio', { name: /Voirie abîmée/ }).click();
    await expect(page.getByText('Quelques précisions')).toBeVisible();
    await page.getByLabel('Ce que vous constatez').fill('Un trou profond devant le numéro 3.');
    await page.getByRole('button', { name: 'Continuer' }).click();
    const envoyer = page.getByRole('button', { name: 'Envoyer mon signalement' });
    await expect(envoyer).toBeDisabled();
    await page.getByLabel('Votre adresse e-mail').fill('essai@exemple.fr');
    await envoyer.click();
    await expect(page.getByText('Presque terminé')).toBeVisible();

    expect(envois).toHaveLength(1);
    const { chemin, corps } = envois[0];
    expect(chemin).toBe('/submit');
    expect(corps).toMatchObject({ ville: VILLE, category_key: 'voirie', email: 'essai@exemple.fr', description: 'Un trou profond devant le numéro 3.', website: '' });
    expect(typeof corps.lat).toBe('number');
    expect(typeof corps.lng).toBe('number');
  });

  test('0.7.4 - Le lien de suivi ouvre la page personnelle, puis quitte l\'adresse', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?participer_suivi=jeton-essai`);
    await expect(page.getByText('Cette page de suivi est personnelle')).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('Transmis à votre collectivité')).toBeVisible();
    // Le jeton ne reste ni dans l'adresse, ni dans l'historique
    expect(page.url()).not.toContain('jeton-essai');
    // Une page personnelle n'a pas d'adresse à partager
    await expect(page.getByRole('button', { name: 'Partager' })).toHaveCount(0);
  });

  test('0.7.5 - Une demande de retrait part avec son motif', async ({ page }) => {
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signalement=sig-2`);
    await page.getByRole('button', { name: 'Demander le retrait de ce contenu' }).click({ timeout: 20000 });
    await page.getByLabel('Motif du retrait').fill('Mon adresse personnelle apparaît.');
    await page.getByRole('button', { name: 'Transmettre à la collectivité' }).click();
    await expect(page.getByText('Demande de retrait transmise')).toBeVisible();
    expect(envois).toHaveLength(1);
    expect(envois[0]).toMatchObject({ chemin: '/retrait', corps: { ville: VILLE, id: 'sig-2', motif: 'Mon adresse personnelle apparaît.', email: null, website: '' } });
  });

  /** Mène le formulaire jusqu'à l'envoi : repère au centre, catégorie, e-mail. */
  async function deposer(page, categorie, email) {
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 15000 });
    await poser.click();
    await page.getByRole('radio', { name: categorie }).click();
    await page.getByRole('button', { name: 'Continuer' }).click();
    if (email) await page.getByLabel('Votre adresse e-mail').fill(email);
    await page.getByRole('button', { name: 'Envoyer mon signalement' }).click();
  }

  test('0.7.7 - Le formulaire porte ses garde-fous : 112, confidentialité, champ piège hors de portée', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 20000 });
    await poser.click();
    await page.getByRole('radio', { name: /Voirie abîmée/ }).click();
    await page.getByRole('button', { name: 'Continuer' }).click();
    await expect(page.getByText('appelez le 112')).toBeVisible();
    await expect(page.getByRole('link', { name: 'En savoir plus' })).toHaveAttribute('href', '/confidentialite');
    const piege = page.locator('input[name="website"]');
    await expect(piege).toHaveAttribute('tabindex', '-1');
    await expect(piege).toHaveAttribute('aria-hidden', 'true');
    await expect(page.getByLabel('Votre adresse e-mail')).toHaveAttribute('type', 'email');
  });

  test('0.7.8 - Une série de points ne demande qu\'une confirmation : même navigateur, même adresse', async ({ page }) => {
    const envois = await simulerSignalement(page, { depots: [
      { ok: true, etat: 'a_confirmer' },
      { ok: true, etat: 'ajoute', en_attente: 2 },
      { ok: true, etat: 'transmis', reference: 'MET-2026-0042' },
    ] });
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);

    await deposer(page, /Voirie abîmée/, 'habitant@exemple.org');
    await expect(page.getByText('Presque terminé')).toBeVisible();
    await expect(page.getByText('le même lien les transmettra tous')).toBeVisible();

    await page.getByRole('button', { name: 'Signaler un autre point' }).click();
    await deposer(page, /Voirie abîmée/);
    await expect(page.getByText('Point enregistré')).toBeVisible();
    await expect(page.getByText('que le précédent')).toBeVisible();

    await page.getByRole('button', { name: 'Signaler un autre point' }).click();
    await deposer(page, /Voirie abîmée/);
    await expect(page.getByText('Signalement transmis')).toBeVisible();
    await expect(page.getByText(/MET-2026-0042/)).toBeVisible();

    const depots = envois.filter((e) => e.chemin === '/submit').map((e) => e.corps);
    expect(depots).toHaveLength(3);
    expect(depots[0].appareil).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(new Set(depots.map((d) => d.appareil)).size).toBe(1);
    expect(depots.every((d) => d.email === 'habitant@exemple.org')).toBe(true);
  });

  test('0.7.6 - RÉGRESSION : le formulaire rouvert par son adresse attend la carte', async ({ page }) => {
    // Rouvrir /participer?signaler=1 montait le formulaire avant la carte :
    // le repère lisait une carte absente et le bouton restait grisé
    const erreurs = erreursDe(page);
    const consoleErreurs = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErreurs.push(m.text()); });
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await expect(page.getByText('Où est-ce ?')).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('button', { name: 'Poser le repère ici' })).toBeEnabled({ timeout: 20000 });
    expect(erreurs).toEqual([]);
    expect(consoleErreurs.filter((t) => /getZoom|getCenter/.test(t))).toEqual([]);
  });

  /* Le 08/12/2026 à Crémieu : un repère survolé, puis un signalement choisi,
     et Mapbox abandonnait le dessin de la carte image après image (le grand
     repère du choix s'ajoutait au style pendant qu'une entité portait l'état
     du survol). Les repères des deux tailles sont dessinés avant la couche. */
  test('0.7.9 - RÉGRESSION : choisir un signalement après un survol garde la carte dessinée', async ({ page }) => {
    const erreurs = erreursDe(page);
    await simulerSignalement(page);
    await ouvrirCarte(page, SIGNALEMENT);
    await expect.poll(() => couchesPosees(page), { timeout: 20000 }).toContain('signalements');
    const reperes = () => lireCarte(page, (el) => el.__carte.listImages().filter((n) => n.startsWith('op-picto|')).sort());
    const avant = await reperes();
    // Chaque catégorie et le repli, en petit et en grand
    expect(avant.filter((n) => n.startsWith('op-picto|g|'))).toHaveLength(REGLAGE.categories.length + 1);
    // Le survol d'un repère, tel que le pose le pointeur
    await lireCarte(page, (el) => el.__carte.setFeatureState({ source: 'op-signalements', id: 0 }, { survol: true }));
    await page.getByRole('button', { name: /tout voir/ }).click();
    for (const nom of ['Éclairage en panne', 'Voirie abîmée']) {
      await page.getByLabel('Panneau de la carte').locator('ul > li > button', { hasText: nom }).click();
      await expect(page.getByRole('region', { name: 'Suivi du signalement' })).toBeVisible();
      await page.getByRole('button', { name: 'Tous les signalements' }).click();
    }
    await page.waitForTimeout(500);
    expect(await reperes()).toEqual(avant);
    expect(erreurs).toEqual([]);
  });
});
