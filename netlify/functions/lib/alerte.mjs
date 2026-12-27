/* L'e-mail d'alerte des veilles planifiées (diagnostic-veille-scheduled, adresses-veille-scheduled) :
   ce qui ne va pas, quoi faire, où cliquer. Pas de route. */

import { envoyerEmail } from './mail.mjs';
import { bouton, courriel, echapper, liste, texte } from '../../../supabase/functions/_shared/courriel.mjs';

/** Qui reçoit l'alerte : Solal, sur ses deux boîtes. Jamais contact@vazy.app, que l'une des veilles surveille. */
const DESTINATAIRE = { to: 'solal@vazy.app', bcc: ['solal.gendrin@gmail.com'] };

const INTRO = 'La veille a relevé ce qui suit :';

/**
 * @param {Object} o
 * @param {string} o.titre       - ce qui ne va pas, en une phrase sans point
 * @param {string[]} o.constats  - ce qui a été relevé (texte brut)
 * @param {string} o.suite       - quoi faire (texte brut)
 * @param {{ lien: string, libelle: string }} o.action
 * @param {string} [o.module]    - clé de MODULES, quand l'alerte porte sur un module
 */
export function envoyerAlerte({ titre, constats, suite, action, module }) {
  const corps = [
    texte(INTRO),
    liste(constats.map(echapper)),
    texte(echapper(suite)),
    bouton(action.lien, action.libelle),
  ].join('');
  return envoyerEmail({
    ...DESTINATAIRE,
    subject: `Alerte : ${titre[0].toLowerCase()}${titre.slice(1)}`,
    text: [INTRO, constats.map((c) => `- ${c}`).join('\n'), suite, `${action.libelle} : ${action.lien}`].join('\n\n'),
    html: courriel({ titre, corps, module, etiquette: 'Alerte' }),
  });
}
