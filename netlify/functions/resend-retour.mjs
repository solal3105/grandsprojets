/* ============================================================================
   FONCTION RESEND-RETOUR - POST /api/resend/retour

   Resend l'appelle dès qu'un message du compte ne peut pas arriver. Quand
   c'est l'un des nôtres, elle prévient Solal et l'écrit pour Chantiers, où
   l'administrateur d'un espace lit les adresses qui nous refusent ; le reste,
   dont les messages d'autres produits du même compte, n'est ni gardé ni
   journalisé. Ce qu'elle décide est dans lib/veille-envois.mjs.

   `RESEND_WEBHOOK_SECRET` : le secret de signature du webhook, donné par Resend.
   ============================================================================ */

import { envoyerAlerte } from './lib/alerte.mjs';
import { svcRpc } from './lib/supabase-service.mjs';
import { alerteDe, appelDeResend, refusPourChantiers } from './lib/veille-envois.mjs';

const repondre = (status) => new Response(null, { status });

/** Écrit le refus pour Chantiers. Rend faux si la base n'a pas répondu. */
async function garderPourChantiers(refus) {
  try {
    await svcRpc('op_chantier_courriel_refuse', refus);
    return true;
  } catch (erreur) {
    console.error('[resend-retour] refus non écrit pour Chantiers ::', erreur.message);
    return false;
  }
}

/** Prévient Solal. Rend faux si l'alerte n'est pas partie. */
async function prevenir(evenement, alerte) {
  const envoi = await envoyerAlerte(alerte);
  console.error(`[resend-retour] ${evenement.type} ${evenement.data.email_id} :: alerte ${envoi.status}`);
  return envoi.status === 'envoye';
}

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
  const refus = refusPourChantiers(evenement);
  const alerte = alerteDe(evenement);
  const faits = await Promise.all([!refus || garderPourChantiers(refus), !alerte || prevenir(evenement, alerte)]);
  // En erreur, Resend rappelle plus tard : ni l'alerte ni le refus ne sont perdus
  return repondre(faits.every(Boolean) ? 204 : 502);
};

export const config = { path: '/api/resend/retour' };
