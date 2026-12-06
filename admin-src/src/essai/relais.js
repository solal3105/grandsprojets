import { clientDuRelais } from '@/lib/donnees/relais-diagnostic.js'
import { peutPoser, rafraichir, visiteur } from './visiteur.js'

/* Le relais de l'assistant pour le visiteur de l'essai, sur le territoire
 * qu'il a choisi : les mêmes demandes que l'administration
 * (lib/donnees/relais-diagnostic.js), présentées par son témoin et nommant le
 * territoire au lieu de l'espace. Ses questions se lisent aussi par le relais.
 * Une réponse terminée relit son crédit ; une question refusée faute de
 * crédit ouvre l'offre de l'essai. */
export function relaisDeLessai(territoire) {
  const client = clientDuRelais({ parametres: () => ({ territoire }) })
  return {
    ...client,
    async askDiagnostic(demande) {
      try {
        return await client.askDiagnostic(demande)
      } catch (e) {
        if (e.statut === 402) { await rafraichir(); peutPoser() }
        throw e
      }
    },
    async getDiagnosticEvents(id, depuis, signal) {
      const r = await client.getDiagnosticEvents(id, depuis, signal)
      // Une réponse qui vient de finir (pas une réponse rouverte, déjà réglée) a engagé du crédit
      if (r?.done && !r.complete && visiteur.etat === 'pret') rafraichir()
      return r
    },
    /** Les questions du visiteur sur ce territoire : les dernières, ou les tours d'une conversation. */
    getDiagnosticQuestions: ({ conversation = null, limit = 60 } = {}) => client.relais('questions', { params: conversation ? { conversation } : { limit } }),
  }
}
