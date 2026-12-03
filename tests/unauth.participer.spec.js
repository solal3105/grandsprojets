// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Module Participer (signalements citoyens) - carte publique et endpoints.
 *
 * Ce que ces tests garantissent :
 *  - le module activé pour une ville fait apparaître son bouton et son panneau ;
 *  - le formulaire public porte ses garde-fous (honeypot hors écran, email
 *    obligatoire, mention urgence, lien confidentialité) ;
 *  - une série de points part avec le même identifiant de navigateur, l'adresse
 *    reste remplie, et l'écran suit ce que le serveur a fait du dépôt ;
 *  - les endpoints publics valident leurs entrées et, surtout, ne servent
 *    JAMAIS une donnée personnelle (email, hash d'IP, jetons) - test de fuite.
 *
 * Ville dédiée `test-e2e` : module activé + catégories/statuts seedés.
 * Aucun test ne fait de dépôt valide : un vrai dépôt enverrait un email et
 * créerait une ligne en production.
 *
 * NON testable ici (WebGL/flux email) : le placement du point par clic carte,
 * le parcours complet dépôt → confirmation → modération.
 */

const CITY = 'test-e2e';
const API = '/api/participer';

/* Les fonctions participer ont besoin de SUPABASE_SERVICE_ROLE_KEY. En prod
   elle est toujours là ; en local `netlify dev` ne l'injecte pas (même
   limite connue que demo-generate). Les tests qui en dépendent SAUTENT alors
   explicitement au lieu d'échouer - ajouter la clé dans `.env` pour les
   exécuter en local. */
let _serviceOk = null;
async function serviceConfigured(request) {
  if (_serviceOk === null) {
    const r = await request.get(`${API}/config?ville=${CITY}`);
    _serviceOk = r.status() === 200;
  }
  return _serviceOk;
}

const SKIP_MSG = 'SUPABASE_SERVICE_ROLE_KEY absente du contexte local - ajouter la clé dans .env';

async function openParticiperPanel(page) {
  await page.goto(`/ville/${CITY}/carte`, { waitUntil: 'domcontentloaded' });
  const btn = page.locator(`.gp-sidebar__btn--module[data-module="participer"]`);
  await expect(btn).toBeVisible({ timeout: 20000 });
  await btn.click();
  await expect(page.locator('.nav-panel__item[data-section="participer-signaler"]')).toBeVisible({ timeout: 15000 });
}

test.describe('16.1 Participer - carte publique', () => {

  test('16.1.1 le bouton du module apparaît dans la barre latérale', async ({ page }) => {
    await page.goto(`/ville/${CITY}/carte`, { waitUntil: 'domcontentloaded' });
    const btn = page.locator(`.gp-sidebar__btn--module[data-module="participer"]`);
    await expect(btn).toBeVisible({ timeout: 20000 });
    await expect(btn).toHaveAttribute('aria-label', 'Participer');
  });

  test('16.1.2 le panneau propose Signaler et Explorer', async ({ page, request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    await openParticiperPanel(page);
    await expect(page.locator('.nav-panel__item[data-section="participer-explorer"]')).toBeVisible();
    // Visiteur anonyme : pas d'entrée « Traitement » (réservée à l'équipe)
    await expect(page.locator('.nav-panel__item[data-admin-link]')).toHaveCount(0);
  });

  test('16.1.3 le formulaire porte ses garde-fous', async ({ page, request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    await openParticiperPanel(page);
    await page.locator('.nav-panel__item[data-section="participer-signaler"]').click();
    const form = page.locator('.pt-form');
    await expect(form).toBeVisible({ timeout: 15000 });

    // Les 6 catégories seedées, l'email obligatoire, la mention urgence
    await expect(form.locator('.pt-cat')).toHaveCount(6);
    await expect(form.locator('#pt-email')).toHaveAttribute('type', 'email');
    await expect(form.locator('.pt-urgence')).toContainText('112');
    await expect(form.locator('.pt-legal a')).toHaveAttribute('href', '/confidentialite');

    // Honeypot : présent dans le DOM mais invisible pour un humain
    const hp = form.locator('.pt-hp');
    await expect(hp).toHaveCount(1);
    await expect(hp).not.toBeInViewport();
  });

  test('16.1.4 envoyer reste désactivé tant que le dépôt est incomplet', async ({ page, request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    await openParticiperPanel(page);
    await page.locator('.nav-panel__item[data-section="participer-signaler"]').click();
    const form = page.locator('.pt-form');
    await expect(form).toBeVisible({ timeout: 15000 });

    const submit = form.locator('#pt-submit');
    await expect(submit).toBeDisabled();
    // Email + catégorie ne suffisent pas : il manque le point sur la carte
    await form.locator('#pt-email').fill('habitant@example.org');
    await form.locator('.pt-cat').first().click();
    await expect(submit).toBeDisabled();
  });

  test('16.1.5 la vue Explorer se rend (liste ou état vide)', async ({ page, request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    await openParticiperPanel(page);
    await page.locator('.nav-panel__item[data-section="participer-explorer"]').click();
    await expect(page.locator('.pt-explorer, .nav-panel__empty').first()).toBeVisible({ timeout: 15000 });
  });

  /* Série de points : le navigateur joint le même identifiant à chaque dépôt,
     l'adresse reste remplie pour le point suivant, et l'écran qui suit l'envoi
     dit ce que le serveur a fait (email parti, point rattaché à la série,
     transmis directement). Le serveur est simulé : aucun vrai dépôt. Le point
     est placé par « Utiliser ma position », qui ne dépend pas du rendu carte. */
  test('16.1.7 une série de points ne demande qu\'une confirmation', async ({ page, context, request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: 45.76, longitude: 4.835 });

    const reponses = [
      { ok: true, etat: 'a_confirmer' },
      { ok: true, etat: 'ajoute', en_attente: 2 },
      { ok: true, etat: 'transmis', reference: 'TES-2026-0042' },
    ];
    const envois = [];
    await page.route('**/api/participer/submit', async (route) => {
      envois.push(route.request().postDataJSON());
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(reponses[envois.length - 1]) });
    });

    await openParticiperPanel(page);
    await page.locator('.nav-panel__item[data-section="participer-signaler"]').click();

    const deposer = async (categorie) => {
      const form = page.locator('.pt-form');
      await expect(form).toBeVisible({ timeout: 15000 });
      await form.locator('#pt-geoloc').click();
      await expect(form.locator('#pt-locate')).toHaveClass(/is-set/);
      await form.locator('.pt-cat').nth(categorie).click();
      await form.locator('#pt-submit').click();
      await expect(page.locator('.pt-success')).toBeVisible({ timeout: 10000 });
    };

    await page.locator('#pt-email').fill('habitant@example.org');
    await deposer(0);
    await expect(page.locator('.pt-success h3')).toHaveText('Presque terminé');
    await expect(page.locator('.pt-success')).toContainText('le même lien les transmettra tous');

    await page.locator('#pt-next').click();
    await expect(page.locator('#pt-email')).toHaveValue('habitant@example.org');
    await deposer(1);
    await expect(page.locator('.pt-success h3')).toHaveText('Point enregistré');
    await expect(page.locator('.pt-success')).toContainText('que le précédent');

    await page.locator('#pt-next').click();
    await deposer(2);
    await expect(page.locator('.pt-success h3')).toHaveText('Signalement transmis');
    await expect(page.locator('.pt-success')).toContainText('TES-2026-0042');

    expect(envois).toHaveLength(3);
    expect(envois[0].appareil).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(new Set(envois.map((e) => e.appareil)).size).toBe(1);
    expect(envois.every((e) => e.email === 'habitant@example.org')).toBe(true);
  });

  /* Non-régression : les pictos étaient colorés par statut. « Reçu » et « Pris
     en compte » partagent le même bleu dans chaque espace, si bien que les 398
     contributions de Lyon sortaient presque toutes de la même couleur (03/12/2026).
     Le picto suit maintenant sa catégorie. Configuration et points simulés. */
  test('16.1.8 un picto prend la couleur de sa catégorie, pas de son statut', async ({ page }) => {
    const point = (id, categorie, couleur, lng) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [lng, 45.76] },
      properties: {
        id, reference: id, category_key: categorie, category_label: categorie,
        category_icon: 'fa-solid fa-car', category_color: couleur,
        statut_key: 'pris_en_compte', statut_label: 'Pris en compte', statut_color: '#2563eb',
        description: 'Point simulé.', adresse: 'Lyon', photo_url: null,
      },
    });
    await page.route('**/api/participer/config*', (r) => r.fulfill({ json: { enabled: true, categories: [], statuts: [] } }));
    await page.route('**/api/participer/geojson*', (r) => r.fulfill({ json: {
      type: 'FeatureCollection',
      features: [point('sim-1', 'embouteillages', '#dc2626', 4.83), point('sim-2', 'acces-difficile', '#7c3aed', 4.84)],
    } }));

    await openParticiperPanel(page);
    const pictos = page.locator('.pt-marker');
    await expect(pictos).toHaveCount(2, { timeout: 15000 });
    const couleurs = await pictos.evaluateAll((els) => els.map((el) => el.style.getPropertyValue('--pt-color')).sort());
    expect(couleurs).toEqual(['#7c3aed', '#dc2626']);
  });

  /* Non-régression : le détail s'ouvre dans le panneau #project-detail. Une
     variable manquante dans le rendu du suivi a déjà fait échouer l'ouverture
     en silence, sans que le rendu de la liste ne le révèle. */
  test('16.1.6 cliquer un signalement ouvre son détail', async ({ page, request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));

    await openParticiperPanel(page);
    await page.locator('.nav-panel__item[data-section="participer-explorer"]').click();
    const premier = page.locator('.pt-item').first();
    await expect(premier).toBeVisible({ timeout: 15000 });
    await premier.click();

    const detail = page.locator('#project-detail');
    await expect(detail).toBeVisible({ timeout: 15000 });
    await expect(detail.locator('.detail-hero--participer')).toBeVisible();
    await expect(detail.locator('.pt-statut-pill')).toBeVisible();
    expect(erreurs).toEqual([]);
  });
});

test.describe('16.2 Participer - endpoints publics', () => {

  test('16.2.1 config sert l\'activation, les catégories et les statuts', async ({ request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    const r = await request.get(`${API}/config?ville=${CITY}`);
    expect(r.status()).toBe(200);
    const body = await r.json();
    expect(body.enabled).toBe(true);
    expect(body.categories.length).toBeGreaterThanOrEqual(1);
    expect(body.statuts).toHaveLength(7);
    // Les réglages exposés sont la whitelist publique, rien d'autre
    expect(body.settings).not.toHaveProperty('notify_email');
    expect(body.settings).not.toHaveProperty('quota_ip_jour');
  });

  test('16.2.2 config refuse une ville invalide', async ({ request }) => {
    const r = await request.get(`${API}/config?ville=<script>`);
    expect(r.status()).toBe(400);
  });

  test('16.2.3 submit refuse un email invalide', async ({ request }) => {
    const r = await request.post(`${API}/submit`, {
      data: { ville: CITY, category_key: 'chantier', lat: 45.7, lng: 4.8, email: 'pas-un-email' },
    });
    expect(r.status()).toBe(400);
  });

  test('16.2.4 submit refuse une catégorie inconnue', async ({ request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    const r = await request.post(`${API}/submit`, {
      data: { ville: CITY, category_key: 'inexistante', lat: 45.7, lng: 4.8, email: 'habitant@example.org' },
    });
    expect(r.status()).toBe(400);
  });

  test('16.2.4b submit refuse un identifiant de navigateur qui n\'est pas un UUID', async ({ request }) => {
    const r = await request.post(`${API}/submit`, {
      data: {
        ville: CITY, category_key: 'chantier', lat: 45.7, lng: 4.8,
        email: 'habitant@example.org', appareil: 'eq.x,or=(1)',
      },
    });
    expect(r.status()).toBe(400);
  });

  test('16.2.5 submit avec honeypot rempli répond ok sans rien créer', async ({ request }) => {
    const r = await request.post(`${API}/submit`, {
      data: {
        ville: CITY, category_key: 'chantier', lat: 45.7, lng: 4.8,
        email: 'robot@example.org', website: 'https://spam.example',
      },
    });
    expect(r.status()).toBe(200);
    expect((await r.json()).ok).toBe(true);
  });

  test('16.2.6 geojson ne fuit JAMAIS une donnée personnelle', async ({ request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    const r = await request.get(`${API}/geojson?ville=${CITY}`);
    expect(r.status()).toBe(200);
    const raw = await r.text();
    const body = JSON.parse(raw);
    expect(body.type).toBe('FeatureCollection');
    // Test de fuite : aucune de ces clés ne doit exister dans la réponse
    for (const interdit of ['"email"', 'ip_hash', 'confirm_token', 'suivi_token', 'photo_path']) {
      expect(raw).not.toContain(interdit);
    }
  });

  test('16.2.7 detail valide ses paramètres', async ({ request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    expect((await request.get(`${API}/detail?token=pas-un-uuid`)).status()).toBe(400);
    expect((await request.get(`${API}/detail?ville=${CITY}&id=00000000-0000-4000-8000-000000000000`)).status()).toBe(404);
  });

  test('16.2.8 update exige une authentification', async ({ request }) => {
    const r = await request.post(`${API}/update`, {
      data: { action: 'set_statut', ville: CITY, id: '00000000-0000-4000-8000-000000000000', statut_key: 'resolu' },
    });
    expect(r.status()).toBe(401);
  });

  test('16.2.9 retrait exige un motif', async ({ request }) => {
    const r = await request.post(`${API}/retrait`, {
      data: { ville: CITY, id: '00000000-0000-4000-8000-000000000000' },
    });
    expect(r.status()).toBe(400);
  });
});
