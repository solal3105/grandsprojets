/*
 * La coupe d'une rue sous une réponse, d'après ce que le moteur en envoie
 * (événement final, `coupes`) : ses bandes de gauche à droite, trottoir,
 * chaussée et ses usages, trottoir, chacune avec sa largeur mesurée par le
 * gestionnaire de voirie. Rien n'est estimé ici : une bande que le moteur
 * n'envoie pas n'est pas dessinée, et la coupe dit ce qui n'est pas publié.
 * Partagé par l'écran (reponse/CoupeReponse.vue) et ses essais.
 */
import { nombre, pluriel } from '../../../lib/nombres.js'

// Largeur d'un trottoir sous laquelle un fauteuil roulant ne passe plus (1,40 m libres, 1,20 m le long d'un obstacle) :
// la règle d'accessibilité de la voirie. La largeur publiée est celle de tout le trottoir, mobilier compris.
export const TROTTOIR_ACCESSIBLE_M = 1.4

// Part de la largeur sous laquelle la cote d'une bande ne tient plus sous elle : la légende la donne. Son nom court,
// au-dessus d'elle, demande à peu près cette part par lettre (une coupe de 340 pixels au plus étroit).
const PART_COTEE = 0.09
const PART_PAR_LETTRE = 0.018

export const metres = (v) => `${nombre(v, 2)} m`

// Ce que le gestionnaire ne publie pas (clés non_mesure du moteur), dit en une phrase.
const NON_PUBLIE = { chaussee: 'de la chaussée', chaussee_entiere: 'de la chaussée entière', trottoir_gauche: 'du trottoir de gauche', trottoir_droit: 'du trottoir de droite' }
function phraseDuManque(cles) {
  const parts = cles.map((k, i) => `${i ? 'celle' : 'la largeur'} ${NON_PUBLIE[k]}`)
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ni ${parts.at(-1)}` : parts[0]
}

function intitule(b) {
  if (b.usage === 'trottoir') return `Trottoir ${b.cote === 'gauche' ? 'de gauche' : 'de droite'}`
  if (b.usage === 'hors_circulation') return 'Chaussée hors circulation'
  if (b.usage === 'bus') return b.voies ? `Couloir de bus (${pluriel(b.voies, 'voie', 'voies')})` : 'Couloir de bus'
  const sens = b.circulation ? (b.circulation.startsWith('double') ? 'double sens' : 'sens unique') : null
  const nom = b.usage === 'voies' ? 'Voies circulées' : 'Chaussée'
  const detail = [b.voies ? pluriel(b.voies, 'voie', 'voies') : null, sens].filter(Boolean).join(', ')
  return detail ? `${nom} (${detail})` : nom
}

// Le nom court d'une bande, au-dessus d'elle dans le dessin ; l'intitulé entier est dans la légende et la description.
function court(b) {
  if (b.usage === 'trottoir') return 'Trottoir'
  if (b.usage === 'hors_circulation') return 'Hors circulation'
  if (b.usage === 'bus') return 'Bus'
  return b.voies ? pluriel(b.voies, 'voie', 'voies') : 'Chaussée'
}

/**
 * Les bandes prêtes à dessiner : { intitule, court, nomme (le nom court tient au-dessus), cotee, etroit, aucun (trottoir à 0 m), legende, largeur_m, part (de la largeur totale), trottoir, usage, voies } et
 * ce que la coupe dit sous elle. null si la coupe n'a aucune bande de largeur positive.
 */
export function lectureDeLaCoupe(coupe) {
  const bandes = (coupe?.bandes || []).filter((b) => Number(b.largeur_m) >= 0)
  const total = bandes.reduce((a, b) => a + Number(b.largeur_m), 0)
  if (!(total > 0)) return null
  const lues = bandes.map((b) => {
    const largeur = Number(b.largeur_m), part = largeur / total, trottoir = b.usage === 'trottoir'
    const nomme = part >= court(b).length * PART_PAR_LETTRE, cotee = part >= PART_COTEE, etroit = trottoir && largeur > 0 && largeur < TROTTOIR_ACCESSIBLE_M, aucun = trottoir && largeur === 0
    // En légende : ce que le dessin ne dit pas en entier (nom ou cote qui ne tiennent pas, sens de circulation, trottoir étroit).
    return { intitule: intitule(b), court: court(b), nomme, cotee, etroit, legende: !aucun && (!nomme || !cotee || etroit || Boolean(b.circulation)), aucun, largeur_m: largeur, part, trottoir, usage: b.usage, voies: Number(b.voies) || 0 }
  })
  const notes = []
  if (bandes.filter((b) => b.dans_la_chaussee).length >= 2) notes.push('La place de chaque usage dans la chaussée n\'est pas publiée : ils sont posés côte à côte.')
  const manque = (coupe.non_mesure || []).filter((k) => NON_PUBLIE[k])
  // Chaque manque a sa case en pointillé dans le dessin, d'une largeur fixe : la note dit qu'elle n'est pas à l'échelle.
  if (manque.length) notes.push(`Le gestionnaire ne publie pas ${phraseDuManque(manque)} : ${manque.length > 1 ? 'les cases en pointillé ne sont' : 'la case en pointillé n\'est'} pas à l'échelle.`)
  for (const b of lues) if (b.aucun) notes.push(`Il n'y a pas de trottoir ${b.intitule === 'Trottoir de gauche' ? 'à gauche' : 'à droite'}.`)
  // Le côté dont le trottoir n'est pas publié, ou la chaussée (entière ou en partie) : la page y pose une case en
  // pointillé, pour ne pas laisser croire qu'il n'y a rien, ou que les usages mesurés font toute la chaussée. Le total
  // n'est alors que celui de ce qui est mesuré.
  const inconnu = { gauche: manque.includes('trottoir_gauche'), droite: manque.includes('trottoir_droit'), chaussee: manque.includes('chaussee') || manque.includes('chaussee_entiere') }
  // La case de la chaussée inconnue se pose après ce qui en est mesuré, avant le trottoir de droite.
  const droit = bandes.findIndex((b) => b.usage === 'trottoir' && b.cote === 'droit')
  const avantChaussee = !inconnu.chaussee ? -1 : droit < 0 ? bandes.length : droit
  return { titre: coupe.titre || 'Rue', inconnu, avantChaussee, complete: !manque.length, total_m: Math.round(total * 100) / 100, bandes: lues, notes, source: coupe.source || null, vitesse: coupe.vitesse_kmh || null }
}

/**
 * La frise d'une rue en séquences (coupe.sequences, envoyée par le moteur pour un profil en travers) : une case par
 * séquence, de la part de la rue que fait sa longueur, mesurée ou non, avec ce qu'en dit sa légende. [] pour une coupe
 * d'un seul tronçon.
 */
export function friseDeLaRue(coupe) {
  const seqs = coupe?.sequences || []
  const total = seqs.reduce((a, q) => a + (Number(q.longueur_m) || 0), 0)
  return seqs.map((q) => ({
    ref: q.ref, numero: q.numero, mesuree: Boolean(q.coupe), coupe: q.coupe,
    part: total ? (Number(q.longueur_m) || 0) / total : 1 / seqs.length,
    intitule: [`Séquence ${q.numero}`, q.du || q.au ? `${q.du ? `de ${q.du}` : ''}${q.du && q.au ? ' ' : ''}${q.au ? `à ${q.au}` : ''}` : null, q.longueur_m ? `${nombre(q.longueur_m)} m` : null].filter(Boolean).join(', '),
  }))
}
