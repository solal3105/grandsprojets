/**
 * netlify/functions/lib/veille-adresses.mjs
 *
 * La veille des adresses où l'on nous répond. Du 21/10 au 27/12/2026, des e-mails
 * sont partis d'une adresse qui n'avait pas de boîte : les réponses se perdaient et
 * rien ne le signalait. Chaque lundi, adresses-veille-scheduled.mjs écrit donc
 * vraiment à ces adresses le matin, et relit le soir si le message est arrivé.
 */

import { CONTACT_EMAIL } from '../../../admin-src/src/lib/contact.js';
import { envoyerEmail, etatDuMessage } from './mail.mjs';

/**
 * Les boîtes surveillées : celles où l'on nous écrit et que personne ne regarde comme la sienne. Les
 * boîtes personnelles de l'équipe n'y sont pas : leur propriétaire voit aussitôt qu'elles sont muettes.
 */
export const BOITES = [CONTACT_EMAIL];

/** Première heure (UTC) du passage du soir, qui relit. Avant elle, le passage du matin ne fait qu'envoyer. */
const SOIR = 12;

/** Ce que dit Resend d'un message arrivé : remis, ou déjà ouvert ou cliqué. */
const ARRIVE = new Set(['delivered', 'opened', 'clicked']);

/** Les autres états, en français ; un état inconnu est rendu tel quel. */
const RAISONS = {
  bounced: 'la messagerie l\'a refusé, la boîte n\'existe sans doute plus',
  suppressed: 'Resend n\'y envoie plus rien, après un refus précédent',
  complained: 'il a été classé en indésirable',
  delivery_delayed: 'la messagerie ne répond pas',
  failed: 'Resend n\'a pas pu l\'envoyer',
};

/** Ce qu'il y a à signaler d'un message de contrôle relu : null quand il est arrivé. */
export function constat(adresse, etat) {
  if (ARRIVE.has(etat)) return null;
  return `${adresse} n'a pas reçu le message de contrôle de ce matin : ${RAISONS[etat] || `Resend le dit « ${etat} »`}.`;
}

/* Du texte seul, daté du jour : rejoué le soir avec la même clé, le message est identique et ne
   repart pas, Resend rend l'identifiant de celui du matin. Rien à garder en base entre les deux. */
const envoyerControle = (adresse, jour) => envoyerEmail({
  to: adresse,
  subject: `Contrôle automatique du ${jour}, rien à faire`,
  text: [
    'Bonjour,',
    'Ce message vérifie chaque lundi que cette adresse reçoit bien les réponses à nos e-mails. Il n\'y a rien à faire, vous pouvez le supprimer.',
    'Open Projets',
  ].join('\n\n'),
  idempotence: `veille-adresses/${jour}/${adresse}`,
});

async function verifier(adresse, maintenant) {
  const envoi = await envoyerControle(adresse, maintenant.toISOString().slice(0, 10));
  if (envoi.status !== 'envoye') return `Le message de contrôle à ${adresse} n'est pas parti : ${envoi.error}.`;
  if (maintenant.getUTCHours() < SOIR) return null;
  try {
    return constat(adresse, await etatDuMessage(envoi.id));
  } catch (e) {
    return `Impossible de savoir si ${adresse} reçoit : ${e.message}.`;
  }
}

/** Les constats d'un passage, en phrases : vide quand tout va bien. */
export async function verifierAdresses(maintenant) {
  return (await Promise.all(BOITES.map((adresse) => verifier(adresse, maintenant)))).filter(Boolean);
}
