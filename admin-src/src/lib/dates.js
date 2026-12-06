/* Les dates écrites à la française : l'administration, la carte (par l'alias `@admin`) et le
 * site les prennent ici, jamais recopiées. */

import { pluriel } from './nombres.js'

const LONGUE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
const COURTE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const MOYENNE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
const HEURE = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })

/* Un jour seul (« 2026-12-06 ») se lit à midi : aucun fuseau ne le fait glisser à la veille. */
const lire = (date) => new Date(typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T12:00:00` : date || NaN)
const valide = (d) => !Number.isNaN(d.getTime())

/* Une date dite comme on la dit : « il y a 2 heures », « hier », « il y a 3 jours »,
 * puis la date elle-même au-delà d'une semaine, écrite par `ecrire` (« 14 sept. 2026 » par défaut). */
export function ilYA(date, ecrire = formatDate) {
  const d = lire(date)
  if (!valide(d)) return ''
  const minutes = Math.floor((Date.now() - d.getTime()) / 60000)
  if (minutes < 1) return 'à l\'instant'
  if (minutes < 60) return `il y a ${pluriel(minutes, 'minute', 'minutes')}`
  const heures = Math.floor(minutes / 60)
  if (heures < 24) return `il y a ${pluriel(heures, 'heure', 'heures')}`
  const jours = Math.floor(heures / 24)
  if (jours === 1) return 'hier'
  if (jours < 7) return `il y a ${jours} jours`
  return `le ${ecrire(date)}`
}

/** « 14 sept. 2026 » */
export function formatDate(date) {
  const d = lire(date)
  return valide(d) ? MOYENNE.format(d) : '-'
}

/** « 14 sept. 2026 à 11:50 » : pour un journal, le jour seul ne suffit pas. */
export function formatDateTime(date) {
  const d = lire(date)
  return valide(d) ? `${MOYENNE.format(d)} à ${HEURE.format(d)}` : '-'
}

/** « 6 décembre 2026 », dans une phrase ; rien quand la date manque. */
export function dateLongue(date) {
  const d = lire(date)
  return valide(d) ? LONGUE.format(d) : ''
}

/** « 6 déc. », quand l'année va de soi ; rien quand la date manque. */
export function dateCourte(date) {
  const d = lire(date)
  return valide(d) ? COURTE.format(d) : ''
}

/** « janv », « févr », « mars » : le mois d'une frise, sans point, pour tenir sous son repère. */
export const moisCourt = (date) => MOIS.format(lire(date)).replace('.', '')
