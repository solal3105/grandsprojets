/* ============================================================================
   FONCTION INVITE-USER - route /api/invite-user (POST { email, ville, role })

   Appelée par l'administration (page Utilisateurs, inviteUser de
   admin-src/src/lib/donnees/comptes.js) pour inviter quelqu'un dans un espace,
   ou lui renvoyer son invitation.

   Toute la logique est dans lib/inviter.mjs, testée sans réseau par
   tests/unauth.invitation.spec.js. Ce fichier ne fait que brancher les vrais
   services : Supabase Auth (comptes et liens, clé de service), la table
   profiles, l'envoi d'e-mail commun. Le jeton est fabriqué par Supabase sans
   rien envoyer, et c'est nous qui l'envoyons dans un lien vers notre page de
   connexion : un antivirus qui ouvre le lien ne le consomme pas. Le lien
   revient au déploiement qui l'a envoyé (production ou aperçu d'une PR).
   ============================================================================ */

import { inviter, RefusInvitation } from './lib/inviter.mjs';
import { domainesDeRetour } from './lib/lien-connexion.mjs';
import { envoyerEmail, EQUIPE } from './lib/mail.mjs';
import { getAuthedUser, getCorsHeaders, jsonResp, preflightResp } from './lib/http.mjs';
import { authLien, authSupprimer, hasServiceKey, svcInsert, svcRpc, svcSelect } from './lib/supabase-service.mjs';

// bonjour@openprojets.com n'a pas de boîte : une réponse va à la personne qui
// invite ; à défaut, à l'équipe, ou aux adresses de INVITATION_REPLY_TO quand
// la variable est posée.
const REPONDRE_A = process.env.INVITATION_REPLY_TO
  ? process.env.INVITATION_REPLY_TO.split(',').map((a) => a.trim()).filter(Boolean)
  : EQUIPE;

const annuaire = {
  async trouverCompte(email) {
    const data = await svcRpc('compte_par_email', { p_email: email });
    const c = Array.isArray(data) ? data[0] : data;
    if (!c) return null;
    return {
      id: c.id,
      confirme: !!c.email_confirmed_at,
      aDejaUtiliseSonCompte: !!c.last_sign_in_at,
      profil: { role: c.role, ville: c.ville },
    };
  },
  async lienInvitation(email) {
    const lien = await authLien('invite', email);
    if (!lien.id) throw new Error('compte absent de la réponse');
    return lien;
  },
  // Adresse jamais confirmée : une nouvelle invitation (Supabase la permet tant que le
  // compte n'est pas confirmé). Adresse confirmée mais jamais utilisée : un lien de connexion.
  lienConnexion: (email, compte) => authLien(compte.confirme ? 'magiclink' : 'invite', email),
  // Le profil est normalement créé par le déclencheur on_auth_user_created : upsert au cas où.
  async enregistrerProfil(id, profil) {
    await svcInsert('profiles', { id, role: profil.role, ville: profil.ville }, { returning: false, onConflict: 'id' });
  },
  async supprimerCompte(id) {
    await authSupprimer(id).catch((e) => console.error(`[invite-user] compte ${id} non supprimé après un échec d'envoi : ${e.message}`));
  },
  async nomEspace(ville) {
    const rows = await svcSelect('city_branding', { select: 'brand_name', ville: `eq.${ville}` }).catch(() => []);
    return rows[0]?.brand_name || null;
  },
};

// Le facteur lève une erreur si le message n'est pas parti : l'invitation échoue avec lui.
async function facteur({ a, repondreA, objet, texte, html }) {
  const envoi = await envoyerEmail({ to: a, subject: objet, text: texte, html, replyTo: repondreA ? [repondreA] : REPONDRE_A });
  if (envoi.status !== 'envoye') throw new Error(`envoi ${envoi.status}${envoi.error ? ` : ${envoi.error}` : ''}`);
  return envoi;
}

export default async (req) => {
  const cors = getCorsHeaders(req);
  const json = (status, body) => jsonResp(status, body, { ...cors, 'Content-Type': 'application/json' });
  if (req.method === 'OPTIONS') return preflightResp(cors);
  if (req.method !== 'POST') return json(405, { error: 'Méthode non autorisée' });
  if (!hasServiceKey()) return json(503, { error: "Les invitations ne sont pas configurées sur ce serveur. Rien n'a été envoyé." });

  // Qui appelle : la session de l'administration, vérifiée par Supabase Auth.
  const session = await getAuthedUser(req);
  if (!session) return json(401, { error: 'Session expirée : reconnectez-vous.' });

  let corps;
  try { corps = await req.json(); } catch { return json(400, { error: 'Requête illisible.' }); }

  try {
    const [profil] = await svcSelect('profiles', { select: 'role,ville', id: `eq.${session.id}` });
    const resultat = await inviter(
      {
        appelant: profil ? { id: session.id, role: profil.role, villes: profil.ville, email: session.email } : null,
        email: corps?.email,
        ville: corps?.ville,
        role: corps?.role || 'invited',
        origine: req.headers.get('origin') || '',
      },
      { annuaire, facteur, domaines: domainesDeRetour(req.url) },
    );
    console.log(`[invite-user] invitation ${resultat.statut}${resultat.envoi?.id ? ` (Resend ${resultat.envoi.id})` : ''}`);
    return json(200, resultat);
  } catch (e) {
    if (e instanceof RefusInvitation) {
      console.error(`[invite-user] refusée (${e.statut}) : ${e.message}${e.detail ? ` - ${e.detail}` : ''}`);
      return json(e.statut, { error: e.message, ...(e.detail ? { detail: e.detail } : {}) });
    }
    console.error('[invite-user] erreur inattendue ::', e?.message);
    return json(500, { error: "L'invitation a échoué sur une erreur inattendue. Rien n'a été envoyé." });
  }
};

export const config = { path: '/api/invite-user' };
