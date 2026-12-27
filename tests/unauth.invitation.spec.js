// @ts-check
import { test, expect } from '@playwright/test';
import { inviter, composerMessage, adresseDeRetour, villesDuProfil, lienDeConnexion, RefusInvitation } from '../netlify/functions/lib/inviter.mjs';
import inviteUser from '../netlify/functions/invite-user.mjs';
import { EQUIPE } from '../netlify/functions/lib/mail.mjs';

/**
 * Invitation d'un utilisateur depuis l'administration (fonction Netlify invite-user).
 *
 * Le cœur de la fonction est importé tel quel, avec un annuaire et un facteur
 * en doublure : aucun compte n'est créé, aucun e-mail ne part. Chaque branche
 * est jouée, et surtout chaque échec.
 *
 * Bug d'origine (3 novembre 2026, Grenoble Alpes Métropole) : la fonction
 * créait le compte, échouait à envoyer le lien, puis répondait 200. La
 * console affichait « Invitation envoyée » et personne n'a rien reçu. Les
 * tests 0.92.4 à 0.92.7 rejouent ce scénario sous toutes ses formes : un
 * échec d'envoi doit TOUJOURS remonter en erreur.
 *
 * Section : 0.92 - Invitation des utilisateurs
 */

const ADMIN_GRENOBLE = { id: 'a1', role: 'admin', villes: ['grenoble'] };
const DOMAINES = ['openprojets.com', 'grandsprojets.com'];
const BASE = { appelant: ADMIN_GRENOBLE, email: 'Agent@Metropole.fr ', ville: 'grenoble', role: 'admin', origine: 'https://openprojets.com' };

/** Annuaire en mémoire : comptes par adresse, et journal des gestes. */
function annuaireFactice(comptes = {}, pannes = {}) {
  const gestes = [];
  const profils = {};
  const annuaire = {
    async trouverCompte(email) { gestes.push(['trouver', email]); return comptes[email] || null; },
    async lienInvitation(email) {
      gestes.push(['lienInvitation', email]);
      if (pannes.lienInvitation) throw new Error(pannes.lienInvitation);
      return { id: 'nouveau', jeton: 'h1', type: 'invite' };
    },
    async lienConnexion(email, compte) {
      gestes.push(['lienConnexion', email, compte.confirme]);
      if (pannes.lienConnexion) throw new Error(pannes.lienConnexion);
      return { jeton: 'h2', type: compte.confirme ? 'magiclink' : 'invite' };
    },
    async enregistrerProfil(id, profil) {
      gestes.push(['profil', id, profil]);
      if (pannes.profil) throw new Error(pannes.profil);
      profils[id] = profil;
    },
    async supprimerCompte(id) { gestes.push(['supprimer', id]); },
    async nomEspace(ville) { return ville === 'grenoble' ? 'Grenoble Alpes Métropole' : null; },
  };
  return { annuaire, gestes, profils };
}

/** Facteur factice : garde les messages, ou échoue comme Supabase le 3/11. */
function facteurFactice(panne) {
  const envois = [];
  const facteur = async (m) => {
    if (panne) throw new Error(panne);
    envois.push(m);
    return { id: `resend-${envois.length}` };
  };
  return { facteur, envois };
}

test.describe('0.92 - Invitation des utilisateurs', () => {

  test('0.92.1 - Nouvelle adresse : compte créé, profil posé, e-mail parti avec le lien', async () => {
    const { annuaire, gestes, profils } = annuaireFactice();
    const { facteur, envois } = facteurFactice();
    const r = await inviter(BASE, { annuaire, facteur, domaines: DOMAINES });

    expect(r).toEqual({ statut: 'invite', email: 'agent@metropole.fr', role: 'admin', envoi: { id: 'resend-1' } });
    expect(profils.nouveau).toEqual({ role: 'admin', ville: ['grenoble'] });
    expect(gestes).toContainEqual(['lienInvitation', 'agent@metropole.fr']);
    expect(envois).toHaveLength(1);
    expect(envois[0].a).toBe('agent@metropole.fr');
    expect(envois[0].objet).toBe('Invitation à rejoindre Grenoble Alpes Métropole sur Open Projets');
    expect(envois[0].texte).toContain('https://openprojets.com/login/?type=invite&token_hash=h1');
    expect(envois[0].html).toContain('href="https://openprojets.com/login/?type=invite&amp;token_hash=h1"');
    expect(envois[0].texte).toContain('accès administrateur');
  });

  test('0.92.2 - Compte jamais ouvert : relance avec un lien neuf, rôle existant gardé', async () => {
    const compte = { id: 'c1', confirme: false, aDejaUtiliseSonCompte: false, profil: { role: 'invited', ville: ['grenoble'] } };
    const { annuaire, gestes } = annuaireFactice({ 'agent@metropole.fr': compte });
    const { facteur, envois } = facteurFactice();
    const r = await inviter(BASE, { annuaire, facteur, domaines: DOMAINES });

    expect(r.statut).toBe('relance');
    expect(r.role).toBe('invited');
    expect(r.roleDemande).toBe('admin');
    expect(gestes.find((g) => g[0] === 'lienInvitation')).toBeUndefined();
    expect(gestes).toContainEqual(['lienConnexion', 'agent@metropole.fr', false]);
    expect(gestes.find((g) => g[0] === 'profil')).toBeUndefined();
    expect(envois[0].objet).toBe('Votre accès à Grenoble Alpes Métropole sur Open Projets');
    expect(envois[0].texte).toContain('accès contributeur');
  });

  test('0.92.3 - Compte déjà utilisé : espace ajouté sans e-mail, ou déjà membre', async () => {
    const compte = { id: 'c2', confirme: true, aDejaUtiliseSonCompte: true, profil: { role: 'invited', ville: ['lyon'] } };
    const { annuaire, profils } = annuaireFactice({ 'agent@metropole.fr': compte });
    const { facteur, envois } = facteurFactice();
    const r = await inviter(BASE, { annuaire, facteur, domaines: DOMAINES });
    expect(r.statut).toBe('ajoute');
    expect(profils.c2).toEqual({ role: 'invited', ville: ['lyon', 'grenoble'] });
    expect(envois).toHaveLength(0);

    const membre = { ...compte, profil: { role: 'admin', ville: ['grenoble'] } };
    const deux = annuaireFactice({ 'agent@metropole.fr': membre });
    const r2 = await inviter(BASE, { annuaire: deux.annuaire, facteur, domaines: DOMAINES });
    expect(r2.statut).toBe('deja-membre');
    expect(deux.gestes.find((g) => g[0] === 'profil')).toBeUndefined();
  });

  test('0.92.14 - Compte sans espace (accès retiré, ou compte de Chantiers) : il prend le rôle demandé', async () => {
    for (const profil of [{ role: 'invited', ville: [] }, { role: 'admin', ville: '{}' }, { role: 'invited', ville: null }]) {
      for (const role of ['admin', 'invited']) {
        const compte = { id: 'c3', confirme: true, aDejaUtiliseSonCompte: true, profil };
        const { annuaire, profils } = annuaireFactice({ 'agent@metropole.fr': compte });
        const { facteur } = facteurFactice();
        const r = await inviter({ ...BASE, role }, { annuaire, facteur, domaines: DOMAINES });
        expect(r).toMatchObject({ statut: 'ajoute', role });
        expect(profils.c3).toEqual({ role, ville: ['grenoble'] });
      }
    }
  });

  test('0.92.4 - Non-régression du 3/11 : envoi refusé = erreur, et le compte créé est retiré', async () => {
    const { annuaire, gestes } = annuaireFactice();
    const { facteur } = facteurFactice('Signups not allowed for this instance');
    const erreur = await inviter(BASE, { annuaire, facteur, domaines: DOMAINES }).catch((e) => e);

    expect(erreur).toBeInstanceOf(RefusInvitation);
    expect(erreur.statut).toBe(502);
    expect(erreur.message).toContain("n'a pas pu partir");
    expect(erreur.detail).toBe('Signups not allowed for this instance');
    expect(gestes).toContainEqual(['supprimer', 'nouveau']);
  });

  test('0.92.5 - Lien d\'invitation impossible à créer = erreur, aucun e-mail', async () => {
    const { annuaire } = annuaireFactice({}, { lienInvitation: 'Signups not allowed for this instance' });
    const { facteur, envois } = facteurFactice();
    const erreur = await inviter(BASE, { annuaire, facteur, domaines: DOMAINES }).catch((e) => e);
    expect(erreur).toBeInstanceOf(RefusInvitation);
    expect(erreur.statut).toBe(502);
    expect(envois).toHaveLength(0);
  });

  test('0.92.6 - Profil impossible à enregistrer = erreur, compte retiré, aucun e-mail', async () => {
    const { annuaire, gestes } = annuaireFactice({}, { profil: 'permission denied' });
    const { facteur, envois } = facteurFactice();
    const erreur = await inviter(BASE, { annuaire, facteur, domaines: DOMAINES }).catch((e) => e);
    expect(erreur).toBeInstanceOf(RefusInvitation);
    expect(envois).toHaveLength(0);
    expect(gestes).toContainEqual(['supprimer', 'nouveau']);
  });

  test('0.92.7 - Relance : lien ou envoi en panne = erreur, le compte existant n\'est pas supprimé', async () => {
    const compte = { id: 'c1', confirme: true, aDejaUtiliseSonCompte: false, profil: { role: 'admin', ville: ['grenoble'] } };
    for (const [pannesAnnuaire, panneFacteur] of [[{ lienConnexion: 'boom' }, null], [{}, 'Resend 403']]) {
      const { annuaire, gestes } = annuaireFactice({ 'agent@metropole.fr': compte }, pannesAnnuaire);
      const { facteur } = facteurFactice(panneFacteur);
      const erreur = await inviter(BASE, { annuaire, facteur, domaines: DOMAINES }).catch((e) => e);
      expect(erreur).toBeInstanceOf(RefusInvitation);
      expect(erreur.statut).toBe(502);
      expect(gestes.find((g) => g[0] === 'supprimer')).toBeUndefined();
    }
  });

  test('0.92.8 - Droits : contributeur, admin d\'un autre espace, entrées invalides', async () => {
    const { annuaire, gestes } = annuaireFactice();
    const { facteur } = facteurFactice();
    const deps = { annuaire, facteur, domaines: DOMAINES };
    const cas = [
      [{ ...BASE, appelant: { id: 'x', role: 'invited', villes: ['grenoble'] } }, 403],
      [{ ...BASE, appelant: null }, 403],
      [{ ...BASE, appelant: { id: 'x', role: 'admin', villes: ['lyon'] } }, 403],
      [{ ...BASE, email: 'pas-une-adresse' }, 400],
      [{ ...BASE, role: 'superadmin' }, 400],
      [{ ...BASE, ville: 'global' }, 400],
      [{ ...BASE, ville: 'gre noble' }, 400],
    ];
    for (const [entree, statut] of cas) {
      const erreur = await inviter(entree, deps).catch((e) => e);
      expect(erreur, JSON.stringify(entree)).toBeInstanceOf(RefusInvitation);
      expect(erreur.statut).toBe(statut);
    }
    // Aucun refus n'a touché à l'annuaire
    expect(gestes).toHaveLength(0);

    // Un administrateur global invite partout
    const r = await inviter({ ...BASE, appelant: { id: 'g', role: 'admin', villes: '{global}' } }, deps);
    expect(r.statut).toBe('invite');
  });

  test('0.92.9 - Adresse de retour : nos domaines et le poste local seulement', async () => {
    expect(adresseDeRetour('https://grandsprojets.com', DOMAINES)).toBe('https://grandsprojets.com/login/');
    expect(adresseDeRetour('http://localhost:3001', DOMAINES)).toBe('http://localhost:3001/login/');
    expect(adresseDeRetour('https://site-piege.fr', DOMAINES)).toBe('https://openprojets.com/login/');
    expect(adresseDeRetour('', DOMAINES)).toBe('https://openprojets.com/login/');
  });

  test('0.92.10 - Message : sans tiret long, lien échappé dans le HTML, villes lues sous toutes leurs formes', async () => {
    const m = composerMessage({ type: 'invitation', espace: 'A & B', role: 'invited', lien: 'https://x/?a=1&b="2"', connexion: 'https://openprojets.com/login/' });
    expect(m.texte + m.html + m.objet).not.toMatch(/[\u2013\u2014\u2015]/);
    expect(m.html).toContain('A &amp; B');
    expect(m.html).toContain('href="https://x/?a=1&amp;b=&quot;2&quot;"');
    // Le lien d'un message ne va jamais chez Supabase : il mène à notre page de connexion
    expect(lienDeConnexion('https://openprojets.com/login/', { jeton: 'h', type: 'invite' })).toBe('https://openprojets.com/login/?type=invite&token_hash=h');
    expect(villesDuProfil('{grenoble,lyon}')).toEqual(['grenoble', 'lyon']);
    expect(villesDuProfil(['lyon'])).toEqual(['lyon']);
    expect(villesDuProfil(null)).toEqual([]);
  });

  /**
   * Vague 2 (compte, n° 8, 9, 12, 15) : l'invitation venait d'un expéditeur
   * inconnu, sans dire qui invite, au masculin, sans dire quoi faire d'un lien
   * expiré ni sur quel appareil l'ouvrir ; une réponse partait à l'équipe
   * d'Open Projets, pas à la personne qui invite.
   */
  test('0.92.13 - L\'invitation nomme qui invite, lui renvoie les réponses, et dit quoi faire d\'un lien expiré', async () => {
    const { annuaire } = annuaireFactice();
    const { facteur, envois } = facteurFactice();
    await inviter({ ...BASE, appelant: { ...ADMIN_GRENOBLE, email: 'julien.martin@grenoble.fr' } }, { annuaire, facteur, domaines: DOMAINES });
    const [m] = envois;
    expect(m.repondreA).toBe('julien.martin@grenoble.fr');
    expect(m.texte).toContain('julien.martin@grenoble.fr vous invite à rejoindre l’espace Grenoble Alpes Métropole');
    expect(m.texte).toContain('sur l’appareil où vous voulez vous connecter');
    expect(m.texte).toContain('S’il a déjà servi ou a expiré, votre compte existe quand même');
    expect(m.texte).toContain('saisissez cette même adresse pour recevoir un nouveau lien');
    // Sans genre, et l'apostrophe typographique partout où une personne lit
    expect(m.texte + m.html).not.toMatch(/invité\b|Vous êtes invit/);
    expect(m.texte.replace(/https?:\/\/\S+/g, '')).not.toContain("'");
    expect(m.html).toContain('julien.martin@grenoble.fr a demandé pour vous un accès à cet espace');

    // Sans adresse connue pour l'appelant, rien n'est nommé et la réponse suit la règle de la fonction
    const sans = facteurFactice();
    await inviter(BASE, { annuaire: annuaireFactice().annuaire, facteur: sans.facteur, domaines: DOMAINES });
    expect(sans.envois[0].repondreA).toBeNull();
    expect(sans.envois[0].texte).not.toContain('null');
  });
});

/**
 * La fonction telle que Netlify l'appelle (route /api/invite-user), sur un
 * faux `fetch` qui joue Supabase Auth, la base et le fournisseur d'e-mails :
 * la session de l'appelant, son profil, le jeton, le profil de l'invité et le
 * message, branchés comme en production. Aucun compte n'est créé.
 */
test.describe('0.92 - Invitation : la fonction branchée', () => {
  const BASE_SUPABASE = 'https://wqqsuybmyqemhojsamgq.supabase.co';
  const fetchReel = globalThis.fetch;
  const env = { ...process.env };
  let gestes;
  let mails;

  test.beforeEach(() => {
    gestes = [];
    mails = [];
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle-de-service-factice';
    process.env.RESEND_API_KEY = 'cle-de-test';
    delete process.env.INVITATION_REPLY_TO;
    globalThis.fetch = async (url, init = {}) => {
      const adresse = new URL(String(url));
      const corps = init.body ? JSON.parse(init.body) : null;
      if (adresse.href === 'https://api.resend.com/emails') { mails.push(corps); return new Response('{"id":"re_1"}', { status: 200 }); }
      if (adresse.origin !== BASE_SUPABASE) throw new Error(`appel inattendu : ${adresse}`);
      const cle = `${init.method || 'GET'} ${adresse.pathname}`;
      gestes.push([cle, corps]);
      if (cle === 'GET /auth/v1/user') {
        const jeton = new Headers(init.headers).get('authorization');
        if (jeton === 'Bearer jeton-admin') return new Response('{"id":"a1","email":"julien.martin@grenoble.fr"}', { status: 200 });
        return jeton === 'Bearer jeton-sans-adresse' ? new Response('{"id":"a1"}', { status: 200 }) : new Response('{}', { status: 401 });
      }
      if (cle === 'GET /rest/v1/profiles') return new Response('[{"role":"admin","ville":["grenoble"]}]', { status: 200 });
      if (cle === 'POST /rest/v1/rpc/compte_par_email') return new Response('[]', { status: 200 });
      if (cle === 'POST /auth/v1/admin/generate_link') return new Response(JSON.stringify({ id: 'u2', hashed_token: 'h7', verification_type: corps.type }), { status: 200 });
      if (cle === 'POST /rest/v1/profiles') return new Response(null, { status: 201 });
      if (cle === 'GET /rest/v1/city_branding') return new Response('[{"brand_name":"Grenoble Alpes Métropole"}]', { status: 200 });
      throw new Error(`appel inattendu à la base : ${cle}`);
    };
  });

  test.afterEach(() => {
    globalThis.fetch = fetchReel;
    process.env = { ...env };
  });

  const inviterPar = (jeton, corps) => inviteUser(new Request('https://openprojets.com/api/invite-user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://openprojets.com', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) },
    body: JSON.stringify(corps),
  }));

  test('0.92.11 - Un administrateur invite : jeton d\'invitation, profil dans son espace, message avec réponse à qui invite', async () => {
    const r = await inviterPar('jeton-admin', { email: 'Agent@Metropole.fr ', ville: 'grenoble', role: 'invited' });
    expect(r.status).toBe(200);
    expect(gestes.find(([c]) => c === 'POST /auth/v1/admin/generate_link')[1]).toEqual({ type: 'invite', email: 'agent@metropole.fr' });
    expect(gestes.find(([c]) => c === 'POST /rest/v1/profiles')[1]).toEqual([{ id: 'u2', role: 'invited', ville: ['grenoble'] }]);
    expect(mails).toHaveLength(1);
    expect(mails[0].to).toEqual(['agent@metropole.fr']);
    // bonjour@openprojets.com n'a pas de boîte : la réponse va à la personne qui invite
    expect(mails[0].reply_to).toEqual(['julien.martin@grenoble.fr']);
    expect(mails[0].text).toContain('julien.martin@grenoble.fr vous invite');
    // Sans adresse lisible pour l'appelant, la réponse va à l'équipe
    await inviterPar('jeton-sans-adresse', { email: 'autre@metropole.fr', ville: 'grenoble', role: 'invited' });
    expect(mails[1].reply_to).toEqual(EQUIPE);
    expect(mails[0].text).toContain('https://openprojets.com/login/?type=invite&token_hash=h7');
  });

  test('0.92.12 - Sans session valide : 401, rien n\'est demandé à la base ni envoyé', async () => {
    const r = await inviterPar('jeton-perime', { email: 'agent@metropole.fr', ville: 'grenoble', role: 'invited' });
    expect(r.status).toBe(401);
    expect(gestes.map(([c]) => c)).toEqual(['GET /auth/v1/user']);
    expect(mails).toEqual([]);
    expect((await inviterPar(null, { email: 'agent@metropole.fr', ville: 'grenoble' })).status).toBe(401);
  });
});
