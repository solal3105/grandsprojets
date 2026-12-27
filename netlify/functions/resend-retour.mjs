/* ============================================================================
   FONCTION RESEND-RETOUR - POST /api/resend/retour

   Resend l'appelle dès qu'un message du compte ne peut pas arriver. Elle
   prévient Solal quand c'est l'un des nôtres ; le reste, dont les messages
   d'autres produits du même compte, n'est ni gardé ni journalisé. Ce qu'elle
   décide est dans lib/veille-envois.mjs.

   `RESEND_WEBHOOK_SECRET` : le secret de signature du webhook, donné par Resend.
   ============================================================================ */

import { envoyerAlerte } from './lib/alerte.mjs';
import { alerteDe, appelDeResend } from './lib/veille-envois.mjs';

const repondre = (status) => new Response(null, { status });

export default async (req) => {
  if (req.method !== 'POST') return repondre(405);
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    console.error('[resend-retour] RESEND_WEBHOOK_SECRET absente : retour non vérifié, donc ignoré');
    return repondre(503);
  }
  const corps = await req.text();
  if (!appelDeResend({ secret, entetes: req.headers, corps, maintenant: Date.now() })) return repondre(401);

  const evenement = JSON.parse(corps);
  const alerte = alerteDe(evenement);
  if (!alerte) return repondre(204);
  const envoi = await envoyerAlerte(alerte);
  console.error(`[resend-retour] ${evenement.type} ${evenement.data.email_id} :: alerte ${envoi.status}`);
  // En erreur, Resend rappelle plus tard : l'alerte n'est pas perdue
  return repondre(envoi.status === 'envoye' ? 204 : 502);
};

export const config = { path: '/api/resend/retour' };
