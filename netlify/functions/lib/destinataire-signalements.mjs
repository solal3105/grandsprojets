/* ============================================================================
   QUI REÇOIT LES SIGNALEMENTS D'UN ESPACE

   Un signalement n'est « transmis à la collectivité » que si elle a réglé
   l'adresse où elle le reçoit, et si l'espace est le sien. Sinon le dépôt est
   enregistré sans que personne ne soit prévenu : ni la carte ni les e-mails
   ne promettent alors transmission ou suivi, et ils disent à qui s'adresser.
   Seule règle du module : la configuration publique la donne à la carte
   (`sans_destinataire`), les e-mails la lisent ici.
   ============================================================================ */

import { isDemoSpace, isGeneratedSpace } from '../../lib/project-seo.mjs';

const ESSAI = {
  carte: 'carte d\'essai',
  explication: 'Cette carte d\'essai a été faite par Open Projets à partir de sources publiques, sans la commune : '
    + 'les signalements déposés ici ne lui sont pas transmis. Pour qu\'elle intervienne, contactez directement votre mairie.',
};
const DEMONSTRATION = {
  carte: 'carte de démonstration',
  explication: 'Cette carte de démonstration est tenue par Open Projets : les signalements déposés ici ne sont transmis '
    + 'à aucune collectivité. Pour une intervention, contactez directement votre mairie.',
};
const SANS_ADRESSE = {
  carte: 'carte',
  explication: 'Personne ne reçoit encore les signalements de cette carte : ils sont enregistrés, sans être transmis. '
    + 'Pour une intervention, contactez directement votre mairie.',
};

/**
 * @param {string} ville
 * @param {Object|null} settings - réglages du module (participer_settings)
 * @returns {{carte: string, explication: string}|null} null quand la collectivité reçoit les signalements
 */
export function sansDestinataire(ville, settings) {
  if (isGeneratedSpace(ville)) return ESSAI;
  if (isDemoSpace(ville)) return DEMONSTRATION;
  return settings?.notify_email ? null : SANS_ADRESSE;
}
