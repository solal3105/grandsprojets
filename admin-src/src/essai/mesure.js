/**
 * La mesure de l'essai public dans PostHog (docs/analytics.md), sous des noms
 * `diagnostic_trial_*`. Les gestes de l'assistant lui-même (question, réponse,
 * carte) gardent leurs noms `diagnostic_*` (ecrans/diagnostic/lib/mesure.js),
 * sous l'espace `diagnostic-essai`. Rien de ce que le visiteur écrit ne part :
 * ni le nom tapé, ni son adresse e-mail. Seulement des codes publics (commune,
 * territoire) et des états.
 */
const mesurer = (nom, proprietes = {}) => window.OPAnalytics?.capture(`diagnostic_trial_${nom}`, proprietes)

/** Une commune choisie dans la recherche : couverte ou non. */
export const communeChoisie = (commune) => mesurer('commune_picked', { commune_code: commune.code, covered: Boolean(commune.territoire), territory: commune.territoire?.ville || null })

/** Un territoire ouvert. `depuis` : search (la commune cherchée), nearby (un territoire du département d'une commune non couverte), list (la liste des territoires couverts). */
export const territoireChoisi = (territoire, depuis) => mesurer('territory_picked', { territory: territoire, from: depuis })

/** Un nouveau visiteur ouvre son essai, sur son appareil ou sur la tablette d'un stand. */
export const essaiOuvert = (stand = false) => mesurer('started', { stand })

/** Le crédit du visiteur vient de s'épuiser. */
export const creditEpuise = (credit) => mesurer('credit_exhausted', { confirmed: Boolean(credit?.confirme) })

/** La fenêtre de l'essai s'ouvre. `depuis` : gauge (la jauge), blocked_question (une question retenue). */
export const offreOuverte = (depuis) => mesurer('offer_opened', { from: depuis })

/** Le lien de confirmation est demandé. `issue` : sent, invalid, limited, already_confirmed, failed. */
export const adresseDemandee = (issue) => mesurer('email_requested', { outcome: issue })

/** L'adresse est confirmée par le lien reçu. */
export const adresseConfirmee = () => mesurer('email_confirmed')

/** Le visiteur part demander une démonstration. `depuis` : header, offer, uncovered, refused, footer. */
export const demoDemandee = (depuis) => mesurer('demo_clicked', { from: depuis })

/** Le film du module est lancé depuis la page de choix de la commune. */
export const filmLance = () => mesurer('film_played')
