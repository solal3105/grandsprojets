/* L'état d'un chantier, lu de ses dates : à venir, en cours ou terminé.
 * L'orange et le vert ne disent ici qu'un état réel. */
import { JOUR, avancement } from '@/lib/donnees/travaux.js'

const jours = (ms) => Math.round(ms / JOUR)
const date = (t) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
const dateCourte = (t) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

export function etatChantier(c, maintenant = Date.now()) {
  if (c.debut != null && c.debut > maintenant) {
    const n = jours(c.debut - maintenant)
    return { cle: 'avenir', nom: 'À venir', teinte: 'var(--muted-foreground)', phrase: n <= 1 ? 'Commence demain' : `Commence dans ${n} jours` }
  }
  if (c.fin != null && c.fin < maintenant) {
    return { cle: 'termine', nom: 'Terminé', teinte: 'var(--success)', phrase: `Terminé le ${date(c.fin)}` }
  }
  const reste = c.fin == null ? null : jours(c.fin - maintenant)
  return {
    cle: 'encours',
    nom: 'En cours',
    teinte: 'var(--warning)',
    phrase: reste == null ? 'Sans date de fin annoncée' : reste <= 1 ? 'Se termine demain' : `Encore ${reste} jours`,
  }
}

/** « 2 déc. → 15 janv. », ou la seule borne connue. */
export function periodeCourte(c) {
  if (c.debut == null && c.fin == null) return 'Dates non communiquées'
  if (c.debut == null) return `jusqu'au ${dateCourte(c.fin)}`
  if (c.fin == null) return `depuis le ${dateCourte(c.debut)}`
  return `${dateCourte(c.debut)} → ${dateCourte(c.fin)}`
}

/** Où est le chantier, en une ligne : « 12 rue X · Lyon », sans répéter la commune. */
export const lieuChantier = (c) => [c.adresse, c.commune].filter((v, j, t) => v && t.indexOf(v) === j).join(' · ')

export const periodeLongue = (c) => {
  if (c.debut != null && c.fin != null) return `Du ${date(c.debut)} au ${date(c.fin)}`
  if (c.debut != null) return `Depuis le ${date(c.debut)}`
  if (c.fin != null) return `Jusqu'au ${date(c.fin)}`
  return 'Dates non communiquées'
}

export { avancement, date }
