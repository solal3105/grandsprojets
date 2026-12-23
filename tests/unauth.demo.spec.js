// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * La démonstration (/demo/, carte-src/src/pages/PageDemo.vue) : l'accueil,
 * le contrat d'entrée de l'API, la génération racontée, l'écran de fin et
 * l'adresse qu'il demande, le rejeu d'une carte déjà prête, le thème, et le
 * retour vers la page des cartes quand le stand tient l'écran.
 *
 * Aucune vraie génération n'est lancée : le flux du serveur est remplacé par
 * un double d'EventSource, les annuaires des communes et de l'administration,
 * le QR code et /api/demo-lead par des réponses écrites ici. Rien ne part vers la vraie
 * base. La scène de carte (WebGL) est coupée : le récit ne dépend pas d'elle.
 *
 * Sections : 0.32 à 0.37 et 0.89 - Démo salon
 */

const COMMUNE = { nom: 'Oyonnax', code: '01283', population: 22000, departement: { code: '01', nom: 'Ain' }, centre: { type: 'Point', coordinates: [5.655, 46.257] } };
const DONE = {
  type: 'done', url: '/ville/essai-oyonnax/carte', ville: 'essai-oyonnax',
  communeNom: 'Oyonnax', communeInsee: '01283', projectsCount: 12,
  stats: { sources: 38, verified: 12, precise: 12, illustrated: 8 },
};
const SANS_PROJET = {
  type: 'error',
  kind: 'sans-projet',
  message: 'Les sources publiques ne documentent aujourd’hui aucun projet d’Oyonnax. Vos documents internes nous suffisent pour la construire en quelques jours.',
};

// Les animations courtes et sans poussière : le parcours se lit plus vite
// (`reducedMotion` n'est une option de test.use que dans contextOptions)
test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** Les doubles : flux du serveur, annuaire, QR code ; la carte sans WebGL. */
async function preparer(page, { webgl = false } = {}) {
  await page.addInitScript((avecWebgl) => {
    if (!avecWebgl) {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return /webgl/i.test(String(type)) ? null : original.call(this, type, ...args);
      };
    }
    class FauxEventSource {
      constructor(url) {
        this.url = url;
        window.__sse = this;
        (window.__sseUrls = window.__sseUrls || []).push(url);
      }
      close() { /* le double ne tient aucune connexion */ }
    }
    window.EventSource = FauxEventSource;
    window.__envoyer = (o) => window.__sse?.onmessage?.({ data: JSON.stringify(o) });
  }, webgl);
  await page.route('**/geo.api.gouv.fr/**', (route) => {
    const url = route.request().url();
    const corps = url.includes('geometry=contour') ? { type: 'Feature', properties: {}, geometry: null } : url.includes('communes?nom=') ? [COMMUNE] : COMMUNE;
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(corps) });
  });
  // L'annuaire de l'administration, où l'écran lit la mairie : sans fiche, la plongée prend le repli
  await page.route('**/api-lannuaire.service-public.fr/**', (route) => route.fulfill({ json: { total_count: 0, results: [] } }));
  await page.route('**/api.qrserver.com/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: '' }));
  // L'image de la carte du message, que l'écran de fin fait préparer
  await page.route('**/api/demo-apercu/**', (route) => route.fulfill({ status: 200, contentType: 'image/jpeg', body: '' }));
}

const champ = (lieu) => lieu.getByRole('combobox', { name: 'Nom de votre commune' });

/** Ouvre la page, choisit Oyonnax et attend que le flux soit ouvert. */
async function lancer(lieu, page, url = '/demo/') {
  if (page) await page.goto(url, { waitUntil: 'domcontentloaded' });
  await champ(lieu).fill('Oyonnax');
  await lieu.getByRole('option').first().click();
  await lieu.waitForFunction(() => window.__sse);
}

const envoyer = (lieu, ...messages) => lieu.evaluate((liste) => liste.forEach((m) => window.__envoyer(m)), messages);
const titreDeFin = (lieu) => lieu.locator('#demo-fin-titre');
const adresse = (lieu) => lieu.getByLabel(/Votre adresse e-mail/);

test.describe('Démo salon - /demo/', () => {
  test('0.32.1 - la page se charge avec le champ commune', async ({ page }) => {
    await page.goto('/demo/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toContainText('existait ?');
    await expect(champ(page)).toBeVisible();
    await expect(champ(page)).toBeFocused();
  });

  test('0.32.2 - l\'autocomplétion propose des communes et la durée à prévoir', async ({ page }) => {
    await preparer(page);
    await page.goto('/demo/', { waitUntil: 'domcontentloaded' });
    await champ(page).fill('Oyon');
    const option = page.getByRole('option').first();
    await expect(option).toContainText('Oyonnax');
    await expect(option).toContainText('Ain');
    await expect(option).toContainText('4 à 6 minutes');
    await expect(champ(page)).toHaveAttribute('aria-expanded', 'true');
  });

  test('0.32.3 - l\'API refuse un code commune invalide', async ({ request }) => {
    const resp = await request.get('/api/demo-generate?commune=abc');
    expect(resp.status()).toBe(400);
    const body = await resp.json();
    expect(body.error).toContain('invalide');
  });

  /**
   * Non-régression : la lettre des codes corses est en DEUXIÈME position
   * (2A004), pas en troisième. Les codes ont la bonne forme mais ne désignent
   * aucune commune : l'annuaire les refuse et le flux se referme aussitôt,
   * sans vraie génération.
   */
  test('0.32.4 - l\'API accepte la forme des codes commune de Corse', async ({ request }) => {
    for (const insee of ['2A999', '2B999']) {
      const resp = await request.get(`/api/demo-generate?commune=${insee}`);
      expect(resp.status(), `code ${insee} refusé par l'API`).toBe(200);
      expect(await resp.text(), `code ${insee} non transmis à l'annuaire`).toContain('introuvable');
    }
  });

  test('0.32.5 - l\'API accepte la forme métropole et outre-mer', async ({ request }) => {
    for (const insee of ['69999', '97499']) {
      const resp = await request.get(`/api/demo-generate?commune=${insee}`);
      expect(resp.status(), `code ${insee} refusé par l'API`).toBe(200);
      expect(await resp.text(), `code ${insee} non transmis à l'annuaire`).toContain('introuvable');
    }
  });

  test('0.32.6 - l\'écran reconnaît un code commune corse passé en lien', async ({ page }) => {
    await page.route('**/geo.api.gouv.fr/communes/2A004*', (route) => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ nom: 'Ajaccio', code: '2A004', population: 73000, centre: { type: 'Point', coordinates: [8.73, 41.93] } }),
    }));
    await page.goto('/demo/?commune=2A004', { waitUntil: 'domcontentloaded' });
    // Sans `auto=1`, le code est seulement résolu et le nom écrit dans le champ
    await expect(champ(page)).toHaveValue('Ajaccio', { timeout: 10000 });
  });

  test('0.32.14 - un lien avec auto=1 lance la commune sans geste', async ({ page }) => {
    await preparer(page);
    await page.goto('/demo/?commune=01283&auto=1&regen=1', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__sse);
    expect(await page.evaluate(() => window.__sseUrls[0])).toBe('/api/demo-generate?commune=01283&regen=1');
    await expect(page.getByRole('progressbar', { name: 'Avancement de la construction' })).toBeVisible();
  });

  test('0.32.11 - l\'API refuse un paramètre ville hors préfixe essai-', async ({ request }) => {
    const resp = await request.get('/api/demo-generate?phase=create&ville=metropole-lyon');
    expect(resp.status()).toBe(400);
    const body = await resp.json();
    expect(body.error).toContain('invalide');
  });
});

/**
 * La génération racontée : le bandeau suit les étapes, le plateau dit une
 * chose à la fois, la main reçoit les projets repérés, les compteurs montent.
 *
 * Section : 0.38 - Le récit de la génération
 */
test.describe('Démo salon - le récit de la génération', () => {
  test('0.32.15 - chaque événement du serveur a son geste à l\'écran', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page,
      { type: 'step', id: 'mairie', status: 'start', label: 'Lecture du site de la mairie', detail: 'oyonnax.fr' },
      { type: 'finding', kind: 'page', title: 'Les grands projets', domain: 'oyonnax.fr' },
      { type: 'finding', kind: 'pdf', title: 'Délibération du conseil', domain: 'oyonnax.fr' });
    const bandeau = page.getByRole('banner', { name: 'Construction de la carte' });
    await expect(bandeau).toContainText('Lecture du site de la mairie');
    await expect(bandeau.locator('[aria-current="step"]')).toContainText('Sources');
    const etabli = page.getByRole('region', { name: 'Le recensement en direct' });
    await expect(etabli).toContainText('Délibération du conseil');

    await envoyer(page,
      { type: 'step', id: 'ai1', status: 'start', label: 'Analyse des sources' },
      { type: 'ai-item', phase: 'ai1', title: 'Nouvelle médiathèque', domain: 'oyonnax.fr', quote: 'La médiathèque ouvrira en 2027.' },
      { type: 'ai-item', phase: 'ai1', title: 'Piste cyclable de la gare', domain: 'oyonnax.fr' });
    await expect(bandeau.locator('[aria-current="step"]')).toContainText('Analyse');
    const main = page.getByRole('list', { name: 'Projets repérés' });
    await expect(main.getByRole('listitem')).toHaveCount(2);
    // La preuve passe avant l'activité : la citation tient le plateau
    await expect(etabli).toContainText('La médiathèque ouvrira en 2027.');

    // La vérification ne garde que les projets confirmés
    await envoyer(page, { type: 'projects', items: [{ title: 'Nouvelle médiathèque' }] });
    await expect(main.getByRole('listitem')).toHaveCount(1);
    await expect(main.getByRole('listitem')).toHaveAttribute('title', 'Nouvelle médiathèque');
  });

  /* La plongée se pose sur la mairie de l'annuaire de l'administration, celle
     que lit aussi le serveur : l'écran la demande dès le geste du visiteur,
     pendant que le nom tapé part en poussière. Un annuaire en panne ne
     retient rien : la génération part, la plongée prend le repli. */
  test('0.32.16 - la mairie est demandée à l\'annuaire dès le choix de la commune, sans retenir la génération', async ({ page }) => {
    await preparer(page);
    const demandes = [];
    await page.route('**/api-lannuaire.service-public.fr/**', (route) => { demandes.push(route.request().url()); return route.abort(); });
    await lancer(page, page);
    expect(demandes).toHaveLength(1);
    expect(new URL(demandes[0]).searchParams.get('where')).toBe('pivot LIKE "mairie" AND code_insee_commune = "01283"');
    await expect(page.getByRole('banner', { name: 'Construction de la carte' })).toBeVisible();
  });

  /* L'avertissement prévient AVANT l'arrivée : le dire seulement à l'écran de
     fin, où l'adresse est demandée, ferait payer une surprise. */
  test('0.34.1 - l\'avertissement de carte courte n\'interrompt pas la génération', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, { type: 'notice', message: "Nous n'avons trouvé que 2 projets documentés." });
    await expect(page.getByRole('status').filter({ hasText: '2 projets documentés' })).toBeVisible();
    await expect(titreDeFin(page)).toHaveCount(0);
  });

  /* Une carte localisée vole jusqu'à son point, puis son double en vol
     s'efface. S'il restait, la rangée vide ne se refermerait pas et laisserait
     un trou dans l'établi jusqu'à l'écran de fin (vu en filmant la démo). */
  test('0.32.17 - la carte envolée s\'efface à son arrivée et la rangée vide se referme', async ({ page }) => {
    test.setTimeout(60000);
    await preparer(page, { webgl: true });
    await page.goto('/demo/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene', 'prete', { timeout: 30000 });
    await lancer(page);
    await envoyer(page,
      { type: 'step', id: 'ai1', status: 'start', label: 'Analyse des sources' },
      { type: 'ai-item', phase: 'ai1', title: 'Nouvelle médiathèque', domain: 'oyonnax.fr' });
    const main = page.getByRole('list', { name: 'Projets repérés' });
    await expect(main.getByRole('listitem')).toHaveCount(1);
    await envoyer(page,
      { type: 'projects', items: [{ title: 'Nouvelle médiathèque' }] },
      { type: 'step', id: 'geo', status: 'start', label: 'Localisation des projets' },
      { type: 'geo-item', title: 'Nouvelle médiathèque', method: 'adresse', label: 'adresse précise', lat: 46.257, lng: 5.655, geometry: null });
    const vols = page.locator('[data-vol]');
    await expect(vols).toHaveCount(1);
    await expect(vols).toHaveCount(0, { timeout: 3000 });
    await expect(main).toHaveCount(0);
  });
});

/**
 * L'écran de fin : l'adresse conditionne l'accès à une carte publiée, et elle
 * est seulement demandée quand aucune carte n'attend derrière.
 *
 * Sections : 0.32 (adresse), 0.33 (relance), 0.34 (issues sans carte)
 */
test.describe('Démo salon - écran de fin et adresse', () => {
  test('0.33.0 - l\'adresse est exigée avant de donner accès à la carte', async ({ page }) => {
    await preparer(page);
    const recues = [];
    await page.route('**/api/demo-lead', (route) => {
      recues.push(route.request().postDataJSON());
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"mailed":true}' });
    });
    await lancer(page, page);
    await envoyer(page, DONE);
    await expect(titreDeFin(page)).toHaveText('La carte d’Oyonnax est prête');
    await expect(page.getByText('12 projets recensés, vérifiés et publiés en')).toBeVisible();
    // Ni accès ni QR code tant qu'aucune adresse n'est donnée
    await expect(page.getByRole('link', { name: 'Découvrir la carte' })).toHaveCount(0);
    await expect(page.getByRole('img', { name: /QR code/ })).toHaveCount(0);
    await expect(adresse(page)).toBeFocused();

    // Vide, puis invalide : notre propre message, jamais la bulle du navigateur
    const ouvrir = page.getByRole('button', { name: 'Ouvrir la carte' });
    await ouvrir.click();
    await expect(page.getByRole('alert')).toHaveText('Votre adresse e-mail est nécessaire pour ouvrir la carte.');
    await adresse(page).fill('pas-une-adresse');
    // La correction efface le refus
    await expect(page.getByRole('alert')).toHaveCount(0);
    await ouvrir.click();
    await expect(page.getByRole('alert')).toContainText('ne semble pas valide');
    expect(recues).toHaveLength(0);

    await adresse(page).fill('maire@oyonnax.fr');
    await ouvrir.click();
    await expect(page.getByRole('status').filter({ hasText: 'le lien part sur votre adresse' })).toBeVisible();
    const lien = page.getByRole('link', { name: 'Découvrir la carte' });
    await expect(lien).toHaveAttribute('href', /\/ville\/essai-oyonnax\/carte$/);
    await expect(page.getByRole('img', { name: /QR code/ })).toBeVisible();
    // Sur le web, la carte s'ouvre seule après quelques secondes
    await expect(page.getByText(/La carte s’ouvre dans \d+ s\./)).toBeVisible();
    expect(recues).toEqual([{
      email: 'maire@oyonnax.fr', ville: 'essai-oyonnax', communeNom: 'Oyonnax',
      communeInsee: '01283', projectsCount: 12, kiosk: false,
    }]);
  });

  test('0.33.6 - l\'écran de fin fait préparer l\'image de la carte que montrera le message', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    const demande = page.waitForRequest((r) => new URL(r.url()).pathname === '/api/demo-apercu/essai-oyonnax.jpg');
    await envoyer(page, DONE);
    await expect(titreDeFin(page)).toBeVisible();
    expect((await demande).method()).toBe('GET');
  });

  test('0.33.4 - le code de service ouvre la carte sans enregistrer d\'adresse', async ({ page }) => {
    await preparer(page);
    let appels = 0;
    await page.route('**/api/demo-lead', (route) => { appels++; return route.abort(); });
    await lancer(page, page);
    await envoyer(page, DONE);
    await adresse(page).fill('vazy');
    await page.getByRole('button', { name: 'Ouvrir la carte' }).click();
    await expect(page.getByRole('link', { name: 'Découvrir la carte' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Merci' })).toHaveCount(0);
    expect(appels).toBe(0);
  });

  test('0.33.5 - un enregistrement refusé garde le formulaire et permet une nouvelle tentative', async ({ page }) => {
    await preparer(page);
    let tour = 0;
    await page.route('**/api/demo-lead', (route) => (tour++ === 0
      ? route.fulfill({ status: 500, body: 'panne' })
      : route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"mailed":false}' })));
    await lancer(page, page);
    await envoyer(page, DONE);
    await adresse(page).fill('maire@oyonnax.fr');
    await page.getByRole('button', { name: 'Ouvrir la carte' }).click();
    await expect(page.getByRole('alert')).toContainText('Nous n’avons pas pu enregistrer votre adresse');
    await expect(adresse(page)).toBeEnabled();
    await page.getByRole('button', { name: 'Ouvrir la carte' }).click();
    // Le remerciement dit ce qui s'est réellement passé : aucun lien n'est promis
    await expect(page.getByRole('status').filter({ hasText: 'votre adresse est bien enregistrée' })).toBeVisible();
  });

  test('0.33.3 - la relance repart de zéro (regen=1 transmis au serveur)', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, DONE);
    await page.getByRole('button', { name: 'Refaire le recensement' }).click();
    await expect(titreDeFin(page)).toHaveCount(0);
    expect(await page.evaluate(() => window.__sseUrls.at(-1))).toBe('/api/demo-generate?commune=01283&regen=1');
  });

  /* Sur une carte courte, « 2 projets recensés, vérifiés et publiés en 1 min 40 »
     sonnerait comme un aveu. */
  test('0.34.2 - l\'écran de fin d\'une carte courte remplace le compte rendu de performance', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, { ...DONE, projectsCount: 2, courte: true, stats: { sources: 38, verified: 2, precise: 2, illustrated: 1 } });
    await expect(titreDeFin(page)).toHaveText('La carte d’Oyonnax est prête');
    await expect(page.getByText('Nous avons trouvé 2 projets documentés dans les sources publiques')).toBeVisible();
    await expect(page.getByText('publiés en')).toHaveCount(0);
  });

  /* Aucun projet documenté n'est pas une panne : la commune rejoint l'écran
     de fin, l'adresse y est demandée sans être exigée, la sortie est offerte. */
  test('0.34.4 - une commune sans projet documenté rejoint l\'écran de fin', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, SANS_PROJET);
    await expect(titreDeFin(page)).toHaveText('Les projets d’Oyonnax ne sont pas encore documentés en ligne');
    await expect(page.getByText('ne documentent aujourd’hui aucun projet')).toBeVisible();
    await expect(page.getByLabel('Votre adresse e-mail, pour que nous puissions vous écrire')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Essayer une autre commune' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Découvrir la carte' })).toHaveCount(0);
    await expect(page.getByRole('img', { name: /QR code/ })).toHaveCount(0);
  });

  /* Non-régression : une panne rendait une vignette rouge et un « Recommencer »
     qui ne recommençait rien. Le jargon du serveur reste dans la console.
     Non-régression aussi : l'écran promettait de reprendre la carte et de
     prévenir le visiteur, ce que rien ne fait (aucun message ne part sans carte). */
  test('0.34.6 - une panne technique propose une reprise et une adresse, sans promettre de suite', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, { type: 'error', message: 'Brouillon incomplet : relancez la génération.' });
    await expect(titreDeFin(page)).toHaveText('Le recensement d’Oyonnax s’est interrompu');
    await expect(page.getByText('Brouillon')).toHaveCount(0);
    await expect(page.getByText('Notre machine n’a pas pu terminer la carte')).toBeVisible();
    await expect(page.getByText('vous préviendrons')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Réessayer cette commune' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Envoyer' })).toBeVisible();
  });

  /* Non-régression : l'écran promettait de lancer la carte le lendemain matin
     et d'en envoyer le lien ; rien ne la relance, rien ne l'envoie */
  test('0.34.8 - le quota du jour invite à revenir demain, sans promettre la carte', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, { type: 'error', kind: 'quota', message: 'Le quota de démonstrations du jour est atteint.' });
    await expect(titreDeFin(page)).toHaveText('Le recensement d’Oyonnax attendra demain');
    await expect(page.getByText('Revenez demain pour lancer la carte de votre commune.')).toBeVisible();
    await expect(page.getByText('nous vous envoyons son lien')).toHaveCount(0);
    await expect(page.getByLabel('Votre adresse e-mail, pour que nous puissions vous écrire')).toBeVisible();
  });

  /* Non-régression : la commune suivante héritait des libellés de la précédente */
  test('0.34.7 - la commune suivante retrouve un écran neuf', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, { type: 'notice', message: 'Deux projets seulement.' }, SANS_PROJET);
    await page.getByRole('button', { name: 'Essayer une autre commune' }).click();
    await expect(champ(page)).toBeVisible();
    await lancer(page);
    await expect(page.getByText('Deux projets seulement.')).toHaveCount(0);
    await envoyer(page, DONE);
    await expect(titreDeFin(page)).toHaveText('La carte d’Oyonnax est prête');
    await expect(page.getByRole('button', { name: 'Ouvrir la carte' })).toBeVisible();
  });
});

/**
 * Une commune déjà générée se reconstruit sous les yeux du visiteur avant
 * l'écran de fin. Le rendu WebGL est coupé : la main de cartes, le bouton
 * pour passer et l'enchaînement ne dépendent pas de la carte.
 *
 * Section : 0.89 - Rejeu d'un espace déjà prêt
 */
test.describe('Démo salon - rejeu d\'un espace déjà prêt', () => {
  const PROJETS = ['Ferme communale à Rostevel', 'Nouvelle cuisine municipale', 'Travaux à Athéna'];
  const REJEU = {
    type: 'replay', color: '#4d8ec1', logo: null,
    items: PROJETS.map((title, i) => ({ title, lat: 46.25 + i * 0.004, lng: 5.65 + i * 0.006, geometry: null, cover: null })),
  };
  const EXISTANT = { type: 'done', url: '/ville/essai-oyonnax/carte', ville: 'essai-oyonnax', communeNom: 'Oyonnax', communeInsee: '01283', existing: true };

  test('0.89.1 - les projets de l\'espace existant se rejouent avant l\'écran de fin', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, REJEU, EXISTANT);
    await expect(page.getByRole('button', { name: 'Passer l’animation' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Projets repérés' }).getByRole('listitem').first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('banner', { name: 'Construction de la carte' })).toContainText('Localisation des projets', { timeout: 10000 });
    // Sans geste, l'écran de fin arrive seul
    await expect(titreDeFin(page)).toHaveText('La carte d’Oyonnax est prête', { timeout: 25000 });
    await expect(page.getByText('Cette carte avait déjà été construite : la voici.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Passer l’animation' })).toHaveCount(0);
  });

  test('0.89.2 - le visiteur pressé passe directement à l\'écran de fin', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, REJEU, EXISTANT);
    await page.getByRole('button', { name: 'Passer l’animation' }).click();
    await expect(titreDeFin(page)).toBeVisible();
    // Les étapes programmées du rejeu ne reviennent pas troubler l'écran de fin
    await page.waitForTimeout(3000);
    await expect(titreDeFin(page)).toBeVisible();
    await expect(page.getByRole('banner', { name: 'Construction de la carte' })).toHaveCount(0);
  });

  test('0.89.3 - sans liste de projets, un espace existant ouvre l\'écran de fin', async ({ page }) => {
    await preparer(page);
    await lancer(page, page);
    await envoyer(page, EXISTANT);
    await expect(titreDeFin(page)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Passer l’animation' })).toHaveCount(0);
  });

  // Avec la scène et ses mouvements : le survol final des projets, qui lance
  // ses propres vols de caméra, rend bien la main à l'écran de fin
  test.describe('avec la scène de carte', () => {
    test.use({ contextOptions: { reducedMotion: 'no-preference' } });

    test('0.89.4 - le survol de la scène se termine sur l\'écran de fin', async ({ page }) => {
      test.setTimeout(120000);
      await preparer(page, { webgl: true });
      await page.goto('/demo/', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene', 'prete', { timeout: 30000 });
      await lancer(page);
      await envoyer(page, REJEU, EXISTANT);
      // Les projets se posent sur la scène, puis la caméra survole les plus parlants
      await expect(page.locator('.scene-punaise').first()).toBeAttached({ timeout: 20000 });
      await expect(page.getByRole('banner', { name: 'Construction de la carte' })).toContainText('Survol des projets', { timeout: 40000 });
      await expect(titreDeFin(page)).toHaveText('La carte d’Oyonnax est prête', { timeout: 40000 });
    });
  });
});

/**
 * Le clair est le défaut de l'écran ; le sombre est la commande de qui tient
 * le stand, retenue par écran sous sa propre clé (`demo-theme`).
 *
 * Section : 0.35 - Thème d'affichage
 */
test.describe('Démo salon - thème d\'affichage', () => {
  test('0.35.1 - l\'écran s\'ouvre en clair, même sur un système en sombre', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/demo/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('button', { name: 'Passer en thème sombre' })).toBeVisible();
  });

  test('0.35.2 - l\'interrupteur bascule en sombre et le choix survit au rechargement', async ({ page }) => {
    await page.goto('/demo/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Passer en thème sombre' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.getItem('demo-theme'))).toBe('dark');
    // Le thème du reste du site n'est pas touché
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'Passer en thème clair' }).click();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});

/**
 * La marque coiffe l'accueil, seul repère de l'écran ; elle cède le haut de
 * l'écran au bandeau dès la génération lancée. Sur le stand, elle ne mène
 * nulle part : on ne quitte pas l'écran par son logo.
 *
 * Section : 0.36 - Bandeau de marque
 */
test.describe('Démo salon - marque', () => {
  test('0.36.1 - la marque coiffe l\'accueil et s\'efface pendant la génération', async ({ page }) => {
    await preparer(page);
    await page.goto('/demo/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('link', { name: 'Open Projets' })).toHaveAttribute('href', '/');
    await lancer(page);
    await expect(page.getByRole('link', { name: 'Open Projets' })).toHaveCount(0);
  });

  test('0.36.2 - sur le stand, la marque n\'est pas un lien', async ({ page }) => {
    await page.goto('/demo/?kiosk=1', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Open Projets', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open Projets' })).toHaveCount(0);
  });
});

/**
 * Confié par l'écran des communes du stand (/cartes/?kiosk=1), l'écran reçoit
 * une adresse de retour : revenir à l'accueil du stand, c'est y retourner, et
 * la carte générée s'y ouvre. Une adresse hors du site est ignorée.
 *
 * Section : 0.37 - Retour vers la page des cartes
 */
test.describe('Démo salon - retour vers la page des cartes', () => {
  const RETOUR = '/cartes/?kiosk=1';
  const AVEC_RETOUR = `/demo/?kiosk=1&retour=${encodeURIComponent(RETOUR)}`;

  // La page des cartes est remplacée par une coquille : seul le retour compte ici
  const coquilleCartes = (page) => page.route((url) => url.pathname === '/cartes/', (route) => route.fulfill({
    status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><html lang="fr"><body><h1>Les cartes</h1></body></html>',
  }));

  test('0.37.1 - « Découvrir la carte » ouvre la carte dans la page des cartes', async ({ page }) => {
    await preparer(page);
    await coquilleCartes(page);
    await lancer(page, page, AVEC_RETOUR);
    await envoyer(page, DONE);
    await adresse(page).fill('vazy');
    await page.getByRole('button', { name: 'Ouvrir la carte' }).click();
    const lien = page.getByRole('link', { name: 'Découvrir la carte' });
    await expect(lien).toHaveAttribute('href', '/cartes/?kiosk=1&ouvrir=essai-oyonnax&nom=Oyonnax');
    await expect(lien).not.toHaveAttribute('target', '_blank');
    // Le QR code mène à la carte elle-même, pas à la page du stand
    await expect(page.getByRole('img', { name: /QR code/ })).toHaveAttribute('src', /essai-oyonnax%2Fcarte/);
    // Sur le stand, l'écran revient à l'accueil au lieu d'emporter le visiteur
    await expect(page.getByText(/L’écran revient à l’accueil dans \d+ s\./)).toBeVisible();
  });

  test('0.37.2 - « Essayer une autre commune » rend l\'écran à la page des cartes', async ({ page }) => {
    await preparer(page);
    await coquilleCartes(page);
    await lancer(page, page, AVEC_RETOUR);
    await envoyer(page, SANS_PROJET);
    await page.getByRole('button', { name: 'Essayer une autre commune' }).click();
    await page.waitForURL(/\/cartes\/\?kiosk=1$/);
  });

  test('0.37.3 - une adresse de retour hors du site est ignorée', async ({ page }) => {
    await preparer(page);
    for (const piege of ['https://exemple.invalid/piege', '//exemple.invalid/piege']) {
      await page.goto(`/demo/?kiosk=1&retour=${encodeURIComponent(piege)}`, { waitUntil: 'domcontentloaded' });
      await expect(champ(page)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Revenir aux cartes' })).toHaveCount(0);
    }
    await lancer(page);
    await envoyer(page, SANS_PROJET);
    await page.getByRole('button', { name: 'Essayer une autre commune' }).click();
    await expect(champ(page)).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/demo/');
  });

  /**
   * Ouvert EN COUCHE par la page des cartes (une iframe par-dessus elle, pour
   * que la tablette reste en plein écran), l'écran ne navigue pas : il prévient
   * la page par message, et c'est elle qui referme la couche et ouvre la carte.
   */
  test('0.37.5 - ouvert en couche, l\'écran prévient la page des cartes au lieu de naviguer', async ({ page }) => {
    await preparer(page);
    await page.route((url) => url.pathname === '/stand-coquille/', (route) => route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><html lang="fr"><body><h1>Le stand</h1>
        <iframe id="cadre" src="${AVEC_RETOUR}" style="width:1000px;height:700px"></iframe>
        <script>window.__recus = []; window.addEventListener('message', (e) => { window.__recus.push({ origine: e.origin, data: e.data }); });</script>
        </body></html>`,
    }));
    await page.goto('/stand-coquille/', { waitUntil: 'domcontentloaded' });
    const cadre = page.frameLocator('#cadre');
    await expect(champ(cadre)).toBeVisible({ timeout: 30000 });
    const frame = page.frames().find((f) => f.url().includes('/demo/'));
    await lancer(frame);
    await envoyer(frame, DONE);
    await adresse(cadre).fill('vazy');
    await cadre.getByRole('button', { name: 'Ouvrir la carte' }).click();
    await cadre.getByRole('link', { name: 'Découvrir la carte' }).click();
    await expect.poll(() => page.evaluate(() => window.__recus.length)).toBe(1);
    const recus = await page.evaluate(() => window.__recus);
    expect(recus[0].origine).toBe(new URL(page.url()).origin);
    expect(recus[0].data).toEqual({ type: 'cartes:retour', ouvrir: 'essai-oyonnax', nom: 'Oyonnax' });
    // L'écran n'a pas bougé : la page des cartes décide seule de la suite
    expect(new URL(frame.url()).pathname).toBe('/demo/');

    // Une autre commune : même chose, sans carte à ouvrir
    await cadre.getByRole('button', { name: 'Essayer une autre commune' }).click();
    await expect.poll(() => page.evaluate(() => window.__recus.length)).toBe(2);
    expect((await page.evaluate(() => window.__recus))[1].data).toEqual({ type: 'cartes:retour' });
  });

  test('0.37.4 - sans geste pendant une minute, l\'accueil rend la main', async ({ page }) => {
    await preparer(page);
    await page.clock.install();
    await coquilleCartes(page);
    await page.goto(AVEC_RETOUR, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', { name: 'Revenir aux cartes' })).toBeVisible();
    await page.clock.runFor(61000);
    await page.waitForURL(/\/cartes\/\?kiosk=1$/);
  });
});
