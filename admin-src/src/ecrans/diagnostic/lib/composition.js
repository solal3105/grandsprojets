/*
 * La coupe sans échelle d'une séquence de rue, d'après ce que le moteur en
 * envoie quand aucun gestionnaire ne la mesure (`schema` d'une séquence) : ce
 * qui occupe la rue de gauche à droite, saisi dans OpenStreetMap (trottoirs,
 * stationnement, aménagements cyclables, couloirs de bus, voies de chaque
 * chaussée), sans aucune largeur. Chaque bande a une place de dessin fixe
 * selon ce qu'elle est, jamais une mesure ; un trottoir que personne n'a
 * saisi a sa case en pointillé. Partagé par l'écran
 * (reponse/DessinComposition.vue), les documents et leurs essais.
 */
import { pluriel } from '../../../lib/nombres.js'

// La place de dessin de chaque bande, en parts égales : une voie en vaut trois, un trottoir deux. Ce n'est pas une
// échelle, et le dessin le dit.
const PLACE = { trottoir: 2, stationnement: 2, cyclable: 1.5, bus: 3, voie: 3, separateur: 1.5, pietons: 8 }

const COURT = { trottoir: 'Trottoir', stationnement: 'Stationnement', cyclable: 'Vélos', bus: 'Bus', separateur: 'Séparation', pietons: 'Piétons' }

const majuscule = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t)
const SENS = { 'sens du tracé': 'sens unique', 'sens inverse': 'sens unique', 'double sens': 'double sens', 'sens unique': 'sens unique' }

function intitule(b) {
  if (b.usage === 'voies') {
    const nom = b.chaussee ? `Chaussée ${b.chaussee}` : 'Chaussée'
    const detail = [b.type, b.voies ? pluriel(b.voies, 'voie', 'voies') : null, SENS[b.circulation] || null, b.double_sens_cyclable ? 'double sens cyclable' : null].filter(Boolean).join(', ')
    return detail ? `${nom} (${detail})` : nom
  }
  if (b.usage === 'pietons') return 'Rue piétonne'
  if (b.usage === 'separateur') return 'Séparation entre deux chaussées'
  const cote = b.cote === 'gauche' ? 'à gauche' : 'à droite'
  if (b.non_renseigne) return `Trottoir ${cote} non renseigné`
  return `${majuscule(b.detail || COURT[b.usage])} ${cote}`
}

/**
 * Les bandes prêtes à dessiner ({ usage, court, intitule, poids, releve, inconnu, voies, sens }) et ce que le dessin dit
 * sous lui. null sans bande.
 */
export function lectureDuSchema(schema) {
  const bandes = (schema?.bandes || []).map((b) => ({
    usage: b.usage,
    court: b.usage === 'voies' ? (b.voies ? pluriel(b.voies, 'voie', 'voies') : 'Chaussée') : b.non_renseigne ? '?' : COURT[b.usage] || b.usage,
    intitule: intitule(b),
    poids: b.usage === 'voies' ? PLACE.voie * Math.max(1, Number(b.voies) || 2) : PLACE[b.usage] || 2,
    releve: b.usage === 'trottoir' || b.usage === 'separateur',
    inconnu: Boolean(b.non_renseigne),
    voies: Number(b.voies) || 0,
    sens: b.circulation || null,
  }))
  if (!bandes.length) return null
  const notes = ['Composition saisie dans OpenStreetMap, sans largeur : le dessin n\'est pas à l\'échelle, et l\'ordre de ce qui est d\'un même côté est l\'ordre habituel.']
  const autres = (schema.non_renseigne || []).filter((x) => !x.startsWith('trottoir'))
  if (autres.length) notes.push(`Non renseigné : ${autres.join(', ')}.`)
  if (schema.aucun?.length) notes.push(`Saisi comme absent : ${schema.aucun.join(', ')}.`)
  return { titre: schema.titre || 'Rue', bandes, notes, vitesse: Number(schema.vitesse_kmh) || null }
}

/** La composition lue, dite en une phrase à qui ne voit pas le dessin. */
export const descriptionDuSchema = (s) => `${s.titre}, de gauche à droite : ${s.bandes.map((b) => b.intitule.charAt(0).toLowerCase() + b.intitule.slice(1)).join(', ')}.`

/** La composition d'une séquence en une phrase pour un document : ce que dit la note sous la vue de haut. */
export const phraseDuSchema = (schema) => {
  const s = lectureDuSchema(schema)
  return s ? `Composition saisie dans OpenStreetMap, sans largeur : ${s.bandes.map((b) => b.intitule.charAt(0).toLowerCase() + b.intitule.slice(1)).join(', ')}.` : null
}
