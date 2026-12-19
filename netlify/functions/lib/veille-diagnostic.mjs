/**
 * netlify/functions/lib/veille-diagnostic.mjs
 *
 * La veille du Diagnostic terrain : ce qu'elle décide sans réseau. Le 17/12/2026,
 * une livraison du moteur a fait échouer presque chaque question pendant deux
 * jours sans que personne le sache. La veille (diagnostic-veille-scheduled.mjs)
 * regarde deux choses et prévient l'équipe dès que l'une va mal :
 *  - les vraies questions : chacune est relue une fois, un quart d'heure après
 *    avoir été posée ; une question échouée, ou toujours sans réponse, est signalée ;
 *  - une sonde : une vraie question posée au moteur à intervalle régulier, relue
 *    au passage suivant, pour qu'une panne se voie aussi quand personne ne pose de question.
 */

import { bilanDe } from './assistant-diagnostic.mjs';

/** Pas de la tâche planifiée : chaque question réelle est relue une fois, à ce pas. */
export const PAS_MS = 15 * 60_000;
/** Une question met une minute à trois au plus : relue un pas après avoir été posée, elle est réglée. */
export const RECUL_MS = PAS_MS;
/**
 * Intervalle de la sonde. Une sonde coûte une vraie réponse (5 à 20 centimes) : toutes les six heures, une panne
 * se voit dans la demi-journée même un dimanche sans visiteur, pour moins d'un dollar par jour. Quand le Diagnostic
 * sert, ce sont les vraies questions qui la font voir dans la demi-heure.
 */
export const SONDE_MS = 6 * 60 * 60_000;

/** La question de la sonde : un lieu nommé, pour passer par le plan de lecture, là où la panne du 17/12 cassait tout. */
export const SONDE = {
  territoire: 'dijon-metropole',
  question: 'Combien d\'accidents corporels ont eu lieu autour de la gare de Dijon depuis 2020 ?',
};

/** Le créneau de la sonde où tombe un instant, et l'identifiant de la question posée dans ce créneau. */
export const creneauDeSonde = (maintenant) => Math.floor(maintenant / SONDE_MS);
export const jobDeSonde = (creneau) => `veille-diagnostic-${creneau}`;
/** La sonde n'agit qu'au premier passage de chaque créneau : elle relit celle du créneau précédent, puis en pose une. */
export const sondeAuPassage = (maintenant) => maintenant - creneauDeSonde(maintenant) * SONDE_MS < PAS_MS;

/** La fenêtre des questions réelles relues à ce passage : posées entre deux et un pas plus tôt. */
export function fenetreDesQuestions(maintenant) {
  const fin = Math.floor((maintenant - RECUL_MS) / PAS_MS) * PAS_MS;
  return { depuis: new Date(fin - PAS_MS).toISOString(), jusqua: new Date(fin).toISOString() };
}

/** Une question réelle qui n'a pas abouti : échouée, expirée, ou encore en cours un quart d'heure après. */
export const questionEnEchec = (q) => q.status === 'failed' || q.status === 'expired' || q.status === 'running';

/** Ce que dit la sonde relue : rien quand elle a répondu, sinon la raison, avec le message d'erreur du moteur. */
export function bilanDeSonde(events, avantDerniere = null) {
  // Sans trace, on ne sait si elle a été posée que si celle d'avant l'a été : sinon c'est le premier
  // passage de la veille (ou une absence déjà signalée), et l'on se tait plutôt que d'alerter à tort.
  if (!events?.length) {
    return avantDerniere?.length ? { ok: false, raison: 'la question de contrôle n\'a laissé aucune trace chez le moteur' } : null;
  }
  if (bilanDe(events).status === 'complete') return { ok: true };
  const erreur = [...events].reverse().find((e) => e.type === 'error');
  return { ok: false, raison: erreur?.message ? `la question de contrôle a échoué : ${erreur.message}` : 'la question de contrôle n\'a pas abouti' };
}

/** Les constats d'un passage, en phrases : vide quand tout va bien. */
export function constats({ echecs = [], sonde = null }) {
  const lignes = [];
  if (sonde && !sonde.ok) lignes.push(`Le moteur ne répond plus : ${sonde.raison}.`);
  for (const q of echecs) {
    const etat = q.status === 'running' ? 'toujours sans réponse' : 'échouée';
    lignes.push(`Question ${etat} sur ${q.territoire} (${q.ville}, ${q.created_at}) : « ${String(q.question || '').slice(0, 140)} »`);
  }
  return lignes;
}
