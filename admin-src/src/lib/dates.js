/* Les dates écrites à la française : l'administration, la carte (par l'alias `@admin`) et le
 * site les prennent ici, jamais recopiées. */

import { pluriel } from './nombres.js'

const LONGUE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
const COURTE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const MOIS = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const MOYENNE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
const HEURE = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })

/* Un jour seul (« 2026-12-06 ») se lit à midi : aucun fuseau ne le fait glisser à la veille. */
const JOUR_SEUL = /^\d{4}-\d{2}-\d{2}$/
const lire = (date) => new Date(typeof date === 'string' && JOUR_SEUL.test(date) ? `${date}T12:00:00` : date || NaN)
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

/** Une valeur lue dans une donnée, sans savoir ce qu'elle est : un jour s'y lit « 14 sept. 2026 », tout autre texte reste tel quel. */
export const jourEnClair = (texte) => (JOUR_SEUL.test(texte) && valide(lire(texte)) ? formatDate(texte) : texte)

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

/* Le jour du calendrier, celui des dates d'un chantier : la carte, sa frise et l'administration
 * comptent en jours de Paris, où sont les collectivités, quel que soit le fuseau de qui regarde.
 * Un jour écrit (« 2026-12-23 », ou suivi d'une heure sans fuseau) est ce jour-là ; un instant
 * (une heure et son fuseau, « 2026-12-22T23:00:00Z ») est le jour qu'il est alors à Paris. Écrit
 * « 2026-12-23 », le jour se compare tel quel et se lit par les fonctions ci-dessus. */
const A_PARIS = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
const JOUR_ECRIT = /^(\d{4})-(\d{2})-(\d{2})(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)?$/

/** Le jour du calendrier d'une date, écrit « 2026-12-23 » ; '' quand elle manque ou ne se lit pas. */
export function jourCalendaire(date) {
  const ecrit = typeof date === 'string' ? JOUR_ECRIT.exec(date.trim()) : null
  if (ecrit) {
    const [, annee, mois, jour] = ecrit
    const d = new Date(Date.UTC(annee, mois - 1, jour))
    return d.getUTCMonth() === mois - 1 && d.getUTCDate() === Number(jour) ? `${annee}-${mois}-${jour}` : ''
  }
  const d = date == null || date === '' ? null : new Date(date)
  if (!d || !valide(d)) return ''
  const p = Object.fromEntries(A_PARIS.formatToParts(d).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}`
}

/* Aujourd'hui à Paris, écrit « 2026-12-23 ». Le jour n'y change qu'à minuit, une minute ronde :
 * il se relit une fois par minute, pas pour chacun des chantiers d'une longue liste. */
let duJour = { minute: NaN, jour: '' }
export function aujourdhuiAParis(maintenant = new Date()) {
  const minute = Math.floor(maintenant.getTime() / 60000)
  if (minute !== duJour.minute) duJour = { minute, jour: jourCalendaire(maintenant) }
  return duJour.jour
}
