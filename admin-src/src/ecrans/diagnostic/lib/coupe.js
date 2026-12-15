/*
 * La coupe d'une rue sous une réponse, d'après ce que le moteur en envoie
 * (événement final, `coupes`) : ses bandes de gauche à droite, trottoir,
 * chaussée et ses usages, trottoir, chacune avec sa largeur mesurée par le
 * gestionnaire de voirie. Une rue à plusieurs chaussées (contre-allées, site
 * propre de bus) a ses bandes de chaussée numérotées (`chaussee`) et, entre
 * deux chaussées, une bande `separateur`, large de l'écart entre leurs bords ;
 * `axe_m` dit où passe le tracé de la rue dans la coupe. Une rue à une seule
 * chaussée est le même cas, sans numéro ni séparateur, le tracé en son milieu.
 * Rien n'est estimé ici : une bande que le moteur n'envoie pas n'est pas
 * dessinée, et la coupe dit ce qui n'est pas publié.
 * Partagé par l'écran (reponse/CoupeReponse.vue) et ses essais.
 */
import { nombre, pluriel } from '../../../lib/nombres.js'
import { marquagesCoupes, surLeTrace } from './carrefours.js'
import { ligneDuTrace, repereLocal, sansCoupures, traceMesure } from './trace-decale.js'

// Largeur d'un trottoir sous laquelle un fauteuil roulant ne passe plus (1,40 m libres, 1,20 m le long d'un obstacle) :
// la règle d'accessibilité de la voirie. La largeur publiée est celle de tout le trottoir, mobilier compris.
export const TROTTOIR_ACCESSIBLE_M = 1.4

// Part de la largeur que demande chaque caractère de la cote d'une bande pour tenir sous elle (« 4,1 m » en demande
// cinq) : en dessous, la légende la donne. Son nom court, au-dessus d'elle, demande à peu près cette part par lettre
// (une coupe de 340 pixels au plus étroit).
const PART_PAR_CHIFFRE = 0.02
const PART_PAR_LETTRE = 0.018

export const metres = (v) => `${nombre(v, 2)} m`

// Les teintes d'une rue, les mêmes dans la coupe (fond) et dans la vue de haut (trace), claires et sombres : trottoir
// pavé, asphalte des voies (et des rues croisées), couloir de bus, chaussée hors circulation, ce qui n'est pas publié.
// papier : la même teinte, claire, pour le dessin d'un document (lib/dessins-svg.js), qui n'a pas les classes de la page.
export const TEINTES = {
  trottoir: { fond: 'bg-stone-200 dark:bg-zinc-500', trace: 'fill-stone-200 dark:fill-zinc-500', papier: '#e7e5e4' },
  voies: { fond: 'bg-zinc-600 dark:bg-zinc-700', trace: 'fill-zinc-600 dark:fill-zinc-700', papier: '#52525b' },
  chaussee: { fond: 'bg-zinc-600 dark:bg-zinc-700', trace: 'fill-zinc-600 dark:fill-zinc-700', papier: '#52525b' },
  bus: { fond: 'bg-stone-500 dark:bg-stone-600', trace: 'fill-stone-500 dark:fill-stone-600', papier: '#78716c' },
  hors_circulation: { fond: 'bg-zinc-500 dark:bg-zinc-600', trace: 'fill-zinc-500 dark:fill-zinc-600', papier: '#71717a' },
  separateur: { fond: 'bg-stone-300 dark:bg-stone-500', trace: 'fill-stone-300 dark:fill-stone-500', papier: '#d6d3d1' },
  inconnu: { fond: 'bg-muted', trace: 'fill-muted', papier: '#f4f4f5' },
  // Ce que dit seulement la composition d'OpenStreetMap, sans largeur (lib/composition.js).
  stationnement: { fond: 'bg-zinc-400 dark:bg-zinc-500', trace: 'fill-zinc-400 dark:fill-zinc-500', papier: '#a1a1aa' },
  cyclable: { fond: 'bg-stone-400 dark:bg-stone-500', trace: 'fill-stone-400 dark:fill-stone-500', papier: '#a8a29e' },
  pietons: { fond: 'bg-stone-200 dark:bg-zinc-500', trace: 'fill-stone-200 dark:fill-zinc-500', papier: '#e7e5e4' },
}

// Le dessin d'une coupe, en pixels : l'épaisseur d'une façade et sa hauteur, la hauteur de la chaussée et celle de ce
// qui est un cran plus haut (trottoir, séparateur), la largeur fixe des cases en pointillé de ce qui n'est pas publié
// (un trottoir, la chaussée). L'écran (reponse/DessinCoupe.vue) et le dessin d'un document les prennent ici.
export const DESSIN_COUPE = { facade: 4, hauteurFacade: 56, chaussee: 20, releve: 28, caseTrottoir: 24, caseChaussee: 40 }

// Ce que le gestionnaire ne publie pas (clés non_mesure du moteur), dit en une phrase.
const NON_PUBLIE = { chaussee: 'de la chaussée', chaussee_entiere: 'de la chaussée entière', trottoir_gauche: 'du trottoir de gauche', trottoir_droit: 'du trottoir de droite' }
function phraseDuManque(cles) {
  const parts = cles.map((k, i) => `${i ? 'celle' : 'la largeur'} ${NON_PUBLIE[k]}`)
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ni ${parts.at(-1)}` : parts[0]
}

// Dans une rue à plusieurs chaussées, l'intitulé d'une bande commence par sa chaussée (« Chaussée 2, couloir de bus ») ;
// dans une rue qui n'en a qu'une, il se dit seul.
const dansSaChaussee = (b, nom) => (b.chaussee ? `Chaussée ${b.chaussee}, ${nom.charAt(0).toLowerCase()}${nom.slice(1)}` : nom)

// seule : la bande est toute sa chaussée (un couloir de bus seul est un site propre).
function intitule(b, seule) {
  if (b.usage === 'trottoir') return `Trottoir ${b.cote === 'gauche' ? 'de gauche' : 'de droite'}`
  if (b.usage === 'separateur') {
    const t = Number(b.trottoirs_mesures_m) || 0
    return `Séparateur entre deux chaussées${t > 0 && t < Number(b.largeur_m) ? ` (dont ${metres(t)} de trottoirs mesurés)` : ''}`
  }
  if (b.usage === 'hors_circulation') return b.chaussee ? `Chaussée ${b.chaussee}, hors circulation` : 'Chaussée hors circulation'
  if (b.usage === 'bus') {
    const nom = dansSaChaussee(b, seule ? 'Site propre de bus' : 'Couloir de bus')
    return b.voies ? `${nom} (${pluriel(b.voies, 'voie', 'voies')})` : nom
  }
  const sens = b.circulation ? (b.circulation.startsWith('double') ? 'double sens' : 'sens unique') : null
  const nom = b.usage === 'voies' ? dansSaChaussee(b, 'Voies circulées') : b.chaussee ? `Chaussée ${b.chaussee}` : 'Chaussée'
  const detail = [b.voies ? pluriel(b.voies, 'voie', 'voies') : null, sens].filter(Boolean).join(', ')
  return detail ? `${nom} (${detail})` : nom
}

// Le nom court d'une bande, au-dessus d'elle dans le dessin ; l'intitulé entier est dans la légende et la description.
function court(b) {
  if (b.usage === 'trottoir') return 'Trottoir'
  if (b.usage === 'separateur') return 'Séparateur'
  if (b.usage === 'hors_circulation') return 'Hors circulation'
  if (b.usage === 'bus') return 'Bus'
  return b.voies ? pluriel(b.voies, 'voie', 'voies') : 'Chaussée'
}

// Une bande de chaussée (ni trottoir ni séparateur) et le numéro de sa chaussée (1 dans une rue qui n'en a qu'une).
const roulee = (b) => b.usage !== 'trottoir' && b.usage !== 'separateur'
const numero = (b) => Number(b.chaussee) || 1

/**
 * Les bandes prêtes à dessiner : { intitule, court, nomme (le nom court tient au-dessus), cotee, etroit, aucun (trottoir à 0 m), legende, largeur_m, part (de la largeur totale), trottoir, usage, voies } et
 * ce que la coupe dit sous elle. null si la coupe n'a aucune bande de largeur positive.
 */
export function lectureDeLaCoupe(coupe) {
  const bandes = (coupe?.bandes || []).filter((b) => Number(b.largeur_m) >= 0)
  const total = bandes.reduce((a, b) => a + Number(b.largeur_m), 0)
  if (!(total > 0)) return null
  const chaussees = [...new Set(bandes.filter(roulee).map(numero))]
  // Un couloir de bus seul dans sa chaussée est un site propre, sauf quand le reste de la chaussée n'est pas publié.
  const partielle = (coupe.non_mesure || []).includes('chaussee_entiere')
  const lues = bandes.map((b) => {
    const largeur = Number(b.largeur_m), part = largeur / total, trottoir = b.usage === 'trottoir', separateur = b.usage === 'separateur'
    const nomme = part >= court(b).length * PART_PAR_LETTRE, cotee = part >= metres(largeur).length * PART_PAR_CHIFFRE, etroit = trottoir && largeur > 0 && largeur < TROTTOIR_ACCESSIBLE_M, aucun = trottoir && largeur === 0
    const seule = !partielle && roulee(b) && bandes.filter((x) => roulee(x) && numero(x) === numero(b)).length === 1
    // En légende : ce que le dessin ne dit pas en entier (nom ou cote qui ne tiennent pas, sens de circulation, trottoir
    // étroit), et toujours ce qui sépare deux chaussées ou la chaussée d'une rue qui en a plusieurs.
    return { intitule: intitule(b, seule), court: court(b), nomme, cotee, etroit, legende: !aucun && (!nomme || !cotee || etroit || separateur || Boolean(b.circulation) || Boolean(b.chaussee)), aucun, largeur_m: largeur, part, trottoir, releve: trottoir || separateur, usage: b.usage, voies: Number(b.voies) || 0, ...(b.chaussee ? { chaussee: b.chaussee } : {}) }
  })
  const notes = []
  if (chaussees.some((k) => bandes.filter((b) => b.dans_la_chaussee && numero(b) === k).length >= 2)) notes.push('La place de chaque usage dans la chaussée n\'est pas publiée : ils sont posés côte à côte.')
  // Un couloir de bus que le moteur n'a pas pu placer (couloir_bus_m sur la bande d'une chaussée entière) : sa largeur
  // est dite, pas dessinée. Le gestionnaire ne dit pas s'il est compris dans la chaussée.
  const couloirs = bandes.filter((b) => Number(b.couloir_bus_m) > 0).map((b) => (b.chaussee ? `${metres(b.couloir_bus_m)} pour la chaussée ${b.chaussee}` : metres(b.couloir_bus_m)))
  if (couloirs.length) notes.push(`Le gestionnaire publie aussi un couloir de bus (${couloirs.join(', ')}) sans dire s'il est compris dans la largeur de la chaussée : il n'est pas dessiné.`)
  if (bandes.some((b) => b.usage === 'separateur')) notes.push('La largeur d\'un séparateur est l\'écart entre les bords des deux chaussées, d\'après les tracés et les largeurs du gestionnaire, qui ne publie pas ce qui s\'y trouve.')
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
  return { titre: coupe.titre || 'Rue', inconnu, avantChaussee, complete: !manque.length, total_m: Math.round(total * 100) / 100, chaussees: chaussees.length, bandes: lues, notes, source: coupe.source || null, vitesse: coupe.vitesse_kmh || null }
}

/** Ce qu'une coupe lue dit à côté de son titre : sa largeur, mesurée en entier ou non, et la vitesse autorisée. */
export const mesureDeLaCoupe = (c) => `${metres(c.total_m)} ${c.complete ? 'au total' : 'mesurés'}${c.vitesse ? `, ${nombre(c.vitesse)} km/h` : ''}`

/** La coupe lue, dite en une phrase à qui ne voit pas le dessin. */
export const descriptionDeLaCoupe = (c) => `${c.titre} en coupe : ${c.bandes.map((b) => `${b.intitule} ${metres(b.largeur_m)}`).join(', ')}.`

/** Les marquages entre les voies d'une bande circulée, chacun à sa part de la largeur de la bande : une voie de plus, un trait de plus. */
export const marquagesDeLaBande = (b) => (b.usage === 'voies' || b.usage === 'chaussee' ? Array.from({ length: Math.max(0, b.voies - 1) }, (_, k) => (k + 1) / b.voies) : [])

/** Les lignes de la légende d'une coupe lue : ce que le dessin ne dit pas en entier, un trottoir étroit signalé. */
export const legendeDeLaCoupe = (c) => c.bandes.filter((b) => b.legende).map((b) => ({
  texte: `${b.intitule} : ${metres(b.largeur_m)}${b.etroit ? `, sous les ${metres(TROTTOIR_ACCESSIBLE_M)} où passe un fauteuil roulant (mobilier compris)` : ''}`, etroit: b.etroit,
}))

// La longueur d'une rue en séquences, en mètres (0 pour une coupe d'un seul tronçon).
const longueurDeLaRue = (coupe) => coupe?.sequences?.reduce((a, q) => a + (Number(q.longueur_m) || 0), 0) || 0

/** Ce qu'une rue en séquences dit à côté de son titre : le nombre de ses séquences et sa longueur. */
export function mesureDeLaRue(coupe) {
  const longueur = longueurDeLaRue(coupe)
  return `${pluriel(coupe.sequences.length, 'séquence', 'séquences')}${longueur ? `, ${nombre(longueur)} m` : ''}`
}

/** Le gestionnaire qui a mesuré les largeurs d'une coupe, ou de la première séquence mesurée d'une rue. */
export const sourceDeLaCoupe = (coupe) => (coupe?.sequences ? coupe.sequences.find((q) => q.coupe?.source)?.coupe.source : coupe?.source) || null

/** La phrase qui dit d'où viennent les largeurs, '' sans gestionnaire nommé. */
export function phraseDeLaSource(coupe) {
  const source = sourceDeLaCoupe(coupe)
  return source ? `Largeurs mesurées par ${source}.` : ''
}

/**
 * La frise d'une rue en séquences (coupe.sequences, envoyée par le moteur pour un profil en travers) : une case par
 * séquence, de la part de la rue que fait sa longueur, mesurée ou non, avec ce qu'en dit sa légende et sa composition
 * sans largeur d'après OpenStreetMap quand le moteur l'envoie (schema, lib/composition.js). [] pour une coupe
 * d'un seul tronçon.
 */
export function friseDeLaRue(coupe) {
  const seqs = coupe?.sequences || []
  const total = seqs.reduce((a, q) => a + (Number(q.longueur_m) || 0), 0)
  return seqs.map((q) => ({
    ref: q.ref, numero: q.numero, mesuree: Boolean(q.coupe), coupe: q.coupe, schema: q.schema || null,
    part: total ? (Number(q.longueur_m) || 0) / total : 1 / seqs.length,
    intitule: [`Séquence ${q.numero}`, q.du || q.au ? `${q.du ? `de ${q.du}` : ''}${q.du && q.au ? ' ' : ''}${q.au ? `à ${q.au}` : ''}` : null, q.longueur_m ? `${nombre(q.longueur_m)} m` : null].filter(Boolean).join(', '),
  }))
}

// Le ruban d'une rue vue de haut. Les largeurs y sont dessinées entre kwMin et kwMax pixels par mètre, pour une rue de
// hauteurCible pixels au plus large ; les longueurs au plus exagerationMax fois moins (le ruban défile quand il dépasse
// la vue). Une rue croisée est dessinée en travers, à la largeur de sa chaussée (carrefours du moteur, bornée entre
// croiseeMinPx et croiseeMaxPx), du seul côté où elle part, aux coins arrondis (rayonPx au plus) ; sans carrefours, à
// chaque bout de séquence nommé, sur rueCroisee_m (bornée en pixels) et des deux côtés. Elle dépasse du ruban de depasse
// pixels. Ce que le gestionnaire ne publie pas a une largeur de dessin fixe, hachurée et dite pas à l'échelle, comme
// les cases en pointillé de la coupe : un trottoir (inconnuTrottoir), le reste de la chaussée (inconnuChaussee), la
// chaussée entière (chausseeInconnue). Les flèches de sens et le mot BUS sont peints tous les flecheTous et busTous
// pixels. Les noms tiennent sur deux lignes au-dessus du ruban (ligneNoms pixels chacune).
const RUBAN = {
  hauteurCible: 120, kwMin: 3, kwMax: 6, exagerationMax: 4, rueCroisee_m: 12, rueCroiseeMinPx: 8, rueCroiseeMaxPx: 16, depasse: 8,
  inconnuTrottoir: 1.5, inconnuChaussee: 2.5, chausseeInconnue: 6, flecheTous: 90, busTous: 150, ligneNoms: 14, ecartNoms: 10,
  memeCroisement_m: 60, coteeDes: 56, nonPublieTous: 400, croiseeMinPx: 4, croiseeMaxPx: 40, rayonPx: 4,
}
const somme = (bandes) => bandes.reduce((a, b) => a + b.m, 0)

// Les bandes d'une séquence de haut en bas, en mètres : trottoir de gauche, puis tout ce qui tient entre les deux
// bordures extérieures (chaque chaussée et ses usages, ce qui sépare deux chaussées, puis ce qui n'est pas publié),
// trottoir de droite. Un trottoir de 0 m n'a pas de bande : la façade borde la chaussée. gauche est la distance du tracé
// de la rue à la bordure de gauche (axe_m du moteur ; le milieu de la chaussée sans lui).
function colonneDe(c) {
  const manque = c.non_mesure || []
  const bandes = (c.bandes || []).filter((b) => Number(b.largeur_m) >= 0)
  const trottoir = (cote, cle) => {
    const b = bandes.find((x) => x.usage === 'trottoir' && x.cote === cote)
    if (b) return Number(b.largeur_m) > 0 ? [{ usage: 'trottoir', m: Number(b.largeur_m), cote }] : []
    return manque.includes(cle) ? [{ usage: 'inconnu', m: RUBAN.inconnuTrottoir, cote }] : []
  }
  const chaussee = bandes.filter((b) => b.usage !== 'trottoir' && Number(b.largeur_m) > 0)
    .map((b) => ({ usage: b.usage, m: Number(b.largeur_m), voies: Number(b.voies) || 0, circulation: b.circulation || null, numero: b.usage === 'separateur' ? 0 : numero(b) }))
  if (manque.includes('chaussee') || manque.includes('chaussee_entiere')) chaussee.push({ usage: 'inconnu', m: chaussee.length ? RUBAN.inconnuChaussee : RUBAN.chausseeInconnue, numero: 0 })
  return { haut: trottoir('gauche', 'trottoir_gauche'), chaussee, bas: trottoir('droit', 'trottoir_droit'), gauche: gaucheDuTrace(c, somme(chaussee)) }
}

/**
 * La distance du tracé de la rue à sa bordure de gauche, pour une coupe dont les bordures extérieures sont à entre
 * mètres l'une de l'autre : axe_m du moteur moins le trottoir de gauche, tenu à un demi-mètre au moins de chaque
 * bordure (le tracé reste sur la chaussée) ; le milieu sans axe_m.
 */
export function gaucheDuTrace(coupe, entre) {
  const axe = Number(coupe?.axe_m)
  if (coupe?.axe_m == null || !Number.isFinite(axe)) return entre / 2
  const tg = Number((coupe.bandes || []).find((b) => b.usage === 'trottoir' && b.cote === 'gauche')?.largeur_m) || 0
  return entre > 1 ? Math.min(entre - 0.5, Math.max(0.5, axe - tg)) : entre / 2
}

// Le sens de chaque voie d'une bande circulée : 1 dans le sens où la rue se lit (vers la droite), -1 à rebours, 0 sans
// flèche. À double sens, on roule à droite : les voies du haut (côté gauche) vont vers la gauche, celles du bas vers la
// droite, une voie du milieu n'a pas de flèche.
function sensDesVoies(b) {
  const n = Math.max(1, b.voies || 1), c = b.circulation || ''
  if (c.startsWith('sens unique')) return Array(n).fill(c.includes('contre') ? -1 : 1)
  if (c.startsWith('double') && n >= 2) return Array.from({ length: n }, (_, j) => (2 * j + 1 < n ? -1 : 2 * j + 1 > n ? 1 : 0))
  return Array(n).fill(0)
}

// Des positions régulières le long d'une séquence (x, largeur w), tous les pas pixels, de part et d'autre de la zone
// [evite] où une cote est écrite ; au moins une par part qui en a la place.
function reparties(x, w, pas, evite = null) {
  if (evite) return [...reparties(x, evite[0] - x, pas), ...reparties(evite[1], x + w - evite[1], pas)]
  if (w < 24) return []
  const n = Math.max(1, Math.floor(w / pas))
  return Array.from({ length: n }, (_, j) => x + ((j + 0.5) * w) / n)
}


// La séquence du ruban sous l'abscisse x (en pixels), la première ou la dernière au-delà.
const sequenceEn = (sequences, x) => sequences.find((q) => x < q.x + q.w) || sequences.at(-1)

// Un côté d'une rue croisée sur le ruban : de x0 à x1, depuis l'axe de la rue jusqu'au-delà de sa façade (fin), et à
// chaque coin la bordure où il tourne (bord) et son rayon (r : nul quand le trottoir est trop étroit pour l'arrondir).
function coteCroise(sequences, cote, x0, x1, rayon) {
  const haut = cote === 'haut', j = haut ? 0 : 1
  const coin = (x) => {
    const q = sequenceEn(sequences, x), bord = q.bords[j], trottoir = Math.abs(bord - (haut ? q.haut : q.bas))
    return { bord, r: rayon ? Math.min(RUBAN.rayonPx, 0.6 * trottoir) : 0 }
  }
  const gauche = sequenceEn(sequences, x0), droite = sequenceEn(sequences, x1)
  const fin = haut ? Math.min(gauche.haut, droite.haut) - RUBAN.depasse : Math.max(gauche.bas, droite.bas) + RUBAN.depasse
  return { cote, x0, x1, fin, axe: (gauche.bords[0] + gauche.bords[1]) / 2, coins: [coin(x0), coin(x1)] }
}

// Les rues croisées d'après les carrefours du moteur : chacune à son abscisse sur le ruban (son point projeté sur le
// tracé de la séquence la plus proche), de chaque côté où elle part à la largeur de sa chaussée à l'échelle des
// longueurs (en biais, ce qu'elle occupe le long de la rue). null sans carrefours ou sans tracés.
function croiseesDuMoteur(coupe, sequences, kl) {
  const premier = coupe.sequences.find((q) => q.trace?.[0]?.length >= 2)
  if (!coupe.carrefours?.length || !premier) return null
  const R = repereLocal(premier.trace[0][0])
  const traces = coupe.sequences.map((q) => (q.trace?.[0]?.length >= 2 ? traceMesure(ligneDuTrace(q.trace).map(R.versMetres)) : null))
  const croisees = []
  for (const k of coupe.carrefours) {
    let pres = null
    traces.forEach((t, i) => { const sur = t && surLeTrace(k, t, R); if (sur && (!pres || sur.pr.d < pres.sur.pr.d)) pres = { i, t, sur } })
    if (!pres) continue
    const q = sequences[pres.i], x = q.x + (q.w * pres.sur.pr.x) / (pres.t.longueur || 1)
    const largeurs = { haut: 0, bas: 0 }
    for (const br of pres.sur.branches) {
      const cote = br.cote < 0 ? 'haut' : 'bas'
      largeurs[cote] = Math.max(largeurs[cote], Math.min(RUBAN.croiseeMaxPx, Math.max(RUBAN.croiseeMinPx, (br.w / Math.abs(br.un)) * kl)))
    }
    const cotes = ['haut', 'bas'].filter((c) => largeurs[c]).map((c) => coteCroise(sequences, c, x - largeurs[c] / 2, x + largeurs[c] / 2, true))
    if (cotes.length) croisees.push({ x, nom: k.nom, cotes, haut: cotes.find((c) => c.cote === 'haut')?.fin ?? sequenceEn(sequences, x).haut })
  }
  return croisees.sort((a, b) => a.x - b.x)
}

// Sans carrefours du moteur : une rue croisée à chaque bout de séquence qui porte un nom, des deux côtés (un même nom à
// moins de memeCroisement_m n'est dessiné qu'une fois).
function croiseesAuxBouts(coupe, sequences, kl) {
  const w = Math.min(RUBAN.rueCroiseeMaxPx, Math.max(RUBAN.rueCroiseeMinPx, RUBAN.rueCroisee_m * kl)), croisees = []
  for (let i = 1; i < sequences.length; i++) {
    const nom = coupe.sequences[i - 1].au || coupe.sequences[i].du, x = sequences[i].x
    if (!nom || croisees.some((c) => c.nom === nom && (x - c.x) / kl < RUBAN.memeCroisement_m)) continue
    const cotes = ['haut', 'bas'].map((c) => coteCroise(sequences, c, x - w / 2, x + w / 2, false))
    croisees.push({ x, nom, cotes, haut: cotes[0].fin })
  }
  return croisees
}
/**
 * La rue entière vue de haut, déroulée de gauche à droite dans le sens où elle est lue, côté gauche en haut, pour une
 * vue de largeurVue pixels. Chaque séquence garde la part de sa longueur ; ses trottoirs, ses voies, son couloir de bus
 * et sa chaussée hors circulation sont posés à leurs largeurs mesurées, la chaussée centrée sur l'axe ; une séquence
 * sans mesure garde la chaussée de sa voisine mesurée, hachurée. Les rues croisées (noms des bouts de séquences) sont
 * dessinées en travers, leurs noms au-dessus sur deux lignes sans se chevaucher, le début et la fin de la rue d'abord
 * (mesurer donne la largeur d'un texte en pixels). Tout est en pixels, y compris les marquages peints (séparations de
 * voies, lignes du couloir de bus, flèches de sens, mot BUS) et les cotes des séquences assez longues pour les porter.
 * exagerationMax : combien de fois au plus les largeurs sont plus grandes que les longueurs (l'écran fait défiler ce
 * qui dépasse ; un document, qui ne défile pas, serre davantage les longueurs d'une rue trop longue pour ses lignes).
 */
export function rubanDeLaRue(coupe, largeurVue, mesurer = (texte) => texte.length * 6, { exagerationMax = RUBAN.exagerationMax } = {}) {
  const frise = friseDeLaRue(coupe)
  // Une rue que personne ne mesure n'a pas de vue de haut : sans largeur, elle ne se dessine pas à l'échelle.
  if (!frise.some((q) => q.mesuree) || !(largeurVue > 0)) return null
  const longueurs = coupe.sequences.map((q) => Number(q.longueur_m) || 0)
  const total = longueurs.reduce((a, b) => a + b, 0)
  const colonnes = frise.map((q) => (q.coupe ? colonneDe(q.coupe) : null))
  // Une séquence sans mesure garde la chaussée de sa plus proche voisine mesurée (celle d'avant d'abord).
  const voisine = (i) => { for (let d = 1; d < frise.length; d++) for (const j of [i - d, i + d]) if (colonnes[j]) return somme(colonnes[j].chaussee); return RUBAN.chausseeInconnue }
  const cols = colonnes.map((c, i) => { if (c) return c; const m = voisine(i); return { haut: [], chaussee: [{ usage: 'inconnu', m, nonPubliee: true, numero: 0 }], bas: [], gauche: m / 2 } })
  const hautM = Math.max(...cols.map((c) => c.gauche + somme(c.haut)))
  const basM = Math.max(...cols.map((c) => somme(c.chaussee) - c.gauche + somme(c.bas)))
  const kw = Math.min(RUBAN.kwMax, Math.max(RUBAN.kwMin, RUBAN.hauteurCible / (hautM + basM)))
  const kl = total ? Math.max(kw / exagerationMax, largeurVue / total) : largeurVue / frise.length / 100
  // Le ruban est d'abord posé sous deux lignes de noms, puis remonté quand moins de lignes servent.
  const margeProvisoire = 2 * RUBAN.ligneNoms + RUBAN.depasse + 4
  const axe = margeProvisoire + hautM * kw
  const hauteurRuban = (hautM + basM) * kw
  let x = 0
  const sequences = frise.map((q, i) => {
    const w = total ? longueurs[i] * kl : 100 * kl
    const c = cols[i], chH = somme(c.chaussee) * kw
    const y0 = axe - c.gauche * kw
    const bandes = []
    let y = y0 - somme(c.haut) * kw
    for (const b of [...c.haut, ...c.chaussee.map((b) => ({ ...b, chaussee: true })), ...c.bas]) { bandes.push({ ...b, y, h: b.m * kw }); y += b.m * kw }
    const haut = y0 - somme(c.haut) * kw, bas = y0 + chH + somme(c.bas) * kw
    // Les cotes d'une séquence assez longue : chaque trottoir mesuré, et chaque chaussée (ce qui en est mesuré).
    const cotes = []
    if (q.mesuree && w >= RUBAN.coteeDes) {
      for (const b of bandes) if (b.usage === 'trottoir' && b.h >= 9) cotes.push({ texte: metres(b.m), x: x + w / 2, y: b.y + b.h / 2, sur: 'trottoir' })
      for (const k of new Set(bandes.filter((b) => b.numero).map((b) => b.numero))) {
        const siennes = bandes.filter((b) => b.numero === k), h = somme(siennes) * kw
        if (h >= 10) cotes.push({ texte: metres(Math.round(somme(siennes) * 100) / 100), x: x + w / 2, y: siennes[0].y + h / 2, sur: 'chaussee' })
      }
    }
    const largeurCote = Math.max(0, ...cotes.filter((t) => t.sur === 'chaussee').map((t) => mesurer(t.texte)))
    const evite = largeurCote ? [x + w / 2 - largeurCote / 2 - 10, x + w / 2 + largeurCote / 2 + 10] : null
    // Les marquages peints : séparations des voies d'une bande, ligne continue entre deux usages, flèches, mot BUS.
    const traits = [], fleches = [], mots = []
    bandes.forEach((b, j) => {
      if (!b.numero) return
      const n = Math.max(1, b.voies || 1), hv = b.h / n
      for (let k = 1; k < n; k++) traits.push({ y: b.y + hv * k, plein: false })
      // Une ligne continue entre deux usages, ou deux chaussées qui se touchent ; un séparateur a ses bordures.
      if (bandes[j + 1]?.numero) traits.push({ y: b.y + b.h, plein: true })
      if (b.usage === 'bus' && hv >= 7) for (let k = 0; k < n; k++) for (const px of reparties(x, w, RUBAN.busTous, evite)) mots.push({ x: px, y: b.y + hv * (k + 0.5), taille: Math.min(9, hv * 0.65) })
      if ((b.usage === 'voies' || b.usage === 'chaussee') && hv >= 6) sensDesVoies(b).forEach((s, k) => { if (s) for (const px of reparties(x, w, RUBAN.flecheTous, evite)) fleches.push({ x: px, y: b.y + hv * (k + 0.5), sens: s, long: Math.min(12, w - 8), haut: Math.min(5, hv * 0.4) }) })
    })
    // Les façades : le bord extérieur de chaque côté, quand ce qui le borde est mesuré (un trottoir, ou la chaussée sans trottoir).
    const facades = []
    if (!c.haut.some((b) => b.usage === 'inconnu') && q.mesuree) facades.push({ cote: 'haut', y: haut })
    if (!c.bas.some((b) => b.usage === 'inconnu') && q.mesuree) facades.push({ cote: 'bas', y: bas })
    // Une séquence sans mesure le dit dans sa chaussée hachurée, quand le texte y tient.
    const texteNonPublie = 'Largeurs non publiées'
    const avis = q.mesuree || w < mesurer(texteNonPublie) + 24 ? [] : reparties(x, w, RUBAN.nonPublieTous).map((px) => ({ texte: texteNonPublie, x: px, y: axe }))
    const s = { ...q, x, w, bandes, haut, bas, bords: [y0, y0 + chH], cotes, traits, fleches, mots, facades, avis, complete: q.mesuree && !q.coupe?.non_mesure?.length }
    x += w
    return s
  })
  const croisees = croiseesDuMoteur(coupe, sequences, kl) || croiseesAuxBouts(coupe, sequences, kl)
  // Une façade s'interrompt là où une rue croisée part de son côté ; les marquages de la chaussée (couloir, terre-plein,
  // séparation des voies, mot BUS, flèches) là où elle la traverse, comme sur la carte.
  const traversees = (cote) => croisees.flatMap((c) => c.cotes.filter((p) => p.cote === cote).map((p) => [p.x0 - p.coins[0].r, p.x1 + p.coins[1].r]))
  const coupes = marquagesCoupes({ [-1]: traversees('haut'), [1]: traversees('bas') })
  for (const q of sequences) {
    const part = (y) => (y - q.bords[0]) / (q.bords[1] - q.bords[0] || 1), coupesEn = (y0, y1 = y0) => coupes(part(y0), part(y1))
    const libre = (x, y, l) => !coupesEn(y).some(([a, b]) => x + l > a && x - l < b)
    // Un séparateur ne s'ouvre que là où une rue croisée traverse toute la rue : une rue qui finit sur elle ne le coupe pas.
    for (const b of q.bandes) b.morceaux = b.usage === 'separateur' ? sansCoupures([q.x, q.x + q.w + 0.5], coupes(0.5, 0.5)) : b.chaussee && (b.usage === 'bus' || b.usage === 'hors_circulation') ? sansCoupures([q.x, q.x + q.w + 0.5], coupesEn(b.y, b.y + b.h)) : [[q.x, q.x + q.w + 0.5]]
    for (const t of q.traits) t.morceaux = sansCoupures([q.x + 3, q.x + q.w - 3], coupesEn(t.y))
    q.mots = q.mots.filter((m) => libre(m.x, m.y, 2 * m.taille))
    q.fleches = q.fleches.filter((f) => libre(f.x, f.y, f.long / 2))
    q.facades = q.facades.flatMap((f) => sansCoupures([q.x, q.x + q.w + 0.5], croisees.flatMap((c) => c.cotes.filter((p) => p.cote === f.cote).map((p) => [p.x0, p.x1])))
      .map(([de, a]) => ({ y: f.y, de, a })))
    // La cote d'un trottoir se pose au plus près du milieu, hors des rues croisées de son côté ; sans place, elle se tait.
    q.cotes = q.cotes.flatMap((t) => {
      if (t.sur !== 'trottoir') return [t]
      const cote = t.y < q.bords[0] ? 'haut' : 'bas', l = mesurer(t.texte) / 2 + 4
      const libres = sansCoupures([q.x + l, q.x + q.w - l], croisees.flatMap((c) => c.cotes.filter((p) => p.cote === cote).map((p) => [p.x0 - RUBAN.rayonPx - l, p.x1 + RUBAN.rayonPx + l])))
      const places = libres.map(([a, b]) => Math.min(b, Math.max(a, t.x))).sort((a, b) => Math.abs(a - t.x) - Math.abs(b - t.x))
      return places.length ? [{ ...t, x: places[0] }] : []
    })
  }
  // Les noms : début et fin de la rue sur la ligne du bas, puis chaque rue croisée sur la première ligne où il tient.
  const longueurPx = x
  const noms = [], lignes = [[], []]
  const poser = (nom, ancre, xa, croisee) => {
    const l = mesurer(nom)
    if (!l || l > longueurPx) return
    const gauche = ancre === 'debut' ? 0 : ancre === 'fin' ? longueurPx - l : Math.min(longueurPx - l, Math.max(0, xa - l / 2))
    const libre = (r) => !lignes[r].some(([g, d]) => gauche < d + RUBAN.ecartNoms && gauche + l > g - RUBAN.ecartNoms)
    const r = [0, 1].find(libre)
    if (r === undefined) return
    lignes[r].push([gauche, gauche + l])
    noms.push({ nom, gauche, largeur: l, ancre, x: xa, rangee: r, croisee })
  }
  if (coupe.sequences[0].du) poser(coupe.sequences[0].du, 'debut', 0, null)
  if (coupe.sequences.at(-1).au) poser(coupe.sequences.at(-1).au, 'fin', longueurPx, null)
  // Les rues qui bornent les séquences d'abord, puis les autres ; un même nom à moins de memeCroisement_m une seule fois.
  const bornes = new Set(coupe.sequences.flatMap((q) => [q.du, q.au]).filter(Boolean))
  const nommees = []
  for (const c of [...croisees.filter((c) => bornes.has(c.nom)), ...croisees.filter((c) => !bornes.has(c.nom))]) {
    if (!c.nom || nommees.some((n) => n.nom === c.nom && Math.abs(c.x - n.x) / kl < RUBAN.memeCroisement_m)) continue
    nommees.push(c)
    poser(c.nom, 'milieu', c.x, c)
  }
  // Au-dessus du ruban : les lignes de noms utilisées, puis les rues croisées qui dépassent. Tout descend d'autant.
  const marge = (lignes[1].length ? 2 : lignes[0].length ? 1 : 0) * RUBAN.ligneNoms + RUBAN.depasse + 4
  const dy = marge - margeProvisoire
  for (const q of sequences) {
    q.haut += dy; q.bas += dy
    for (const b of q.bandes) b.y += dy
    for (const t of [...q.cotes, ...q.fleches, ...q.mots, ...q.avis]) t.y += dy
    for (const t of q.traits) t.y += dy
    for (const f of q.facades) f.y += dy
    q.bords = q.bords.map((y) => y + dy)
  }
  for (const c of croisees) {
    c.haut += dy
    for (const p of c.cotes) { p.fin += dy; p.axe += dy; for (const coin of p.coins) coin.bord += dy }
  }
  for (const n of noms) {
    n.y = marge - RUBAN.depasse - 4 - n.rangee * RUBAN.ligneNoms - 3
    if (n.croisee) n.trait = [n.y + 3, n.croisee.haut]
    delete n.croisee
  }
  const bas = axe + dy + basM * kw
  return {
    longueurPx, hauteur: bas + RUBAN.depasse + 16, marge, axe: axe + dy, hauteurRuban, numeros: bas + RUBAN.depasse + 12,
    sequences, croisees, noms, exageration: Math.round((kw / kl) * 10) / 10, defile: longueurPx > largeurVue + 1,
    sansMesure: sequences.some((q) => !q.mesuree), hachures: sequences.some((q) => q.bandes.some((b) => b.usage === 'inconnu')),
  }
}

/**
 * Un côté d'une rue croisée du ruban, en chemin SVG : sa chaussée depuis l'axe de la rue jusqu'au-delà de la façade, la
 * bordure de chaque coin tournant dans la rue croisée en quart de cercle.
 */
export function cheminDeLaCroisee(p) {
  const sg = p.cote === 'haut' ? -1 : 1, [g, d] = p.coins
  return `M ${p.x0 - g.r} ${p.axe} L ${p.x0 - g.r} ${g.bord} Q ${p.x0} ${g.bord} ${p.x0} ${g.bord + sg * g.r} L ${p.x0} ${p.fin} `
    + `L ${p.x1} ${p.fin} L ${p.x1} ${d.bord + sg * d.r} Q ${p.x1} ${d.bord} ${p.x1 + d.r} ${d.bord} L ${p.x1 + d.r} ${p.axe} Z`
}

/** Une flèche peinte dans une voie du ruban, en chemin SVG, vers la droite (1) ou la gauche (-1) : une hampe et une pointe. */
export function cheminDeLaFleche(f) {
  const d = f.sens, l = f.long / 2, h = f.haut
  return `M ${f.x - d * l} ${f.y} L ${f.x + d * (l - h)} ${f.y} M ${f.x + d * (l - h)} ${f.y - h} L ${f.x + d * l} ${f.y} L ${f.x + d * (l - h)} ${f.y + h} Z`
}

/** Ce que le ruban dit sous lui : dans quel sens la rue est déroulée, son échelle, et ce que veulent dire ses hachures. */
export function noteDuRuban(r) {
  if (!r) return ''
  const echelle = r.exageration > 1.2 ? `ses largeurs sont dessinées ${nombre(r.exageration, 1)} fois plus grandes que ses longueurs` : 'elle est dessinée à l\'échelle'
  return [`La rue est déroulée de gauche à droite, côté gauche en haut, et ${echelle}.`,
    r.hachures ? 'Ce qui est hachuré n\'est pas publié par le gestionnaire : sa largeur n\'est pas à l\'échelle.' : null].filter(Boolean).join(' ')
}
