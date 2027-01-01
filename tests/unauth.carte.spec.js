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
// Les liens de suivi reçus par e-mail : un dépôt pas encore publié, et un autre déjà sur la carte
const PERSO = { 'jeton-essai': { published: false }, 'jeton-publie': { published: true } };

/**
 * Simule les routes du module Signalement. Rend la liste des corps reçus
 * par /submit et /retrait, pour vérifier ce qui serait parti.
 */
async function simulerSignalement(page, { depots = [], reglages = {} } = {}) {
  const envois = [];
  await page.route('**/api/participer/**', async (route) => {
    const url = new URL(route.request().url());
    const chemin = url.pathname.replace('/api/participer', '');
    if (chemin === '/config') return route.fulfill({ json: { ...REGLAGE, settings: { ...REGLAGE.settings, ...reglages } } });
    if (chemin === '/geojson') return route.fulfill({ json: SIGNALEMENTS });
    if (chemin === '/detail' && url.searchParams.get('token')) {
      const perso = PERSO[url.searchParams.get('token')];
      if (!perso) return route.fulfill({ status: 404, json: { error: 'Lien inconnu' } });
      return route.fulfill({ json: {
        signalement: { id: 'sig-perso', reference: 'MET-2026-0099', category_key: 'voirie', statut_key: 'nouveau', description: 'Mon signalement', adresse: 'Quai Claude Bernard', lat: 45.75, lng: 4.84, created_at: '2026-12-01T09:00:00Z', email_confirmed: true, ...perso },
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

/** Une catégorie du formulaire, quel que soit le rôle de ses boutons. */
const categorieDuFormulaire = (page, nom) => page.getByLabel('Catégorie du signalement').getByText(nom, { exact: true });

/** Le formulaire mené de l'étape « Où » à celle de l'adresse e-mail, repère au centre de la carte. */
async function allerAuSuivi(page, categorie = 'Voirie abîmée') {
  const poser = page.getByRole('button', { name: 'Poser le repère ici' });
  await expect(poser).toBeEnabled({ timeout: 20000 });
  await poser.click();
  await categorieDuFormulaire(page, categorie).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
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

  test('0.2.8 - Une adresse en majuscules ouvre la carte de la ville, écrite en minuscules', async ({ page }) => {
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

    test('0.2.6 - RÉGRESSION : déplié, le tiroir garde le logo de Mapbox sous lui, loin de la barre de l\'espace', async ({ page }) => {
      await ouvrirCarte(page);
      const tiroir = page.getByRole('region', { name: 'Panneau de la carte' });
      const logo = page.locator('.mapboxgl-ctrl-logo');
      await expect(logo).toBeVisible({ timeout: 20000 });
      await page.getByRole('button', { name: 'Agrandir le panneau' }).tap();
      await expect(page.getByRole('button', { name: 'Réduire le panneau' })).toBeVisible();
      // Le tiroir déplié couvre la carte et son logo, qui ne montent plus sur la barre de l'espace
      await expect.poll(async () => {
        const [l, t] = await Promise.all([logo.boundingBox(), tiroir.boundingBox()]);
        return l.y > t.y;
      }, { timeout: 5000 }).toBe(true);
    });

    test('0.2.11 - RÉGRESSION : pendant que la carte se lit, l\'écran montre sa barre et son tiroir, pas un gris vide', async ({ page }) => {
      // La lecture de l'espace ne répond pas : la carte reste en lecture
      await page.route('**/rest/v1/city_branding**', () => {});
      await page.goto(CARTE, { waitUntil: 'domcontentloaded' });
      const attente = page.locator('[aria-busy="true"]');
      await expect(attente.getByRole('region', { name: 'Panneau de la carte' })).toBeVisible({ timeout: 20000 });
      await expect.poll(() => attente.locator('[data-slot="skeleton"]').evaluateAll((os) => os.filter((o) => o.getBoundingClientRect().height > 0).length)).toBeGreaterThan(3);
    });

    test.describe('petit', () => {
      test.use({ viewport: { width: 320, height: 568 } });

      test('0.2.7 - RÉGRESSION : les noms des modules tiennent entiers sur 320 pixels', async ({ page }) => {
        await ouvrirCarte(page);
        const coupes = await page.getByRole('navigation', { name: 'Modules de la carte' }).locator('a span').evaluateAll((noms) => noms
          .filter((s) => {
            const texte = document.createRange();
            texte.selectNodeContents(s);
            return texte.getBoundingClientRect().width > s.getBoundingClientRect().width + 0.5;
          })
          .map((s) => s.textContent));
        expect(coupes).toEqual([]);
      });
    });

    test('0.2.9 - RÉGRESSION : après le choix d\'un fond, aucune infobulle ne couvre le bouton du thème, qui répond au premier toucher', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await ouvrirCarte(page);
      await page.getByRole('button', { name: /^Fond/ }).tap();
      await page.getByRole('button', { name: 'Satellite', exact: true }).tap();
      await expect(page.getByRole('button', { name: 'Satellite', exact: true })).toBeHidden();
      await page.getByRole('button', { name: 'Passer en thème sombre' }).tap({ timeout: 5000 });
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.getByRole('tooltip')).toHaveCount(0);
    });
  });

  test('0.2.10 - RÉGRESSION : une adresse qui ouvre un signalement garde la carte sur lui, même quand le fond finit de charger après', async ({ page }) => {
    // Un fond dont les tuiles tardent : la carte finit de charger bien après que la vue a volé vers le signalement
    await page.route(/^https:\/\/api\.mapbox\.com\/styles\/v1\//, (route) => route.fulfill({ json: {
      ...PLAN_SIMULE,
      sources: { lent: { type: 'vector', tiles: ['https://api.mapbox.com/v4/lent/{z}/{x}/{y}.pbf'], maxzoom: 14 } },
      layers: [...PLAN_SIMULE.layers, { id: 'lent', type: 'fill', source: 'lent', 'source-layer': 'x' }],
    } }));
    await page.route('https://api.mapbox.com/v4/lent/**', async (route) => {
      await new Promise((fin) => setTimeout(fin, 5000));
      await route.fulfill({ status: 204, body: '' }).catch(() => {});
    });
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signalement=sig-1`);
    const camera = () => lireCarte(page, (el) => ({ zoom: el.__carte.getZoom(), centre: el.__carte.getCenter().toArray(), cap: el.__carte.getBearing(), bouge: el.__carte.isMoving(), charge: el.__carte.loaded() }));
    await expect.poll(async () => (await camera()).zoom, { timeout: 20000 }).toBeGreaterThan(15);
    expect((await camera()).charge, 'la vue doit voler avant la fin du chargement').toBe(false);
    // Le fond arrivé, l'arrivée de la carte ne la ramène pas sur toute la ville : elle la redresse
    await expect.poll(async () => (await camera()).charge, { timeout: 30000 }).toBe(true);
    await page.waitForTimeout(3000);
    await expect.poll(async () => (await camera()).bouge, { timeout: 10000 }).toBe(false);
    const fin = await camera();
    expect(fin.zoom).toBeGreaterThan(15);
    expect(Math.abs(fin.centre[0] - 4.8357)).toBeLessThan(0.002);
    expect(Math.abs(fin.centre[1] - 45.764)).toBeLessThan(0.002);
    expect(Math.round(fin.cap)).toBe(0);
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

  test('0.3.4 - Un onglet porte l\'icône de la gamme, ou celle que l\'espace a choisie', async ({ page }) => {
    await page.route('**/rest/v1/city_modules?**', (route) => route.fulfill({ json: [
      { module_key: 'carte', label: 'Carte', icon_class: 'fas fa-map', sort_order: 0, enabled: true, config: {} },
      { module_key: 'travaux', label: 'Travaux', icon_class: 'fa-solid fa-road-barrier', sort_order: 1, enabled: true, config: {} },
    ] }));
    await ouvrirCarte(page);
    const onglet = (cle) => page.getByRole('navigation', { name: 'Modules de la carte' }).locator(`a[href="/ville/${VILLE}/${cle}"]`);
    await expect.poll(() => onglet('carte').locator('img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(onglet('travaux').locator('i.fa-road-barrier')).toBeVisible();
    await expect(onglet('travaux').locator('img')).toHaveCount(0);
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

  test.describe('sur un écran tactile', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

    test('0.4.4 - RÉGRESSION : fermer la feuille de partage ne dit rien, et un partage refusé par le navigateur copie l\'adresse', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      // La feuille de partage du système : la personne la ferme (AbortError), ou le navigateur la refuse (NotAllowedError)
      await page.addInitScript(() => {
        navigator.share = () => Promise.reject(new DOMException('', window.__refus || 'AbortError'));
      });
      await ouvrirCarte(page);
      await lignesProjets(page).first().click();
      const toasts = page.locator('[data-sonner-toast]');
      await page.getByRole('button', { name: 'Partager' }).click();
      await page.waitForTimeout(600);
      await expect(toasts).toHaveCount(0);
      await page.evaluate(() => { window.__refus = 'NotAllowedError'; });
      await page.getByRole('button', { name: 'Partager' }).click();
      await expect(toasts).toContainText('Adresse copiée');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
    });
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

  test('0.4.6 - RÉGRESSION : la liste des projets s\'affiche sans attendre ni le moteur de carte, ni les tracés', async ({ page }) => {
    // Ni l'un ni l'autre n'arrive : la page attendait les deux avant de montrer quoi que ce soit
    let moteurDemande = false;
    await page.route(/\/assets\/mapbox-[^/]+\.js/, () => { moteurDemande = true; });
    await page.route(/contributions-geojson/, () => {});
    await page.goto(CARTE, { waitUntil: 'commit' });
    await expect(lignesProjets(page).first()).toBeVisible({ timeout: 20000 });
    expect(moteurDemande).toBe(true);
    // Un projet s'ouvre déjà
    await lignesProjets(page).first().click();
    await expect(page.getByRole('link', { name: /Lire la fiche du projet/ })).toBeVisible();
  });

  test('0.4.7 - RÉGRESSION : des tracés illisibles laissent la liste, et la page le dit', async ({ page }) => {
    await page.route(/contributions-geojson/, (route) => route.fulfill({ status: 502, json: { error: 'Données indisponibles' } }));
    await ouvrirCarte(page);
    await expect(lignesProjets(page).first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('Les projets ne se placent pas sur la carte pour le moment')).toBeVisible();
  });

  test('0.4.8 - Les photos viennent réduites à leur tuile, et l\'originale prend le relais si la réduction échoue', async ({ page }) => {
    const reduites = [];
    await page.route(/\/\.netlify\/images\?/, (route) => {
      reduites.push(new URL(route.request().url()).searchParams);
      return route.fulfill({ status: 500, body: '' });
    });
    await ouvrirCarte(page);
    const photo = lignesProjets(page).locator('img').first();
    await expect(photo).toHaveAttribute('src', /^https:\/\/wqqsuybmyqemhojsamgq\.supabase\.co\/storage\/v1\/object\/public\//, { timeout: 20000 });
    await expect(photo).toHaveJSProperty('complete', true);
    expect(Object.fromEntries(reduites[0])).toMatchObject({ w: '400', h: '300', fit: 'cover', url: await photo.getAttribute('src') });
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

  test('0.5.5 - RÉGRESSION : une recherche d\'adresses en panne ou hors ligne ne dit pas « Rien ne correspond »', async ({ page }) => {
    await ouvrirCarte(page);
    await page.route('https://data.geopf.fr/**', (route) => route.fulfill({ status: 503, body: 'indisponible' }));
    await page.getByRole('button', { name: /Chercher un projet/ }).click();
    await page.keyboard.type('12 rue de la Halle');
    const dialogue = page.getByRole('dialog');
    await expect(dialogue.getByText('La recherche d\'adresses ne répond pas, ou la connexion est coupée. Vérifiez votre connexion, puis réessayez.')).toBeVisible({ timeout: 10000 });
    await expect(dialogue.getByText('Rien ne correspond')).toHaveCount(0);
    // Le service revenu, « Réessayer » relance la même recherche
    await simulerAdresses(page);
    await dialogue.getByRole('button', { name: 'Réessayer' }).click();
    await expect(dialogue.getByRole('option', { name: /1 Place Bellecour/ })).toBeVisible();
  });

  test('0.5.6 - RÉGRESSION : effacer une lettre pendant la recherche d\'une adresse n\'y laisse pas l\'attente tourner', async ({ page }) => {
    await ouvrirCarte(page);
    // La Géoplateforme tarde à répondre à « rue »
    let repondre;
    const lente = new Promise((r) => { repondre = r; });
    await page.route('https://data.geopf.fr/**', async (route) => { await lente; await route.fulfill({ json: { type: 'FeatureCollection', features: [] } }).catch(() => {}); });
    await page.getByRole('button', { name: /Chercher un projet/ }).click();
    const dialogue = page.getByRole('dialog');
    await expect(dialogue.getByRole('option').first()).toBeVisible({ timeout: 10000 });
    const attente = dialogue.getByRole('status', { name: 'Chargement' });
    const demande = page.waitForRequest((r) => r.url().startsWith('https://data.geopf.fr/geocodage/search'));
    await page.keyboard.type('rue');
    await demande;
    await expect(attente).toBeVisible();
    await page.keyboard.press('Backspace');
    await expect(attente).toHaveCount(0);
    repondre();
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

  test('0.5.7 - RÉGRESSION : la recherche dit au lecteur d\'écran combien elle trouve, et qu\'elle ne trouve rien', async ({ page }) => {
    await ouvrirCarte(page);
    await page.keyboard.press('Control+k');
    const dialogue = page.getByRole('dialog');
    const bilan = dialogue.getByRole('status').filter({ hasText: /résultat|Rien ne correspond/ });
    await page.keyboard.type('place bellecour');
    // La liste complète, adresses comprises : le nombre et la nature de ce qu'elle tient
    await expect(bilan).toHaveText(/ : .*1 adresse\.$/, { timeout: 20000 });
    const options = await dialogue.getByRole('option').count();
    await expect(bilan).toHaveText(new RegExp(`^${options} résultats? : `));
    await page.route('https://data.geopf.fr/**', (route) => route.fulfill({ json: { type: 'FeatureCollection', features: [] } }));
    await page.keyboard.press('Control+a');
    await page.keyboard.type('zzqxw');
    await expect(bilan).toHaveText('Rien ne correspond à « zzqxw ». Essayez un autre mot, ou une adresse avec sa commune.', { timeout: 10000 });
  });
});

// ─────────────────────────────────────────────────────────
// 0.6 - Réglages de la carte
// ─────────────────────────────────────────────────────────
test.describe('0.6 - Carte : réglages', () => {

  test('0.6.1 - Le thème bascule, se retient et suit au rechargement', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await ouvrirCarte(page);
    await page.getByRole('button', { name: 'Passer en thème sombre' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Passer en thème clair' })).toBeVisible({ timeout: 20000 });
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
    await page.getByRole('button', { name: 'Passer en thème sombre' }).click();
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
    await categorieDuFormulaire(page, 'Voirie abîmée').click();
    await expect(page.getByText('Quelques précisions')).toBeVisible();
    await page.getByLabel('Ce que vous constatez').fill('Un trou profond devant le numéro 3.');
    await page.getByRole('button', { name: 'Continuer' }).click();
    const envoyer = page.getByRole('button', { name: 'Envoyer mon signalement' });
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
    // Une page personnelle n'a pas d'adresse à partager, et un dépôt pas encore publié rien à retirer de la carte
    await expect(page.getByRole('button', { name: 'Partager' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Demander le retrait de ce contenu' })).toHaveCount(0);
  });

  test('0.7.5 - Une demande de retrait part avec son motif, et ne promet une réponse qu\'à qui a laissé son adresse', async ({ page }) => {
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signalement=sig-2`);
    await page.getByRole('button', { name: 'Demander le retrait de ce contenu' }).click({ timeout: 20000 });
    await page.getByLabel('Pourquoi ce contenu doit-il être retiré ?').fill('Mon adresse personnelle apparaît.');
    await page.getByRole('button', { name: 'Transmettre à la collectivité' }).click();
    await expect(page.getByText('Demande de retrait transmise')).toBeVisible();
    // Sans adresse e-mail, personne ne peut répondre : la page ne promet plus de réponse sous un mois
    await expect(page.getByText('la collectivité ne pourra pas vous répondre')).toBeVisible();
    await expect(page.getByText('vous répond sous un mois')).toHaveCount(0);
    expect(envois).toHaveLength(1);
    expect(envois[0]).toMatchObject({ chemin: '/retrait', corps: { ville: VILLE, id: 'sig-2', motif: 'Mon adresse personnelle apparaît.', email: null, website: '' } });
  });

  /** Mène le formulaire jusqu'à l'envoi : repère au centre, catégorie, e-mail. */
  async function deposer(page, categorie, email) {
    await allerAuSuivi(page, categorie);
    if (email) await page.getByLabel('Votre adresse e-mail').fill(email);
    await page.getByRole('button', { name: 'Envoyer mon signalement' }).click();
  }

  test('0.7.7 - Le formulaire porte ses garde-fous : 112, confidentialité, champ piège hors de portée', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await allerAuSuivi(page);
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

    await deposer(page, 'Voirie abîmée', 'habitant@exemple.org');
    await expect(page.getByText('Presque terminé')).toBeVisible();
    await expect(page.getByText('le même lien les transmettra tous')).toBeVisible();

    await page.getByRole('button', { name: 'Signaler un autre point' }).click();
    await deposer(page, 'Voirie abîmée');
    await expect(page.getByText('Point enregistré')).toBeVisible();
    await expect(page.getByText('que le précédent')).toBeVisible();

    await page.getByRole('button', { name: 'Signaler un autre point' }).click();
    await deposer(page, 'Voirie abîmée');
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

  test('0.7.10 - RÉGRESSION : le repère posé ne suit plus la carte, et l\'adresse écrite reste', async ({ page }) => {
    // L'étape « Où » passée, chaque mouvement de la carte déplaçait le point et réécrivait l'adresse saisie
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 20000 });
    const pose = await lireCarte(page, (el) => el.__carte.getCenter().toArray());
    await poser.click();
    await lireCarte(page, (el) => el.__carte.jumpTo({ center: [4.8, 45.7] }));
    await categorieDuFormulaire(page, 'Voirie abîmée').click();
    const adresse = page.getByLabel('Adresse ou repère');
    await adresse.fill('Devant la boulangerie');
    await lireCarte(page, (el) => el.__carte.jumpTo({ center: [4.86, 45.78] }));
    await page.waitForTimeout(800);
    await expect(adresse).toHaveValue('Devant la boulangerie');
    await page.getByRole('button', { name: 'Continuer' }).click();
    await page.getByLabel('Votre adresse e-mail').fill('essai@exemple.fr');
    await page.getByRole('button', { name: 'Envoyer mon signalement' }).click();
    await expect(page.getByText('Presque terminé')).toBeVisible();
    expect(envois[0].corps.adresse).toBe('Devant la boulangerie');
    expect(envois[0].corps.lng).toBeCloseTo(pose[0], 4);
    expect(envois[0].corps.lat).toBeCloseTo(pose[1], 4);
  });

  test('0.7.11 - RÉGRESSION : le retour du navigateur revient à l\'étape d\'avant sans rien perdre', async ({ page }) => {
    // Le retour (le geste de Safari compris) fermait le formulaire et perdait la saisie
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 20000 });
    await poser.click();
    await categorieDuFormulaire(page, 'Voirie abîmée').click();
    await page.getByLabel('Ce que vous constatez').fill('Un trou profond.');
    await page.goBack();
    await expect(page).toHaveURL(/[?&]signaler=2/);
    await expect(page.getByRole('heading', { name: 'Que se passe-t-il ?' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Où est-ce ?' })).toBeVisible();
    await page.goForward();
    await page.goForward();
    await expect(page.getByLabel('Ce que vous constatez')).toHaveValue('Un trou profond.');
  });

  test('0.7.12 - RÉGRESSION : au clavier, un signalement ouvert prend le focus, et Échap le referme sur sa ligne', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, SIGNALEMENT);
    await page.getByRole('button', { name: /tout voir/ }).click({ timeout: 20000 });
    const ligne = page.getByLabel('Panneau de la carte').locator('ul > li > button', { hasText: 'Éclairage en panne' });
    await ligne.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/[?&]signalement=sig-2/);
    await expect(page.getByRole('button', { name: 'Tous les signalements' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page).not.toHaveURL(/[?&]signalement=/);
    await expect(ligne).toBeFocused();
  });

  test('0.7.22 - RÉGRESSION : au clavier, chaque étape du formulaire s\'ouvre sur son titre, et Échap revient en arrière puis referme', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, SIGNALEMENT);
    const signaler = page.getByRole('button', { name: 'Signaler un problème' });
    await signaler.focus({ timeout: 20000 });
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Où est-ce ?' })).toBeFocused();
    await page.getByRole('button', { name: 'Poser le repère ici' }).click({ timeout: 20000 });
    await expect(page.getByRole('heading', { name: 'Que se passe-t-il ?' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('heading', { name: 'Où est-ce ?' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page).not.toHaveURL(/[?&]signaler=/);
    await expect(signaler).toBeFocused();
  });

  test('0.7.13 - RÉGRESSION : une adresse e-mail mal écrite est dite au lieu de griser l\'envoi, et l\'écran de fin la rappelle', async ({ page }) => {
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 20000 });
    await poser.click();
    // Chaque catégorie est un bouton qui la choisit et passe à la suite, pas la case d'un groupe parcouru aux flèches
    const categories = page.getByLabel('Catégorie du signalement');
    await expect(categories.getByRole('radio')).toHaveCount(0);
    await categories.getByRole('button', { name: /Voirie abîmée/ }).click();
    await page.getByRole('button', { name: 'Continuer' }).click();
    const champ = page.getByLabel('Votre adresse e-mail');
    await champ.fill('marc.habitant+1@exemple');
    await champ.press('Enter');
    await expect(page.getByText('Cette adresse e-mail est incomplète ou mal écrite')).toBeVisible();
    await expect(champ).toHaveAttribute('aria-invalid', 'true');
    await expect(champ).toBeFocused();
    expect(envois).toHaveLength(0);
    await champ.fill('marc.habitant@exemple.fr');
    await page.getByRole('button', { name: 'Envoyer mon signalement' }).click();
    await expect(page.getByText('Le message de confirmation est parti à marc.habitant@exemple.fr')).toBeVisible();
    expect(envois).toHaveLength(1);
  });

  test('0.7.14 - RÉGRESSION : depuis sa page de suivi, l\'auteur d\'un signalement publié peut en demander le retrait', async ({ page }) => {
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?participer_suivi=jeton-publie`);
    await expect(page.getByText('Cette page de suivi est personnelle')).toBeVisible({ timeout: 20000 });
    await page.getByRole('button', { name: 'Demander le retrait de ce contenu' }).click();
    await page.getByLabel('Pourquoi ce contenu doit-il être retiré ?').fill('Je me suis trompé de rue.');
    await page.getByLabel('Votre adresse e-mail pour la réponse').fill('auteur@exemple.fr');
    await page.getByRole('button', { name: 'Transmettre à la collectivité' }).click();
    await expect(page.getByText('La collectivité vous répond sous un mois, à l\'adresse que vous avez laissée.')).toBeVisible();
    expect(envois).toHaveLength(1);
    expect(envois[0]).toMatchObject({ chemin: '/retrait', corps: { ville: VILLE, id: 'sig-perso', email: 'auteur@exemple.fr' } });
  });

  test('0.7.15 - RÉGRESSION : le suivi dit s\'il n\'a aucune étape publiée ou s\'il n\'a pas pu être lu', async ({ page }) => {
    await simulerSignalement(page);
    await page.route((url) => url.pathname === '/api/participer/detail' && url.searchParams.has('id'), (route) => (
      new URL(route.request().url()).searchParams.get('id') === 'sig-1'
        ? route.fulfill({ status: 500, json: { error: 'Erreur serveur' } })
        : route.fulfill({ json: { signalement: {}, events: [] } })));
    await ouvrirCarte(page, `${SIGNALEMENT}?signalement=sig-2`);
    const suivi = page.getByRole('region', { name: 'Suivi du signalement' });
    await expect(suivi).toContainText('Aucune étape de suivi n\'est publiée pour ce signalement.', { timeout: 20000 });
    await page.getByRole('button', { name: 'Tous les signalements' }).click();
    await page.getByRole('button', { name: /tout voir/ }).click();
    await page.getByLabel('Panneau de la carte').locator('ul > li > button', { hasText: 'Voirie abîmée' }).click();
    await expect(suivi).toContainText('Le suivi ne se charge pas pour le moment.');
  });

  test('0.7.16 - RÉGRESSION : les paragraphes d\'une description restent séparés', async ({ page }) => {
    await simulerSignalement(page);
    const avecParagraphes = structuredClone(SIGNALEMENTS);
    avecParagraphes.features[1].properties.description = 'Le lampadaire clignote.\n\nIl s\'éteint la nuit.';
    await page.route((url) => url.pathname === '/api/participer/geojson', (route) => route.fulfill({ json: avecParagraphes }));
    await ouvrirCarte(page, `${SIGNALEMENT}?signalement=sig-2`);
    const description = page.locator('blockquote', { hasText: 'Le lampadaire clignote.' });
    await expect(description).toBeVisible({ timeout: 20000 });
    expect(await description.evaluate((el) => el.innerText)).toMatch(/clignote\.\n+Il s'éteint/);
  });

  test('0.7.17 - RÉGRESSION : un lien de confirmation qui n\'a pas abouti le dit sur la carte de la commune, puis quitte l\'adresse', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?participer=lien-invalide`);
    await expect(page.getByText('Ce lien de confirmation ne mène à aucun signalement')).toBeVisible({ timeout: 20000 });
    await expect(page).not.toHaveURL(/participer=/);
    // Le Signalement fermé entre-temps : l'avis arrive sur la carte
    await ouvrirCarte(page, `${CARTE}?participer=module-inactif`);
    await expect(page.getByText('Les signalements sont fermés sur cette carte')).toBeVisible({ timeout: 20000 });
    await expect(page).not.toHaveURL(/participer=/);
  });

  test('0.7.18 - RÉGRESSION : quand personne ne reçoit les signalements de la carte, rien ne promet une transmission', async ({ page }) => {
    // Une habitante a lu « transmis à votre collectivité » sur une carte sans adresse où les recevoir
    const sans_destinataire = { carte: 'carte de démonstration', explication: 'Les signalements déposés ici ne sont transmis à aucune collectivité. Contactez votre mairie.' };
    const envois = await simulerSignalement(page, {
      depots: [{ ok: true, etat: 'transmis', reference: 'ESS-2026-0001' }],
      reglages: { sans_destinataire, intro_text: 'Écrivez à vos élus.', success_text: 'Vos élus vous répondent sous huit jours.' },
    });
    await ouvrirCarte(page, SIGNALEMENT);
    await expect(page.getByText(sans_destinataire.explication)).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('Écrivez à vos élus.')).toHaveCount(0);
    await page.getByRole('button', { name: 'Signaler un problème' }).click();
    await allerAuSuivi(page);
    await expect(page.getByText(`Vous confirmez le signalement par e-mail. ${sans_destinataire.explication}`)).toBeVisible();
    await page.getByLabel('Votre adresse e-mail').fill('essai@exemple.fr');
    await page.getByRole('button', { name: 'Envoyer mon signalement' }).click();
    await expect(page.getByText('Signalement enregistré')).toBeVisible();
    await expect(page.getByText('est enregistré sur cette carte de démonstration, sans être transmis à une collectivité')).toBeVisible();
    await expect(page.getByText(/transmis à votre collectivité|Vos élus vous répondent/)).toHaveCount(0);
    expect(envois).toHaveLength(1);
  });

  test('0.7.39 - RÉGRESSION : la page de suivi dit qu\'un signalement sans destinataire n\'est pas transmis', async ({ page }) => {
    await simulerSignalement(page, { reglages: { sans_destinataire: { carte: 'carte de démonstration', explication: 'Personne ne les reçoit.' } } });
    await ouvrirCarte(page, `${SIGNALEMENT}?participer_suivi=jeton-essai`);
    await expect(page.getByText('Enregistré sur cette carte de démonstration, sans être transmis à une collectivité.')).toBeVisible({ timeout: 20000 });
    await expect(page.getByText('Transmis à votre collectivité')).toHaveCount(0);
  });

  test('0.7.19 - RÉGRESSION : la carte est nommée en français, et le clavier commence par la page, pas par ses mentions', async ({ page }) => {
    await ouvrirCarte(page);
    await expect(page.locator('canvas.mapboxgl-canvas')).toHaveAttribute('aria-label', 'Carte interactive');
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.mapboxgl-map')))).toBe(false);
  });

  // ─── Réseau faible, stockage refusé (deuxième vague) ───

  test('0.7.23 - RÉGRESSION : le formulaire s\'ouvre et part quand le navigateur refuse le stockage', async ({ page }) => {
    // Cookies tiers bloqués dans le cadre d'une commune, Safari sur « Bloquer tous les cookies » : lire le stockage lève
    await page.addInitScript(() => {
      for (const nom of ['localStorage', 'sessionStorage']) {
        Object.defineProperty(window, nom, { get() { throw new DOMException('Access is denied for this document.', 'SecurityError'); } });
      }
    });
    const erreurs = erreursDe(page);
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, SIGNALEMENT);
    await page.getByRole('button', { name: 'Signaler un problème' }).click({ timeout: 20000 });
    await expect(page.getByText('Où est-ce ?')).toBeVisible();
    await deposer(page, 'Voirie abîmée', 'essai@exemple.fr');
    await expect(page.getByText('Presque terminé')).toBeVisible();
    // Sans stockage, aucun identifiant de navigateur : chaque dépôt demande sa confirmation
    expect(envois[0].corps.appareil).toBeUndefined();
    expect(erreurs).toEqual([]);
  });

  test('0.7.24 - RÉGRESSION : sans réseau, l\'adresse du point d\'avant ne reste pas sous le repère déplacé', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await expect(page.getByText('1 Place Bellecour, 69002 Lyon', { exact: true })).toBeVisible({ timeout: 20000 });
    // Le réseau tombe, la carte bouge jusqu'au bon trottoir
    await page.route('https://data.geopf.fr/**', (route) => route.abort('internetdisconnected'));
    await lireCarte(page, (el) => el.__carte.jumpTo({ center: [4.84, 45.77] }));
    // À l'écran, et dit par la région d'état
    const illisible = 'L\'adresse de ce point n\'a pas pu être lue. Vous pourrez l\'écrire avec les précisions.';
    await expect(page.locator('span', { hasText: illisible })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: illisible })).toHaveCount(1);
    await expect(page.getByText('1 Place Bellecour, 69002 Lyon', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Poser le repère ici' }).click();
    await categorieDuFormulaire(page, 'Voirie abîmée').click();
    await expect(page.getByLabel('Adresse ou repère')).toHaveValue('');
  });

  test('0.7.25 - RÉGRESSION : un plan qui ne se charge pas le dit sur la carte et à l\'étape « Où »', async ({ page }) => {
    await page.route(/^https:\/\/api\.mapbox\.com\/styles\//, (route) => route.abort('internetdisconnected'));
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await expect(page.getByRole('status').filter({ hasText: 'Le plan de la carte ne se charge pas' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('alert').filter({ hasText: 'le repère ne peut pas être posé' })).toBeVisible();
    await expect(page.getByText('Adresse en cours de lecture')).toHaveCount(0);
  });

  test('0.7.43 - RÉGRESSION : un moteur de carte qui n\'arrive pas le dit de la même façon', async ({ page }) => {
    await page.route(/\/assets\/mapbox-[^/]+\.js/, (route) => route.abort('internetdisconnected'));
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await expect(page.getByRole('status').filter({ hasText: 'Le plan de la carte ne se charge pas' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('alert').filter({ hasText: 'le repère ne peut pas être posé' })).toBeVisible();
  });

  test('0.7.26 - RÉGRESSION : un envoi lent dit qu\'il continue, sans être coupé', async ({ page }) => {
    await simulerSignalement(page);
    let liberer;
    const attente = new Promise((r) => { liberer = r; });
    await page.route('**/api/participer/submit', async (route) => {
      await attente;
      await route.fulfill({ json: { ok: true, etat: 'a_confirmer' } });
    });
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await deposer(page, 'Voirie abîmée', 'essai@exemple.fr');
    const lent = page.getByRole('status').filter({ hasText: 'gardez cette page ouverte' });
    await expect(lent).toBeHidden();
    await expect(lent).toBeVisible({ timeout: 9000 });
    // Toujours en cours au-delà de vingt secondes : rien ne coupe un envoi de photo en 3G
    await page.waitForTimeout(15000);
    await expect(page.getByRole('button', { name: 'Envoi en cours' })).toBeVisible();
    liberer();
    await expect(page.getByText('Presque terminé')).toBeVisible();
  });

  test('0.7.27 - RÉGRESSION : un envoi qui aboutit après qu\'on a quitté le Signalement se dit quand même', async ({ page }) => {
    await simulerSignalement(page);
    let liberer;
    const attente = new Promise((r) => { liberer = r; });
    await page.route('**/api/participer/submit', async (route) => {
      await attente;
      await route.fulfill({ json: { ok: true, etat: 'a_confirmer' } });
    });
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await deposer(page, 'Voirie abîmée', 'essai@exemple.fr');
    await expect(page.getByRole('button', { name: 'Envoi en cours' })).toBeVisible();
    const avant = page.url();
    await page.getByRole('navigation', { name: 'Modules de la carte' }).locator(`a[href="${CARTE}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${CARTE}$`));
    liberer();
    const message = page.locator('[data-sonner-toast]').filter({ hasText: 'Presque terminé' });
    await expect(message).toBeVisible();
    await expect(message).toContainText('confirmez votre signalement');
    await expect(message).toContainText('essai@exemple.fr');
    // La fin ne remonte pas l'historique de la page quittée
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(new RegExp(`${CARTE}$`));
    expect(avant).toContain('/participer');
  });

  test('0.7.28 - RÉGRESSION : une photo que le navigateur ne sait pas lire le dit', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 20000 });
    await poser.click();
    await categorieDuFormulaire(page, 'Voirie abîmée').click();
    // Une photo HEIC, que Chrome ne décode pas
    await page.locator('input[type="file"]').setInputFiles({ name: 'IMG_2041.HEIC', mimeType: 'image/heic', buffer: Buffer.from('\0\0\0\x18ftypheic\0\0\0\0mif1heic') });
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'Cette photo ne peut pas être jointe' })).toBeVisible();
  });

  test('0.7.29 - RÉGRESSION : un lien de suivi lu pendant une coupure se réessaie, sans laisser son jeton dans l\'adresse', async ({ page }) => {
    await simulerSignalement(page);
    let coupe = true;
    await page.route('**/api/participer/detail?token=*', (route) => (coupe ? route.abort('internetdisconnected') : route.fallback()));
    await ouvrirCarte(page, `${SIGNALEMENT}?participer_suivi=jeton-essai`);
    const message = page.locator('[data-sonner-toast]').filter({ hasText: 'Votre suivi n\'a pas pu être lu' });
    await expect(message).toBeVisible({ timeout: 20000 });
    await expect(message).toContainText('Vérifiez votre connexion');
    await expect(page.getByText('ne mène à aucun signalement')).toHaveCount(0);
    // Le jeton ouvre un signalement privé : « Partager » copie l'adresse, il ne doit pas y être resté
    await expect(page).not.toHaveURL(/jeton-essai/);
    coupe = false;
    await message.getByRole('button', { name: 'Réessayer' }).click();
    await expect(page.getByText('Cette page de suivi est personnelle')).toBeVisible();
    await expect(page).not.toHaveURL(/jeton-essai/);
  });

  test('0.7.30 - RÉGRESSION : une coupure pendant l\'envoi se dit en français, avec quoi faire, et la saisie reste', async ({ page }) => {
    await simulerSignalement(page);
    await page.route('**/api/participer/submit', (route) => route.abort('internetdisconnected'));
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await deposer(page, 'Voirie abîmée', 'essai@exemple.fr');
    await expect(page.getByRole('alert')).toHaveText('Le service ne répond pas, ou la connexion est coupée. Vérifiez votre connexion, puis réessayez dans un instant.');
    await expect(page.getByLabel('Votre adresse e-mail')).toHaveValue('essai@exemple.fr');
  });

  test('0.7.31 - RÉGRESSION : « Ma position » refusée par le site qui encadre la carte dit pourquoi, sans promettre de réglage', async ({ page, context, baseURL }) => {
    await context.grantPermissions(['geolocation']);
    await simulerSignalement(page);
    await simulerAdresses(page);
    // Le cadre d'une commune, sans allow="geolocation" : la position lui est refusée quoi qu'en dise la personne
    await page.setContent(`<iframe src="${baseURL}${SIGNALEMENT}?signaler=1" style="width:1200px;height:800px;border:0"></iframe>`);
    const cadre = page.frameLocator('iframe');
    await expect(cadre.getByRole('button', { name: 'Poser le repère ici' })).toBeEnabled({ timeout: 30000 });
    await cadre.getByRole('button', { name: 'Ma position' }).click();
    const message = cadre.locator('[data-sonner-toast]');
    await expect(message).toContainText('Le site qui affiche cette carte ne lui donne pas accès à votre position');
    await expect(message).toContainText('Déplacez la carte');
    await expect(message).not.toContainText('Autorisez');
  });

  /** Ce que dit la région d'état du formulaire, qu'entend la personne qui ne voit pas la carte. */
  const annonceDuFormulaire = (page) => page.getByLabel('Panneau de la carte').getByRole('status').filter({ hasText: /repère|adresse/i });

  test('0.7.32 - RÉGRESSION : l\'étape « Où » se suit sans la vue : son rang et sa consigne avec le titre, l\'adresse sous le repère dite une fois la carte arrêtée', async ({ page, context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 45.7578, longitude: 4.832 });
    await simulerSignalement(page);
    await ouvrirCarte(page, SIGNALEMENT);
    await page.getByRole('button', { name: 'Signaler un problème' }).click({ timeout: 20000 });
    const titre = page.getByRole('heading', { name: 'Étape 1 sur 4 : Où est-ce ?' });
    await expect(titre).toBeFocused();
    // La consigne, liée au titre, dit les voies qui ne demandent pas de voir la carte
    await expect(titre).toHaveAccessibleDescription(/Cherchez l'adresse avec « Chercher » en haut de la page, utilisez « Ma position », ou déplacez la carte sous le repère/);
    const annonce = annonceDuFormulaire(page);
    await expect(annonce).toHaveText('Adresse sous le repère : 1 Place Bellecour, 69002 Lyon.', { timeout: 15000 });
    // Pendant le déplacement, rien ; arrêtée, la carte dit de nouveau où est le repère
    const vu = await lireCarte(page, (el) => new Promise((fait) => {
      const m = el.__carte;
      const textes = [];
      const region = [...document.querySelectorAll('[role="status"]')].find((r) => /repère/.test(r.textContent));
      m.once('movestart', () => queueMicrotask(() => textes.push(region.textContent)));
      m.once('moveend', () => fait(textes));
      m.easeTo({ center: [4.84, 45.76], duration: 300 });
    }));
    expect(vu).toEqual(['']);
    await expect(annonce).toHaveText('Adresse sous le repère : 1 Place Bellecour, 69002 Lyon.');
    // « Ma position » aussi : la carte y va, puis l'adresse sous le repère est dite
    await lireCarte(page, (el) => el.__carte.once('movestart', () => { window.__parti = true; }));
    await page.getByRole('button', { name: 'Ma position' }).click();
    await expect.poll(() => page.evaluate(() => window.__parti)).toBe(true);
    await expect(annonce).toHaveText('Adresse sous le repère : 1 Place Bellecour, 69002 Lyon.', { timeout: 15000 });
  });

  test('0.7.33 - RÉGRESSION : pendant un signalement, la recherche met les adresses d\'abord, et en choisir une y place le repère sans perdre la saisie', async ({ page }) => {
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    // Une adresse cherchée ailleurs que le centre de la carte
    await page.route('https://data.geopf.fr/geocodage/search**', (route) => route.fulfill({
      json: { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [4.85, 45.77] }, properties: { name: '12 Rue Porcherie', city: 'Lyon', postcode: '69003', type: 'street' } }] },
    }));
    await allerAuSuivi(page);
    await page.getByRole('button', { name: 'Retour' }).click();
    await expect(page.getByRole('heading', { name: /Quelques précisions/ })).toBeFocused();
    const description = page.getByLabel('Ce que vous constatez');
    await description.fill('Un trou profond devant le numéro 3.');
    await expect(description).toHaveValue('Un trou profond devant le numéro 3.');

    await page.keyboard.press('Control+k');
    const dialogue = page.getByRole('dialog');
    await expect(dialogue).toHaveAccessibleDescription(/Choisissez une adresse : le repère de votre signalement s'y place, et le formulaire reste ouvert/);
    await expect(dialogue.getByText('ce que vous y avez écrit serait perdu')).toBeVisible();
    // Le nom d'un projet, qui trouve aussi l'adresse : l'adresse vient d'abord, et c'est elle qu'Entrée choisit
    const projet = dialogue.getByRole('option').first();
    await expect(projet).toBeVisible({ timeout: 20000 });
    const nom = (await projet.innerText()).split('\n')[0].trim();
    await page.keyboard.type(nom.slice(0, 12), { delay: 30 });
    const adresse = dialogue.getByRole('option', { name: /12 Rue Porcherie/ });
    await expect(adresse).toHaveAttribute('data-highlighted', '', { timeout: 10000 });
    await expect(dialogue.getByRole('option').first()).toHaveText(/12 Rue Porcherie/);
    await page.keyboard.press('Enter');
    await expect(dialogue).toBeHidden();

    await expect(page).toHaveURL(/[?&]signaler=3/);
    await expect(description).toHaveValue('Un trou profond devant le numéro 3.');
    await expect(annonceDuFormulaire(page)).toHaveText('Le repère est maintenant sur : 12 Rue Porcherie, 69003 Lyon.');
    await expect(page.getByLabel('Adresse ou repère')).toHaveValue('12 Rue Porcherie, 69003 Lyon');
    await page.getByRole('button', { name: 'Continuer' }).click();
    await page.getByLabel('Votre adresse e-mail').fill('essai@exemple.fr');
    await page.getByRole('button', { name: 'Envoyer mon signalement' }).click();
    await expect(page.getByText('Presque terminé')).toBeVisible();
    expect(envois[0].corps).toMatchObject({ description: 'Un trou profond devant le numéro 3.', adresse: '12 Rue Porcherie, 69003 Lyon' });
    expect(envois[0].corps.lng).toBeCloseTo(4.85, 5);
    expect(envois[0].corps.lat).toBeCloseTo(45.77, 5);
  });

  test('0.7.34 - RÉGRESSION : une adresse e-mail mal écrite est lue avec le champ, à chaque envoi refusé', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    await allerAuSuivi(page);
    await page.evaluate(() => {
      window.__focus = [];
      window.__alertes = 0;
      document.addEventListener('focusin', (e) => window.__focus.push([e.target.id, e.target.getAttribute('aria-describedby'), e.target.getAttribute('aria-invalid')]));
      new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.id === 'sig-email-erreur') window.__alertes += 1; })))
        .observe(document.body, { childList: true, subtree: true });
    });
    const champ = page.getByLabel('Votre adresse e-mail');
    await champ.fill('elise.martin@exemple');
    await page.evaluate(() => { window.__focus = []; });
    await page.getByRole('button', { name: 'Envoyer mon signalement' }).click();
    const erreur = page.getByRole('alert').filter({ hasText: 'Cette adresse e-mail est incomplète ou mal écrite' });
    await expect(erreur).toBeVisible();
    await expect(champ).toBeFocused();
    // Au moment où il prend le focus, le champ porte déjà son erreur
    expect(await page.evaluate(() => window.__focus.filter(([id]) => id === 'sig-email'))).toEqual([['sig-email', 'sig-email-erreur', 'true']]);
    // Entrée dans le champ, la même adresse : le focus ne bouge pas, l'erreur est posée de nouveau, donc relue
    await champ.press('Enter');
    await expect.poll(() => page.evaluate(() => window.__alertes)).toBe(2);
  });

  test('0.7.35 - RÉGRESSION : la photo jointe rend le focus à « Retirer la photo », et la retirer le rend au choix d\'une photo', async ({ page }) => {
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 20000 });
    await poser.click();
    await categorieDuFormulaire(page, 'Voirie abîmée').click();
    const champ = page.locator('input[type="file"]');
    await champ.focus();
    // Une image de 1 pixel, que le navigateur sait lire
    await champ.setInputFiles({ name: 'trou.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64') });
    const retirer = page.getByRole('button', { name: 'Retirer la photo' });
    await expect(retirer).toBeFocused({ timeout: 10000 });
    await expect(page.getByRole('img', { name: 'Photo jointe au signalement' })).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(champ).toBeFocused();
  });

  test('0.7.36 - RÉGRESSION : la demande de retrait garde ses étiquettes, refuse une adresse mal écrite, et sa fin prend le focus', async ({ page }) => {
    const envois = await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signalement=sig-2`);
    await page.getByRole('button', { name: 'Demander le retrait de ce contenu' }).click({ timeout: 20000 });
    // Les étiquettes se voient et restent à la frappe : ce ne sont plus des textes d'invite
    const motif = page.getByLabel('Pourquoi ce contenu doit-il être retiré ?');
    const email = page.getByLabel('Votre adresse e-mail pour la réponse (facultatif)');
    await expect(page.locator('label[for="retrait-motif"]')).toBeVisible();
    await expect(page.locator('label[for="retrait-email"]')).toBeVisible();
    await expect(motif).not.toHaveAttribute('placeholder');
    await motif.fill('Mon adresse personnelle apparaît.');
    await email.fill('henri@exemple');
    await email.press('Enter');
    // La règle du dépôt, lue au lecteur d'écran avec le champ : rien ne part, aucune réponse n'est promise
    await expect(page.getByRole('alert')).toHaveText('Vérifiez votre adresse e-mail : elle s’écrit sous la forme nom@exemple.fr.');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription('Vérifiez votre adresse e-mail : elle s’écrit sous la forme nom@exemple.fr.');
    await expect(email).toBeFocused();
    expect(envois).toHaveLength(0);
    await email.fill('henri@exemple.fr');
    await page.getByRole('button', { name: 'Transmettre à la collectivité' }).click();
    const fin = page.getByText('Demande de retrait transmise. La collectivité vous répond sous un mois');
    await expect(fin).toBeFocused();
    expect(envois[0].corps.email).toBe('henri@exemple.fr');
  });

  test('0.7.37 - RÉGRESSION : chaque étape dit son rang avec son titre, la catégorie choisie est « enfoncée », et rien ne glisse quand les animations sont réduites', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await simulerSignalement(page);
    await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
    const poser = page.getByRole('button', { name: 'Poser le repère ici' });
    await expect(poser).toBeEnabled({ timeout: 20000 });
    await poser.click();
    const quoi = page.getByRole('heading', { name: 'Étape 2 sur 4 : Que se passe-t-il ?' });
    await expect(quoi).toBeFocused();
    // Monté sans animation : l'étape est d'emblée à sa place, entière
    expect(await quoi.evaluate((h) => getComputedStyle(h.parentElement).opacity)).toBe('1');
    const voirie = page.getByLabel('Catégorie du signalement').getByRole('button', { name: /Voirie abîmée/ });
    await expect(voirie).toHaveAttribute('aria-pressed', 'false');
    await voirie.click();
    await expect(voirie).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { name: 'Étape 3 sur 4 : Quelques précisions' })).toBeFocused();
    await page.getByRole('button', { name: 'Continuer' }).click();
    await expect(page.getByRole('heading', { name: 'Étape 4 sur 4 : Pour vous tenir informé' })).toBeFocused();
  });

  test.describe('à fort zoom', () => {
    // Un portable 1280 × 1024 zoomé à 400 % : 320 × 256 pixels CSS (WCAG 1.4.10)
    test.use({ viewport: { width: 320, height: 256 } });

    /** Le focus se voit : le point au milieu de l'élément focalisé tombe sur lui, dans la fenêtre. */
    const focusVu = (page) => page.evaluate(() => {
      const el = document.activeElement;
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    });

    test('0.7.38 - RÉGRESSION : le titre focalisé de chaque étape vient à l\'écran', async ({ page }) => {
      await simulerSignalement(page);
      await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
      const poser = page.getByRole('button', { name: 'Poser le repère ici' });
      await expect(poser).toBeEnabled({ timeout: 20000 });
      await expect(page.getByRole('heading', { name: /Où est-ce/ })).toBeFocused();
      expect(await focusVu(page)).toBe(true);
      await poser.click();
      await categorieDuFormulaire(page, 'Voirie abîmée').click();
      await expect(page.getByRole('heading', { name: /Quelques précisions/ })).toBeFocused();
      expect(await focusVu(page)).toBe(true);
      await page.getByRole('button', { name: 'Continuer' }).click();
      await expect(page.getByRole('heading', { name: /Pour vous tenir informé/ })).toBeFocused();
      expect(await focusVu(page)).toBe(true);
    });
  });

  test.describe('sur un téléphone', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

    test('0.7.20 - RÉGRESSION : chaque étape du formulaire s\'ouvre en haut', async ({ page }) => {
      await simulerSignalement(page);
      await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
      const poser = page.getByRole('button', { name: 'Poser le repère ici' });
      await expect(poser).toBeEnabled({ timeout: 20000 });
      await poser.click();
      await categorieDuFormulaire(page, 'Voirie abîmée').click();
      const titre = page.getByText('Quelques précisions');
      await expect(titre).toBeVisible();
      const colonne = await titre.evaluateHandle((h) => h.closest('.overflow-y-auto'));
      const defile = () => colonne.evaluate((el) => el.scrollTop);
      await colonne.evaluate((el) => { el.scrollTop = el.scrollHeight; });
      expect(await defile()).toBeGreaterThan(0);
      await page.getByRole('button', { name: 'Continuer' }).click();
      await expect(page.getByText('Pour vous tenir informé')).toBeVisible();
      await expect.poll(defile).toBe(0);
    });

    test.describe('petit', () => {
      test.use({ viewport: { width: 320, height: 568 } });

      test('0.7.21 - RÉGRESSION : l\'adresse lue et « Poser le repère ici » se voient sans faire défiler', async ({ page }) => {
        await simulerSignalement(page);
        await ouvrirCarte(page, `${SIGNALEMENT}?signaler=1`);
        const poser = page.getByRole('button', { name: 'Poser le repère ici' });
        await expect(poser).toBeEnabled({ timeout: 20000 });
        await expect(poser).toBeInViewport({ ratio: 1 });
        await expect(page.getByText('1 Place Bellecour, 69002 Lyon', { exact: true })).toBeInViewport({ ratio: 1 });
      });
    });
  });
});
