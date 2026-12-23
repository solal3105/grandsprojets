/* L'état d'un chantier, lu de ses dates : à venir, en cours ou terminé. Ses dates sont des jours
 * du calendrier, comptés en jours depuis 1970 (`lib/donnees/travaux.js`) : il est en cours de son
 * premier jour au soir du dernier. L'orange et le vert ne disent ici qu'un état réel. */
import { dateCourte, dateLongue } from '@admin/dates.js'
import { avancement, jourDAujourdhui, jourEcrit } from '@/lib/donnees/travaux.js'

const ecrit = (n) => (n == null ? '' : jourEcrit(n))

export function etatChantier(c, jour = jourDAujourdhui()) {
  if (c.debut != null && c.debut > jour) {
    const n = c.debut - jour
    return { cle: 'avenir', nom: 'À venir', teinte: 'var(--muted-foreground)', phrase: n === 1 ? 'Commence demain' : `Commence dans ${n} jours` }
  }
  if (c.fin != null && c.fin < jour) {
    return { cle: 'termine', nom: 'Terminé', teinte: 'var(--success)', phrase: `Terminé le ${dateLongue(ecrit(c.fin))}` }
  }
  const reste = c.fin == null ? null : c.fin - jour
  return {
    cle: 'encours',
    nom: 'En cours',
    teinte: 'var(--warning)',
    phrase: reste == null ? 'Sans date de fin annoncée'
      : reste === 0 ? 'Se termine aujourd\'hui'
        : reste === 1 ? 'Se termine demain' : `Encore ${reste} jours`,
  }
}

/** « 2 déc. → 15 janv. », ou la seule borne connue. */
export function periodeCourte(c) {
  const [debut, fin] = [ecrit(c.debut), ecrit(c.fin)]
  if (!debut && !fin) return 'Dates non communiquées'
  if (!debut) return `jusqu'au ${dateCourte(fin)}`
  if (!fin) return `depuis le ${dateCourte(debut)}`
  return `${dateCourte(debut)} → ${dateCourte(fin)}`
}

/** Où est le chantier, en une ligne : « 12 rue X · Lyon », sans répéter la commune. */
export const lieuChantier = (c) => [c.adresse, c.commune].filter((v, j, t) => v && t.indexOf(v) === j).join(' · ')

export const periodeLongue = (c) => {
  const [debut, fin] = [dateLongue(ecrit(c.debut)), dateLongue(ecrit(c.fin))]
  if (debut && fin) return `Du ${debut} au ${fin}`
  if (debut) return `Depuis le ${debut}`
  if (fin) return `Jusqu'au ${fin}`
  return 'Dates non communiquées'
}

export { avancement }
