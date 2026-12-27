/* ============================================================================
   INVITATION D'UN UTILISATEUR DANS UN ESPACE (console d'administration)

   Le cœur de la fonction « invite-user » (netlify/functions/invite-user.mjs),
   sans réseau ni Supabase : la fonction lui passe un « annuaire » (les appels
   d'administration Auth et la table profiles) et un « facteur » (l'envoi
   d'e-mail). La suite Playwright
   importe ce fichier tel quel et lui donne des doublures, pour jouer chaque
   cas d'échec sans créer de compte ni envoyer de message.

   La règle qui gouverne tout le fichier : une invitation n'est réussie que si
   l'e-mail est parti. Le 3 novembre 2026, l'ancienne fonction créait le
   compte, échouait à envoyer le lien (« Signups not allowed for this
   instance ») puis répondait 200 : la console affichait « Invitation
   envoyée » et les deux agents de Grenoble Alpes Métropole n'ont jamais rien
   reçu. Ici, chaque échec remonte avec un statut d'erreur et une phrase
   lisible, et un compte créé pour une invitation qui n'a pas pu partir est
   supprimé : un nouvel essai repart de zéro.

   Trois situations, selon le compte qui porte déjà l'adresse :
   - aucun compte : un lien d'invitation est fabriqué (le compte naît avec),
     le profil reçoit le rôle et l'espace demandés, l'e-mail part ;
   - un compte jamais utilisé (aucune connexion) : c'est une relance, un lien
     de connexion neuf part, l'espace est ajouté au profil s'il manque ;
   - un compte déjà utilisé : l'espace est ajouté au profil s'il manque, aucun
     e-mail (la personne se connecte comme d'habitude).
   Le rôle d'un compte qui a un espace n'est jamais changé ici : un profil
   porte un seul rôle pour tous ses espaces, et le changer est un geste
   explicite de la page Utilisateurs. Un compte sans espace (son accès a été
   retiré, ou il ne sert qu'à Chantiers) prend le rôle demandé, comme un
   nouveau venu.

   Le lien du message n'ouvre jamais la session à lui seul (`lienDeConnexion`).
   Le 17 novembre 2026, on a vu que l'antivirus de messagerie de Grenoble
   Alpes Métropole ouvre chaque lien reçu quelques secondes après l'arrivée du
   mail : un lien de Supabase, à usage unique, était consommé par l'antivirus,
   et l'agent tombait ensuite sur « lien expiré ». Le lien mène donc à notre
   page de connexion avec le jeton, et c'est le bouton « Me connecter » de
   cette page qui ouvre la session. Un antivirus ouvre la page sans cliquer.
   ============================================================================ */

import { courriel, texte, bouton, lien as lienTexte, echapper } from '../../../supabase/functions/_shared/courriel.mjs';
import { cheminInterne } from '../../../admin-src/src/lib/securite.js';

export const ROLES = ['admin', 'invited'];
const ROLE_LIBELLE = { admin: 'administrateur', invited: 'contributeur' };
const VILLE_VALIDE = /^[a-z0-9-]+$/i;
const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Erreur dont le message est montré tel quel dans la console. */
export class RefusInvitation extends Error {
  constructor(statut, message, detail) {
    super(message);
    this.statut = statut;
    if (detail) this.detail = detail;
  }
}

const normaliserEmail = (email) => String(email || '').trim().toLowerCase();

/** Liste des villes d'un profil, quelle que soit sa forme en base (tableau ou texte). */
export function villesDuProfil(ville) {
  if (Array.isArray(ville)) return ville.filter(Boolean);
  if (typeof ville === 'string' && ville.trim()) {
    const brut = ville.trim();
    if (brut.startsWith('{') || brut.startsWith('[')) {
      return brut.replace(/^[{[]|[}\]]$/g, '').split(',').map((v) => v.replace(/"/g, '').trim()).filter(Boolean);
    }
    return [brut];
  }
  return [];
}

/**
 * Adresse de retour d'un lien envoyé par e-mail : la page `chemin` (par défaut
 * la connexion) du domaine d'où vient la demande, si ce domaine est l'un des
 * nôtres. Sinon, celle du domaine principal.
 */
export function adresseDeRetour(origine, domainesAutorises, chemin = '/login/') {
  const principal = `https://${domainesAutorises[0]}${chemin}`;
  try {
    const url = new URL(origine);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (local || domainesAutorises.includes(url.hostname)) return `${url.origin}${chemin}`;
  } catch { /* origine absente ou illisible : domaine principal */ }
  return principal;
}

/** Types de lien que la page de connexion sait ouvrir (verifyOtp). */
export const TYPES_DE_LIEN = ['invite', 'magiclink'];

/**
 * Le lien envoyé par e-mail : la page de connexion `retour`, avec le jeton
 * haché que Supabase fabrique (generateLink, `hashed_token`) et son type.
 * La page ne l'échange contre une session qu'au clic sur « Me connecter ».
 * Le type passe avant le jeton : une messagerie qui coupe une adresse trop
 * longue en emporte la fin, et la page dit alors que le lien est incomplet.
 * `suite`, la page où mener la personne connectée, ne garde qu'un chemin de
 * notre site (`cheminInterne`) ; il vient en dernier, une coupure le perd
 * sans abîmer le jeton.
 */
export function lienDeConnexion(retour, { jeton, type }, suite = null) {
  if (!jeton || !TYPES_DE_LIEN.includes(type)) throw new Error('jeton ou type de lien absent');
  const url = new URL(retour);
  url.search = '';
  url.hash = '';
  url.searchParams.set('type', type);
  url.searchParams.set('token_hash', jeton);
  const chemin = cheminInterne(suite, url.origin);
  if (chemin) url.searchParams.set('redirect', chemin);
  return url.toString();
}

/**
 * Le message d'invitation ou de relance, en texte et en HTML.
 * `lien` mène à la page de connexion (`lienDeConnexion`), `connexion` à
 * celle où l'on demande un nouveau lien. `inviteur`, l'adresse de la
 * personne qui invite, est nommée : le message vient d'un expéditeur que
 * l'invitée ne connaît pas, et une réponse lui revient (Répondre à).
 */
export function composerMessage({ type, espace, role, lien, connexion, inviteur = null }) {
  const libelle = ROLE_LIBELLE[role] || 'contributeur';
  const objet = type === 'relance'
    ? `Votre accès à ${espace} sur Open Projets`
    : `Invitation à rejoindre ${espace} sur Open Projets`;
  const intro = type === 'relance'
    ? `Voici un nouveau lien pour ouvrir votre accès ${libelle} à l’espace ${espace} sur Open Projets.`
    : `${inviteur || 'Une personne de cet espace'} vous invite à rejoindre l’espace ${espace} sur Open Projets, avec un accès ${libelle}.`;
  const expire = 'Ce lien est personnel et vaut pour une connexion. S’il a déjà servi ou a expiré, votre compte existe quand même : sur '
    + `${connexion}, saisissez cette même adresse pour recevoir un nouveau lien.`;
  const question = inviteur ? `Une question ? Répondez à ce message, votre réponse ira à ${inviteur}.` : '';
  const lignes = [
    'Bonjour,',
    '',
    intro,
    '',
    `Ouvrez ce lien sur l’appareil où vous voulez vous connecter, puis cliquez sur « Me connecter » pour activer votre accès : ${lien}`,
    '',
    expire,
    '',
    'Par la suite, vous vous connecterez de la même façon, sans mot de passe : un lien de connexion vous sera envoyé à chaque fois.',
    '',
    ...(question ? [question, ''] : []),
    'Si vous ne vous attendiez pas à ce message, vous pouvez l’ignorer.',
    '',
    'L’équipe Open Projets',
  ];
  const html = courriel({
    titre: type === 'relance' ? `Votre accès à ${espace}` : `Rejoignez ${espace} sur Open Projets`,
    apercu: intro,
    corps: [
      texte('Bonjour,'),
      texte(echapper(intro)),
      bouton(lien, 'Activer mon accès'),
      texte(echapper('Utilisez ce bouton sur l’appareil où vous voulez vous connecter : il ouvre la page de connexion d’Open Projets, où vous cliquerez sur « Me connecter ».')),
      texte(`${echapper('Ce lien est personnel et vaut pour une connexion. S’il a déjà servi ou a expiré, votre compte existe quand même : sur ')}${lienTexte(connexion, connexion.replace(/^https?:\/\//, ''))}${echapper(', saisissez cette même adresse pour recevoir un nouveau lien. Vous vous connecterez ensuite toujours ainsi, sans mot de passe.')}`),
      ...(question ? [texte(echapper(question))] : []),
      texte(echapper('L’équipe Open Projets')),
    ].join('\n'),
    pied: inviteur
      ? `Vous recevez ce message parce que ${inviteur} a demandé pour vous un accès à cet espace. Si vous ne vous y attendiez pas, ignorez-le.`
      : 'Vous recevez ce message parce qu’un accès à cet espace a été demandé pour cette adresse. Si vous ne vous y attendiez pas, ignorez-le.',
  });
  return { objet, texte: lignes.join('\n'), html };
}

/**
 * Invite `email` dans l'espace `ville` avec le rôle `role`, à la demande de
 * `appelant` ({ id, role, villes, email }), que le message nomme.
 *
 * annuaire : {
 *   trouverCompte(email) -> { id, confirme, aDejaUtiliseSonCompte, profil: { role, ville } } | null
 *   lienInvitation(email) -> { id, jeton, type }   (crée le compte)
 *   lienConnexion(email, compte) -> { jeton, type } (compte existant, jamais ouvert)
 *   enregistrerProfil(id, { role, ville })
 *   supprimerCompte(id)
 *   nomEspace(ville) -> string | null
 * }
 * facteur : ({ a, repondreA, objet, texte, html }) -> { id }   (lève une erreur si l'envoi échoue ;
 *   repondreA : l'adresse de la personne qui invite, quand elle est connue)
 *
 * Rend { statut, ... } : 'invite' ou 'relance' (e-mail parti, avec envoi.id),
 * 'ajoute' (espace ajouté sans e-mail), 'deja-membre'. Lève RefusInvitation sinon.
 */
export async function inviter({ appelant, email, ville, role, origine }, { annuaire, facteur, domaines }) {
  const adresse = normaliserEmail(email);
  if (!EMAIL_VALIDE.test(adresse)) throw new RefusInvitation(400, "L'adresse e-mail n'est pas valide.");
  if (!ROLES.includes(role)) throw new RefusInvitation(400, 'Le rôle demandé est inconnu.');
  if (!VILLE_VALIDE.test(String(ville || '')) || ville === 'global') throw new RefusInvitation(400, "L'espace demandé n'est pas valide.");

  if (!appelant || appelant.role !== 'admin') {
    throw new RefusInvitation(403, 'Seul un administrateur peut inviter quelqu\'un.');
  }
  const villesAppelant = villesDuProfil(appelant.villes);
  if (!villesAppelant.includes('global') && !villesAppelant.includes(ville)) {
    throw new RefusInvitation(403, `Vous n'administrez pas l'espace ${ville}.`);
  }

  const retour = adresseDeRetour(origine, domaines);
  const espace = (await annuaire.nomEspace(ville)) || ville;
  const connexion = retour;

  const existant = await annuaire.trouverCompte(adresse);

  if (!existant) {
    let compte;
    try {
      compte = await annuaire.lienInvitation(adresse);
    } catch (e) {
      throw new RefusInvitation(502, "Le lien d'invitation n'a pas pu être créé. Aucun compte n'a été ouvert.", e.message);
    }
    try {
      await annuaire.enregistrerProfil(compte.id, { role, ville: [ville] });
      const lien = lienDeConnexion(retour, compte);
      const message = composerMessage({ type: 'invitation', espace, role, lien, connexion, inviteur: appelant.email || null });
      const envoi = await facteur({ a: adresse, repondreA: appelant.email || null, ...message });
      return { statut: 'invite', email: adresse, role, envoi: { id: envoi?.id || null } };
    } catch (e) {
      // Pas de compte fantôme : sans e-mail, personne ne pourrait l'ouvrir, et
      // il bloquerait une nouvelle invitation à la même adresse.
      await annuaire.supprimerCompte(compte.id).catch(() => {});
      throw new RefusInvitation(502, `L'e-mail d'invitation n'a pas pu partir. Aucun compte n'a été ouvert, vous pouvez réessayer.`, e.message);
    }
  }

  const villes = villesDuProfil(existant.profil?.ville);
  const manque = !villes.includes(ville) && !villes.includes('global');
  const roleActuel = villes.length ? existant.profil?.role || 'invited' : role;
  if (manque) {
    try {
      await annuaire.enregistrerProfil(existant.id, { role: roleActuel, ville: [...villes, ville] });
    } catch (e) {
      throw new RefusInvitation(502, "L'espace n'a pas pu être ajouté à ce compte.", e.message);
    }
  }

  if (existant.aDejaUtiliseSonCompte) {
    return { statut: manque ? 'ajoute' : 'deja-membre', email: adresse, role: roleActuel };
  }

  // Compte jamais ouvert : l'invitation précédente n'a pas servi, on en renvoie une.
  let lien;
  try {
    lien = lienDeConnexion(retour, await annuaire.lienConnexion(adresse, existant));
  } catch (e) {
    throw new RefusInvitation(502, "Le lien de connexion n'a pas pu être créé.", e.message);
  }
  try {
    const message = composerMessage({ type: 'relance', espace, role: roleActuel, lien, connexion, inviteur: appelant.email || null });
    const envoi = await facteur({ a: adresse, repondreA: appelant.email || null, ...message });
    return { statut: 'relance', email: adresse, role: roleActuel, roleDemande: role, envoi: { id: envoi?.id || null } };
  } catch (e) {
    throw new RefusInvitation(502, "L'e-mail n'a pas pu partir. Le compte existe toujours, vous pouvez renvoyer l'invitation.", e.message);
  }
}
