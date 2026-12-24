// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import { demanderLienConnexion, composerMessageConnexion } from '../netlify/functions/lib/lien-connexion.mjs';
import { lienDeConnexion } from '../netlify/functions/lib/inviter.mjs';
import lienConnexion from '../netlify/functions/lien-connexion.mjs';
import { EQUIPE } from '../netlify/functions/lib/mail.mjs';
import { SUPABASE_URL } from '../netlify/lib/supabase-public.mjs';

/**
 * Liens de connexion qui résistent aux antivirus de messagerie.
 *
 * Bug d'origine (constaté le 17 novembre 2026, Grenoble Alpes Métropole) :
 * l'antivirus de la messagerie visite chaque lien reçu quelques secondes après
 * l'arrivée du mail. Le lien de Supabase ouvrait la session dès cette visite,
 * une seule fois : l'antivirus le consommait, et l'agent tombait sur « lien
 * expiré » à chaque essai. Personne à Grenoble n'a jamais pu se connecter.
 *
 * Désormais le lien mène à /login/ avec le jeton, et la session ne s'ouvre
 * qu'au clic sur « Me connecter ». Les tests 0.98.5 et 0.98.6 jouent la visite
 * d'un antivirus : la page s'affiche, rien n'est échangé.
 *
 * Section : 0.98 - Lien de connexion
 */

const ORIGINE = 'https://openprojets.com';

/** Services en doublure : comptes par adresse, journal des gestes. */
function services({ comptes = {}, reservation = 'reserved', panneJeton = null, envoi = { status: 'envoye' } } = {}) {
  const gestes = [];
  const envois = [];
  return {
    gestes,
    envois,
    s: {
      async reserver(email) { gestes.push(['reserver', email]); return reservation; },
      async trouverCompte(email) { gestes.push(['trouver', email]); return comptes[email] || null; },
      async fabriquerJeton(email, type) {
        gestes.push(['jeton', email, type]);
        if (panneJeton) throw new Error(panneJeton);
        return { jeton: 'h9', type };
      },
      async envoyer(m) { envois.push(m); return envoi; },
    },
  };
}

test.describe('0.98 - Lien de connexion', () => {

  test('0.98.1 - Le lien mène à notre page avec le jeton, jamais à Supabase', async () => {
    expect(lienDeConnexion('https://openprojets.com/login/', { jeton: 'abc', type: 'magiclink' }))
      .toBe('https://openprojets.com/login/?type=magiclink&token_hash=abc');
    // Une adresse de retour qui porterait déjà une requête est nettoyée
    expect(lienDeConnexion('http://localhost:3001/login/?x=1#y', { jeton: 'a b', type: 'invite' }))
      .toBe('http://localhost:3001/login/?type=invite&token_hash=a+b');
    expect(() => lienDeConnexion('https://openprojets.com/login/', { jeton: '', type: 'invite' })).toThrow();
    expect(() => lienDeConnexion('https://openprojets.com/login/', { jeton: 'a', type: 'recovery' })).toThrow();
  });

  test('0.98.2 - Compte confirmé : un jeton de connexion, un message, le lien vers /login/', async () => {
    const { s, gestes, envois } = services({ comptes: { 'agent@metropole.fr': { confirme: true } } });
    const r = await demanderLienConnexion({ email: ' Agent@Metropole.fr ', origine: ORIGINE }, s);
    expect(r).toEqual({ issue: 'envoye' });
    // La réservation passe avant la recherche du compte
    expect(gestes.map((g) => g[0])).toEqual(['reserver', 'trouver', 'jeton']);
    expect(gestes).toContainEqual(['jeton', 'agent@metropole.fr', 'magiclink']);
    expect(envois).toHaveLength(1);
    expect(envois[0].a).toBe('agent@metropole.fr');
    expect(envois[0].texte).toContain('https://openprojets.com/login/?type=magiclink&token_hash=h9');
    expect(envois[0].html).toContain('href="https://openprojets.com/login/?type=magiclink&amp;token_hash=h9"');
    expect(envois[0].texte).not.toContain('supabase.co');
    expect(envois[0].texte).toContain('« Me connecter »');
  });

  test('0.98.3 - Compte jamais confirmé : un jeton d\'invitation', async () => {
    const { s, gestes } = services({ comptes: { 'a@b.fr': { confirme: false } } });
    expect(await demanderLienConnexion({ email: 'a@b.fr', origine: ORIGINE }, s)).toEqual({ issue: 'envoye' });
    expect(gestes).toContainEqual(['jeton', 'a@b.fr', 'invite']);
  });

  test('0.98.4 - Adresse inconnue, plafond, panne : rien ne part, l\'issue le dit', async () => {
    let t = services();
    expect(await demanderLienConnexion({ email: 'inconnu@x.fr', origine: ORIGINE }, t.s)).toEqual({ issue: 'inconnu' });
    expect(t.envois).toHaveLength(0);

    for (const reservation of ['recipient', 'ip', 'total']) {
      t = services({ comptes: { 'a@b.fr': { confirme: true } }, reservation });
      expect(await demanderLienConnexion({ email: 'a@b.fr', origine: ORIGINE }, t.s)).toEqual({ issue: 'plafond' });
      // Au plafond, on ne cherche même pas le compte
      expect(t.gestes.map((g) => g[0])).toEqual(['reserver']);
    }

    // Base des plafonds injoignable : le lien part quand même
    t = services({ comptes: { 'a@b.fr': { confirme: true } }, reservation: 'unavailable' });
    expect((await demanderLienConnexion({ email: 'a@b.fr', origine: ORIGINE }, t.s)).issue).toBe('envoye');

    t = services({ comptes: { 'a@b.fr': { confirme: true } }, panneJeton: 'boom' });
    expect((await demanderLienConnexion({ email: 'a@b.fr', origine: ORIGINE }, t.s)).issue).toBe('echec');
    expect(t.envois).toHaveLength(0);

    t = services({ comptes: { 'a@b.fr': { confirme: true } }, envoi: { status: 'non_configure' } });
    expect((await demanderLienConnexion({ email: 'a@b.fr', origine: ORIGINE }, t.s)).issue).toBe('echec');

    t = services();
    expect(await demanderLienConnexion({ email: 'pas-une-adresse', origine: ORIGINE }, t.s)).toEqual({ issue: 'invalide' });
    expect(t.gestes).toHaveLength(0);

    // Un domaine qui n'est pas le nôtre ne peut pas détourner le lien
    t = services({ comptes: { 'a@b.fr': { confirme: true } } });
    await demanderLienConnexion({ email: 'a@b.fr', origine: 'https://site-piege.fr' }, t.s);
    expect(t.envois[0].texte).toContain('https://openprojets.com/login/?type=magiclink&token_hash=');

    // Le déploiement qui sert la fonction ramène chez lui (aperçu d'une PR),
    // jamais vers une origine qui n'est pas lui
    const apercu = 'https://deploy-preview-33--grandsprojets.netlify.app';
    t = services({ comptes: { 'a@b.fr': { confirme: true } } });
    await demanderLienConnexion({ email: 'a@b.fr', origine: apercu, site: `${apercu}/api/lien-connexion` }, t.s);
    expect(t.envois[0].texte).toContain(`${apercu}/login/?type=magiclink&token_hash=`);
    t = services({ comptes: { 'a@b.fr': { confirme: true } } });
    await demanderLienConnexion({ email: 'a@b.fr', origine: 'https://site-piege.fr', site: `${apercu}/api/lien-connexion` }, t.s);
    expect(t.envois[0].texte).toContain('https://openprojets.com/login/?type=magiclink&token_hash=');
    t = services({ comptes: { 'a@b.fr': { confirme: true } } });
    await demanderLienConnexion({ email: 'a@b.fr', origine: apercu, site: 'https://openprojets.com/api/lien-connexion' }, t.s);
    expect(t.envois[0].texte).toContain('https://openprojets.com/login/?type=magiclink&token_hash=');

    const m = composerMessageConnexion({ lien: 'https://openprojets.com/login/?type=magiclink&token_hash=x', connexion: 'https://openprojets.com/login/' });
    expect(m.texte + m.html + m.objet).not.toMatch(/[–—―]/);
  });

  /** Compte les échanges de jeton envoyés à Supabase, et répond à leur place. */
  async function surveillerVerify(page, reponse) {
    const appels = [];
    await page.route(/\/auth\/v1\/verify/, async (route) => {
      appels.push(route.request().postDataJSON?.() || {});
      await route.fulfill(reponse);
    });
    return appels;
  }

  const ME_CONNECTER = { name: 'Me connecter' };
  const champ = (page) => page.getByLabel('Adresse e-mail');

  test('0.98.5 - Non-régression du 17/11 : visiter le lien n\'échange pas le jeton', async ({ page }) => {
    const appels = await surveillerVerify(page, { status: 403, contentType: 'application/json', body: '{"code":403,"error_code":"otp_expired","msg":"Email link is invalid or has expired"}' });
    // La visite d'un antivirus : la page se charge, scripts compris, sans clic
    await page.goto('/login/?type=magiclink&token_hash=h-antivirus', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', ME_CONNECTER)).toBeVisible({ timeout: 15000 });
    await expect(champ(page)).toHaveCount(0);
    await page.waitForTimeout(1500);
    expect(appels).toHaveLength(0);
  });

  test('0.98.6 - Le clic sur « Me connecter » échange le jeton, une seule fois', async ({ page }) => {
    const appels = await surveillerVerify(page, { status: 403, contentType: 'application/json', body: '{"code":403,"error_code":"otp_expired","msg":"Email link is invalid or has expired"}' });
    await page.goto('/login/?type=invite&token_hash=h-agent', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', ME_CONNECTER).click();
    await expect(page.getByRole('alert')).toContainText('déjà servi ou a expiré');
    expect(appels).toHaveLength(1);
    expect(appels[0]).toMatchObject({ token_hash: 'h-agent', type: 'invite' });
    // Le jeton quitte l'adresse, le formulaire revient pour en demander un autre
    expect(new URL(page.url()).search).toBe('');
    await expect(champ(page)).toBeVisible();
    await expect(page.getByRole('button', ME_CONNECTER)).toHaveCount(0);
  });

  /** Vague 2 (compte, n° 12) : un lien coupé par la messagerie ouvrait le formulaire sans un mot. */
  test('0.98.7 - Un lien coupé ou d\'un type inconnu : la page dit qu\'il est incomplet, sans rien échanger', async ({ page }) => {
    const appels = await surveillerVerify(page, { status: 500 });
    for (const adresse of ['/login/?token_hash=x&type=recovery', '/login/?token_hash=0123abcd', '/login/?token_hash=0123abcd&ty']) {
      await page.goto(adresse, { waitUntil: 'domcontentloaded' });
      await expect(champ(page)).toBeVisible({ timeout: 15000 });
      await expect(page.getByRole('alert')).toContainText('Ce lien est incomplet');
      await expect(page.getByRole('button', ME_CONNECTER)).toHaveCount(0);
    }
    expect(appels).toHaveLength(0);
  });

  test('0.98.8 - Demander un lien passe par notre fonction, chaque issue a sa phrase', async ({ page }) => {
    let issue = 'envoye';
    const corps = [];
    await page.route('**/api/lien-connexion', async (route) => {
      corps.push(route.request().postDataJSON());
      const statut = { envoye: 200, inconnu: 404, plafond: 429, echec: 502 }[issue];
      await route.fulfill({ status: statut, contentType: 'application/json', body: JSON.stringify({ issue }) });
    });
    let otp = 0;
    await page.route(/\/auth\/v1\/otp/, (route) => { otp += 1; return route.abort(); });

    const erreurs = {
      inconnu: 'Aucun compte ne porte cette adresse',
      plafond: 'Trop de liens demandés',
      echec: "Le lien n'a pas pu partir",
    };
    for (const [cas, phrase] of Object.entries(erreurs)) {
      issue = cas;
      await page.goto('/login/', { waitUntil: 'domcontentloaded' });
      await champ(page).fill('agent@metropole.fr');
      await page.getByRole('button', { name: 'Recevoir un lien de connexion' }).click();
      await expect(page.getByRole('alert')).toContainText(phrase);
      await expect(champ(page)).toHaveAttribute('aria-invalid', 'true');
    }
    issue = 'envoye';
    await page.goto('/login/', { waitUntil: 'domcontentloaded' });
    await champ(page).fill(' agent@metropole.fr ');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Vérifiez votre boîte mail' })).toBeVisible();
    await expect(page.getByText('agent@metropole.fr', { exact: true })).toBeVisible();
    await expect(page.getByText('cliquez sur « Me connecter »')).toBeVisible();
    expect(corps.every((c) => c.email === 'agent@metropole.fr')).toBe(true);
    // Supabase n'envoie plus rien lui-même
    expect(otp).toBe(0);
  });

  test('0.98.9 - Une adresse mal formée ne part pas, la page dit quoi saisir', async ({ page }) => {
    let appels = 0;
    await page.route('**/api/lien-connexion', (route) => { appels += 1; return route.abort(); });
    await page.goto('/login/', { waitUntil: 'domcontentloaded' });
    await champ(page).fill('agent.metropole.fr');
    await page.getByRole('button', { name: 'Recevoir un lien de connexion' }).click();
    await expect(page.getByRole('alert')).toContainText('Saisissez une adresse e-mail valide');
    await expect(champ(page)).toBeFocused();
    expect(appels).toBe(0);
  });

  test('0.98.10 - Lien parti : le renvoi attend trente secondes', async ({ page }) => {
    // Une horloge d'essai qui avance d'elle-même (les animations en ont besoin), et qu'on fait sauter
    await page.clock.install();
    await page.clock.resume();
    let appels = 0;
    await page.route('**/api/lien-connexion', (route) => {
      appels += 1;
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"issue":"envoye"}' });
    });
    await page.goto('/login/', { waitUntil: 'domcontentloaded' });
    await champ(page).fill('agent@metropole.fr');
    await page.getByRole('button', { name: 'Recevoir un lien de connexion' }).click();
    const renvoyer = page.getByRole('button', { name: /Renvoyer le lien/ });
    await expect(renvoyer).toBeDisabled();
    await expect(renvoyer).toContainText(/dans (30|29) s/);
    await page.clock.runFor(31000);
    await expect(renvoyer).toBeEnabled();
    await renvoyer.click();
    await expect(page.getByText('Un nouveau lien vient de partir.')).toBeVisible();
    expect(appels).toBe(2);
  });

  test('0.98.12 - Lien parti : « Changer d\'adresse » ramène au formulaire, l\'adresse saisie gardée', async ({ page }) => {
    await page.route('**/api/lien-connexion', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"issue":"envoye"}' }));
    await page.goto('/login/', { waitUntil: 'domcontentloaded' });
    await champ(page).fill('agent@metropole.fr');
    await page.getByRole('button', { name: 'Recevoir un lien de connexion' }).click();
    await page.getByRole('button', { name: "Changer d'adresse" }).click();
    await expect(champ(page)).toHaveValue('agent@metropole.fr');
  });

  test('0.98.25 - RÉGRESSION : animations jouées, le lien parti donne le focus à « Vérifiez votre boîte mail », et « Changer d\'adresse » au champ', async ({ page }) => {
    await page.route('**/api/lien-connexion', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"issue":"envoye"}' }));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    // Un appareil plus lent que la durée devinée de l'ancien code : les animations à mi-vitesse
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.5 });
    await page.goto('/login/', { waitUntil: 'domcontentloaded' });
    await champ(page).fill('agent@metropole.fr');
    await page.keyboard.press('Enter');
    // Le nouveau titre n'existe qu'une fois l'ancien moment sorti : le focus l'attend, quel que soit le temps
    await expect(page.getByRole('heading', { name: 'Vérifiez votre boîte mail' })).toBeFocused();
    await page.getByRole('button', { name: "Changer d'adresse" }).click();
    await expect(champ(page)).toBeFocused();
    // Sa saisie est choisie : ce qu'on tape la remplace
    await page.keyboard.type('elise@metropole.fr');
    await expect(champ(page)).toHaveValue('elise@metropole.fr');
  });

  test('0.98.11 - Retour d\'un lien périmé de Supabase : la page le dit', async ({ page }) => {
    await page.goto('/login/#error=access_denied&error_code=otp_expired', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('alert')).toContainText('Ce lien a expiré');
  });

  /** Une session déjà gardée dans ce navigateur, là où le client la cherche. */
  const sessionDe = (email, jeton = `jeton-${email}`) => ({
    access_token: jeton, refresh_token: `renouvellement-${email}`, token_type: 'bearer',
    expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: `id-${email}`, aud: 'authenticated', role: 'authenticated', email },
  });
  const sessionGardee = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('grandsprojets-auth') || 'null'));

  /** Supabase Auth répond dans la page : verify ouvre la session de `email`, ou échoue comme on le demande. */
  async function simulerVerify(page, email, etat = { issue: 'ok' }) {
    const appels = [];
    await page.route(/\/auth\/v1\/verify/, async (route) => {
      appels.push(route.request().postDataJSON());
      if (etat.issue === 'reseau') return route.abort('internetdisconnected');
      if (etat.issue === 'expire') return route.fulfill({ status: 403, contentType: 'application/json', body: '{"code":403,"error_code":"otp_expired","msg":"Email link is invalid or has expired"}' });
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify(sessionDe(email)) });
    });
    return appels;
  }

  /**
   * Vague 2 (compte, n° 1 et 2) : sur le PC de la mairie où Julien était resté
   * connecté, le lien de Sophie ouvrait la session de Julien sans proposer
   * « Me connecter » ; et la page demandée par l'administration était perdue.
   */
  test('0.98.15 - Un lien reçu n\'est pas avalé par la session ouverte d\'un collègue, et mène à la page demandée', async ({ page }) => {
    await page.addInitScript((s) => { if (!sessionStorage.getItem('pose')) { sessionStorage.setItem('pose', '1'); localStorage.setItem('grandsprojets-auth', JSON.stringify(s)); } }, sessionDe('julien.agent@ville-exemple.fr'));
    const appels = await simulerVerify(page, 'sophie.agent@ville-exemple.fr');
    await page.route('**/admin/**', (route) => route.fulfill({ contentType: 'text/html', body: '<p>administration</p>' }));
    await page.goto('/login/?type=invite&token_hash=h-sophie&redirect=%2Fadmin%2Fparticiper%2F%3Fespace%3Dville-exemple', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', ME_CONNECTER)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('julien.agent@ville-exemple.fr')).toBeVisible();
    await expect(page.getByText('elle remplacera celle qui est ouverte')).toBeVisible();
    await page.waitForTimeout(1500);
    expect(new URL(page.url()).pathname).toBe('/login/');
    expect(appels).toHaveLength(0);

    await page.getByRole('button', ME_CONNECTER).click();
    await page.waitForURL((u) => u.pathname === '/admin/participer/', { timeout: 15000 });
    expect(new URL(page.url()).search).toBe('?espace=ville-exemple');
    expect(appels).toEqual([expect.objectContaining({ token_hash: 'h-sophie', type: 'invite' })]);
    expect((await sessionGardee(page)).user.email).toBe('sophie.agent@ville-exemple.fr');
  });

  test('0.98.16 - Une adresse de retour hors du site n\'est jamais suivie', async ({ page }) => {
    await simulerVerify(page, 'sophie.agent@ville-exemple.fr');
    await page.route(`${SUPABASE_URL}/rest/v1/profiles*`, (route) => route.fulfill({ contentType: 'application/json', body: '{"ville":["ville-exemple"]}' }));
    await page.route('**/ville/ville-exemple/carte', (route) => route.fulfill({ contentType: 'text/html', body: '<p>carte</p>' }));
    await page.goto('/login/?type=magiclink&token_hash=h&redirect=%2F%2Fsite-piege.fr%2Fadmin%2F', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', ME_CONNECTER).click();
    await page.waitForURL((u) => u.pathname === '/ville/ville-exemple/carte', { timeout: 15000 });
    expect(new URL(page.url()).hostname).not.toContain('site-piege');
  });

  /** Vague 2 (compte, n° 10) : une coupure au clic disait « lien expiré » et retirait le jeton de l'adresse. */
  test('0.98.17 - Une coupure au clic n\'est pas un lien expiré : le jeton reste, le même clic le resert', async ({ page }) => {
    const etat = { issue: 'reseau' };
    const appels = await simulerVerify(page, 'sophie.agent@ville-exemple.fr', etat);
    await page.route('**/admin/**', (route) => route.fulfill({ contentType: 'text/html', body: '<p>administration</p>' }));
    await page.goto('/login/?type=magiclink&token_hash=h-ascenseur&redirect=%2Fadmin%2F', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', ME_CONNECTER).click();
    await expect(page.getByRole('alert')).toContainText('le serveur ne répond pas');
    await expect(page.getByRole('alert')).not.toContainText('expiré');
    expect(new URL(page.url()).searchParams.get('token_hash')).toBe('h-ascenseur');
    etat.issue = 'ok';
    await page.getByRole('button', ME_CONNECTER).click();
    await page.waitForURL((u) => u.pathname === '/admin/', { timeout: 15000 });
    expect(appels.map((a) => a.token_hash)).toEqual(['h-ascenseur', 'h-ascenseur']);
  });

  /** Vague 2 (compte, n° 9) : après un lien d'invitation expiré, la page ne disait pas que le compte existe. */
  test('0.98.18 - Lien d\'invitation expiré : le compte existe, la même adresse suffit ; l\'adresse de retour est gardée', async ({ page }) => {
    await simulerVerify(page, 'x', { issue: 'expire' });
    const corps = [];
    await page.route('**/api/lien-connexion', (route) => { corps.push(route.request().postDataJSON()); return route.fulfill({ contentType: 'application/json', body: '{"issue":"envoye"}' }); });
    await page.goto('/login/?type=invite&token_hash=h-vieux&redirect=%2Fadmin%2Fcontributions%2F123%2F', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', ME_CONNECTER).click();
    await expect(page.getByRole('alert')).toContainText('Votre compte existe bien');
    await expect(page.getByRole('alert')).toContainText('l\'adresse à laquelle l\'invitation vous est parvenue');
    // Le jeton part de l'adresse, la page demandée y reste et part avec la demande d'un nouveau lien
    expect(new URL(page.url()).search).toBe('?redirect=%2Fadmin%2Fcontributions%2F123%2F');
    await champ(page).fill('sophie.agent@ville-exemple.fr');
    await page.getByRole('button', { name: 'Recevoir un lien de connexion' }).click();
    await expect(page.getByText('Ouvrez-le sur l\'appareil où vous voulez vous connecter')).toBeVisible();
    expect(corps).toEqual([{ email: 'sophie.agent@ville-exemple.fr', redirect: '/admin/contributions/123/' }]);
  });

  /** Vague 2 (compte, n° 11) : un profil illisible renvoyait de /login/ à l'erreur de l'administration, en boucle. */
  test('0.98.19 - Session ouverte au profil illisible : la page le dit et offre de se déconnecter, sans boucle', async ({ page }) => {
    await page.addInitScript((s) => localStorage.setItem('grandsprojets-auth', JSON.stringify(s)), sessionDe('sophie.agent@ville-exemple.fr'));
    await page.route(`${SUPABASE_URL}/rest/v1/profiles*`, (route) => route.fulfill({ status: 406, contentType: 'application/json', body: '{"code":"PGRST116","message":"JSON object requested, multiple (or no) rows returned"}' }));
    await page.goto('/login/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('alert')).toContainText('votre compte n\'a pas pu être lu', { timeout: 15000 });
    await expect(page.getByText('sophie.agent@ville-exemple.fr')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Se déconnecter' })).toHaveAttribute('href', '/logout/');
    await page.waitForTimeout(1000);
    expect(new URL(page.url()).pathname).toBe('/login/');
  });

  test('0.98.20 - La connexion dit pourquoi on y revient : session fermée, ou fermée sur cet appareil seul', async ({ page }) => {
    await page.goto('/login/?redirect=%2Fadmin%2Fparticiper%2F&raison=session', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('alert')).toContainText('Votre session s\'est fermée. Reconnectez-vous : vous reviendrez à la page que vous aviez ouverte.');
    await page.goto('/login/?raison=appareil', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('alert')).toContainText('elle reste peut-être ouverte sur vos autres appareils');
  });

  /** Vague 2 (compte, n° 2 et 12) : le lien du courriel porte la page demandée, et son type avant le jeton. */
  test('0.98.21 - Le lien du courriel ramène à la page demandée, si elle est sur notre site', async () => {
    const { s, envois } = services({ comptes: { 'a@b.fr': { confirme: true } } });
    await demanderLienConnexion({ email: 'a@b.fr', origine: ORIGINE, suite: '/admin/participer/?espace=lyon' }, s);
    expect(envois[0].texte).toContain('https://openprojets.com/login/?type=magiclink&token_hash=h9&redirect=%2Fadmin%2Fparticiper%2F%3Fespace%3Dlyon');
    for (const piege of ['//site-piege.fr/', 'https://site-piege.fr/admin/', '/\\site-piege.fr']) {
      const t = services({ comptes: { 'a@b.fr': { confirme: true } } });
      await demanderLienConnexion({ email: 'a@b.fr', origine: ORIGINE, suite: piege }, t.s);
      expect(t.envois[0].texte, piege).not.toContain('redirect=');
    }
    // Le courriel dit d'ouvrir le lien sur l'appareil où l'on veut se connecter, apostrophes typographiques comprises
    const m = composerMessageConnexion({ lien: 'https://openprojets.com/login/?type=magiclink&token_hash=x', connexion: 'https://openprojets.com/login/' });
    expect(m.texte).toContain('Ouvrez ce lien sur l’appareil où vous voulez vous connecter');
    expect(m.texte.replace(/https?:\/\/\S+/g, '')).not.toContain("'");
  });

  /**
   * Relecture de la vague 2 : Supabase redit la session gardée (celle du
   * collègue) chaque fois que l'onglet redevient visible, même pendant
   * l'échange du lien. Sur un réseau lent, Sophie qui changeait d'onglet le
   * temps de l'échange arrivait dans l'administration au nom de Julien.
   */
  test('0.98.23 - RÉGRESSION : revenir sur l\'onglet pendant l\'échange du lien n\'ouvre pas la session du collègue', async ({ page }) => {
    await page.addInitScript((s) => { if (!sessionStorage.getItem('pose')) { sessionStorage.setItem('pose', '1'); localStorage.setItem('grandsprojets-auth', JSON.stringify(s)); } }, sessionDe('julien.agent@ville-exemple.fr'));
    let repondre;
    const reponse = new Promise((r) => { repondre = r; });
    const appels = [];
    await page.route(/\/auth\/v1\/verify/, async (route) => {
      appels.push(route.request().postDataJSON());
      await reponse;
      await route.fulfill({ contentType: 'application/json', body: JSON.stringify(sessionDe('sophie.agent@ville-exemple.fr')) });
    });
    await page.route('**/admin/**', (route) => route.fulfill({ contentType: 'text/html', body: '<p>administration</p>' }));
    await page.goto('/login/?type=magiclink&token_hash=h-sophie&redirect=%2Fadmin%2F', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', ME_CONNECTER).click();
    await expect.poll(() => appels.length).toBe(1);
    // L'échange traîne ; Sophie va voir sa messagerie, puis revient sur l'onglet
    await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
    await page.waitForTimeout(1500);
    expect(new URL(page.url()).pathname).toBe('/login/');
    repondre();
    await page.waitForURL((u) => u.pathname === '/admin/', { timeout: 15000 });
    expect((await sessionGardee(page)).user.email).toBe('sophie.agent@ville-exemple.fr');
  });

  /** Relecture de la vague 2 : le retour de GitHub perdait la page demandée, que le lien du courriel garde. */
  test('0.98.24 - Par GitHub aussi, la connexion ramène à la page demandée', async ({ page, baseURL }) => {
    const sophie = sessionDe('sophie.agent@ville-exemple.fr');
    const retours = [];
    // GitHub accepte et Supabase revient sur l'adresse qu'on lui a donnée, la session dans le fragment
    await page.route(`${SUPABASE_URL}/auth/v1/authorize**`, (route) => {
      const vers = new URL(route.request().url()).searchParams.get('redirect_to');
      retours.push(vers);
      const fragment = new URLSearchParams({ access_token: sophie.access_token, refresh_token: sophie.refresh_token, expires_in: '3600', expires_at: String(sophie.expires_at), token_type: 'bearer' });
      return route.fulfill({ status: 302, headers: { location: `${vers}#${fragment}` } });
    });
    await page.route(`${SUPABASE_URL}/auth/v1/user`, (route) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(sophie.user) }));
    await page.route('**/admin/**', (route) => route.fulfill({ contentType: 'text/html', body: '<p>administration</p>' }));
    await page.goto('/login/?redirect=%2Fadmin%2Fparticiper%2F%3Fespace%3Dville-exemple&raison=session', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Continuer avec GitHub' }).click();
    await page.waitForURL((u) => u.pathname === '/admin/participer/', { timeout: 15000 });
    expect(new URL(page.url()).search).toBe('?espace=ville-exemple');
    // L'adresse de retour donnée à Supabase reste celle que ses réglages acceptent
    expect(retours).toEqual([`${baseURL}/login/`]);
  });
});

/**
 * La fonction telle que Netlify l'appelle, sur un faux `fetch` qui joue la
 * base, Supabase Auth et le fournisseur d'e-mails : ce que la logique pure
 * ne voit pas, c'est la façon dont la fonction branche les vrais services.
 *
 * Bug d'origine (5 décembre 2026, aperçu du grand nettoyage) : le jeton était
 * demandé avec l'adresse à la place du type, et inversement. Supabase
 * refusait, aucun lien ne partait, et plus personne n'aurait pu se connecter.
 */
test.describe('0.98 - Lien de connexion : la fonction branchée', () => {
  const BASE_SUPABASE = 'https://wqqsuybmyqemhojsamgq.supabase.co';
  const fetchReel = globalThis.fetch;
  const env = { ...process.env };
  let jetons;
  let mails;
  let confirme;

  test.beforeEach(() => {
    jetons = [];
    mails = [];
    confirme = true;
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle-de-service-factice';
    process.env.RESEND_API_KEY = 'cle-de-test';
    globalThis.fetch = async (url, init = {}) => {
      const adresse = String(url);
      const corps = init.body ? JSON.parse(init.body) : null;
      if (adresse === 'https://api.resend.com/emails') { mails.push(corps); return new Response('{"id":"re_1"}', { status: 200 }); }
      const chemin = new URL(adresse).pathname;
      if (!adresse.startsWith(BASE_SUPABASE)) throw new Error(`appel inattendu : ${adresse}`);
      if (chemin === '/rest/v1/rpc/reserve_public_mail') return new Response('"reserved"', { status: 200 });
      if (chemin === '/rest/v1/rpc/compte_par_email') {
        return new Response(JSON.stringify([{ id: 'u1', email_confirmed_at: confirme ? '2026-11-02T10:00:00Z' : null }]), { status: 200 });
      }
      if (chemin === '/auth/v1/admin/generate_link') {
        jetons.push(corps);
        if (!['magiclink', 'invite'].includes(corps.type)) return new Response('{"msg":"type invalide"}', { status: 422 });
        return new Response(JSON.stringify({ id: 'u1', hashed_token: 'h9', verification_type: corps.type }), { status: 200 });
      }
      throw new Error(`appel inattendu à la base : ${init.method || 'GET'} ${chemin}`);
    };
  });

  test.afterEach(() => {
    globalThis.fetch = fetchReel;
    process.env = { ...env };
  });

  const demander = (email, redirect) => lienConnexion(new Request('https://openprojets.com/api/lien-connexion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGINE },
    body: JSON.stringify({ email, redirect }),
  }), { ip: '203.0.113.7' });

  test('0.98.13 - RÉGRESSION : le jeton est demandé pour la bonne adresse, du bon type, et le lien part', async () => {
    const r = await demander(' Agent@Metropole.fr ');
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ issue: 'envoye' });
    expect(jetons).toEqual([{ type: 'magiclink', email: 'agent@metropole.fr' }]);
    expect(mails).toHaveLength(1);
    expect(mails[0].to).toEqual(['agent@metropole.fr']);
    expect(mails[0].text).toContain('https://openprojets.com/login/?type=magiclink&token_hash=h9');
    // bonjour@openprojets.com n'a pas de boîte : « je n'arrive pas à me connecter » arrive à l'équipe
    expect(mails[0].reply_to).toEqual(EQUIPE);
  });

  test('0.98.22 - La page demandée voyage de /login/ au lien du courriel', async () => {
    await demander('agent@metropole.fr', '/admin/contributions/123/');
    expect(mails[0].text).toContain('token_hash=h9&redirect=%2Fadmin%2Fcontributions%2F123%2F');
  });

  test('0.98.14 - Adresse jamais confirmée : la fonction redemande une invitation', async () => {
    confirme = false;
    const r = await demander('agent@metropole.fr');
    expect(r.status).toBe(200);
    expect(jetons).toEqual([{ type: 'invite', email: 'agent@metropole.fr' }]);
    expect(mails[0].text).toContain('type=invite&token_hash=h9');
  });
});
