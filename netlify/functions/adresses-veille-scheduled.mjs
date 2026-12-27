/* ============================================================================
   FONCTION ADRESSES-VEILLE-SCHEDULED - planifiée le lundi, matin et soir (pas de route)

   Vérifie que les adresses où l'on nous répond reçoivent toujours : un vrai
   message part le matin, le passage du soir relit s'il est arrivé. Solal n'est
   prévenu que si l'un d'eux s'est perdu. Ce qu'elle décide est dans
   lib/veille-adresses.mjs.
   ============================================================================ */

import { envoyerAlerte } from './lib/alerte.mjs';
import { verifierAdresses } from './lib/veille-adresses.mjs';

export async function veiller(maintenant = new Date()) {
  // Seul Resend sait dire si un message est arrivé
  if (!process.env.RESEND_API_KEY) return [];
  const constats = await verifierAdresses(maintenant);
  if (!constats.length) {
    console.log('[adresses-veille] rien à signaler');
    return constats;
  }
  const envoi = await envoyerAlerte({
    titre: 'Une adresse ne reçoit plus nos e-mails',
    constats,
    suite: 'Tant que ce n\'est pas réglé, les réponses à nos e-mails risquent de se perdre. Demandez à la personne qui gère la messagerie si la boîte existe toujours.',
    action: { lien: 'https://resend.com/emails', libelle: 'Voir les envois' },
  });
  console.error(`[adresses-veille] ${constats.length} constat(s), courriel ${envoi.status} :: ${constats.join(' | ')}`);
  return constats;
}

export default async () => {
  await veiller();
};

export const config = { schedule: '0 7,19 * * 1' };
