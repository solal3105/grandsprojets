/* ============================================================================
   LE RELAIS : UNE GÉNÉRATION VA AU BOUT MÊME SI LA PAGE SE FERME

   Une génération est une suite d'invocations courtes, et c'est le navigateur
   qui ouvrait chacune après l'annonce de la précédente. Une page fermée, un
   onglet mis en veille ou un poste qu'on quitte arrêtaient donc tout au milieu,
   l'IA déjà payée et la carte jamais publiée : Saint-Denis le 10/12/2026, page
   quittée au bout de trois minutes sur les six à huit annoncées, la génération
   en parfait état.

   La plateforme ne dit pas à une fonction que sa page est partie : le flux
   continue d'accepter ce qu'on lui écrit. Le départ se lit donc au silence du
   brouillon. Une page présente ouvre la phase suivante dans la seconde ; un
   brouillon qui attend sa suite depuis `SILENCE_MS` n'a plus de page. La tâche
   de chaque minute (demo-reprise-scheduled) ouvre alors la phase elle-même,
   avec `relais=1`, et raccroche. Une invocation relayée sait que personne ne
   l'écoute : à sa fin, elle ouvre la suivante de la même façon, jusqu'à la
   carte publiée. La plateforme coupe une chaîne d'appels d'une fonction à
   elle-même au-delà d'une dizaine (vu le 10/12/2026 : le onzième refusé) ; le
   brouillon redevient alors silencieux et la tâche relance une chaîne neuve.
   Le visiteur qui revient voit la carte se reconstruire.
   ============================================================================ */

import { ageDuBrouillonMin, verrouVivant } from '../demo-tranches.mjs';
import { REPRISE_DU_VERROU, SUITE_DU_BROUILLON } from './phases.mjs';

/* Invocations relayées de suite au plus. Une métropole en enchaîne une
   trentaine ; au-delà, c'est une boucle et on s'arrête. */
export const RELAIS_MAX = 60;
/* Une phase qui demande à être rejouée sans le visiteur ne l'est que deux
   fois de suite : ses propres compteurs d'échecs bornent déjà la dépense,
   celui-ci borne les erreurs qui n'en ont pas (brouillon introuvable). */
export const ESSAIS_MAX = 2;
/* Le silence au-delà duquel un brouillon n'a plus de page. Une page ouvre la
   suite dans la seconde, ou après une reprise de deux secondes ; une phase en
   cours tient son verrou, qui a sa propre règle (verrouVivant). */
export const SILENCE_MS = 45000;
/* Au-delà, la route d'analyse tient le brouillon pour abandonné et repart de
   zéro au prochain visiteur : la reprise ne le touche plus. */
const ABANDON_MIN = 15;
// Le relais attend seulement que l'invocation suivante ait démarré
const ATTENTE_DEMARRAGE_MS = 15000;

/**
 * Ce que l'invocation relayée qui se termine doit relayer à son tour, ou null.
 * @param {{suite?: {next: string, ville: string} | null, repriseDemandee?: boolean}} issue
 *   ce que l'invocation a annoncé : la phase suivante, ou une reprise demandée
 * @param {{phase: string, ville: string, relais: number, essai: number}} courant
 * @returns {{phase: string, ville: string, relais: number, essai: number} | null}
 */
export function relaisSuivant(issue, courant) {
  if (courant.relais >= RELAIS_MAX) return null;
  if (issue.suite?.next && issue.suite.ville) {
    return { phase: issue.suite.next, ville: issue.suite.ville, relais: courant.relais + 1, essai: 0 };
  }
  if (issue.repriseDemandee && courant.ville && courant.essai < ESSAIS_MAX) {
    return { phase: courant.phase, ville: courant.ville, relais: courant.relais + 1, essai: courant.essai + 1 };
  }
  return null;
}

/**
 * Les générations que plus aucune page ne fait avancer, et la phase à ouvrir
 * pour chacune.
 * @param {Array<{ville: string, status: string, created_at: string, vu?: number, run?: {id?: string}}>} brouillons
 * @param {number} [maintenant]
 * @returns {Array<{ville: string, phase: string, runId: string | null}>}
 */
export function generationsSansPage(brouillons, maintenant = Date.now()) {
  const aReprendre = [];
  for (const b of brouillons) {
    const instance = { created_at: b.created_at, payload: { _vuLe: Number(b.vu) || 0 } };
    const ageMin = ageDuBrouillonMin(instance, maintenant);
    if (ageMin >= ABANDON_MIN) continue;
    const suite = SUITE_DU_BROUILLON[b.status];
    const verrou = REPRISE_DU_VERROU[b.status];
    // Une phase dont le verrou est rassis a été tuée en vol : on la rejoue
    const phase = suite && ageMin * 60000 >= SILENCE_MS ? suite
      : verrou && !verrouVivant(instance, maintenant) ? verrou[1]
        : null;
    if (phase) aReprendre.push({ ville: b.ville, phase, runId: b.run?.id || null });
  }
  return aReprendre;
}

/** L'adresse de l'invocation relayée, sur le même déploiement que celle qui relaie. */
export function adresseDuRelais(origine, { phase, ville, relais, essai }) {
  const q = new URLSearchParams({ phase, ville, relais: String(relais) });
  if (essai) q.set('essai', String(essai));
  return `${origine}/api/demo-generate?${q}`;
}

/**
 * Ouvre l'invocation suivante et la laisse travailler seule : on attend
 * qu'elle réponde, puis on raccroche.
 * @returns {Promise<boolean>} vrai si elle a démarré
 */
export async function relayer(adresse, fetchImpl = fetch) {
  const controle = new AbortController();
  const minuteur = setTimeout(() => controle.abort(), ATTENTE_DEMARRAGE_MS);
  try {
    const res = await fetchImpl(adresse, { headers: { Accept: 'text/event-stream' }, signal: controle.signal });
    await res.body?.cancel().catch(() => {});
    if (!res.ok) console.warn(`[demo-generate] relais refuse (${res.status}) vers ${adresse}`);
    return res.ok;
  } catch (e) {
    console.warn(`[demo-generate] relais impossible vers ${adresse} :: ${e?.message}`);
    return false;
  } finally {
    clearTimeout(minuteur);
  }
}

/** Un compteur lu dans l'adresse : un entier positif, zéro sinon. */
export function entierPositif(valeur) {
  const n = Number(valeur);
  return Number.isInteger(n) && n > 0 ? n : 0;
}
