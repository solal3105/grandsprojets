/**
 * Ce que montre la carte d'une réponse, calculé sans Mapbox : les couches de
 * données qu'elle porte (avec leurs champs utiles), la forme de chacune
 * (pastilles, lignes, chaleur, masquée), ce qui est mis en avant, les
 * couleurs, la légende, les étiquettes, et la description de ces couches
 * envoyée au moteur pour composer la carte une fois la réponse écrite.
 *
 * La carte que l'assistant compose lui-même (r.carte : chaque couche, son
 * titre, sa forme, sa couleur, le champ qui colorie, celui qui fait la taille,
 * celui qui s'écrit) passe d'abord : seules ses couches se voient parmi les
 * données. Sinon, la composition du moteur après la réponse (r.composition :
 * couches retenues, cadrage, phrase). Les réglages de la personne (r.reglages)
 * passent devant les deux. Aucun nom de couche, de champ ou de valeur n'est
 * reconnu ici : les champs se choisissent par leurs valeurs.
 *
 * `T` décrit le territoire : nom(cle), court(cle), champ(nom), valeur(champ, v).
 */
import { SPECIALES } from './reponse.js'
import { blocs } from './texte.js'
import { enMinutes } from './trajets.js'
import { pluriel } from '../../../lib/nombres.js'
import { contient, pointRepresentatif } from '../../../lib/geo.js'

export const VIOLET = '#7546cc' // la zone étudiée, et rien d'autre
// Le violet est pris (la zone étudiée) : aucune couche ne le reçoit.
export const PALETTE = ['#0b7fa8', '#c2410c', '#0f766e', '#4d7c0f', '#b45309', '#1d4ed8', '#047857', '#a16207']
const CATEGORIES = ['#2563eb', '#e11d48', '#059669', '#d97706', '#854d0e', '#0891b2', '#be185d', '#65a30d']
// Cinq teintes pour des valeurs ordonnées (des années, une mesure), du jaune clair au rouge franc, chacune plus foncée
// que la précédente et bien séparée d'elle, en aplat comme en pastille, sur un fond clair comme sombre. Ni violet (la
// zone étudiée), ni brun presque noir (en aplat translucide, il salissait les couleurs en bruns mauves), ni rouge
// plus sombre que #b91c1c (il rejoindrait le bordeaux des anciens classements).
export const SEQUENCE = ['#fde047', '#eab308', '#f97316', '#ef4444', '#b91c1c']
// Un chiffre ni bon ni mauvais en soi (des habitants, des commerces, des passages) : un seul bleu, du clair au foncé, sans
// rouge, qui dirait un défaut (banc B23, AJ11 et AJ12 : les arrêts les mieux pourvus en commerces et les quartiers aux
// trois crèches passaient au rouge). Les teintes du milieu des deux rampes des temps de trajet : la plus claire se lit sur
// un fond clair, la plus foncée sur un fond sombre. Avec des baisses, les hausses vont à un orange, sans rouge.
export const NEUTRE = ['#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac']
const HAUSSE_NEUTRE = ['#fed7aa', '#fb923c', '#c2410c']
// Sous zéro, quand des valeurs ont les deux signes : un bleu qui fonce avec l'écart à zéro, puis le gris de zéro.
const BAISSE = ['#1d4ed8', '#3b82f6', '#93c5fd']
const ZERO = '#d4d4d4'
// Un objet sans valeur dans le champ qui colorie sa couche (un quotient sans diviseur, un chiffre non publié) n'a pas de
// teinte de l'échelle : un gris neutre, plus pâle, et une ligne de légende qui le dit.
export const SANS_VALEUR = '#9a9aa6'
// Les marches d'un dégradé au rang des valeurs (quantiles) : une valeur extrême ne tasse pas les autres dans une teinte.
// Chaque marche est plus haute que la précédente, et la dernière valeur garde la dernière teinte même quand des valeurs
// égales ont sauté des marches.
// Le sens des couleurs d'un champ chiffré, le même en dégradé et pour quelques valeurs. Sans valeur négative : du jaune
// au rouge vers les plus grandes, vers les plus petites quand l'assistant les dit défavorables (degrade_inverse), en bleu
// quand il ne dit aucun côté défavorable (degrade_neutre). Avec des baisses (une évolution) : elles foncent en bleu avec
// leur ampleur et les hausses vont du jaune au rouge, depuis un gris à zéro ; inversé quand une baisse est défavorable
// (des arbres, des places), les hausses en orange quand aucune ne l'est. Une baisse ne se lit donc jamais en rouge par
// défaut, ni ne change de couleur selon qu'il y a plus ou moins de huit valeurs (banc B5, R10).
const sensDe = (style) => (style?.degrade_neutre === true ? 'neutre' : style?.degrade_inverse === true ? 'petites' : 'grandes')

/**
 * L'ordre dans lequel la carte place les noms d'une couche coloriée par un nombre, quand deux se chevauchent : ceux des
 * objets que l'échelle dit défavorables d'abord (Mapbox place la plus petite clé la première), les objets sans valeur en
 * dernier. Des villages de la Tille sans aucun commerce alimentaire perdaient leur nom devant des voisins mieux dotés
 * (nuit du 10/12/2026). Null quand l'échelle ne dit aucun côté défavorable.
 * @param {object} style le style de la couche (couleur_par, degrade_inverse, degrade_neutre)
 * @param {object} couche la couche du plan (ses champs chiffrés dans nombres)
 */
export function ordreDesNoms(style, couche) {
  const champ = style?.couleur_par, sens = sensDe(style)
  if (!champ || !couche?.nombres?.[champ] || sens === 'neutre') return null
  const v = ['to-number', ['get', champ], 0]
  return ['case', ['any', ['==', ['get', champ], null], ['==', ['get', champ], '']], 1e12, sens === 'petites' ? v : ['-', 0, v]]
}
const rampesDe = (min, sens) => {
  const inverse = sens === 'petites'
  if (min < 0) return { bas: inverse ? [...SEQUENCE].reverse() : BAISSE, haut: inverse ? [...BAISSE].reverse() : sens === 'neutre' ? HAUSSE_NEUTRE : SEQUENCE }
  return { bas: [], haut: sens === 'neutre' ? NEUTRE : inverse ? [...SEQUENCE].reverse() : SEQUENCE }
}
const enPaliers = (vs, teintes) => {
  const paliers = []
  teintes.forEach((c, i) => { const v = vs[Math.round((i * (vs.length - 1)) / Math.max(1, teintes.length - 1))]; if (v != null && !(paliers.length && v <= paliers.at(-1)[0])) paliers.push([v, c]) })
  if (paliers.length > 1) paliers.at(-1)[1] = teintes.at(-1)
  return paliers
}
export const GRIS_CONTEXTE = '#8c8c99'
// Le trafic, aux niveaux de Mapbox, et ce qui n'est pas mesuré : sur un itinéraire comme sur les routes en direct.
export const TRAFIC = { fluide: '#0aac23', ralenti: '#fbb315', dense: '#f18a59', bouche: '#dc3c3d', inconnu: GRIS_CONTEXTE }
const NOMS_TRAFIC = { fluide: 'Fluide', ralenti: 'Ralenti', dense: 'Dense', bouche: 'Bouché', inconnu: 'Non mesuré' }
// Les temps de trajet, du plus court au plus long, en un seul bleu : il fonce sur une carte claire et s'éclaircit sur une
// carte sombre, pour que le plus long ressorte toujours le plus. Jamais violet (la zone étudiée).
export const rampeTemps = (sombre) => (sombre ? ['#1757ac', '#2370cd', '#338ced', '#6aabf1', '#9dc8f7', '#cce3fd'] : ['#84b9f3', '#519ced', '#257de0', '#1b64be', '#0f4a96', '#0e3d7e'])
// L'encre des lieux sans temps (l'arrivée commune, le départ commun), comme les étiquettes de la carte.
export const encreDesLieux = (sombre) => (sombre ? '#e5e5e5' : '#1c2430')

// Au-delà de ce nombre de pastilles au premier plan, elles se recouvrent : la couche passe en chaleur.
export const DENSE = 150
// Une valeur fondée sur moins d'observations que cela (un prix médian sur une ou deux ventes) est estompée, quand
// l'assistant nomme le champ qui les compte (effectif_par).
export const EFFECTIF_MIN = 5
export const FORMES = { pastilles: 'Pastilles', chaleur: 'Carte de chaleur', lignes: 'Lignes', surfaces: 'Surfaces', masquee: 'Masquée' }

// Les propriétés que posent le moteur et la page pour dessiner (référence, couche, texte, rang, couleur propre) : ce ne
// sont pas des champs des données.
const PROTOCOLE = new Set(['ref', 'layer', 'text', 'label', 'etiquette', '_src', '_ctx', '_carte', 'rang', 'color', 'couleur', 'mapbox'])
const estNombre = (v) => typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(String(v))

const base = (k) => k.replace(/__ctx$/, '')
export const conditions = (m) => (m ? [].concat(m) : [])
const teinte = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b)
  if (!d) return -99
  const x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return (x * 60 + 360) % 360
}
// Une couleur sans teinte (noir, gris, blanc) n'est voisine d'aucune couleur qui en a une : sa teinte conventionnelle
// (-99) la rendait voisine des roses et des violets, et le noir que l'assistant donnait aux écoles des secteurs scolaires
// de Chevigny-Saint-Sauveur devenait un vert olive à peine visible (nuit du 10/12/2026).
export const voisines = (a, b) => { const x = teinte(a), y = teinte(b); if ((x < 0) !== (y < 0)) return false; const d = Math.abs(x - y); return Math.min(d, 360 - d) < 28 }
// Une couleur dans OKLab, où l'écart entre deux couleurs suit ce que voit l'œil.
const lineaire = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const oklab = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => lineaire(parseInt(h.slice(i, i + 2), 16) / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
const HEX = /^#[0-9a-f]{6}$/i
// Une couleur sans teinte qu'on voie (chroma d’OKLab sous 0,045) : un gris, du presque blanc au presque noir.
const grisDeContexte = (h) => { const [, a, b] = oklab(h); return Math.hypot(a, b) < 0.045 }
// Deux pastilles qu'on ne sépare pas d'un coup d'œil : des teintes trop proches, ou deux gris (un gris et un presque noir
// se lisent tous deux « sombre » en petit sur la carte).
export const confondues = (a, b) => {
  if (!HEX.test(a) || !HEX.test(b)) return false
  const x = oklab(a), y = oklab(b)
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 0.08 || (Math.hypot(x[1], x[2]) < 0.04 && Math.hypot(y[1], y[2]) < 0.04)
}
// Les couleurs que l'assistant impose à des valeurs : celle qu'on confondrait avec la zone étudiée ou avec la couleur
// d'une valeur déjà servie prend la première couleur de catégorie encore libre. La même couleur donnée à plusieurs valeurs
// les range ensemble, et elles la gardent toutes (banc B14, AA9 : trois sortes de voies de bus dans le sens de la
// circulation en bleu, celle à contresens en vert, devenaient quatre couleurs).
export const lisibles = (imposees) => {
  const prises = [VIOLET], sortie = {}, servies = new Map()
  for (const [v, c] of Object.entries(imposees)) {
    const meme = servies.get(String(c).toLowerCase())
    if (meme) { sortie[v] = meme; continue }
    sortie[v] = prises.some((u) => confondues(u, c)) ? CATEGORIES.find((p) => !prises.some((u) => confondues(u, p))) || c : c
    prises.push(sortie[v])
    servies.set(String(c).toLowerCase(), sortie[v])
  }
  return sortie
}
export const couleurDeCle = (k) => PALETTE[[...k].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length]
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})` }

/**
 * Les couches de données d'une réponse : nom, nombre d'objets, lignes, surfaces ou points, champs et leurs valeurs
 * (ceux qui partagent les objets en quelques groupes : renseignés pour un objet sur cinq au moins, de deux à vingt
 * valeurs), étendue des champs chiffrés. `voulus` : les champs que l'assistant a choisis pour une couche, gardés quoi
 * qu'il en soit.
 */
function couchesDe(r, T, voulus = {}) {
  const out = {}
  for (const f of r.ov) {
    const k = f.properties.layer
    if (!k || SPECIALES.includes(k)) continue
    const m = out[k] ||= { label: r.labels[k] || T.nom(k), n: 0, ligne: false, surface: false, points: 0, traits: 0, aires: 0, ctx: true, champs: {}, nombres: {}, distinctes: {} }
    m.n++
    if (/Line/.test(f.geometry?.type)) { m.ligne = true; m.traits++ }
    if (/Polygon/.test(f.geometry?.type)) { m.surface = true; m.aires++ }
    if (/Point/.test(f.geometry?.type)) m.points++
    if (!f.properties._ctx) m.ctx = false
    // Un texte long (une description) ne partage pas les objets en groupes, sauf dans un champ que l'assistant a choisi :
    // l'école « Ecole primaire privée Elisabeth de La Trinité » (45 signes) restait grise et hors de la légende des
    // secteurs scolaires de Chevigny-Saint-Sauveur (nuit du 10/12/2026).
    const choisis = voulus[k] || []
    for (const [c, v] of Object.entries(f.properties)) {
      if (PROTOCOLE.has(c) || v == null || v === '' || typeof v === 'object' || (String(v).length > 40 && !choisis.includes(c))) continue
      const vs = m.champs[c] ||= {}
      vs[v] = (vs[v] || 0) + 1
      if (estNombre(v)) { const x = Number(v), e = m.nombres[c] ||= { min: x, max: x, n: 0 }; e.min = Math.min(e.min, x); e.max = Math.max(e.max, x); e.n++ }
    }
  }
  for (const [k, m] of Object.entries(out)) {
    const garder = new Set(voulus[k] || [])
    const tous = Object.entries(m.champs).map(([c, vs]) => [c, vs, Object.values(vs).reduce((a, b) => a + b, 0)])
    m.distinctes = Object.fromEntries(tous.map(([c, vs]) => [c, Object.keys(vs).length]))
    // Un champ chiffré ne compte comme tel que s'il l'est pour presque tous les objets qui le portent.
    m.nombres = Object.fromEntries(Object.entries(m.nombres).filter(([c, e]) => e.n >= 0.95 * (tous.find((x) => x[0] === c)?.[2] || Infinity)).map(([c, e]) => [c, { min: e.min, max: e.max }]))
    const gardes = tous.filter(([c, vs, n]) => garder.has(c) || (n >= m.n * 0.2 && Object.keys(vs).length >= 2 && Object.keys(vs).length <= 20))
      .sort((a, b) => Number(garder.has(b[0])) - Number(garder.has(a[0])) || b[2] - a[2] || Object.keys(a[1]).length - Object.keys(b[1]).length).slice(0, 8 + garder.size)
    m.champs = Object.fromEntries(gardes.map(([c, vs]) => [c, Object.fromEntries(Object.entries(vs).sort((a, b) => b[1] - a[1]).slice(0, 10))]))
  }
  return out
}

/** Un objet remplit des conditions cumulées quand chacun de leurs champs prend une des valeurs données. */
export const remplit = (f, cs) => cs.every((c) => c.valeurs.map(String).includes(String(f.properties[c.champ])))
// Des conditions qui ne touchent aucun objet de la couche sont ignorées : la couche ne disparaît pas sur un filtre vide.
const actives = (r, k, cs) => (cs.length && r.ov.some((f) => f.properties.layer === k && remplit(f, cs)) ? cs : [])

/** Les objets qu'une couche garde (`seulement`) : seuls eux sont dessinés. */
export const gardees = (r, k, style) => actives(r, k, conditions(style.seulement))

/** Les mises en avant d'une couche (le reste pâlit), parmi ce qu'elle garde. */
export const miseEnAvant = (r, k, style) => actives(r, k, conditions(style.mettre_en_avant))

/** L'objet se voit sur la carte : sa couche est affichée et il remplit ce qu'elle garde. */
export function montre(r, plan, f) {
  const k = f.properties.layer, s = plan.styles[k]
  return Boolean(s) && s.forme !== 'masquee' && remplit(f, gardees(r, k, s))
}

// Ce qui nomme un lieu d'un temps de trajet sur la carte : son rôle et son rang dans les points du calcul.
export const cleTemps = (f) => `${f.properties.role}:${f.properties.role === 'arrivee' ? f.properties.j : f.properties.i}`

/**
 * Les lieux d'un temps de trajet qu'une couche du premier plan colorie déjà : deux aplats sur une même commune se mêlent
 * (banc de nuit du 09/12, Q34 : des villages coloriés par leurs habitants, posés sur leurs minutes en bleu, en d'autres
 * bleus). Le même lieu, c'est l'un qui contient le point de l'autre, et réciproquement. Ses minutes s'y écrivent seulement.
 */
export function tempsRecouverts(r, plan) {
  const aplat = (f) => /Polygon/.test(f.geometry?.type || '')
  const dessus = r.ov.filter((f) => aplat(f) && f.properties.layer !== 'temps_trajet' && plan.styles[f.properties.layer]?.forme === 'surfaces' && !plan.styles[f.properties.layer].fond && montre(r, plan, f))
  if (!dessus.length) return []
  const points = dessus.map((g) => [g, pointRepresentatif(g.geometry)])
  return r.ov.filter((f) => f.properties.layer === 'temps_trajet' && f.properties.minutes != null && aplat(f)).filter((f) => {
    const p = pointRepresentatif(f.geometry)
    return points.some(([g, q]) => contient(g.geometry, p) && contient(f.geometry, q))
  }).map(cleTemps)
}

// Une étiquette nomme un objet : un texte que porte un quart des objets de la couche ou plus (cinq au moins) n'en nomme
// aucun, et s'écrivait autant de fois sur la carte (banc B22, AI3 : « Aire de jeux sans nom » sous 40 des 46 aires). Les
// textes à ne pas écrire, pour un champ qui n'est pas un nombre.
export function etiquettesRepetees(r, k, champ) {
  const n = new Map()
  let total = 0
  for (const f of r.ov) {
    if (f.properties.layer !== k) continue
    total++
    const v = f.properties[champ]
    if (v != null && v !== '') n.set(String(v), (n.get(String(v)) || 0) + 1)
  }
  return [...n].filter(([, c]) => c >= 5 && c >= total / 4).map(([v]) => v)
}

// Un nom que portent des objets de la couche dans des communes différentes ne dit pas lequel est lequel : l'étiquette y
// ajoute la commune, en petit (Forêts, Seine et Suzon, nuit du 09/12/2026 : trois « Château » et cinq « Croix » parmi les
// monuments historiques). Les textes concernés, pour un champ qui n'est pas un nombre ; une commune écrite en code n'en
// dit rien.
export function etiquettesEnDouble(r, k, champ) {
  const communes = new Map()
  for (const f of r.ov) {
    if (f.properties.layer !== k) continue
    const v = f.properties[champ], c = f.properties.commune
    if (v == null || v === '' || typeof c !== 'string' || !/\p{L}/u.test(c) || c === String(v)) continue
    communes.set(String(v), (communes.get(String(v)) || new Set()).add(c))
  }
  return [...communes].filter(([, s]) => s.size >= 2).map(([v]) => v)
}

// Le réglage d'une couche que l'assistant a composée : ce qu'il a dit, la forme de ses objets sinon.
// La forme d'une couche est celle de la plupart de ses objets : 26 abris à vélos dessinés en surface parmi 1 157
// stationnements de Dijon Métropole en faisaient une couche d'aires, et ses 1 131 points ne se voyaient plus (nuit du
// 10/12/2026).
const formeDe = (m) => (m.surface && m.aires >= m.points ? 'surfaces' : m.ligne && m.traits >= m.points ? 'lignes' : m.points ? 'pastilles' : m.surface ? 'surfaces' : m.ligne ? 'lignes' : 'pastilles')
const depuisLaCarte = (c, m) => ({
  forme: c.forme || formeDe(m), fond: Boolean(c.fond), seulement: null, mettre_en_avant: null, titre: c.titre,
  ...Object.fromEntries(['couleur', 'couleur_par', 'couleurs', 'taille_par', 'etiquette_par', 'effectif_par', 'noms', 'degrade_inverse', 'degrade_neutre'].filter((x) => c[x]).map((x) => [x, c[x]])),
})

/**
 * L'ordre de dessin des couches : celui du plan (la première finit au-dessus), sauf pour une couche dont chaque point
 * tombe sur un point d'une couche dessinée au-dessus d'elle. Elle disparaissait dessous, et sa légende annonçait des
 * points qu'on ne voyait pas (essai de Dijon, 09/12/2026 : les extrémités des trous entre bancs, en rouge, sous les
 * bancs en bleu). Elle passe juste au-dessus de cette couche.
 */
export function dessusDessous(ordre, styles, ov) {
  const positions = new Map()
  for (const f of ov) {
    const k = f.properties.layer
    if (f.geometry?.type !== 'Point' || !styles[k] || styles[k].forme === 'masquee') continue
    if (!positions.has(k)) positions.set(k, new Set())
    positions.get(k).add(f.geometry.coordinates.map((n) => Number(n).toFixed(5)).join(','))
  }
  const o = [...ordre]
  for (let i = 0; i < o.length; i++) {
    const haut = positions.get(o[i])
    if (!haut) continue
    const j = o.findIndex((k, x) => x > i && positions.get(k)?.size < haut.size && [...positions.get(k)].every((p) => haut.has(p)))
    if (j > i) { o.splice(i, 0, ...o.splice(j, 1)); i-- }
  }
  return o
}

/**
 * Le plan de la carte d'une réponse, calculé une fois par dessin.
 * @returns {{ couches, styles, ordre, couleur: (k) => string, echelle: (k, champ?) => [string, string][], degrade: (k) => object|null, classement: boolean, encreRenvois: boolean }}
 */
export function planDeCarte(r, T) {
  const composee = r.carte?.length ? Object.fromEntries(r.carte.map((c) => [c.key, c])) : null
  const voulus = composee ? Object.fromEntries(r.carte.map((c) => [c.key, [c.couleur_par, c.taille_par, c.etiquette_par, c.effectif_par].filter(Boolean)])) : {}
  const couches = couchesDe(r, T, voulus)
  const composees = composee ? null : r.composition?.couches
  const styles = {}
  for (const [k, m] of Object.entries(couches)) {
    const choix = composees?.find((c) => c.key === k)
    const pres = r.pres[k], reglage = r.reglages[k] || {}
    // Une carte composée par l'assistant ne montre que ses couches parmi les données (les réglages peuvent en afficher
    // d'autres). Une fois la carte composée après coup, une couche que le moteur n'a pas retenue reste cachée ; une couche
    // que son outil déclare toujours visible (les lignes d'un réseau demandé) reste affichée.
    let s = composee
      ? (composee[k] ? depuisLaCarte(composee[k], m) : { forme: 'masquee', fond: false, seulement: null, mettre_en_avant: null })
      : choix || { forme: (m.ctx || Array.isArray(composees)) && !pres?.toujours ? 'masquee' : formeDe(m), fond: false, seulement: null, mettre_en_avant: null }
    // Un moteur d'avant `seulement` disait « ne garder que ces objets » par une mise en avant sur une couche en fond.
    if (choix && !('seulement' in choix) && choix.fond && conditions(choix.mettre_en_avant).length) s = { ...s, seulement: choix.mettre_en_avant, mettre_en_avant: null }
    if (pres?.couleur_par && !s.couleur_par && m.champs[pres.couleur_par]) s = { ...s, couleur_par: pres.couleur_par }
    if (pres?.couleurs && s.couleur_par === pres.couleur_par && !s.couleurs) s = { ...s, couleurs: pres.couleurs }
    // Une couleur de l'assistant qu'on prendrait pour la zone étudiée n'est pas gardée, ni deux couleurs de valeurs confondues.
    if (s.couleur && confondues(s.couleur, VIOLET)) s = { ...s, couleur: null }
    if (s.couleurs) s = { ...s, couleurs: lisibles(s.couleurs) }
    // Des objets qui portent leur propre couleur (une ligne de transport) la gardent quand on les colorie par valeur.
    if (s.couleur_par) {
      const propres = {}
      let coherent = true
      for (const f of r.ov) {
        if (f.properties.layer !== k || !f.properties.couleur) continue
        const v = String(f.properties[s.couleur_par])
        if (propres[v] && propres[v] !== f.properties.couleur) { coherent = false; break }
        propres[v] = f.properties.couleur
      }
      if (coherent && Object.keys(propres).length) s = { ...s, couleurs: { ...s.couleurs, ...propres } }
    }
    s = { ...s, ...reglage }
    if (s.forme === 'surfaces' && !m.surface) s.forme = formeDe(m)
    if (s.forme === 'lignes' && !m.ligne && !m.surface) s.forme = 'pastilles'
    // Des centaines de pastilles au premier plan ne se lisent plus : chaleur, sauf choix explicite de l'assistant, du moteur ou de la personne.
    if (!reglage.forme && !choix && !composee?.[k]?.forme && s.forme === 'pastilles' && !s.fond && !m.ligne && m.n > DENSE) s.forme = 'chaleur'
    styles[k] = s
  }
  // Deux cartes de chaleur à la fois se fondent l'une dans l'autre (L6 du banc : la nuit et le jour, en deux bleus) :
  // quand plusieurs couches du premier plan seraient en chaleur, elles passent en pastilles, que leur couleur distingue.
  // Une forme que la personne a choisie reste.
  const chaleurs = Object.keys(styles).filter((k) => styles[k].forme === 'chaleur' && !styles[k].fond && !r.reglages[k]?.forme)
  if (chaleurs.length > 1) for (const k of chaleurs) styles[k] = { ...styles[k], forme: 'pastilles' }
  const retenues = composee ? Object.keys(composee) : (composees || []).map((c) => c.key)
  const rangOrdre = (k) => (retenues.includes(k) ? retenues.indexOf(k) : retenues.length)
  const ordre = Object.keys(couches).sort((a, b) => rangOrdre(a) - rangOrdre(b))
  const ordreDessin = dessusDessous(ordre, styles, r.ov)

  // Une même valeur garde sa couleur d'une couche à l'autre de la carte (une zone en rouge partout).
  const registre = {}
  // Les teintes que la carte porte hors des catégories : la zone, les temps de trajet, le trafic, les dégradés.
  let portees = null
  const teintesPortees = () => (portees ||= [VIOLET,
    ...(r.ov.some((f) => f.properties.layer === 'temps_trajet') ? rampeTemps(false) : []),
    ...(r.ov.some((f) => f.properties.layer === 'trafic') ? Object.values(TRAFIC).filter((c) => c !== GRIS_CONTEXTE) : []),
    ...Object.keys(styles).filter((x) => styles[x].forme !== 'masquee').flatMap((x) => degrade(x)?.couleurs || [])])
  // Une valeur nouvelle prend la première couleur de catégorie qui n'est ni servie à une autre valeur, ni d'une teinte que la
  // carte porte : les piscines en rouge se perdaient sur des quartiers en dégradé jusqu'au rouge (banc B17, AD11).
  const categorieLibre = (reg) => {
    const servies = Object.values(reg)
    return CATEGORIES.find((c) => !servies.includes(c) && !teintesPortees().some((u) => voisines(u, c))) || CATEGORIES.find((c) => !servies.includes(c)) || CATEGORIES[servies.length % CATEGORIES.length]
  }
  const echelleDe = (valeurs, champ, imposees, sens = 'grandes') => {
    const vs = Object.keys(valeurs).slice(0, 8)
    if (imposees && vs.some((x) => imposees[x])) return echelleDe(valeurs, champ, null, sens).map(([x, c]) => [x, imposees[x] || c])
    if (vs.length && vs.every((x) => /^-?\d+(\.\d+)?$/.test(x))) {
      vs.sort((a, b) => a - b)
      const ns = vs.map(Number), { bas, haut } = rampesDe(ns[0], sens)
      const negatives = ns.filter((v) => v < 0), autres = ns.filter((v) => (ns[0] < 0 ? v > 0 : true))
      // La teinte d'une valeur suit le nombre d'objets qui la précèdent, au milieu de ses ex aequo ; la plus petite et la plus
      // grande restent aux deux bouts. Au seul rang des valeurs, 17 communes à 0 % et sept entre 50 et 100 % donnaient à
      // 88,6 % un rouge à peine plus pâle que celui de 0 % (Pays d'Alésia, nuit du 10/12/2026).
      const compte = new Map(Object.entries(valeurs).map(([x, c]) => [Number(x), Number(c) || 1]))
      const auRang = (liste, v, rampe) => {
        const i = liste.indexOf(v), dernier = liste.length - 1
        if (dernier < 1) return rampe[0]
        const poids = liste.map((x) => compte.get(x) || 1), total = poids.reduce((a, b) => a + b, 0), avant = poids.slice(0, i).reduce((a, b) => a + b, 0)
        const t = i === 0 ? 0 : i === dernier ? 1 : (avant + (poids[i] - 1) / 2) / Math.max(1, total - 1)
        return rampe[Math.round(t * (rampe.length - 1))]
      }
      return vs.map((x, i) => [x, ns[i] < 0 ? auRang(negatives, ns[i], bas) : ns[0] < 0 && ns[i] === 0 ? ZERO : auRang(autres, ns[i], haut)])
    }
    const reg = registre[champ] ||= {}
    return vs.map((x) => [x, reg[x] ||= categorieLibre(reg)])
  }
  // Un champ chiffré aux valeurs nombreuses se colorie en dégradé, de sa plus petite à sa plus grande valeur. Les marches
  // de couleur suivent le rang des valeurs (quantiles), pas leur écart : une valeur extrême ne tasse pas toutes les
  // autres dans la même teinte (les arbres par habitant d'un bois à côté des quartiers bâtis).
  const degrade = (k) => {
    const m = couches[k], champ = styles[k]?.couleur_par, e = champ && m?.nombres[champ]
    if (!e || !(m.distinctes[champ] > 8)) return null
    // Un objet sans valeur n'entre pas dans les marches : Number(null) vaut 0, et 28 quartiers sans équipement tiraient
    // la première marche à zéro (banc B17, AD11).
    const vs = r.ov.filter((f) => f.properties.layer === k).map((f) => f.properties[champ]).filter(estNombre).map(Number).sort((a, b) => a - b)
    // Le sens des couleurs : rampesDe, comme pour quelques valeurs.
    const { bas, haut } = rampesDe(e.min, sensDe(styles[k])), signe = e.min < 0
    const couleurs = signe ? [...bas, ...(e.max >= 0 ? [ZERO] : []), ...(e.max > 0 ? haut : [])] : haut
    const paliers = signe ? [...enPaliers(vs.filter((v) => v < 0), bas), ...(e.max >= 0 ? [[0, ZERO]] : []), ...enPaliers(vs.filter((v) => v > 0), haut)] : enPaliers(vs, haut)
    return { champ, min: e.min, max: e.max, mediane: vs.length ? vs[Math.floor(vs.length / 2)] : null, couleurs, paliers: paliers.length > 1 ? paliers : [[e.min, couleurs[0]], [e.max > e.min ? e.max : e.min + 1, couleurs.at(-1)]] }
  }
  // Une seule valeur chiffrée ne se compare à rien : la couche garde sa propre couleur, et la légende dit la valeur. Une
  // commune entière passait en aplat jaune pour « 0,8 » ou « 1 832 » (bancs B9, V2, et B10, W4 et W12).
  const valeurUnique = (k, champ = styles[k]?.couleur_par) => {
    const vs = champ && couches[k]?.champs[champ] ? Object.keys(couches[k].champs[champ]) : []
    return vs.length === 1 && /^-?\d+(\.\d+)?$/.test(vs[0])
  }
  const echelle = (k, champ = styles[k]?.couleur_par) => (champ === styles[k]?.couleur_par && valeurUnique(k) ? [[Object.keys(couches[k].champs[champ])[0], couleur(k)]]
    : champ && couches[k]?.champs[champ] && !(champ === styles[k]?.couleur_par && degrade(k))
      ? echelleDe(couches[k].champs[champ], champ, champ === styles[k]?.couleur_par ? styles[k].couleurs : null, champ === styles[k]?.couleur_par ? sensDe(styles[k]) : 'grandes') : [])

  // Couleur de chaque couche sur cette carte : sa couleur habituelle, sauf si une couche dessinée avant a une teinte voisine.
  const visibles = Object.keys(styles).filter((x) => styles[x].forme !== 'masquee').sort((a, b) => styles[a].fond - styles[b].fond)
  const aussi = (layer) => r.ov.some((f) => f.properties.layer === layer)
  // Les couleurs déjà portées par la carte : aucune couche de données n'en prend une voisine.
  const prises = [VIOLET, ...(aussi('temps_trajet') ? [rampeTemps(false)[3]] : []), ...(aussi('trafic') ? Object.values(TRAFIC) : [])]
  // Une couche coloriée par un de ses champs porte les couleurs de son échelle ou de son dégradé, pas une couleur de la
  // palette : elle n'en prend pas (les écoles en dégradé prenaient le bleu, et les accidents comptés tombaient en vert).
  const parChamp = (x) => styles[x].couleur_par && styles[x].forme !== 'chaleur' && !valeurUnique(x) && (echelle(x).length > 0 || Boolean(degrade(x)))
  for (const x of visibles) if (parChamp(x)) prises.push(...(degrade(x)?.couleurs || echelle(x).map(([, c]) => c)))
  const couleurs = {}
  // Une teinte voisine d'une couleur que la carte porte déjà (le gris de contexte n'a pas de teinte).
  const dejaPrise = (c) => prises.some((u) => u !== GRIS_CONTEXTE && voisines(u, c))
  for (const x of visibles) {
    const voulue = HEX.test(styles[x].couleur || '') ? styles[x].couleur : null
    if (parChamp(x) && !voulue) continue
    // Une couleur choisie par la personne est gardée telle quelle ; celle de l'assistant aussi, sauf si la carte porte
    // déjà sa teinte : des quartiers en bleu pétrole sur les temps de trajet en bleu ne se voyaient plus (banc B9, V10).
    // Un gris n'est gardé qu'à une couche de fond : c'est la couleur du contexte, et une couche que la réponse met en avant
    // s'y perdait sur le plan (Thonon, nuit du 09/12/2026 : les rues sans trottoir, sujet de la réponse, en gris, moins
    // visibles que les écoles autour).
    const grise = voulue && !r.reglages[x]?.couleur && !styles[x].fond && grisDeContexte(voulue)
    if (voulue && !grise && (r.reglages[x]?.couleur || parChamp(x) || !dejaPrise(voulue))) { couleurs[x] = voulue; prises.push(voulue); continue }
    // Une couche que la réponse compose prend la première couleur libre de la palette, dans son ordre : tirée de son nom,
    // elle tombait au hasard sur un vert (des accidents comptés en vert, aperçu du 06/12/2026).
    const libre = () => PALETTE.find((p) => !prises.some((u) => voisines(u, p)))
    let c = x !== base(x) ? GRIS_CONTEXTE : retenues.includes(x) ? libre() || couleurDeCle(x) : couleurDeCle(x)
    if (x === base(x) && dejaPrise(c)) c = libre() || c
    couleurs[x] = c
    prises.push(c)
  }
  const couleur = (k) => couleurs[k] || couleurDeCle(base(k))

  const classement = r.ov.some((f) => ['hotspots_label', 'area_rank_label'].includes(f.properties.layer))
  // Quand une couche est coloriée par valeur, les renvois passent en encre neutre pour ne ressembler à aucune valeur.
  const encreRenvois = Object.values(styles).some((x) => x.couleur_par && x.forme !== 'masquee' && !x.fond)
  // La couche visible où se trouve chaque objet : un renvoi prend la couleur de l'objet tel que la carte le montre.
  const ouEst = {}
  // Un objet de deux couches est vu dans celle qui est dessinée au-dessus.
  const rang = new Map(ordreDessin.map((k, i) => [k, i]))
  for (const f of r.ov) {
    const p = f.properties
    if (p.ref && styles[p.layer] && styles[p.layer].forme !== 'masquee' && (!ouEst[p.ref] || rang.get(p.layer) < rang.get(ouEst[p.ref]))) ouEst[p.ref] = p.layer
  }
  return { couches, styles, ordre, ordreDessin, couleur, echelle, degrade, classement, encreRenvois, ouEst }
}

/** La couleur d'un renvoi : celle que son objet prend sur la carte, pour que la pastille du texte et le repère se ressemblent. */
export function couleurRenvoi(plan, ref) {
  if (plan.encreRenvois) return '#2b2b44'
  const k = plan.ouEst?.[ref] || (ref.startsWith('osm:') ? 'osm' : ref.split('#')[0])
  return plan.couches[k] ? plan.couleur(k) : couleurDeCle(k)
}

// Un nombre de légende : les milliers séparés à partir de cinq chiffres, pour qu'une année reste 2020 et pas « 2 020 ».
const nombreCourt = (x) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: Math.abs(x) >= 100 ? 0 : 1, useGrouping: 'min2' })
const enMinuscule = (x) => (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x)
const enMajuscule = (x) => (x ? x[0].toUpperCase() + x.slice(1) : x)
// « vélo », « sans piste cyclable sur le lieu », « 2021 ou 2024 », « Tué »
// `noms` : les noms que l'assistant a donnés aux champs de sa couche, qui passent avant ceux du territoire.
export function texteCondition(c, T, noms) {
  const nomChamp = nomDeChamp(c.champ, T, noms)
  if (c.valeurs.length === 1 && c.valeurs[0] === 'oui') return nomChamp
  if (c.valeurs.length === 1 && c.valeurs[0] === 'non') return `sans ${nomChamp}`
  // Des valeurs chiffrées suivent le nom du champ, avec son unité : « prix médian en 2024 : 408 €/m² ».
  if (c.valeurs.every((v) => /^-?\d+(\.\d+)?$/.test(v)) && c.champ !== 'annee') {
    const unite = uniteDe(nomChamp)
    return `${enMinuscule(unite ? nomChamp.replace(UNITE, '') : nomChamp)} : ${c.valeurs.map(nombreCourt).join(', ')}${unite ? ` ${unite}` : ''}`
  }
  return c.valeurs.map((v) => T.valeur(c.champ, v)).join(' ou ')
}
// Le nom d'un champ : celui que l'assistant a donné pour sa couche (`noms`), sinon celui du territoire.
export const nomDeChamp = (c, T, noms) => (c === 'cite' ? 'cité dans la réponse' : noms?.[c] || T.champ(c))

// L'unité qui finit le nom d'un champ, séparée par une espace (« Part des ménages sans voiture (%) »), et le nom sans
// elle. Une parenthèse collée fait partie du mot : « dB(A) » restait « dB » et la légende écrivait « 70 A » (banc B3, N8).
// Des chiffres seuls entre parenthèses disent une année ou une période, pas une unité : « accidents impliquant un cycliste
// (2020-2024) » écrivait « 3 2020-2024 » devant chaque valeur (banc B24, AK2).
const UNITE = /\s+\((?=[^()]{1,12}\))([^()]*[^\d\s()\-\u2013/.,][^()]*)\)\s*$/
const uniteDe = (nom) => String(nom).match(UNITE)?.[1] || ''
const nombresDe = (t) => String(t).match(/\d+(?:[.,]\d+)?/g) || []
// Les mots de cinq lettres ou plus, sans accent ni pluriel : « Passages » et « passage » se valent.
const motsDe = (t) => (String(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/\p{L}{5,}/gu) || []).map((m) => m.replace(/[sx]$/, ''))
/**
 * Le titre de l'assistant dit-il déjà ce que nomme un champ, avec d'autres mots ? Un nom chiffré, quand le titre a
 * tous ses nombres et un de ses mots longs : « passages entre 7 h et 9 h » sous « Arrêts, passages de 7 h à 9 h »,
 * mais pas « passages de 7 h à 9 h » sous « Arrêts avec au moins 10 passages ». Un nom sans nombre, quand le titre a
 * tous ses mots longs : pas « niveau mesuré » sous « Mesure par îlot ». L'unité ne compte pas.
 */
export function titreDitDeja(titre, nom) {
  if (!titre || !nom) return false
  const sans = String(nom).replace(UNITE, ''), ns = nombresDe(sans), ms = motsDe(sans)
  if (!ns.length && !ms.length) return false
  const nt = new Set(nombresDe(titre)), mt = new Set(motsDe(titre)), dits = ms.filter((m) => mt.has(m)).length
  return ns.length ? ns.every((n) => nt.has(n)) && (!ms.length || dits > 0) : dits === ms.length
}

/** Le nom d'une couche dans la légende : sans sa source ni ses années. */
export function nomCourt(k, label, T) {
  const b = base(k)
  const court = (l) => String(l).replace(/\s*\([^)]*\)/g, '').replace(/\s*·.*?(?=,|$)/g, '').replace(/\s+\d{4}\s*(à|-)\s*\d{4}/g, '').trim()
  if (b === 'osm_poi' && label && label !== T.nom(b)) return court(label)
  const n = T.court(b)
  return n && n !== b ? (b === k ? n : `${n}, reste de la zone`) : court(label || k)
}

// L'échantillon d'une couche dans la légende a la forme qu'elle prend sur la carte : des bancs surtout ponctuels, dont
// quelques-uns sont tracés, s'y dessinent en points et ne se légendent pas d'un trait (Dijon Métropole, nuit du 10/12/2026).
const echantillon = (m, s) => (m.surface && s.forme === 'surfaces' ? 'surface' : m.ligne && s.forme !== 'pastilles' && s.forme !== 'chaleur' ? 'ligne' : 'point')

/**
 * La légende de la carte : une entrée par ce qui se voit, neuf au plus.
 * Entrée : { texte, forme: 'point' | 'ligne' | 'surface' | 'degrade' | 'titre', couleur?, degrade?, fond? }
 * `sombre` : les encres de la carte (claires sur un fond sombre) ; `traficDuMoment` : le trafic en direct est montré.
 */
export function legendeDe(r, plan, T, { sombre = false, traficDuMoment = false } = {}) {
  const cles = new Set(r.ov.map((f) => f.properties.layer))
  const items = []
  const couvre = Object.values(r.pres).some((p) => p.couvre_la_zone)
  // Les zones atteintes en N minutes, par famille (« À 5, 10 et 15 min à pied de la gare »), la plus courte la plus foncée.
  const zones = r.zones.filter((z) => !z.properties.manque)
  for (const f of famillesDeTemps(zones.filter((z) => z.properties.minutes != null).map((z) => z.properties.label))) {
    items.push(f.n > 1 ? { texte: f.texte, forme: 'degrade', degrade: [rgba(VIOLET, 0.45), rgba(VIOLET, 0.1)] } : { texte: f.texte, forme: 'surface', couleur: VIOLET })
  }
  // Une seule zone se nomme (« Itinéraire vélo de l'hôtel de ville à Part-Dieu », « Commune de Besançon ») : un tracé en
  // violet qu'on appellerait « zone étudiée » ne se reconnaîtrait pas.
  const etudiees = zones.filter((z) => z.properties.minutes == null && !z.properties.couverte)
  const nomSeul = new Set(etudiees.map((z) => z.properties.label)).size === 1 && nomDeZoneAffiche(etudiees[0].properties.label)
  if (etudiees.length && !couvre) items.push({ texte: nomSeul && nomSeul.length <= 80 ? nomSeul : 'Zone étudiée', forme: 'ligne', couleur: VIOLET })
  // Les temps de trajet, une fois refaits : leur échelle, puis les lieux qui n'en portent pas.
  if (r.echelleTemps) {
    const { min, max } = r.echelleTemps, nom = r.labels.temps_trajet || 'Temps de trajet'
    const duree = min === max ? enMinutes(min) : `de ${enMinutes(min)} à ${enMinutes(max)}`
    // Des lieux qu'une autre couche colorie déjà ne portent que leurs minutes écrites : aucun bleu ne les dit.
    const sous = new Set(tempsRecouverts(r, plan))
    const enBleu = r.ov.some((f) => f.properties.layer === 'temps_trajet' && f.properties.minutes != null && !f.properties.hors && !sous.has(cleTemps(f)))
    items.push(enBleu ? { texte: min === max ? `${nom} : ${duree}` : `${nom}, ${duree}`, forme: 'degrade', degrade: rampeTemps(sombre) } : { texte: `${nom}, écrit sur la carte : ${duree}`, forme: 'texte' })
    const { seuil, hors, retenus } = r.echelleTemps
    if (hors) items.push({ texte: `${retenus === 'au_dela' ? `À ${enMinutes(seuil)} ou moins` : `Au-delà de ${enMinutes(seuil)}`} (${pluriel(hors, 'lieu', 'lieux')})`, forme: 'point', couleur: GRIS_CONTEXTE })
    const neutres = r.ov.filter((f) => f.properties.layer === 'temps_trajet' && f.properties.minutes == null && f.properties.etiquette)
    if (neutres.length) items.push({ texte: neutres.length === 1 ? neutres[0].properties.text : neutres[0].properties.role === 'arrivee' ? 'Lieux d\'arrivée' : 'Lieux de départ', forme: 'point', couleur: encreDesLieux(sombre) })
  }
  // Le trafic : celui d'un itinéraire à une heure donnée (habituel), et celui du moment sur les routes.
  const troncons = r.ov.filter((f) => f.properties.layer === 'trafic')
  if (troncons.length || traficDuMoment) {
    const moments = [...new Set(troncons.map((f) => f.properties.moment))]
    const titre = !troncons.length ? 'Trafic du moment, en direct' : `Trafic habituel du ${moments.join(' et du ')}${traficDuMoment ? ', et trafic du moment sur les routes' : ''}`
    items.push({ texte: titre, forme: 'titre' })
    const niveaux = new Set(troncons.map((f) => f.properties.niveau))
    for (const n of Object.keys(TRAFIC)) if (niveaux.has(n) || (traficDuMoment && n !== 'inconnu')) items.push({ texte: NOMS_TRAFIC[n], forme: 'ligne', couleur: TRAFIC[n] })
  }
  // Un classement est à l'encre des lieux : ni une catégorie ni un état.
  const encre = encreDesLieux(sombre)
  if (cles.has('hotspots')) items.push({ texte: `${r.hotLabel || 'Rues classées'}, numérotées comme la liste`, forme: 'ligne', couleur: encre })
  if (cles.has('area_rank')) items.push({ texte: `${r.labels.area_rank || 'Quartiers classés'} : rang 1 le plus foncé`, forme: 'degrade', degrade: [encre, rgba(encre, 0.15)] })
  if (cles.has('route_heat')) items.push({ texte: 'Remarques à améliorer par km', forme: 'degrade', degrade: ['#f3e79b', '#dc2626'] })
  if (cles.has('named')) items.push({ texte: T.nom('named') === 'named' ? 'Rues citées' : T.nom('named'), forme: 'ligne', couleur: '#8a8aa0' })
  if (cles.has('place_outline')) {
    const f = r.ov.find((x) => x.properties.layer === 'place_outline')
    items.push({ texte: f?.properties.text || T.nom('place_outline'), forme: 'surface', couleur: /eau/.test(f?.properties.categorie || '') ? '#5b9bd5' : '#9a9aa6' })
  }
  // Lignes de transport : chacune à sa couleur quand elles sont peu nombreuses.
  if (cles.has('transit_line')) {
    const lignes = [...new Map(r.ov.filter((f) => f.properties.layer === 'transit_line').map((f) => [String(f.properties.text || '').split(' : ')[0], f.properties.couleur])).entries()]
      .sort((a, b) => a[0].localeCompare(b[0], 'fr', { numeric: true }))
    if (lignes.length && lignes.length <= 8) lignes.forEach(([t, c]) => items.push({ texte: t, forme: 'ligne', couleur: /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#1d3557' }))
    else items.push({ texte: T.nom('transit_line'), forme: 'ligne', couleur: '#1d3557' })
  }
  for (const k of plan.ordre) {
    const m = plan.couches[k], s = plan.styles[k]
    if (s.forme === 'masquee') continue
    const seules = gardees(r, k, s), enAvant = s.fond ? [] : miseEnAvant(r, k, s)
    const texteDe = (cs) => cs.map((c) => texteCondition(c, T, s.noms)).join(' et ').toLowerCase()
    const suffixe = `${seules.length ? `, ${texteDe(seules)}` : ''}${enAvant.length ? ` : ${texteDe(enAvant)} en avant` : ''}`
    const gardes = r.ov.filter((f) => f.properties.layer === k && remplit(f, seules))
    // Le titre que l'assistant a donné à sa couche se lit tel quel ; il dit déjà ce qui est montré.
    const nom = s.titre || nomCourt(k, m.label, T), c = plan.couleur(k)
    // Ce que le titre de l'assistant dit déjà (« Arrêts, taille selon les habitants ») ne se répète pas derrière lui.
    const nomTaille = s.taille_par && m.nombres[s.taille_par] ? enMinuscule(nomDeChamp(s.taille_par, T, s.noms)) : null
    // Un même champ en couleur et en taille se dit une fois, à la fin de l'échelle.
    // Des aires dressées en volume (dessin.js) disent leur hauteur, pas leur taille.
    const mot = s.forme === 'surfaces' && !s.fond && m.surface && m.nombres[s.taille_par]?.max > 0 ? 'hauteur' : 'taille'
    const taille = (champ) => (!nomTaille ? '' : s.taille_par === champ ? `, en couleur et en ${mot}` : titreDitDeja(s.titre, nomTaille) ? '' : `, ${mot} selon ${nomTaille}`)
    // Une couche de fond coloriée par un de ses champs l'est aussi sur la carte (dessin.js) : la légende dit son échelle,
    // en retrait (banc B11, X2 : le bruit routier en jaune, orange et rouge, et une seule pastille bleu-vert dans la légende).
    const dg = s.forme !== 'chaleur' && plan.degrade(k)
    // Une échelle de couleur dit ce qu'elle mesure : le nom du champ, sauf quand le titre de l'assistant est seul à le dire
    // (il n'a pas nommé le champ). « Quartiers cumulant les trois fragilités : part des ménages pauvres (%), de 16,7 à 22,9 »
    // Un nom que le titre dit déjà ne laisse que son unité : « Part des ménages sans voiture en 2023 (%), de 12 à 45 ».
    const mesure = (champ) => {
      if (!s.titre) return ` par ${enMinuscule(nomDeChamp(champ, T, s.noms))}`
      const n = s.noms?.[champ]
      if (!n) return ''
      return titreDitDeja(s.titre, n) ? (uniteDe(n) ? ` (${uniteDe(n)})` : '') : ` : ${enMinuscule(n)}`
    }
    // Des valeurs fondées sur trop peu d'observations sont estompées : la légende dit sous quel nombre.
    const estompees = (teinte) => {
      const e = s.effectif_par && m.nombres[s.effectif_par] ? s.effectif_par : null
      if (e && gardes.some((f) => Number(f.properties[e]) < EFFECTIF_MIN)) items.push({ texte: `Estompé, peu sûr : ${enMinuscule(nomDeChamp(e, T, s.noms))} sous ${EFFECTIF_MIN}`, forme: m.surface && s.forme === 'surfaces' ? 'surface' : 'point', couleur: rgba(teinte, 0.3) })
    }
    // Des objets de la couche n'ont pas de valeur dans le champ qui la colorie : ils sont en gris, et la légende le dit.
    const sansValeur = (champ) => {
      if (gardes.some((f) => f.properties[champ] == null || f.properties[champ] === '')) items.push({ texte: `${enMajuscule(nomDeChamp(champ, T, s.noms))} : non renseigné`, forme: echantillon(m, s), couleur: rgba(SANS_VALEUR, 0.35), fond: s.fond })
    }
    if (dg) {
      // Les teintes suivent le rang des valeurs : la médiane dit où tombe la teinte du milieu.
      // Elle s'écrit à la précision de l'étendue : une médiane de 23,28 entre 0 et 149 se lit 23 (banc B7, T7 : « médiane
      // 23,3 » pour des logements estimés par le recensement).
      const precise = dg.max - dg.min >= 20 ? Math.round(dg.mediane) : dg.mediane
      const milieu = dg.mediane != null && dg.mediane > dg.min && dg.mediane < dg.max ? `, médiane ${nombreCourt(precise)}` : ''
      items.push({ texte: `${nom}${mesure(dg.champ)}, de ${nombreCourt(dg.min)} à ${nombreCourt(dg.max)}${milieu}${taille(dg.champ)}`, forme: 'degrade', degrade: dg.couleurs, fond: s.fond })
      estompees(dg.couleurs[Math.floor(dg.couleurs.length / 2)])
      sansValeur(dg.champ)
      continue
    }
    const champ = s.couleur_par && m.champs[s.couleur_par] && s.forme !== 'chaleur' ? s.couleur_par : null
    if (champ) {
      const valeurs = Object.keys(m.champs[champ])
      // Un champ chiffré se lit sur un dégradé, pas sur une ligne par valeur.
      if (valeurs.length > 3 && valeurs.every((v) => /^-?\d+(\.\d+)?$/.test(v))) {
        const ech = plan.echelle(k), vs = ech.map(([v]) => Number(v))
        items.push({ texte: `${nom}${mesure(champ)}, de ${nombreCourt(Math.min(...vs))} à ${nombreCourt(Math.max(...vs))}${taille(champ)}`, forme: 'degrade', degrade: ech.map(([, x]) => x), fond: s.fond })
        estompees(ech[Math.floor(ech.length / 2)][1])
        sansValeur(champ)
        continue
      }
      // Peu de valeurs chiffrées : le titre dit une fois ce qu'elles mesurent, chaque ligne sa seule valeur (banc B4, M6 :
      // « actifs allant travailler en voiture : » répété devant chacune des trois communes).
      const chiffrees = champ !== 'annee' && valeurs.every((v) => /^-?\d+(\.\d+)?$/.test(v)), unite = uniteDe(nomDeChamp(champ, T, s.noms))
      // Le nom du champ, sans son unité, que chaque valeur porte ; rien quand le titre le dit déjà.
      const nomChamp = nomDeChamp(champ, T, s.noms), ditQuoi = !s.titre ? mesure(champ) : titreDitDeja(s.titre, nomChamp) ? '' : ` : ${enMinuscule(nomChamp.replace(UNITE, ''))}`
      // Une seule valeur chiffrée : une seule entrée, à la couleur de la couche, qui dit ce que vaut le champ (Talant, nuit
      // du 09/12/2026 : un « 1 » seul sous le titre des rues où un piéton a été renversé).
      const unique = chiffrees && plan.echelle(k).length === 1 ? plan.echelle(k)[0] : null
      if (unique) {
        const valeur = `${enMinuscule(nomChamp.replace(UNITE, '').trim())} : ${nombreCourt(unique[0])}${unite ? ` ${unite}` : ''}`
        items.push({ texte: `${nom}${seules.length ? `, ${texteDe(seules)}` : ''} (${valeur})${taille(champ)}`, forme: echantillon(m, s), couleur: unique[1], fond: s.fond })
        estompees(unique[1])
        sansValeur(champ)
        continue
      }
      items.push({ texte: `${chiffrees ? `${nom}${ditQuoi}` : r.pres[k]?.couleur_par === champ || s.titre ? nom : `${nom} par ${enMinuscule(nomDeChamp(champ, T, s.noms))}`}${seules.length ? `, ${texteDe(seules)}` : ''}${taille(champ)}`, forme: 'titre', fond: s.fond })
      plan.echelle(k).forEach(([v, x]) => items.push({ texte: chiffrees ? `${nombreCourt(v)}${unite ? ` ${unite}` : ''}` : texteCondition({ champ, valeurs: [v] }, T, s.noms), forme: echantillon(m, s), couleur: x, fond: s.fond, categorie_de: nom }))
      if (plan.echelle(k).length) estompees(plan.echelle(k)[0][1])
      sansValeur(champ)
      continue
    }
    // Des lignes qui portent chacune leur couleur (un réseau) : une entrée par ligne quand elles sont peu nombreuses.
    if (m.ligne && gardes.every((f) => /^#[0-9a-f]{6}$/i.test(f.properties.couleur || ''))) {
      const vues = [...new Map(gardes.filter((f) => remplit(f, enAvant)).map((f) => [String(f.properties.text || '').split(' : ')[0], f.properties.couleur])).entries()]
      if (vues.length <= 8) { vues.forEach(([t, x]) => items.push({ texte: t, forme: 'ligne', couleur: x, fond: s.fond })); continue }
    }
    if (s.forme === 'chaleur') items.push({ texte: `${nom}${suffixe}`, forme: 'degrade', degrade: [rgba(c, 0.15), c], fond: s.fond })
    else items.push({ texte: `${nom}${suffixe}${taille()}`, forme: echantillon(m, s), couleur: c, fond: s.fond })
  }
  // Une entrée en double (une ligne tracée par deux outils) n'apparaît qu'une fois ; un titre sans entrée après lui disparaît.
  const vus = new Set()
  const uniques = items.filter((x) => { if (vus.has(x.texte)) return false; vus.add(x.texte); return true })
  return resserree(uniques.filter((x, i) => !(x.forme === 'titre' && (i === uniques.length - 1 || uniques[i + 1].forme === 'titre'))))
}

// Une légende tient en LEGENDE_MAX entrées (elle défile au-delà) : les catégories de la couche qui en a le plus se
// resserrent, les dernières dites en une ligne, et aucune couche n'en sort. Coupée à neuf entrées, la légende des
// commerces d'Is-sur-Tille faisait disparaître les services, les parkings et les locaux vacants de la carte (nuit du
// 10/12/2026). Au-delà de deux catégories par couche, elle ne se resserre plus.
const LEGENDE_MAX = 12
function resserree(items) {
  const out = items.map((x) => ({ ...x }))
  while (out.length > LEGENDE_MAX) {
    const tailles = new Map()
    for (const x of out) if (x.categorie_de && !x.autres) tailles.set(x.categorie_de, (tailles.get(x.categorie_de) || 0) + 1)
    const [groupe, n] = [...tailles].sort((a, b) => b[1] - a[1])[0] || []
    if (!groupe || n <= 2) break
    const i = out.findLastIndex((x) => x.categorie_de === groupe && !x.autres)
    out.splice(i, 1)
    const autres = out.find((x) => x.categorie_de === groupe && x.autres)
    if (autres) autres.n++
    else out.splice(i, 0, { categorie_de: groupe, autres: true, n: 1, forme: 'texte' })
  }
  return out.map(({ categorie_de: groupe, autres, n, ...x }) => (autres ? { ...x, texte: `${groupe} : ${pluriel(n, 'autre catégorie', 'autres catégories')}` } : x))
}

/** Les filtres posés par la recherche sur chaque couche (where des outils). */
export function filtresDeRecherche(events) {
  const out = {}
  for (const e of events) {
    if (e.type !== 'tool' || !e.args?.where) continue
    for (const k of [].concat(e.args.layers || [], e.args.layer || [], e.args.rank_by || [])) (out[k] ||= new Set()).add(JSON.stringify(e.args.where))
  }
  return Object.fromEntries(Object.entries(out).map(([k, s]) => [k, [...s].map((x) => JSON.parse(x))]))
}

/**
 * Ce que le moteur reçoit pour composer la carte d'une réponse terminée : la
 * question, le texte sans renvois, les couches citées, chaque couche (nom,
 * géométrie, nombre, champs et leurs valeurs en français) et ce que les outils
 * ont déjà dessiné.
 */
export function descriptionPourComposer(r, plan, T) {
  const filtres = filtresDeRecherche(r.events)
  const couches = Object.entries(plan.couches).map(([key, m]) => {
    const noms = {}
    for (const [c, vs] of Object.entries(m.champs)) for (const v of Object.keys(vs)) { const n = T.valeur(c, v); if (n !== String(v)) (noms[c] ||= {})[v] = n }
    return {
      key, nom: m.label, geometrie: m.ligne ? 'lignes' : 'points', nombre: m.n, consultee_par_la_recherche: !m.ctx, champs: m.champs,
      ...(Object.keys(noms).length ? { noms } : {}), ...(filtres[key] && !m.ctx ? { filtres_recherche: filtres[key] } : {}),
    }
  })
  const dessines = [...new Set(r.ov.filter((f) => SPECIALES.includes(f.properties.layer) && !f.properties.layer.endsWith('_label') && f.properties.layer !== 'depart_zone').map((f) => r.labels[f.properties.layer] || T.nom(f.properties.layer)))]
  return {
    reponse: String(r.answer || '').replace(/\s*\[\[[^\]]+\]\]/g, '').slice(0, 4000),
    cites: [...String(r.answer || '').matchAll(/\[\[([a-z0-9_]+)#/g)].map((x) => x[1]),
    couches,
    deja_dessine: [...dessines, ...(r.zones.length ? [`Zone étudiée : ${r.zoneLabel}`] : [])],
  }
}

const sansAccents = (x) => String(x || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/**
 * Ce que la réponse retient d'un classement : le numéro que son tableau donne
 * à chaque rue classée (le tableau fait foi), les rangs qu'elle cite, et les
 * unités classées (communes, quartiers) qu'elle nomme. La carte n'étiquette
 * que ceux-là.
 */
export function retenuDuClassement(r) {
  if (!r.answer) return { rangsAffiches: {}, rangsCites: [], unitesCitees: [] }
  const etiquettes = r.ov.filter((f) => f.properties.layer === 'hotspots_label')
  const rangsAffiches = {}, rangsDuTableau = []
  for (const b of blocs(r.answer).blocs) {
    if (b.type !== 'tableau') continue
    const j = b.rangs.indexOf(true)
    if (j < 0) continue
    const jNom = b.numeriques.findIndex((num, i) => !num && i !== j)
    for (const rangee of b.brut.rangees) {
      const rang = Number(rangee[j]), nom = sansAccents(rangee[jNom])
      rangsDuTableau.push(rang)
      const f = nom && etiquettes.find((e) => { const lb = sansAccents(e.properties.text); return lb && (lb === nom || lb.includes(nom) || nom.includes(lb)) })
      if (f) rangsAffiches[f.properties.rang] = rang
    }
  }
  const rangsCites = Object.keys(rangsAffiches).length ? Object.keys(rangsAffiches).map(Number)
    : [...rangsDuTableau, ...[...r.answer.matchAll(/n°\s?(\d{1,2})\b/g)].map((m) => Number(m[1]))]
  const texte = ` ${sansAccents(r.answer)} `
  const unites = [...new Set(r.ov.filter((f) => f.properties.layer === 'area_rank_label').map((f) => f.properties.text).filter(Boolean))]
  const nommees = unites.filter((n) => texte.includes(` ${sansAccents(n)} `))
  return { rangsAffiches, rangsCites: [...new Set(rangsCites)], unitesCitees: nommees.length < unites.length ? nommees : [] }
}

/** Les étiquettes écrites sur la carte : rangs retenus, unités nommées, compteurs, noms posés par les outils. */
export function etiquettesDe(r, plan, retenu) {
  const garde = (f) => {
    const p = f.properties
    if (p.layer === 'hotspots_label') return retenu.rangsCites.length ? retenu.rangsCites.includes(Number(p.rang)) : Number(p.rang) <= 5
    if (p.layer === 'area_rank_label') return !(retenu.unitesCitees.length && !retenu.unitesCitees.includes(p.text)) && !p.muet
    // Les minutes d'un temps de trajet et le nom de son arrivée sont dessinés par les calques fixes de la carte, hors du plan.
    return ['compteurs', 'named_label'].includes(p.layer) || (p.etiquette && (SPECIALES.includes(p.layer) || montre(r, plan, f)))
  }
  const vues = new Set()
  return r.ov.filter(garde).map((f) => (f.properties.layer === 'hotspots_label' && retenu.rangsAffiches[f.properties.rang]
    ? { ...f, properties: { ...f.properties, rang: retenu.rangsAffiches[f.properties.rang] } } : f))
    .filter((f) => { const p = f.properties, cle = `${p.layer}|${p.rang ?? ''}|${p.etiquette ?? ''}|${p.text ?? ''}`; if (vues.has(cle)) return false; vues.add(cle); return true })
}

// Les zones atteintes en N minutes depuis un même lieu, de la même façon : une famille, nommée une fois.
const RE_TEMPS = /^À (\d+) min (.+)$/
// Le moyen (« à pied », « en voiture ») avant le lieu de départ, tel que le moteur nomme ces zones.
const RE_MODE = /^(.+?) (?:de |d['’]).+$/
const enumerer = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} et ${xs.at(-1)}` : String(xs[0]))

/** Des noms de zones, ceux d'une même famille de temps réunis : « À 5, 10 et 15 min à pied de la gare » ; n : le nombre de durées. */
export function famillesDeTemps(noms) {
  const familles = new Map()
  for (const nom of noms) {
    const m = String(nom || '').match(RE_TEMPS)
    const cle = m ? m[2] : `=${nom}`
    if (!familles.has(cle)) familles.set(cle, { reste: m?.[2], nom, minutes: new Set() })
    if (m) familles.get(cle).minutes.add(Number(m[1]))
  }
  const duree = (f) => enumerer([...f.minutes].sort((a, b) => a - b))
  // Les mêmes durées, par le même moyen, depuis plus de trois lieux : une seule ligne, pas un lieu par ligne.
  const parMode = new Map()
  for (const f of familles.values()) {
    const m = f.reste?.match(RE_MODE)
    const cle = m ? `${duree(f)}|${m[1]}` : `=${f.nom}`
    if (!parMode.has(cle)) parMode.set(cle, { mode: m?.[1], membres: [] })
    parMode.get(cle).membres.push(f)
  }
  return [...parMode.values()].flatMap(({ mode, membres }) => (mode && membres.length > 3
    ? [{ texte: `À ${duree(membres[0])} min ${mode} d’un des ${membres.length} lieux`, n: membres[0].minutes.size }]
    : membres.map((f) => (f.reste ? { texte: `À ${duree(f)} min ${f.reste}`, n: f.minutes.size } : { texte: f.nom, n: 1 }))))
}

/** Le nom de la zone étudiée tel qu'on l'affiche : les mots de fabrication des outils deviennent des mots d'usage. */
/**
 * Ce que montre la carte d'une réponse : le titre de sa première couche au premier plan. La carte se nomme ainsi, et sa
 * figure dans un document aussi (une note Word légendait sa carte par la demande « Fais-moi un document Word… »).
 */
export const sujetDeLaCarte = (plan) => plan.ordre.map((k) => plan.styles[k]).find((s) => !s.fond && s.forme !== 'masquee' && s.titre)?.titre

export function nomDeZoneAffiche(label) {
  const parties = famillesDeTemps(String(label || '').split(' ; ').filter(Boolean)).map((f) => f.texte)
  const t = parties.length > 2 ? `${parties[0]}, et ${parties.length - 1} autres zones` : parties.join(' et ')
  return t.replace(/zones approchées/g, 'contours approximatifs').replace(/zone approchée/g, 'contour approximatif').replace(/^Territoire : /, '')
}

/**
 * La taille de l'empreinte d'une pastille : son diamètre en part des 24 px du carré, pour un rayon donné en expression de
 * Mapbox (une interpolation sur le zoom, dont chaque palier peut dépendre de l'objet).
 */
export function tailleDEmpreinte(rayon) {
  const [op, interp, entree, ...paliers] = rayon
  return [op, interp, entree, ...paliers.map((v, i) => (i % 2 ? ['/', v, 12] : v))]
}
