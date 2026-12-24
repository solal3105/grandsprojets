// @ts-check
import { test, expect } from '@playwright/test';
import submit, { lireSignalement } from '../netlify/functions/participer-submit.mjs';
import confirmation from '../netlify/functions/participer-confirm.mjs';
import { SITE } from '../netlify/functions/lib/participer-common.mjs';

/**
 * Dépôt d'un signalement citoyen (/api/participer/submit) de bout en bout,
 * contre une fausse base et un faux fournisseur d'email : aucun appel réseau.
 *
 * Les refus (email, catégorie, identifiant de navigateur) sont déjà couverts
 * par HTTP dans unauth.participer.spec.js ; ici, ce que personne ne vérifiait :
 * l'enregistrement réussi, ses trois issues et le nettoyage en cas d'échec,
 * puis le lien de confirmation (/api/participer/confirm) qui n'aboutit pas.
 */

// Lues à chaque appel par la fonction (jamais au chargement du module)
process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle-de-test';
process.env.RESEND_API_KEY = 'cle-de-test';
process.env.PARTICIPER_IP_SALT = 'sel-de-test';

const PHOTO = `data:image/png;base64,${Buffer.from('png').toString('base64')}`;
const APPAREIL = '0b4a8f8e-1f2a-4c3b-9d5e-6f7a8b9c0d1e';

/** Les lignes qui passent les filtres `eq.` d'une requête PostgREST (les autres filtres sont ignorés). */
const filtrer = (lignes, params) => lignes.filter((l) => Object.entries(params)
  .every(([k, v]) => !String(v).startsWith('eq.') || String(l[k]) === String(v).slice(3)));

/**
 * Fausse base PostgREST + Storage + Resend. `etat` décrit la ville ; chaque
 * appel est consigné dans `appels` pour les vérifications. Les dépôts insérés
 * et leurs photos sont gardés (`appels.base.lignes`, `photos`) : un nouvel
 * essai les retrouve, une confirmation les marque, un dépôt annulé s'efface.
 */
function installerFausseBase(etat = {}) {
  const e = {
    moduleActif: true,
    reglages: { notify_email: 'mairie@example.org' },
    marque: 'Ville de Test',
    categories: [{ category_key: 'voirie', label: 'Voirie', enabled: true }],
    ligne: null, // le dépôt que désigne un lien de confirmation
    panne: false,
    compter: () => 0,
    insertionEchoue: false,
    mailEchoue: false,
    mailsMuets: 0, // envois qui ne répondent jamais : la fonction est coupée pendant l'envoi
    reservation: 'reserved', // ce que dit la réservation des envois publics
    lignes: [],
    photos: new Map(),
    ...etat,
  };
  const appels = Object.assign([], { base: e });
  const reponse = (corps, init = {}) => new Response(JSON.stringify(corps), { status: 200, headers: { 'content-type': 'application/json' }, ...init });

  globalThis.fetch = async (entree, init = {}) => {
    const url = new URL(String(entree));
    const methode = (init.method || 'GET').toUpperCase();
    const corps = init.body && typeof init.body === 'string' ? JSON.parse(init.body) : init.body;
    const appel = { methode, chemin: url.pathname, params: Object.fromEntries(url.searchParams), corps };
    appels.push(appel);

    if (url.hostname === 'api.resend.com') {
      if (e.mailsMuets > 0) { e.mailsMuets -= 1; return new Promise(() => {}); }
      return e.mailEchoue ? new Response('refus', { status: 500 }) : reponse({ id: 'mail-1' });
    }
    const p = url.pathname;
    if (p === '/rest/v1/city_modules') return reponse(e.moduleActif === null ? [] : [{ enabled: e.moduleActif }]);
    if (p === '/rest/v1/participer_settings') return reponse(e.reglages ? [e.reglages] : []);
    if (p === '/rest/v1/participer_categories') return reponse(e.categories);
    if (p === '/rest/v1/city_branding') return reponse([{ brand_name: e.marque }]);
    if (p === '/rest/v1/participer_signalements' && methode === 'GET' && appel.params.confirm_token) {
      return e.panne ? new Response('panne', { status: 503 }) : reponse(e.ligne ? [e.ligne] : []);
    }
    if (p === '/rest/v1/participer_signalements' && methode === 'GET' && appel.params.category_key) {
      return reponse(filtrer(e.lignes, appel.params));
    }
    if (p === '/rest/v1/participer_signalements' && methode === 'GET') {
      const n = e.compter(appel.params, e);
      return new Response('[]', { status: 200, headers: { 'content-range': `0-0/${n}` } });
    }
    if (p === '/rest/v1/rpc/participer_next_reference') return reponse('SIG-0042');
    if (p === '/rest/v1/rpc/reserve_public_mail') return reponse(e.reservation);
    if (p === '/rest/v1/participer_signalements' && methode === 'POST') {
      if (e.insertionEchoue) return new Response('violation', { status: 409 });
      e.lignes.push({ ...corps[0], email_confirmed: false, confirm_token: 'jeton-confirmation' });
      return reponse([{ ...corps[0], confirm_token: 'jeton-confirmation', suivi_token: 'jeton-suivi', created_at: '2026-11-01T10:00:00Z' }]);
    }
    if (p === '/rest/v1/participer_signalements' && methode === 'PATCH') {
      for (const l of filtrer(e.lignes, appel.params)) Object.assign(l, corps);
      return reponse([{ id: 'x', ville: 'test-e2e', reference: 'SIG-0042', category_key: 'voirie', adresse: null, suivi_token: 'jeton-suivi', created_at: '2026-11-01T10:00:00Z' }]);
    }
    if (p === '/rest/v1/participer_signalements' && methode === 'DELETE') {
      e.lignes = e.lignes.filter((l) => !filtrer([l], appel.params).length);
      return new Response(null, { status: 204 });
    }
    if (p === '/rest/v1/participer_events') return reponse([{}]);
    if (p.startsWith('/storage/v1/object/')) {
      const chemin = p.replace(/^\/storage\/v1\/object\/participer-photos\//, '');
      if (methode === 'POST') e.photos.set(chemin, Buffer.from(init.body));
      if (methode === 'GET') return e.photos.has(chemin) ? new Response(e.photos.get(chemin)) : new Response('absent', { status: 404 });
      return reponse({});
    }
    throw new Error(`appel inattendu ${methode} ${p}`);
  };
  return appels;
}

function depot(corps) {
  return submit(new Request('https://openprojets.com/api/participer/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://openprojets.com' },
    body: JSON.stringify(corps),
  }), { ip: '203.0.113.7' });
}

const BASE = { ville: 'test-e2e', email: 'Habitant@Example.org', category_key: 'voirie', lat: 45.75, lng: 4.85, description: 'Nid de poule', adresse: '1 rue A' };

const appelsVers = (appels, chemin, methode) => appels.filter((a) => a.chemin === chemin && (!methode || a.methode === methode));
const mails = (appels) => appels.filter((a) => a.chemin === '/emails');

test.describe('0.91 - Dépôt d\'un signalement citoyen, de bout en bout', () => {
  const fetchOrigine = globalThis.fetch;
  test.afterEach(() => { globalThis.fetch = fetchOrigine; });

  test('0.91.1 - Dépôt simple : enregistré, email de confirmation, issue a_confirmer', async () => {
    const appels = installerFausseBase();
    const r = await depot(BASE);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, etat: 'a_confirmer' });

    const [insertion] = appelsVers(appels, '/rest/v1/participer_signalements', 'POST');
    expect(insertion.corps[0]).toMatchObject({
      ville: 'test-e2e', reference: 'SIG-0042', category_key: 'voirie', description: 'Nid de poule',
      adresse: '1 rue A', lat: 45.75, lng: 4.85, email: 'habitant@example.org', photo_path: null, appareil_hash: null,
    });
    expect(insertion.corps[0].ip_hash).toMatch(/^[0-9a-f]{24}$/);
    const [mail] = mails(appels);
    expect(mail.corps.to).toEqual(['Habitant@Example.org']);
    // La ville passe avant le jeton : un lien coupé mène encore à la carte de la commune
    expect(JSON.stringify(mail.corps)).toContain('/api/participer/confirm?ville=test-e2e&token=jeton-confirmation');
    // Le message dit la carte et la catégorie, lues en base, jamais ce que la personne a écrit
    expect(mail.corps.text).toContain('Carte : Ville de Test');
    expect(mail.corps.text).toContain('Catégorie : Voirie');
    expect(JSON.stringify(mail.corps)).not.toContain('Nid de poule');
    expect(JSON.stringify(mail.corps)).not.toContain('1 rue A');
    expect(appelsVers(appels, '/rest/v1/participer_signalements', 'DELETE')).toHaveLength(0);
  });

  test('0.91.2 - Photo : envoyée dans le compartiment privé, chemin rangé par ville', async () => {
    const appels = installerFausseBase();
    const r = await depot({ ...BASE, photo: PHOTO });
    expect(r.status).toBe(200);
    const upload = appels.find((a) => a.chemin.startsWith('/storage/v1/object/participer-photos/') && a.methode === 'POST');
    expect(upload?.chemin).toMatch(/^\/storage\/v1\/object\/participer-photos\/test-e2e\/[0-9a-f-]{36}\.png$/);
    const [insertion] = appelsVers(appels, '/rest/v1/participer_signalements', 'POST');
    expect(insertion.corps[0].photo_path).toMatch(/^test-e2e\/[0-9a-f-]{36}\.png$/);
  });

  test('0.91.3 - Navigateur reconnu : transmis tout de suite, sans email de confirmation', async () => {
    const appels = installerFausseBase({ compter: (f) => (f.email_confirmed === 'eq.true' ? 1 : 0) });
    const r = await depot({ ...BASE, appareil: APPAREIL });
    expect(await r.json()).toEqual({ ok: true, etat: 'transmis', reference: 'SIG-0042' });
    expect(appelsVers(appels, '/rest/v1/participer_signalements', 'PATCH')).toHaveLength(1);
    expect(appelsVers(appels, '/rest/v1/participer_events', 'POST')).toHaveLength(1);
    // Accusé à l'habitant + alerte à la mairie, pas de lien de confirmation
    expect(mails(appels)).toHaveLength(2);
    expect(JSON.stringify(mails(appels))).not.toContain('participer/confirm');
  });

  /** Vague 2 (compte, n° 7) : l'avis disait « votre carte participative » et ouvrait l'espace gardé par l'administration. */
  test('0.91.19 - L\'avis à la mairie nomme la carte du signalement et ouvre son espace', async () => {
    const appels = installerFausseBase({ compter: (f) => (f.email_confirmed === 'eq.true' ? 1 : 0) });
    await depot({ ...BASE, appareil: APPAREIL });
    const avis = mails(appels).find((m) => m.corps.to.includes('mairie@example.org'));
    expect(avis.corps.text).toContain('Un nouveau signalement vient d\'être confirmé sur la carte de Ville de Test.');
    expect(avis.corps.text).toContain(`${SITE}/admin/participer/?espace=test-e2e`);
  });

  test('0.91.4 - Série en cours depuis ce navigateur : rejoint la série, aucun email', async () => {
    const appels = installerFausseBase({
      compter: (f) => (f.email_confirmed === 'eq.false' ? (f.created_at ? 1 : 3) : 0),
    });
    const r = await depot({ ...BASE, appareil: APPAREIL });
    expect(await r.json()).toEqual({ ok: true, etat: 'ajoute', en_attente: 3 });
    expect(mails(appels)).toHaveLength(0);
  });

  test('0.91.5 - Email de confirmation impossible : dépôt et photo effacés, 502', async () => {
    const appels = installerFausseBase({ mailEchoue: true });
    const r = await depot({ ...BASE, photo: PHOTO });
    expect(r.status).toBe(502);
    expect(appelsVers(appels, '/rest/v1/participer_signalements', 'DELETE')).toHaveLength(1);
    expect(appels.some((a) => a.chemin === '/storage/v1/object/participer-photos' && a.methode === 'DELETE')).toBe(true);
  });

  test('0.91.6 - Insertion refusée après l\'envoi de la photo : la photo est effacée, 500', async () => {
    const appels = installerFausseBase({ insertionEchoue: true });
    const r = await depot({ ...BASE, photo: PHOTO });
    expect(r.status).toBe(500);
    expect(appels.some((a) => a.chemin === '/storage/v1/object/participer-photos' && a.methode === 'DELETE')).toBe(true);
    expect(mails(appels)).toHaveLength(0);
  });

  test('0.91.7 - Quotas du jour atteints : 429, rien n\'est enregistré', async () => {
    const appels = installerFausseBase({ reglages: { quota_email_jour: 2 }, compter: (f) => (f.email ? 2 : 0) });
    const r = await depot(BASE);
    expect(r.status).toBe(429);
    expect(appelsVers(appels, '/rest/v1/participer_signalements', 'POST')).toHaveLength(0);
  });

  test('0.91.8 - Module inactif (404), dépôts suspendus (403 avec le message de la ville)', async () => {
    installerFausseBase({ moduleActif: false });
    expect((await depot(BASE)).status).toBe(404);

    installerFausseBase({ reglages: { paused: true, pause_message: 'Reprise lundi' } });
    const r = await depot(BASE);
    expect(r.status).toBe(403);
    expect(await r.json()).toEqual({ error: 'Reprise lundi' });
  });

  test('0.91.9 - Robot (champ piège rempli) : réponse normale, rien n\'est enregistré', async () => {
    const appels = installerFausseBase();
    const r = await depot({ ...BASE, website: 'http://spam.example' });
    expect(await r.json()).toEqual({ ok: true });
    expect(appels).toHaveLength(0);
  });

  test('0.91.10 - Entrées invalides refusées avant tout accès à la base', async () => {
    const appels = installerFausseBase();
    const cas = [
      [{ ...BASE, ville: 'Ville Invalide!' }, 'Paramètre ville invalide'],
      [{ ...BASE, email: 'pas-un-email' }, 'Adresse e-mail invalide'],
      [{ ...BASE, category_key: 'Voirie !' }, 'Catégorie invalide'],
      [{ ...BASE, lat: 91 }, 'Position invalide'],
      [{ ...BASE, lng: 'x' }, 'Position invalide'],
      [{ ...BASE, appareil: 'pas-un-uuid' }, 'Identifiant de navigateur invalide'],
      [{ ...BASE, photo: 'data:image/gif;base64,AAAA' }, 'Photo invalide'],
    ];
    for (const [corps, erreur] of cas) {
      const r = await depot(corps);
      expect(r.status, erreur).toBe(400);
      expect(await r.json()).toEqual({ error: erreur });
    }
    expect(appels).toHaveLength(0);
  });

  test('0.91.11 - Catégorie inconnue de la ville : 400 après lecture des catégories', async () => {
    installerFausseBase();
    const r = await depot({ ...BASE, category_key: 'eclairage' });
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ error: 'Catégorie inconnue' });
  });

  test('0.91.12 - Lecture du dépôt : espaces retirés, textes bornés, adresse e-mail normalisée', () => {
    const { depot } = /** @type {any} */ (lireSignalement({
      ville: ' test-e2e ', email: ' Habitant@Example.org ', category_key: 'voirie', lat: '45.7', lng: '4.8',
      description: `  ${'d'.repeat(1200)}  `, adresse: '   ',
    }));
    expect(depot).toMatchObject({
      ville: 'test-e2e', email: 'Habitant@Example.org', emailNorm: 'habitant@example.org',
      categoryKey: 'voirie', lat: 45.7, lng: 4.8, appareil: '', photo: null, adresse: null,
    });
    expect(depot.description).toHaveLength(1000);
    expect(lireSignalement({ ...BASE, photo: `data:image/png;base64,${Buffer.alloc(4 * 1024 * 1024 + 1).toString('base64')}` }))
      .toEqual({ error: 'Photo trop lourde (4 Mo max)' });
    expect(lireSignalement({ ...BASE, photo: `data:image/webp;base64,${Buffer.from('w').toString('base64')}` }).depot.photo)
      .toMatchObject({ mime: 'image/webp', ext: 'webp' });
  });

  /** Là où mène un lien de confirmation, ouvert avec ces paramètres. */
  const confirmer = async (parametres) => (await confirmation(new Request(`https://openprojets.com/api/participer/confirm?${parametres}`))).headers.get('Location');
  const JETON = '6f1c2d3e-4b5a-4c6d-8e9f-0a1b2c3d4e5f';

  test('0.91.13 - RÉGRESSION : un lien de confirmation coupé ou périmé mène à la carte de la commune, avec un avis', async () => {
    // Il menait à l'accueil du site, qui ne disait rien
    installerFausseBase();
    const avis = `${SITE}/ville/test-e2e/participer?participer=lien-invalide`;
    expect(await confirmer('ville=test-e2e&token=6f1c2d3e-4b5a')).toBe(avis);
    expect(await confirmer(`ville=test-e2e&token=${JETON}`)).toBe(avis);
    // Un lien écrit avant que la ville n'y figure, ou à la ville mal formée : l'index des villes
    expect(await confirmer(`token=${JETON}`)).toBe(`${SITE}/ville/?participer=lien-invalide`);
    expect(await confirmer(`ville=..%2Fadmin&token=${JETON}`)).toBe(`${SITE}/ville/?participer=lien-invalide`);
  });

  test('0.91.14 - RÉGRESSION : Signalement fermé entre-temps ou base en panne, l\'avis arrive sur la carte de la commune', async () => {
    installerFausseBase({ moduleActif: false, ligne: { id: 'x', ville: 'test-e2e', email: 'a@b.fr', email_confirmed: false, suivi_token: 'jeton-suivi', appareil_hash: null } });
    expect(await confirmer(`token=${JETON}`)).toBe(`${SITE}/ville/test-e2e/carte?participer=module-inactif`);
    installerFausseBase({ panne: true });
    expect(await confirmer(`ville=test-e2e&token=${JETON}`)).toBe(`${SITE}/ville/test-e2e/participer?participer=erreur`);
  });

  /* Deuxième vague, réseau faible : la réponse d'un dépôt reçu se perd
     (ascenseur, tunnel, fonction coupée après l'insertion) et la personne
     réappuie sur « Envoyer ». Les compteurs suivent les dépôts gardés. */
  const compterGardes = (f, e) => filtrer(e.lignes, f).length;

  /** Le lien de confirmation que porte un message envoyé. */
  const lienDe = (mail) => /https:\/\/\S+\/api\/participer\/confirm\?\S+/.exec(mail.corps.text)?.[0];

  test('0.91.15 - RÉGRESSION : un nouvel essai après une réponse perdue ne fait pas de second signalement, et renvoie le même lien', async () => {
    // Il rejoignait la série en cours : « Point enregistré », et la collectivité recevait deux fois la même plaque d'égout
    const appels = installerFausseBase({ reglages: { notify_email: 'mairie@example.org', quota_email_jour: 1 }, compter: compterGardes });
    const corps = { ...BASE, appareil: APPAREIL, photo: PHOTO };
    const premier = await (await depot(corps)).json();
    expect(premier).toEqual({ ok: true, etat: 'a_confirmer' });
    // Au plafond du jour, le nouvel essai n'est pas refusé : il n'ajoute rien, et le même lien repart
    const r = await depot(corps);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual(premier);
    expect(appelsVers(appels, '/rest/v1/participer_signalements', 'POST')).toHaveLength(1);
    const [envoye, renvoye] = mails(appels);
    expect(lienDe(renvoye)).toBe(lienDe(envoye));
    expect(lienDe(envoye)).toContain('token=jeton-confirmation');
  });

  test('0.91.16 - RÉGRESSION : le nouvel essai d\'un point ajouté à une série, ou déjà transmis, reçoit la même réponse', async () => {
    const appels = installerFausseBase({ compter: compterGardes });
    await depot({ ...BASE, appareil: APPAREIL });
    const second = { ...BASE, appareil: APPAREIL, lat: 45.76, description: 'Bordure cassée' };
    expect(await (await depot(second)).json()).toEqual({ ok: true, etat: 'ajoute', en_attente: 2 });
    expect(await (await depot(second)).json()).toEqual({ ok: true, etat: 'ajoute', en_attente: 2 });
    expect(appelsVers(appels, '/rest/v1/participer_signalements', 'POST')).toHaveLength(2);

    // L'adresse confirmée, un point part tout de suite ; son nouvel essai ne le transmet pas deux fois
    for (const l of appels.base.lignes) l.email_confirmed = true;
    const troisieme = { ...BASE, appareil: APPAREIL, lng: 4.86 };
    expect(await (await depot(troisieme)).json()).toEqual({ ok: true, etat: 'transmis', reference: 'SIG-0042' });
    const avant = mails(appels).length;
    expect(await (await depot(troisieme)).json()).toEqual({ ok: true, etat: 'transmis', reference: 'SIG-0042' });
    expect(appelsVers(appels, '/rest/v1/participer_signalements', 'POST')).toHaveLength(3);
    expect(mails(appels)).toHaveLength(avant);
  });

  test('0.91.17 - Un autre contenu, une autre photo ou un autre navigateur font bien un nouveau dépôt', async () => {
    const appels = installerFausseBase({ compter: compterGardes });
    const corps = { ...BASE, appareil: APPAREIL, photo: PHOTO };
    await depot(corps);
    await depot({ ...corps, description: 'Nid de poule, plus profond' });
    await depot({ ...corps, adresse: '3 rue A' });
    await depot({ ...corps, photo: `data:image/png;base64,${Buffer.from('autre').toString('base64')}` });
    await depot({ ...corps, lat: 45.7501 });
    expect(appelsVers(appels, '/rest/v1/participer_signalements', 'POST')).toHaveLength(5);
    // Sans identifiant de navigateur (stockage refusé), rien ne dit que c'est la même personne
    const sansAppareil = installerFausseBase({ compter: compterGardes });
    await depot(BASE);
    await depot(BASE);
    expect(appelsVers(sansAppareil, '/rest/v1/participer_signalements', 'POST')).toHaveLength(2);
  });

  test('0.91.20 - RÉGRESSION : un dépôt gardé dont l\'email n\'est jamais parti le reçoit au nouvel essai, sans devenir une cible', async () => {
    // La fonction coupée pendant l'envoi (fournisseur muet jusqu'à la limite de temps) : la ligne reste, rien n'est parti.
    // Le nouvel essai répondait « Le message de confirmation est parti », et le signalement restait un orphelin.
    const appels = installerFausseBase({ mailsMuets: 1, compter: compterGardes });
    const corps = { ...BASE, appareil: APPAREIL };
    depot(corps);
    await expect.poll(() => mails(appels).length).toBe(1);
    expect(await (await depot(corps)).json()).toEqual({ ok: true, etat: 'a_confirmer' });
    expect(appels.base.lignes).toHaveLength(1);
    expect(mails(appels)).toHaveLength(2);
    expect(lienDe(mails(appels)[1])).toContain('token=jeton-confirmation');
    // Chaque renvoi passe par la réservation des envois publics : au plafond de l'adresse, plus rien ne part
    const reservations = appelsVers(appels, '/rest/v1/rpc/reserve_public_mail');
    expect(reservations).toHaveLength(1);
    expect(reservations[0].corps).toMatchObject({ p_kind: 'participer-renvoi', p_recipient: 'habitant@example.org' });
    appels.base.reservation = 'recipient';
    expect(await (await depot(corps)).json()).toEqual({ ok: true, etat: 'a_confirmer' });
    expect(mails(appels)).toHaveLength(2);
  });

  test('0.91.18 - Un dépôt annulé faute d\'email se refait au nouvel essai, avec son email', async () => {
    const appels = installerFausseBase({ mailEchoue: true, compter: compterGardes });
    const corps = { ...BASE, appareil: APPAREIL };
    expect((await depot(corps)).status).toBe(502);
    expect(appels.base.lignes).toHaveLength(0);
    appels.base.mailEchoue = false;
    expect(await (await depot(corps)).json()).toEqual({ ok: true, etat: 'a_confirmer' });
    expect(appels.base.lignes).toHaveLength(1);
    expect(mails(appels)).toHaveLength(2);
  });
});
