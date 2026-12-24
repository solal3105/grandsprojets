/* L'état d'un chantier, lu de ses dates : à venir, en cours ou terminé. Ses dates sont des jours
 * du calendrier, comptés en jours depuis 1970 (`lib/donnees/travaux.js`) : il est en cours de son
 * premier jour au soir du dernier. L'orange et le vert ne disent ici qu'un état réel. */
import { dateCourte, dateLongue, formatDate } from '@admin/dates.js'
import { comparable } from '@admin/texte.js'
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

/* « 2 déc. → 15 déc. » dans l'année en cours, « 2 mars 2026 → 26 mars 2027 » dès qu'une borne
 * en sort : sans année, une période ne se lit qu'au présent. La seule borne connue, sinon. */
export function periodeCourte(c, jour = jourDAujourdhui()) {
  const [debut, fin] = [ecrit(c.debut), ecrit(c.fin)]
  if (!debut && !fin) return 'Dates non communiquées'
  const annee = ecrit(jour).slice(0, 4)
  const date = [debut, fin].every((j) => !j || j.startsWith(annee)) ? dateCourte : formatDate
  if (!debut) return `jusqu'au ${date(fin)}`
  if (!fin) return `depuis le ${date(debut)}`
  return `${date(debut)} → ${date(fin)}`
}

/** Où est le chantier, en une ligne : « 12 rue X · Lyon », sans répéter la commune ni ce que
 * son nom dit déjà (« Réfection des trottoirs, rue de Provence » ne redit pas la rue). */
export function lieuChantier(c) {
  const nom = comparable(c.nom)
  return [c.adresse, c.commune].filter((v, j, t) => v && t.indexOf(v) === j && !nom.includes(comparable(v))).join(' · ')
}

export const periodeLongue = (c) => {
  const [debut, fin] = [dateLongue(ecrit(c.debut)), dateLongue(ecrit(c.fin))]
  if (debut && fin) return `Du ${debut} au ${fin}`
  if (debut) return `Depuis le ${debut}`
  if (fin) return `Jusqu'au ${fin}`
  return 'Dates non communiquées'
}

export { avancement }
