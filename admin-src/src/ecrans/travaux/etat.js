/* L'avancement d'un chantier (colonne `etat`), sa source et son icône par
 * défaut : le vocabulaire commun aux pages de la section Travaux. */

export const ETATS = [
  { valeur: 'en_cours', libelle: 'En cours', point: 'bg-success' },
  { valeur: 'a_venir', libelle: 'À venir', point: 'bg-sky-500' },
  { valeur: 'prevu', libelle: 'Prévu', point: 'bg-indigo-400' },
  { valeur: 'termine', libelle: 'Terminé', point: 'bg-muted-foreground/60' },
]
export const etatDe = (valeur) => ETATS.find((e) => e.valeur === valeur) || ETATS[0]

export const ICONE_CHANTIER = 'fa-solid fa-helmet-safety'
// La couleur des chantiers sur la carte publique, tant que l'espace n'en a pas choisi
export const COULEUR_CHANTIER = '#FF6B35'

/**
 * Ce que la liste peut faire selon les réglages du module :
 * `saisie` (la carte montre les chantiers saisis ici), `flux` (elle lit un flux
 * open data, les chantiers saisis sont gardés hors de la carte) ou `flux-sans-adresse`.
 * `actif` dit si le module paraît sur la carte publique.
 */
export function modeDe(reglages) {
  const flux = reglages?.source_type === 'url'
  return {
    actif: !!reglages?.enabled,
    source: flux ? (reglages.url ? 'flux' : 'flux-sans-adresse') : 'saisie',
  }
}

/** « Du 3 mars au 12 juin 2026 », « À partir du 3 mars 2026 », « Jusqu'au 12 juin 2026 ». */
export function periode(debut, fin, formatDate) {
  if (debut && fin) return `Du ${formatDate(debut)} au ${formatDate(fin)}`
  if (debut) return `À partir du ${formatDate(debut)}`
  if (fin) return `Jusqu'au ${formatDate(fin)}`
  return ''
}
