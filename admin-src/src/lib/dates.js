/* Une date dite comme on la dit : « il y a 2 heures », « hier », « il y a 3 jours »,
 * puis la date elle-même au-delà d'une semaine. */
export function ilYA(date) {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ''
  const minutes = Math.floor((Date.now() - d.getTime()) / 60000)
  if (minutes < 1) return 'à l\'instant'
  if (minutes < 60) return `il y a ${minutes} minute${minutes > 1 ? 's' : ''}`
  const heures = Math.floor(minutes / 60)
  if (heures < 24) return `il y a ${heures} heure${heures > 1 ? 's' : ''}`
  const jours = Math.floor(heures / 24)
  if (jours === 1) return 'hier'
  if (jours < 7) return `il y a ${jours} jours`
  return `le ${formatDate(date)}`
}

/** « 14 sept. 2026 » */
export function formatDate(date) {
  const d = new Date(date || NaN)
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** « 14 sept. 2026 à 11:50 » : pour un journal, le jour seul ne suffit pas. */
export function formatDateTime(date) {
  const d = new Date(date || NaN)
  return Number.isNaN(d.getTime()) ? '-' : `${formatDate(d)} à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
}
