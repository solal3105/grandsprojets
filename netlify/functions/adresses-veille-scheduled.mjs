/* ============================================================================
   FONCTION ADRESSES-VEILLE-SCHEDULED - planifiée le lundi matin (pas de route)

   Écrit aux boîtes où l'on nous répond, pour savoir qu'elles reçoivent toujours :
   nous ne leur écrivons jamais autrement, donc rien d'autre ne le dirait. Si le
   message revient, Resend appelle resend-retour.mjs, qui prévient Solal. En début
   de semaine et de journée, parce qu'il y a alors quelqu'un pour réparer.
   ============================================================================ */

import { envoyerEmail } from './lib/mail.mjs';
import { BOITES } from './lib/veille-envois.mjs';

export default async () => {
  for (const to of BOITES) {
    const envoi = await envoyerEmail({
      to,
      subject: 'Contrôle automatique du lundi, rien à faire',
      text: [
        'Bonjour,',
        'Ce message vérifie chaque lundi que cette adresse reçoit toujours les réponses à nos e-mails. Il n\'y a rien à faire, vous pouvez le supprimer.',
        'Open Projets',
      ].join('\n\n'),
    });
    console.log(`[adresses-veille] contrôle de ${to} : ${envoi.status}`);
  }
};

export const config = { schedule: '0 7 * * 1' };
