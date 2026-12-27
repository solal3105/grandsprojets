/* ============================================================================
   TRANSPORT EMAIL COMMUN

   Pas de route : ce fichier est importé par les fonctions qui expédient des
   messages (demo-mail.mjs, tarif-mail.mjs, participer-common.mjs). Il ne
   porte AUCUN contenu de message : uniquement l'expédition. La mise en page
   commune de tous les messages est supabase/functions/_shared/courriel.mjs.

   Deux fournisseurs reconnus, choisis par la variable d'environnement
   présente. Aucune dépendance : les deux exposent une API HTTP simple.
     - RESEND_API_KEY  -> api.resend.com
     - BREVO_API_KEY   -> api.brevo.com (hébergement européen)
   Sans clé, rien n'est envoyé et l'état `non_configure` est remonté : un
   destinataire ne doit jamais attendre un message qui ne part pas sans qu'on
   le sache.

   Le domaine d'expédition doit être vérifié chez le fournisseur, sinon les
   messages partent en indésirable ou sont refusés. C'est la seule étape que le
   code ne peut pas faire à votre place.
   ============================================================================ */

import { CONTACT_EMAIL } from '../../../admin-src/src/lib/contact.js';

// Une adresse qui envoie et ne reçoit pas : openprojets.com n'a pas de boîte
// (aucun enregistrement MX). Les réponses vont à `replyTo`, voir envoyerEmail.
export const EXPEDITEUR_DEFAUT = 'Open Projets <bonjour@openprojets.com>';

// L'équipe qui reçoit les demandes du site, en destinataire ou en copie invisible.
export const EQUIPE = ['solal@vazy.app', 'loic@vazy.app', 'arnaud@vazy.app'];

// « Nom <adresse@domaine> » -> { nom, adresse }, pour Brevo qui les sépare
function decouperExpediteur(valeur) {
  const m = /^\s*(.*?)\s*<\s*([^>]+)\s*>\s*$/.exec(valeur);
  if (m) return { nom: m[1] || 'Open Projets', adresse: m[2] };
  return { nom: 'Open Projets', adresse: valeur.trim() };
}

/** Un appel à l'API Resend, sa réponse lue en JSON. Lève quand Resend refuse, avec sa raison. */
async function appelerResend(chemin, options = {}) {
  const r = await fetch(`https://api.resend.com${chemin}`, {
    ...options,
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, ...options.headers },
  });
  const corps = await r.text().catch(() => '');
  if (!r.ok) throw new Error(`Resend ${r.status} ${corps.slice(0, 200)}`);
  try { return JSON.parse(corps); } catch { return {}; }
}

async function envoyerResend({ to, subject, text, html, from, replyTo, bcc, idempotence }) {
  const body = {
    from,
    to: [to],
    subject,
    text,
    html,
    reply_to: replyTo,
    ...(bcc.length ? { bcc } : {}),
  };
  const { id } = await appelerResend('/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(idempotence ? { 'Idempotency-Key': idempotence } : {}),
    },
    body: JSON.stringify(body),
  });
  return id;
}

/**
 * Où en est un message parti par Resend : `delivered`, `bounced`, `delivery_delayed`…
 * Demande une clé en accès complet : une clé d'envoi seul ne sait pas relire. Lève si Resend refuse.
 * @param {string} id - l'identifiant rendu par envoyerEmail
 */
export const etatDuMessage = async (id) => (await appelerResend(`/emails/${id}`)).last_event;

async function envoyerBrevo({ to, subject, text, html, from, replyTo, bcc }) {
  const exp = decouperExpediteur(from);
  const body = {
    sender: { name: exp.nom, email: exp.adresse },
    to: [{ email: to }],
    subject,
    textContent: text,
    htmlContent: html,
    // Brevo n'accepte qu'une seule adresse de réponse : on garde la première de
    // la liste. Une bascule vers Brevo perdrait donc les suivantes - à savoir.
    replyTo: { email: decouperExpediteur(replyTo[0]).adresse },
    ...(bcc.length ? { bcc: bcc.map((adresse) => ({ email: adresse })) } : {}),
  };
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Brevo ${r.status} ${(await r.text().catch(() => '')).slice(0, 200)}`);
}

/**
 * Expédie un message. Ne lève jamais : rend l'état à consigner.
 * @param {Object} opts
 * @param {string} opts.to        - destinataire unique
 * @param {string} opts.subject
 * @param {string} opts.text      - corps texte brut
 * @param {string} opts.html      - corps HTML
 * @param {string} [opts.from]    - « Nom <adresse> », domaine vérifié obligatoire
 * @param {string[]} [opts.replyTo] - qui reçoit les réponses ; à défaut, notre boîte de contact :
 *   aucun message ne part sans une adresse de réponse qui reçoit
 * @param {string[]} [opts.bcc]   - copies invisibles du destinataire
 * @param {string} [opts.idempotence] - clé d'unicité chez Resend : le même message rejoué avec la même
 *   clé dans les vingt-quatre heures ne repart pas, et rend l'identifiant du premier
 * @returns {Promise<{ status: 'envoye'|'echec'|'non_configure', id?: string, error?: string }>}
 *   (`id` : l'identifiant du message chez Resend, quand c'est lui qui l'envoie)
 */
export async function envoyerEmail({ to, subject, text, html, from = EXPEDITEUR_DEFAUT, replyTo = [], bcc = [], idempotence }) {
  if (!process.env.RESEND_API_KEY && !process.env.BREVO_API_KEY) {
    console.warn('[mail] aucune clé de fournisseur (RESEND_API_KEY ou BREVO_API_KEY) : message non envoyé');
    return { status: 'non_configure' };
  }
  const donnees = { to, subject, text, html, from, replyTo: replyTo.length ? replyTo : [CONTACT_EMAIL], bcc, idempotence };
  try {
    if (!process.env.RESEND_API_KEY) {
      await envoyerBrevo(donnees);
      return { status: 'envoye' };
    }
    const id = await envoyerResend(donnees);
    return id ? { status: 'envoye', id } : { status: 'envoye' };
  } catch (e) {
    const error = String(e?.message || e).slice(0, 300);
    console.error(`[mail] échec d'envoi :: ${error}`);
    return { status: 'echec', error };
  }
}
