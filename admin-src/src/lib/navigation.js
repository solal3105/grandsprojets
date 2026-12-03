/**
 * Suit un lien interne de l'administration par son routeur, sans recharger la
 * page. Un clic avec une touche (nouvel onglet, nouvelle fenêtre) ou un autre
 * bouton que le principal garde le comportement du navigateur.
 * Le routeur de l'administration ne voit pas les liens d'une ombre : chaque
 * lien d'un écran Vue passe par ici.
 */
export function suivreLien(evenement, adresse, routeur) {
  if (evenement.button !== 0 || evenement.metaKey || evenement.ctrlKey || evenement.shiftKey || evenement.altKey) return
  evenement.preventDefault()
  routeur.navigate(adresse)
}

/** Change le chemin affiché sans recharger l'écran (fiche ouverte ou refermée), en gardant la requête. */
export function remplacerAdresse(chemin, routeur) {
  if (location.pathname !== chemin) routeur.navigate(chemin + location.search, { replace: true, skipRender: true })
}
