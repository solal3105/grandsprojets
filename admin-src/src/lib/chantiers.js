/* L'avancement d'un chantier se lit dans ses dates, au jour du calendrier de
 * Paris : l'administration et le flux public des chantiers (que lisent aussi
 * le Diagnostic terrain et les sites qui le reprennent) le prennent ici,
 * jamais recopié. La colonne `etat` n'en garde que la valeur du jour de
 * l'enregistrement. */
import { aujourdhuiAParis, jourCalendaire } from './dates.js'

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
