/**
 * netlify/functions/lib/veille-envois.mjs
 *
 * La veille de nos e-mails : ce qu'elle décide sans réseau. Du 21/10 au 27/12/2026, des
 * réponses partaient vers une adresse sans boîte, et des agents de collectivités ne recevaient
 * plus nos notifications : rien ne le signalait. Resend nous appelle donc dès qu'un de nos
 * messages n'arrive pas (resend-retour.mjs), que le site ou Chantiers l'ait envoyé. Les boîtes
 * où l'on nous répond, auxquelles nous n'écrivons jamais, reçoivent un message de contrôle
 * chaque semaine (adresses-veille-scheduled.mjs) : s'il revient, c'est la même alerte.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { CONTACT_EMAIL } from '../../../admin-src/src/lib/contact.js';
import { SANS_ALERTE } from './mail.mjs';

/** Les boîtes où arrivent les réponses à nos e-mails. Celles de l'équipe reçoivent déjà nos messages. */
export const BOITES = [CONTACT_EMAIL];

/** Le compte Resend sert aussi à d'autres produits : seul ce qui part de notre domaine nous regarde. */
const CHEZ_NOUS = /@openprojets\.com>?\s*$/i;

/** Pourquoi le message n'est pas arrivé, et quoi faire : `null` si l'événement dit autre chose. */
function diagnostic(type, data) {
  if (type === 'email.failed') {
    return {
      raison: `notre service d'envoi n'a pas pu l'expédier${data.failed?.reason ? ` (${data.failed.reason})` : ''}`,
      suite: 'Ouvrez le message dans Resend pour en voir la cause : tant qu\'elle dure, nos autres e-mails peuvent être bloqués aussi.',
    };
  }
  if (type === 'email.suppressed' || (type === 'email.bounced' && data.bounce?.subType === 'Suppressed')) {
    return {
      definitif: true,
      raison: 'notre service d\'envoi n\'écrit plus à cette adresse, après un refus définitif ou un signalement comme indésirable',
      suite: 'Vérifiez l\'adresse avec la personne. Si elle est fausse, corrigez-la. Si elle est juste, ouvrez le message dans Resend et retirez-la de la liste de blocage (« Remove from suppression list »).',
    };
  }
  if (type !== 'email.bounced') return null;
  if (data.bounce?.type === 'Permanent') {
    return {
      definitif: true,
      raison: 'sa messagerie l\'a refusé définitivement, l\'adresse n\'existe sans doute pas ou plus',
      suite: 'Vérifiez l\'adresse avec la personne et corrigez-la. D\'ici là, aucun de nos e-mails ne lui arrivera.',
    };
  }
  return {
    raison: 'sa messagerie l\'a refusé cette fois-ci (boîte pleine, panne ou filtre)',
    suite: 'Nos prochains e-mails lui partiront quand même. Si l\'alerte revient pour cette adresse, prévenez la personne : son service informatique peut autoriser nos envois.',
  };
}

const SUITE_BOITE = 'Cette boîte reçoit les réponses à nos e-mails : tant qu\'elle les refuse, elles se perdent. Demandez à la personne qui gère la messagerie si la boîte existe toujours.';

/**
 * Ce que Chantiers garde d'un de ses e-mails qui n'est pas arrivé, pour que l'administrateur de
 * l'espace corrige l'adresse lui-même : les arguments d'op_chantier_courriel_refuse (dépôt ozon,
 * supabase/migrations/20270102140000_courriels_refuses.sql), ou `null`. C'est la base qui écarte
 * une adresse inscrite dans aucun espace, dont celles à qui seul le site écrit.
 */
export function refusPourChantiers({ type, data }) {
  const cause = diagnostic(type, data);
  if (!cause || !CHEZ_NOUS.test(data.from || '')) return null;
  return {
    p_envoi: data.email_id,
    p_email: data.to[0],
    p_raison: cause.raison.replaceAll('\'', '’'),
    p_definitif: Boolean(cause.definitif),
  };
}

/**
 * L'alerte à envoyer pour un événement de Resend (voir `envoyerAlerte`), ou `null` : un message
 * d'un autre produit, un message bien arrivé, ou un message dont la perte ne se signale pas.
 */
export function alerteDe({ type, data }) {
  const cause = diagnostic(type, data);
  if (!cause || !CHEZ_NOUS.test(data.from || '') || data.tags?.[SANS_ALERTE.nom] === SANS_ALERTE.valeur) return null;
  const destinataires = data.to || [];
  const reponse = data.bounce?.diagnosticCode?.[0];
  return {
    titre: `Un e-mail n'est pas arrivé à ${destinataires.join(', ')}`,
    constats: [
      `Objet : ${data.subject}`,
      `Raison : ${cause.raison}.`,
      ...(reponse ? [`Réponse de la messagerie : ${reponse}`] : []),
    ],
    suite: destinataires.some((a) => BOITES.includes(a)) ? SUITE_BOITE : cause.suite,
    action: { lien: `https://resend.com/emails/${encodeURIComponent(data.email_id)}`, libelle: 'Voir le message dans Resend' },
  };
}

/** Au-delà, un appel signé est rejoué par quelqu'un d'autre : la marge que conseille Svix, qui signe pour Resend. */
const AGE_MAX_MS = 5 * 60_000;

/** L'appel vient-il bien de Resend ? Sa signature porte sur l'identifiant, l'heure et le corps exact. */
export function appelDeResend({ secret, entetes, corps, maintenant }) {
  const [id, heure, signatures] = ['svix-id', 'svix-timestamp', 'svix-signature'].map((nom) => entetes.get(nom) || '');
  if (!(Math.abs(maintenant - Number(heure) * 1000) <= AGE_MAX_MS)) return false;
  const cle = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const attendue = createHmac('sha256', cle).update(`${id}.${heure}.${corps}`).digest();
  return signatures.split(' ').some((s) => {
    const recue = Buffer.from(s.replace(/^v1,/, ''), 'base64');
    return recue.length === attendue.length && timingSafeEqual(recue, attendue);
  });
}
