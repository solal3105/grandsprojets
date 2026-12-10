/* ============================================================================
   LE RELAIS : UNE GÉNÉRATION VA AU BOUT MÊME SI LA PAGE SE FERME

   Une génération est une suite d'invocations courtes, et c'est le navigateur
   qui ouvrait chacune après l'annonce de la précédente. Une page fermée, un
   onglet mis en veille ou un poste qu'on quitte arrêtaient donc tout au milieu,
   l'IA déjà payée et la carte jamais publiée : Saint-Denis le 10/12/2026, page
   quittée au bout de trois minutes sur les six à huit annoncées, la génération
   en parfait état.

   Quand le visiteur n'est plus là, l'invocation ouvre elle-même la suivante,
   à la même adresse publique. Elle n'attend que le début de la réponse : la
   suivante, voyant à son tour que personne ne l'écoute, relaiera la sienne. La
   carte est prête au retour du visiteur, qui la voit se reconstruire.

   Ce module ne décide que du relais : la suite annoncée, ou la même phase
   rejouée après un incident passager, toujours bornée.
   ============================================================================ */

/* Invocations relayées de suite au plus. Une métropole en enchaîne une
   trentaine ; au-delà, c'est une boucle et on s'arrête. */
export const RELAIS_MAX = 60;
/* Une phase qui demande à être rejouée sans le visiteur ne l'est que deux
   fois de suite : ses propres compteurs d'échecs bornent déjà la dépense,
   celui-ci borne les erreurs qui n'en ont pas (brouillon introuvable). */
export const ESSAIS_MAX = 2;
// Le relais attend seulement que l'invocation suivante ait démarré
const ATTENTE_DEMARRAGE_MS = 15000;

/**
 * Ce que l'invocation qui se termine doit relayer, ou null.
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
  // La première invocation n'a pas de ville : sans le visiteur, rien à reprendre
  if (issue.repriseDemandee && courant.ville && courant.phase !== 'analyse' && courant.essai < ESSAIS_MAX) {
    return { phase: courant.phase, ville: courant.ville, relais: courant.relais + 1, essai: courant.essai + 1 };
  }
  return null;
}

/** L'adresse de l'invocation relayée, sur le même déploiement que celle qui relaie. */
export function adresseDuRelais(origine, { phase, ville, relais, essai }) {
  const q = new URLSearchParams({ phase, ville, relais: String(relais) });
  if (essai) q.set('essai', String(essai));
  return `${origine}/api/demo-generate?${q}`;
}

/**
 * Ouvre l'invocation suivante et la laisse travailler seule : on attend
 * qu'elle réponde, puis on raccroche, ce qui lui dit que personne n'écoute.
 * @returns {Promise<boolean>} vrai si elle a démarré
 */
export async function relayer(adresse, fetchImpl = fetch) {
  const controle = new AbortController();
  const minuteur = setTimeout(() => controle.abort(), ATTENTE_DEMARRAGE_MS);
  try {
    const res = await fetchImpl(adresse, { headers: { Accept: 'text/event-stream' }, signal: controle.signal });
    await res.body?.cancel().catch(() => {});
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
