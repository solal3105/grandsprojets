// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, simulerAdministration, ecrits, messages } from './fixtures/administration-simulee.js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../netlify/lib/supabase-public.mjs';

/**
 * 20.14 - Administration en Vue : la session pendant le travail
 *
 * Une session qui se ferme pendant une saisie, la déconnexion quand le
 * serveur ne répond pas, le jeton renouvelé avant d'appeler une fonction
 * serveur, ce que disent ces appels quand ils échouent, l'espace qu'un lien
 * demande, et un compte qui n'a plus d'espace (le compte illisible : 20.1.13). Sur la base
 * simulée (tests/fixtures/administration-simulee.js), où le compte `moi`
 * travaille sur Ville exemple avec le jeton `jeton-factice`.
 */

const CORS = { 'access-control-allow-origin': '*', 'access-control-expose-headers': '*' };
const nom = (page) => page.getByLabel('Nom de l\'espace');
const enregistrer = (page) => page.getByRole('button', { name: 'Enregistrer les modifications' }).click();
const avisSession = (page) => page.getByRole('alert').filter({ hasText: 'Votre session s\'est fermée' });
const choixEspace = (page) => page.getByRole('button', { name: /^Espace / });

/** Une session du compte `moi`, comme Supabase Auth la rend. */
const sessionDuCompte = (jeton) => ({
  access_token: jeton, refresh_token: `renouvellement-${jeton}`, token_type: 'bearer',
  expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id: 'moi', email: 'agent@ville-exemple.fr', aud: 'authenticated', role: 'authenticated' },
});

/**
 * Le jeton expiré, et son renouvellement refusé (session révoquée, ou fermée
 * ailleurs) : supabase-js retire la session, comme à la première requête qui
 * suit. Un jeton encore valable, lui, serait gardé jusqu'à son expiration.
 */
async function fermerLaSession(page) {
  await page.route('**/auth/v1/token**', (route) => route.fulfill({
    status: 400, contentType: 'application/json', headers: CORS,
    body: '{"code":400,"error_code":"refresh_token_not_found","msg":"Invalid Refresh Token: Refresh Token Not Found"}',
  }));
  await page.evaluate(async () => {
    await window.__supabaseClient.auth.stopAutoRefresh();
    const s = JSON.parse(localStorage.getItem('grandsprojets-auth'));
    localStorage.setItem('grandsprojets-auth', JSON.stringify({ ...s, expires_at: Math.floor(Date.now() / 1000) - 60 }));
    await window.__supabaseClient.auth.getSession();
  });
}

/** Comme la vraie base : une écriture partie avec la clé publique, sans session, ne touche aucune ligne. */
const refuserSansSession = (page, table) => page.route(`${SUPABASE_URL}/rest/v1/${table}**`, (route) => {
  const d = route.request();
  if (d.method() !== 'PATCH' || d.headers().authorization !== `Bearer ${SUPABASE_ANON_KEY}`) return route.fallback();
  return route.fulfill({ status: 406, contentType: 'application/json', headers: CORS, body: '{"code":"PGRST116","details":"The result contains 0 rows","hint":null,"message":"JSON object requested, multiple (or no) rows returned"}' });
});

/** La page de connexion, réduite à son adresse ; `gardee` dit la session restée dans le navigateur au moment d'y aller. */
async function connexionSimulee(page) {
  const etat = { gardee: undefined };
  await page.route('**/login/**', async (route) => {
    const { origins } = await page.context().storageState();
    etat.gardee = origins.flatMap((o) => o.localStorage).find((e) => e.name === 'grandsprojets-auth')?.value ?? null;
    return route.fulfill({ contentType: 'text/html', body: '<p>Connexion</p>' });
  });
  return etat;
}

/** Ouvre la fiche du signalement en cours (SIG-2597) et demande sa publication, jusqu'à la confirmation. */
async function publierLeSignalement(page) {
  await page.locator('#ptadm-publish').click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Publier' }).click();
}
async function ouvrirSignalementEnCours(page) {
  await ouvrirAdministration(page, '/admin/participer/');
  await page.locator('[data-tab="en-cours"]').click();
  await page.locator('#pt-list-body [role="listitem"]').filter({ hasText: 'SIG-2597' }).getByRole('button').first().click();
  await expect(page.locator('#ptadm-publish')).toBeVisible();
}

test.describe('20.14 - Session de l\'administration', () => {

  /**
   * Vague 2 (compte, n° 6 ; réseau, n° 9) : la session fermée pendant une
   * saisie renvoyait à la connexion, la saisie perdue sans un mot ; écrire
   * sans session se disait comme un refus des droits du compte.
   */
  test('20.14.1 - Session fermée pendant une saisie : la saisie reste, l\'écriture dit la session, la reconnexion ailleurs la reprend', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await refuserSansSession(page, 'city_branding');
    await nom(page).fill('Ville modèle');
    await fermerLaSession(page);

    await expect(avisSession(page)).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/admin/structure/');
    await expect(nom(page)).toHaveValue('Ville modèle');
    await expect(avisSession(page).getByRole('link', { name: 'Me reconnecter dans un nouvel onglet' }))
      .toHaveAttribute('href', '/login/?redirect=%2Fadmin%2Fstructure%2F&raison=session');

    await enregistrer(page);
    await expect(messages(page).filter({ hasText: 'La structure n\'a pas été enregistrée : votre session a expiré. Reconnectez-vous, puis réessayez' })).toBeVisible();
    await expect(messages(page).filter({ hasText: 'droit' })).toHaveCount(0);

    // Reconnecté dans un autre onglet : supabase-js y écrit la session et l'annonce aux autres onglets
    const autre = await page.context().newPage();
    await autre.goto('/robots.txt');
    await autre.evaluate((s) => {
      localStorage.setItem('grandsprojets-auth', JSON.stringify(s));
      new BroadcastChannel('grandsprojets-auth').postMessage({ event: 'SIGNED_IN', session: s });
    }, sessionDuCompte('jeton-rouvert'));
    await expect(avisSession(page)).toHaveCount(0);
    await expect(messages(page).filter({ hasText: 'Votre session est rouverte : vous pouvez enregistrer.' })).toBeVisible();

    await enregistrer(page);
    await expect(messages(page).filter({ hasText: 'Structure enregistrée.' })).toBeVisible();
    expect((await ecrits(page, 'update', 'city_branding')).at(-1)[3]).toEqual({ brand_name: 'Ville modèle' });
  });

  test('20.14.2 - Session fermée sans rien à enregistrer : la connexion, qui ramènera à la page', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await connexionSimulee(page);
    await fermerLaSession(page);
    await page.waitForURL((u) => u.pathname === '/login/');
    const adresse = new URL(page.url());
    expect(adresse.searchParams.get('redirect')).toBe('/admin/structure/');
    expect(adresse.searchParams.get('raison')).toBe('session');
  });

  /** Vague 2 (compte, n° 4 et 5) : un serveur muet laissait la session ouverte sur le poste partagé. */
  test('20.14.3 - Se déconnecter quand le serveur ne répond pas : la session quitte l\'appareil, la connexion le dit', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/');
    await page.route('**/auth/v1/logout**', (route) => route.abort('internetdisconnected'));
    const connexion = await connexionSimulee(page);
    await page.getByRole('button', { name: 'Mon compte' }).click();
    await page.getByRole('menuitem', { name: 'Se déconnecter' }).click();
    await page.waitForURL((u) => u.pathname === '/login/');
    expect(new URL(page.url()).search).toBe('?raison=appareil');
    expect(connexion.gardee).toBeNull();
  });

  /** Vague 2 (réseau, n° 12) : un jeton périmé (téléphone sorti de veille) partait tel quel vers la fonction serveur. */
  test('20.14.4 - Le jeton périmé est renouvelé avant d\'appeler une fonction serveur', async ({ page }) => {
    await ouvrirSignalementEnCours(page);
    await page.route('**/auth/v1/token**', (route) => route.fulfill({ contentType: 'application/json', headers: CORS, body: JSON.stringify(sessionDuCompte('jeton-neuf')) }));
    const jetons = [];
    await page.route('**/api/participer/update', (route) => { jetons.push(route.request().headers().authorization); return route.fallback(); });
    // Les minuteries arrêtées pendant la veille, le jeton gardé a expiré
    await page.evaluate(async () => {
      await window.__supabaseClient.auth.stopAutoRefresh();
      const s = JSON.parse(localStorage.getItem('grandsprojets-auth'));
      localStorage.setItem('grandsprojets-auth', JSON.stringify({ ...s, expires_at: Math.floor(Date.now() / 1000) - 60 }));
    });
    await publierLeSignalement(page);
    await expect(messages(page).filter({ hasText: 'Signalement SIG-2597 publié sur la carte.' })).toBeVisible();
    expect(jetons).toEqual(['Bearer jeton-neuf']);
  });

  /** Vague 2 (réseau, n° 4 et 13) : une coupure se lisait « Failed to fetch », un refus sans message « Erreur 502 ». */
  test('20.14.5 - Une fonction serveur coupée, en panne ou qui refuse : chaque cas a sa phrase', async ({ page }) => {
    await ouvrirSignalementEnCours(page);
    const issues = [
      [(route) => route.abort('internetdisconnected'), 'Le signalement SIG-2597 n\'a pas changé : le serveur ne répond pas. Vérifiez votre connexion, puis réessayez'],
      [(route) => route.fulfill({ status: 502, contentType: 'text/html', body: '<h1>Bad gateway</h1>' }), 'Le signalement SIG-2597 n\'a pas changé : le serveur n\'a pas pu traiter la demande. Réessayez dans quelques instants'],
      [(route) => route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"Non authentifié"}' }), 'Le signalement SIG-2597 n\'a pas changé : votre session a expiré. Reconnectez-vous, puis réessayez'],
      [(route) => route.fulfill({ status: 403, contentType: 'application/json', body: '{"error":"Ce signalement n\'appartient pas à cet espace."}' }), 'Le signalement SIG-2597 n\'a pas changé : Ce signalement n\'appartient pas à cet espace.'],
    ];
    for (const [reponse, phrase] of issues) {
      await page.unroute('**/api/participer/update');
      await page.route('**/api/participer/update', reponse);
      await publierLeSignalement(page);
      await expect(messages(page).filter({ hasText: phrase })).toBeVisible();
    }
  });

  /** Vague 2 (compte, n° 7) : le lien de l'avis d'un nouveau signalement ouvrait l'espace gardé, pas celui du signalement. */
  test('20.14.6 - Le lien d\'un avis ouvre l\'espace qu\'il nomme, si le compte y a accès, puis quitte l\'adresse', async ({ page, context }) => {
    await ouvrirAdministration(page, '/admin/participer/?espace=besancon', { role: 'global' });
    await expect(choixEspace(page)).toHaveAttribute('aria-label', /^Espace Besançon/);
    expect(new URL(page.url()).search).toBe('');

    const invite = await context.newPage();
    await ouvrirAdministration(invite, '/admin/participer/?espace=besancon', { role: 'admin' });
    await expect(choixEspace(invite)).toHaveAttribute('aria-label', /^Espace Ville exemple/);
    expect(new URL(invite.url()).search).toBe('');
  });

  /** Vague 2 (compte, n° 11) : un compte retiré de son dernier espace restait devant une administration vide, sans issue. */
  test('20.14.7 - Un compte sans espace : l\'écran dit quoi faire et offre de se déconnecter', async ({ page }) => {
    await simulerAdministration(page);
    await page.route(`${SUPABASE_URL}/rest/v1/profiles**`, (route) => (route.request().method() === 'GET'
      ? route.fulfill({ contentType: 'application/json', headers: CORS, body: '{"role":"admin","ville":[]}' })
      : route.fallback()));
    await page.goto('/admin/');
    const ecran = page.locator('#adm-splash');
    await expect(ecran).toContainText('Votre compte n\'a accès à aucun espace pour le moment.');
    await expect(ecran.getByRole('link', { name: 'Se déconnecter' })).toHaveAttribute('href', '/logout/');
    await expect(ecran.getByRole('link', { name: 'Réessayer' })).toHaveCount(0);
  });
});
