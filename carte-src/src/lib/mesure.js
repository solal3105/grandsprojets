/* La mesure d'audience du site (modules/analytics.js, window.OPAnalytics) :
 * les événements que la carte et les fiches envoient, sans jamais en
 * dépendre (un bloqueur peut empêcher son chargement). Catalogue des
 * événements dans docs/analytics.md. */
const mesure = () => window.OPAnalytics

export const mesurer = (evenement, proprietes) => mesure()?.capture?.(evenement, proprietes)

/** Une page vue : l'espace de mesure (`carte` ou `fiche`) et la ville suivent l'adresse. */
export function pageVue(espace, ville) {
  mesure()?.register?.({ space: espace })
  if (ville) mesure()?.setCity?.(ville)
  mesure()?.pageview?.()
}
