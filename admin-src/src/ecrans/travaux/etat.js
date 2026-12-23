/* L'avancement d'un chantier, sa source et son icône par défaut : le
 * vocabulaire commun aux pages de la section Travaux. L'avancement se lit
 * dans ses dates, jour après jour, comme sur la carte publique : la colonne
 * `etat` n'en garde que la valeur du jour de l'enregistrement. `point` est la
 * classe du thème de la pastille ; `trait` la même couleur en hexadécimal
 * pour la carte et la frise (Mapbox ne lit pas les variables CSS) ; `groupe`
 * le filtre de la liste qui le range. */
import { aujourdhuiAParis, jourCalendaire } from '@/lib/dates.js'

export const ETATS = [
  { valeur: 'en_cours', libelle: 'En cours', point: 'bg-success', trait: '#0d9f6e', groupe: 'en-cours' },
  { valeur: 'a_venir', libelle: 'À venir', point: 'bg-sky-500', trait: '#0ea5e9', groupe: 'a-venir' },
  { valeur: 'termine', libelle: 'Terminé', point: 'bg-muted-foreground/60', trait: '#9ca3af', groupe: 'termines' },
]
export const etatDe = (valeur) => ETATS.find((e) => e.valeur === valeur) || ETATS[0]

/**
 * `en_cours`, `a_venir` ou `termine` à la date du jour (à Paris), comme sur la
 * carte publique : un chantier est en cours de son premier jour au soir du
 * dernier ; sans dates, il l'est chaque jour.
 */
export function etatParDates(debut, fin, maintenant = new Date()) {
  const ajd = aujourdhuiAParis(maintenant)
  const [d, f] = [jourCalendaire(debut), jourCalendaire(fin)]
  if (f && f < ajd) return 'termine'
  if (d && d > ajd) return 'a_venir'
  return 'en_cours'
}

/** L'avancement d'un chantier (son entrée de ETATS), lu dans ses dates. */
export const etatDuChantier = (c, maintenant) => etatDe(etatParDates(c.date_debut, c.date_fin, maintenant))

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

const JOUR = 86400000
/** Le jour d'une date « 2026-03-10 » (ou d'un horodatage, au jour de Paris), à midi pour ignorer les changements d'heure. */
export const jourDe = (v) => {
  const jour = jourCalendaire(v)
  return jour ? new Date(`${jour}T12:00:00`) : null
}
/** Aujourd'hui à Paris, à midi. */
export const aujourdhui = (maintenant = new Date()) => jourDe(aujourdhuiAParis(maintenant))
const ecart = (a, b) => Math.round((b - a) / JOUR)
const jours = (n) => (n <= 1 ? (n === 1 ? 'demain' : 'aujourd\'hui') : `dans ${n} jours`)
const passe = (n) => (n <= 1 ? (n === 1 ? 'hier' : 'aujourd\'hui') : `il y a ${n} jours`)

/**
 * Où en est un chantier à la date du jour, d'après ses dates : la part du
 * temps écoulée (`part`, de 0 à 1, null sans les deux dates ou avant le début) et une phrase
 * courte (« Finit dans 12 jours »).
 */
export function avancementDe(c, maintenant = new Date()) {
  const debut = jourDe(c.date_debut)
  const fin = jourDe(c.date_fin)
  const ajd = aujourdhui(maintenant)
  let part = null
  if (debut && fin && fin >= debut && debut <= ajd) part = Math.min(1, Math.max(0, (ajd - debut) / Math.max(fin - debut, JOUR)))
  let texte = 'Sans dates'
  if (fin && fin < ajd) texte = `Fini ${passe(ecart(fin, ajd))}`
  else if (debut && debut > ajd) texte = `Commence ${jours(ecart(ajd, debut))}`
  else if (fin) texte = ecart(ajd, fin) === 0 ? 'Finit aujourd\'hui' : `Finit ${jours(ecart(ajd, fin))}`
  else if (debut) texte = `Commencé ${passe(ecart(debut, ajd))}`
  return { part, texte }
}

/** Le nombre de jours entre aujourd'hui et une date (positif dans le futur). */
export function joursAvant(date, maintenant = new Date()) {
  const jour = jourDe(date)
  return jour ? ecart(aujourdhui(maintenant), jour) : null
}
