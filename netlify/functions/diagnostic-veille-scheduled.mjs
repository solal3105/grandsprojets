/* ============================================================================
   FONCTION DIAGNOSTIC-VEILLE-SCHEDULED - planifiée chaque quart d'heure (pas de route)

   Prévient l'équipe par courriel dès que le Diagnostic terrain ne répond plus :
   une vraie question échouée, ou la question de contrôle posée au moteur qui
   n'aboutit pas. Ce qu'elle décide est dans lib/veille-diagnostic.mjs.
   ============================================================================ */

import { creerMoteur, moteurConfigure } from './lib/assistant-moteur.mjs';
import { CAPACITES_CARTE, PLAFOND_REPONSE, bilanDe } from './lib/assistant-diagnostic.mjs';
import { hasServiceKey, svcSelect } from './lib/supabase-service.mjs';
import { envoyerEmail } from './lib/mail.mjs';
import { courriel, echapper, liste, texte, bouton } from '../../supabase/functions/_shared/courriel.mjs';
import {
  SONDE, bilanDeSonde, constats, creneauDeSonde, fenetreDesQuestions, jobDeSonde, questionEnEchec, sondeAuPassage,
} from './lib/veille-diagnostic.mjs';

/** Qui reçoit l'alerte : Solal, sur ses deux boîtes. */
const ALERTE = { a: 'solal@vazy.app', copies: ['solal.gendrin@gmail.com'] };

/** Les vraies questions de la fenêtre qui n'ont pas abouti. Une question restée « en cours » parce que sa page
 *  s'est fermée est relue chez le moteur : elle n'est signalée que si le moteur n'y a pas répondu non plus. */
async function questionsEnEchec(moteur, maintenant) {
  const { depuis, jusqua } = fenetreDesQuestions(maintenant);
  const lignes = await svcSelect('diagnostic_questions', {
    select: 'id,ville,territoire,status,question,created_at',
    and: `(created_at.gte.${depuis},created_at.lt.${jusqua})`,
  });
  const echecs = [];
  for (const q of lignes.filter(questionEnEchec)) {
    if (q.status === 'running' && bilanDe(await moteur.tous(q.id).catch(() => [])).status === 'complete') continue;
    echecs.push(q);
  }
  return echecs;
}

/** Relit la question de contrôle du créneau précédent, puis pose celle du créneau. */
async function sonder(moteur, maintenant) {
  const creneau = creneauDeSonde(maintenant);
  const lire = (n) => moteur.tous(jobDeSonde(n)).catch(() => null);
  const derniere = await lire(creneau - 1);
  const relue = bilanDeSonde(derniere, derniere?.length ? null : await lire(creneau - 2));
  try {
    await moteur.lancer({
      job: jobDeSonde(creneau), territoire: SONDE.territoire, conversation: jobDeSonde(creneau), tour: 1,
      question: SONDE.question, history: [], plafond: PLAFOND_REPONSE, capacites: CAPACITES_CARTE, espace: { couches: [] },
    });
  } catch (e) {
    return { ok: false, raison: `le moteur refuse la question de contrôle (${e.message})` };
  }
  return relue;
}

async function prevenir(lignes) {
  const corps = [
    texte('La veille du Diagnostic terrain a relevé ce qui suit :'),
    liste(lignes.map(echapper)),
    texte('Posez une question sur l\'essai public pour voir ce que voit un visiteur, puis lisez les journaux du moteur sur Netlify.'),
    bouton('https://openprojets.com/diagnostic/essai/', 'Ouvrir l\'essai'),
  ].join('');
  const html = courriel({ titre: 'Le Diagnostic terrain ne répond plus', corps, module: 'diagnostic', etiquette: 'Alerte' });
  return envoyerEmail({
    to: ALERTE.a, bcc: ALERTE.copies, subject: 'Alerte : le Diagnostic terrain ne répond plus',
    text: `La veille du Diagnostic terrain a relevé ce qui suit :\n\n${lignes.map((l) => `- ${l}`).join('\n')}`, html,
  });
}

export async function veiller(maintenant = Date.now(), moteur = creerMoteur()) {
  if (!hasServiceKey() || !moteurConfigure()) return [];
  const [echecs, sonde] = await Promise.all([
    questionsEnEchec(moteur, maintenant).catch((e) => { console.error('[diagnostic-veille] questions ::', e.message); return []; }),
    sondeAuPassage(maintenant) ? sonder(moteur, maintenant) : null,
  ]);
  const lignes = constats({ echecs, sonde });
  if (lignes.length) {
    const envoi = await prevenir(lignes);
    console.error(`[diagnostic-veille] ${lignes.length} constat(s), courriel ${envoi.status} :: ${lignes.join(' | ')}`);
  } else {
    console.log(`[diagnostic-veille] rien à signaler${sonde ? ' (question de contrôle relue et posée)' : ''}`);
  }
  return lignes;
}

export default async () => {
  await veiller();
};

export const config = { schedule: '*/15 * * * *' };
