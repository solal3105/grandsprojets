// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * Fumigation des routes du site vitrine (SPA Vue servie à la racine).
 *
 * Chaque route est vérifiée sur trois points : la page répond, le rendu Vue
 * a bien remplacé le squelette, et rien n'a explosé dans la console. Les
 * pages hors des moteurs le disent dans leur balise robots, et les anciennes
 * adresses du site (contact, fonctionnalités, tarifs, /modules/…) mènent
 * quelque part.
 */

/** Routes indexables, chacune avec un texte qui prouve que la vue a rendu. */
const ROUTES = [
  { path: '/', repere: /Open ?Projets/i },
  { path: '/carte', repere: /projets/i },
  { path: '/travaux', repere: /travaux|chantier/i },
  { path: '/participer', repere: /signal/i },
  { path: '/diagnostic', repere: /diagnostic/i },
  { path: '/chantiers', repere: /chantier|arrêté/i },
  { path: '/tarification', repere: /prix|tarif/i },
  { path: '/a-propos', repere: /propos|équipe|mission/i },
  { path: '/aide', repere: /aide|guide|question/i },
  { path: '/ressources', repere: /ressource/i },
  { path: '/confidentialite', repere: /confidentialit|mesure d'audience/i },
  // Obligatoires : le site est resté sans elles jusqu'en janvier 2027
  { path: '/mentions-legales', repere: /éditeur[\s\S]*directeur de la publication[\s\S]*hébergé par/i },
  { path: '/alternative-panneaupocket', repere: /panneaupocket/i },
  { path: '/alternative-cityall-lumiplan', repere: /cityall|lumiplan/i },
  { path: '/alternative-neocity', repere: /neocity/i },
];

/**
 * Routes internes (robots: noindex) : hors sitemap. La page Hélios n'est
 * reliée nulle part sur le site, Hélios donne son adresse à ses clients.
 */
const ROUTES_INTERNES = [
  { path: '/helios', repere: /hélios|helios/i },
  { path: '/aide/guide-admin', repere: /guide|aide|administrateur/i },
  { path: '/aide/guide-contributeur', repere: /guide|aide|contribut/i },
  { path: '/tarification/estimation?population=12000&modules=carte&annees=1', repere: /estimation/i },
];

/** Les anciennes adresses du site, et où elles mènent (côté routeur). */
const REDIRECTIONS = [
  { de: '/fonctionnalites', vers: '/' },
  { de: '/contact', vers: '/', hash: '#contact' },
  { de: '/tarifs', vers: '/tarification' },
  { de: '/modules', vers: '/' },
  { de: '/modules/travaux', vers: '/travaux' },
];

/** Navigue et renvoie les erreurs console collectées. */
async function visiter(page, path) {
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    // Bruit réseau sans rapport avec le rendu de la vue
    if (/favicon|net::ERR_|Failed to load resource|mapbox|WebGL/i.test(t)) return;
    erreurs.push(t);
  });
  const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#app', { timeout: 15000 });
  return { res, erreurs };
}

test.describe('0.39 - Routes du site vitrine', () => {

  for (const { path, repere } of ROUTES) {
    test(`0.39.1 - ${path} répond 200 et rend sa vue`, async ({ page }) => {
      const { res, erreurs } = await visiter(page, path);
      expect(res?.status()).toBe(200);

      // Le contenu doit venir de la vue, pas d'un squelette vide
      const texte = await page.locator('#app').innerText();
      expect(texte.length).toBeGreaterThan(200);
      expect(texte).toMatch(repere);

      expect(erreurs, `erreurs console sur ${path}`).toEqual([]);
    });

    test(`0.39.2 - ${path} porte un titre, une description et sa canonical`, async ({ page }) => {
      await visiter(page, path);
      await expect(page).toHaveTitle(/.{10,}/);
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      expect(desc?.length ?? 0).toBeGreaterThan(30);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://openprojets.com${path}`);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    });
  }

  for (const { path, repere } of ROUTES_INTERNES) {
    test(`0.39.5 - ${path} (interne) répond 200 et rend sa vue`, async ({ page }) => {
      const { res, erreurs } = await visiter(page, path);
      expect(res?.status()).toBe(200);
      const texte = await page.locator('#app').innerText();
      expect(texte.length).toBeGreaterThan(200);
      expect(texte).toMatch(repere);
      expect(erreurs, `erreurs console sur ${path}`).toEqual([]);
    });

    test(`0.39.6 - ${path} reste hors des moteurs (noindex)`, async ({ page, request }) => {
      await visiter(page, path);
      const robots = await page.locator('meta[name="robots"]').getAttribute('content');
      expect(robots).toContain('noindex');
      // Et l'en-tête le dit aussi, sans dépendre du JavaScript
      const res = await request.get(path);
      expect(res.headers()['x-robots-tag'] || '').toContain('noindex');
    });
  }

  test('0.39.3 - L\'en-tête et le pied de page sont rendus sur toutes les routes', async ({ page }) => {
    for (const { path } of ROUTES.slice(0, 5)) {
      await visiter(page, path);
      await expect(page.locator('header').first()).toBeVisible();
      await expect(page.locator('footer').first()).toBeVisible();
    }
  });

  test('0.39.7 - La page Hélios n\'est reliée nulle part sur le site', async ({ page, request }) => {
    await visiter(page, '/');
    expect(await page.locator('a[href="/helios"]').count()).toBe(0);
    expect(await (await request.get('/sitemap-pages.xml')).text()).not.toContain('/helios');
  });

  for (const { de, vers, hash } of REDIRECTIONS) {
    test(`0.39.8 - ${de} mène à ${vers}${hash || ''}`, async ({ page }) => {
      await visiter(page, de);
      await page.waitForFunction((cible) => location.pathname === cible, vers, { timeout: 10000 });
      if (hash) await page.waitForFunction((h) => location.hash === h, hash, { timeout: 10000 });
    });
  }

  /* Non-regression : depuis que la racine sert le site vitrine, le retour
     d'une connexion (GitHub ou lien par email) y atterrit quand l'adresse de
     retour n'est pas reconnue par le fournisseur. Le site doit repasser la
     main a la page de connexion, jeton compris. */
  const RETOURS = [
    '#access_token=faux123&refresh_token=faux456&type=magiclink',
    '#error=access_denied&error_code=otp_expired',
  ];

  for (const fragment of RETOURS) {
    test(`0.39.9 - Un retour de connexion sur la racine repart vers /login/ (${fragment.slice(0, 22)})`, async ({ page }) => {
      await page.goto(`/${fragment}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => location.pathname === '/login/', null, { timeout: 10000 });
      expect(page.url()).toContain(fragment);
    });
  }

  test('0.39.10 - Une page du site avec des marqueurs de campagne reste sur place', async ({ page }) => {
    await visiter(page, '/carte?utm_source=linkedin&utm_medium=social');
    await page.waitForTimeout(500);
    expect(new URL(page.url()).pathname).toBe('/carte');
  });

  test('0.39.4 - Une adresse inconnue répond 404 avec la page introuvable', async ({ page }) => {
    const { res, erreurs } = await visiter(page, '/route-qui-nexiste-pas');
    expect(res?.status()).toBe(404);
    await expect(page).toHaveTitle('Page introuvable | Open Projets');
    await expect(page.getByRole('heading', { level: 1, name: "Cette page n'existe pas" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    // L'adresse reste celle qu'on a tapée, et le bouton ramène à l'accueil
    expect(new URL(page.url()).pathname).toBe('/route-qui-nexiste-pas');
    await page.getByRole('link', { name: "Retour à l'accueil" }).click();
    await page.waitForFunction(() => location.pathname === '/', null, { timeout: 10000 });
    expect(erreurs, 'erreurs console sur la page introuvable').toEqual([]);
  });

  // Les pages hors du prérendu ne tombent pas dans la page introuvable
  for (const path of ['/video', '/roue', '/lien']) {
    test(`0.39.12 - ${path} répond 200, pas 404`, async ({ request }) => {
      expect((await request.get(path)).status()).toBe(200);
    });
  }

  // Non-régression : les pages modules partagent la même vue, Vue réutilisait
  // le bloc en direct et le cadre gardait l'outil du premier module visité.
  test('0.39.11 - Passer d\'un module à l\'autre change l\'outil affiché dans le cadre', async ({ page }) => {
    await visiter(page, '/carte');
    const cadre = page.locator('.live-iframe');
    await page.locator('.live').scrollIntoViewIfNeeded();
    await expect(cadre).toHaveAttribute('src', /\/carte$/, { timeout: 10000 });

    // Navigation interne du routeur, sans rechargement de la page
    await page.locator('a[href="/travaux"]').last().click();
    await page.waitForFunction(() => location.pathname === '/travaux', null, { timeout: 10000 });
    await page.locator('.live').scrollIntoViewIfNeeded();
    await expect(cadre).toHaveAttribute('src', /\/travaux$/, { timeout: 10000 });
    await expect(page.locator('.live-url')).toContainText('travaux');
  });

  // Non-régression : ces pages étaient servies avec le HTML de l'accueil, son
  // titre, sa canonical et « index, follow », jusqu'à l'exécution du script.
  test('0.39.19 - Les pages hors des moteurs arrivent avec leur titre, leur canonical et noindex, sans JavaScript', async ({ request }) => {
    const pages = [
      ['/helios', 'Open Projets pour les clients Hélios | Open Projets'],
      ['/tarification/estimation?population=12000&modules=carte&annees=1', 'Estimation budgétaire | Open Projets'],
      ['/tarification/appel-offres', 'Open Projets dans un appel d’offres | Open Projets'],
      ['/aide/guide-admin', 'Guide d’utilisation | Open Projets'],
    ];
    for (const [path, titre] of pages) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      const html = await res.text();
      expect(html, path).toContain(`<title>${titre}</title>`);
      expect(html, path).toContain('<meta name="robots" content="noindex, nofollow">');
      expect(html, path).toContain(`<link rel="canonical" href="https://openprojets.com${path.split('?')[0]}">`);
    }
  });

  test('0.39.20 - Titres, descriptions et images de partage prennent l’apostrophe typographique', async ({ request }) => {
    const pages = ['/', '/carte', '/travaux', '/participer', '/diagnostic', '/chantiers', '/tarification', '/a-propos', '/aide', '/confidentialite', '/mentions-legales', '/helios', '/tarification/appel-offres', '/route-qui-nexiste-pas'];
    for (const path of pages) {
      const html = await (await request.get(path)).text();
      const balises = [
        html.match(/<title>([^<]*)<\/title>/)?.[1],
        html.match(/<meta name="description" content="([^"]*)"/)?.[1],
        html.match(/<meta property="og:image:alt" content="([^"]*)"/)?.[1],
      ];
      for (const texte of balises) expect(texte || '', path).not.toMatch(/'|&#39;|&#x27;/);
    }
    // À propos : l'éditeur est à Villeurbanne, et le titre porte le nom du site
    const apropos = await (await request.get('/a-propos')).text();
    expect(apropos).toMatch(/<title>[^<|]+ \| Open Projets<\/title>/);
    expect(apropos).toContain('édité à Villeurbanne par VAZY');
    expect(apropos).not.toContain('à Lyon par VAZY');
  });

  test('0.39.21 - Les pages des modules décrivent la carte publique telle qu’elle est : un onglet par module', async ({ page }) => {
    for (const path of ['/carte', '/travaux', '/participer']) {
      await visiter(page, path);
      // Chaque onglet de la carte publique ne montre que ses objets
      await expect(page.locator('#app'), path).not.toContainText(/s'affichent sur la même carte|propre carte/);
    }
    await visiter(page, '/carte');
    await expect(page.locator('#app')).toContainText('Les signalements de vos habitants ont leur onglet sur la même carte publique que vos projets.');
    await expect(page.locator('#app')).toContainText('Les chantiers en cours ont leur propre onglet');
  });

  // Non-régression : le lien menait au formulaire de démonstration, qui exige
  // une organisation et remercie pour une « demande de démo ».
  test('0.39.22 - Pour exercer ses droits, la page Confidentialité donne une adresse où écrire', async ({ page }) => {
    await visiter(page, '/confidentialite');
    const droits = page.locator('#app').getByText('Pour exercer vos droits d\'accès');
    await expect(droits.getByRole('link', { name: 'contact@vazy.app' })).toHaveAttribute('href', 'mailto:contact@vazy.app');
    await expect(page.locator('#app a[href="/contact"]')).toHaveCount(0);
    await expect(page.locator('#app')).toContainText('adressez-vous à la collectivité concernée ou écrivez-nous à contact@vazy.app.');
  });

  test('0.39.23 - Le générateur de carte porte le même nom partout où l’accueil y mène', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await visiter(page, '/');
    // L'en-tête, l'accueil et le pied de page : trois entrées, un seul libellé
    await expect(page.getByRole('link', { name: 'La carte de ma commune', exact: true })).toHaveCount(3);
    for (const ancien of ['Voir la carte de ma commune', 'Construire la carte de votre commune']) {
      await expect(page.getByRole('link', { name: ancien })).toHaveCount(0);
    }
  });

  // Non-régression : les guides se liaient par /home/ressources/…, une
  // redirection de plus, et l'un parlait encore du « module Participer »
  test('0.39.24 - Les guides se lient à leur propre adresse et nomment le module Signalement', async ({ request }) => {
    const index = await (await request.get('/ressources')).text();
    const guides = [...new Set([...index.matchAll(/href="(\/ressources\/[a-z0-9-]+)"/g)].map((m) => m[1]))];
    expect(guides.length).toBeGreaterThan(5);
    for (const guide of guides) {
      const html = await (await request.get(guide)).text();
      expect(html, guide).not.toContain('href="/home/ressources/');
      expect(html, guide).not.toContain('module Participer');
    }
  });

});
