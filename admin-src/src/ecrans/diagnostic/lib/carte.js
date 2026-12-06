/**
 * Ce que montre la carte d'une réponse, calculé sans Mapbox : les couches de
 * données qu'elle porte (avec leurs champs utiles), la forme de chacune
 * (pastilles, lignes, chaleur, masquée), ce qui est mis en avant, les
 * couleurs, la légende, les étiquettes, et la description de ces couches
 * envoyée au moteur pour composer la carte une fois la réponse écrite.
 *
 * La composition vient du moteur (r.composition : couches retenues, cadrage,
 * phrase) ; les réglages de la personne (r.reglages) passent devant. Sans
 * composition, les couches lues par la recherche s'affichent telles quelles.
 *
 * `T` décrit le territoire : nom(cle), court(cle), champ(nom), valeur(champ, v).
 */
import { SPECIALES } from './reponse.js'
import { blocs } from './texte.js'
import { enMinutes } from './trajets.js'

export const VIOLET = '#7546cc' // la zone étudiée, et rien d'autre
export const RANG = '#9b1c31' // les classements
export const GRAVITE = { 'Tué': '#5c0011', 'Blessé hospitalisé': '#c2410c', 'Blessé léger': '#f59e0b' }
const COULEURS = {
  barometre_points_noirs: '#d1495b', barometre_ameliorations: '#2a9d5c', barometre_stationnement: '#b45309', accidents: '#e07a00',
  remontees: '#0b7fa8', compteurs: '#1d3557', amenagements: '#2a9d5c', osm: '#0f766e', projets: '#2563eb', travaux: '#d97706', signalements: '#0b7fa8',
}
// Le violet et le rouge sombre sont pris : aucune couche ne les reçoit.
export const PALETTE = ['#0b7fa8', '#c2410c', '#0f766e', '#4d7c0f', '#b45309', '#1d4ed8', '#047857', '#a16207']
const CATEGORIES = ['#2563eb', '#e11d48', '#059669', '#d97706', '#7c3aed', '#0891b2', '#be185d', '#65a30d']
// Six teintes bien séparées pour des valeurs ordonnées (des années) : cinq restent distinctes à l'œil.
const SEQUENCE = ['#eab308', '#f97316', '#ef4444', '#b91c1c', '#6b1d1d', '#2e1065']
export const GRIS_CONTEXTE = '#8c8c99'
// Le trafic, aux niveaux de Mapbox, et ce qui n'est pas mesuré : sur un itinéraire comme sur les routes en direct.
export const TRAFIC = { fluide: '#0aac23', ralenti: '#fbb315', dense: '#f18a59', bouche: '#dc3c3d', inconnu: GRIS_CONTEXTE }
const NOMS_TRAFIC = { fluide: 'Fluide', ralenti: 'Ralenti', dense: 'Dense', bouche: 'Bouché', inconnu: 'Non mesuré' }
// Les temps de trajet, du plus court au plus long, en un seul bleu : il fonce sur une carte claire et s'éclaircit sur une
// carte sombre, pour que le plus long ressorte toujours le plus. Ni violet (la zone étudiée) ni rouge sombre (les classements).
export const rampeTemps = (sombre) => (sombre ? ['#1757ac', '#2370cd', '#338ced', '#6aabf1', '#9dc8f7', '#cce3fd'] : ['#84b9f3', '#519ced', '#257de0', '#1b64be', '#0f4a96', '#0e3d7e'])
// L'encre des lieux sans temps (l'arrivée commune, le départ commun), comme les étiquettes de la carte.
export const encreDesLieux = (sombre) => (sombre ? '#e5e5e5' : '#1c2430')

// Au-delà de ce nombre de pastilles au premier plan, elles se recouvrent : la couche passe en chaleur.
export const DENSE = 150
// Champs de volume (passages par jour, traces comptées) : la taille du cercle ou l'épaisseur du trait les suit.
export const VOLUME = ['moyenne_journaliere', 'total_trip_count', 'passages', 'trip_count']
export const FORMES = { pastilles: 'Pastilles', chaleur: 'Carte de chaleur', lignes: 'Lignes', masquee: 'Masquée' }

const IGNORES = new Set(['ref', 'layer', 'text', 'label', 'etiquette', '_src', 'n', 'rang', 'color', 'couleur', 'moyenne_journaliere', 'nom', 'date', 'adresse', '_ctx', 'meters', 'per_km'])
// Champs utiles pour mettre en avant ou colorier, d'abord ceux qu'on demande le plus ; jamais les identifiants ni les dates.
const D_ABORD = ['cite', 'zone', 'nature', 'gravite', 'velo', 'pieton', 'annee', 'type', 'categorie', 'category', 'amenity', 'statut', 'status', 'motif', 'nature_travaux', 'etat', 'trottinette', 'deux_roues_motorise', 'voiture', 'poids_lourd', 'intersection', 'piste_cyclable_sur_le_lieu', 'lumiere', 'vitesse_maximale']
const BRUIT = /^(id|id_.*|titre|.*_id|insee|commune|usagers|heure|date.*|.*_le|last_update|icon|link|line|quality|name|project_name|organisme|hier|total.*|doneAt|cover_url|nb_points|taux_points|meteo|_.*)$/
const rangChamp = (c) => (D_ABORD.includes(c) ? D_ABORD.indexOf(c) : 99)

const base = (k) => k.replace(/__ctx$/, '')
export const conditions = (m) => (m ? [].concat(m) : [])
const teinte = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b)
  if (!d) return -99
  const x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return (x * 60 + 360) % 360
}
export const voisines = (a, b) => { const d = Math.abs(teinte(a) - teinte(b)); return Math.min(d, 360 - d) < 28 }
export const couleurDeCle = (k) => COULEURS[k] || (k.startsWith('osm') ? COULEURS.osm : PALETTE[[...k].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length])
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})` }

/** Les couches de données d'une réponse : nom, nombre d'objets, lignes ou points, champs courts et leurs valeurs. */
function couchesDe(r, T) {
  const out = {}
  for (const f of r.ov) {
    const k = f.properties.layer
    if (!k || SPECIALES.includes(k)) continue
    const m = out[k] ||= { label: r.labels[k] || T.nom(k), n: 0, ligne: false, ctx: true, champs: {} }
    m.n++
    if (/Line/.test(f.geometry?.type)) m.ligne = true
    if (!f.properties._ctx) m.ctx = false
    for (const [c, v] of Object.entries(f.properties)) {
      if (IGNORES.has(c) || v == null || v === '' || String(v).length > 40) continue
      const vs = m.champs[c] ||= {}
      vs[v] = (vs[v] || 0) + 1
    }
  }
  for (const m of Object.values(out)) {
    const gardes = Object.entries(m.champs).map(([c, vs]) => [c, vs, Object.values(vs).reduce((a, b) => a + b, 0)])
      .filter(([c, vs, n]) => n >= m.n * 0.2 && Object.keys(vs).length >= 2 && Object.keys(vs).length <= 20 && !BRUIT.test(c))
      .sort((a, b) => rangChamp(a[0]) - rangChamp(b[0]) || b[2] - a[2]).slice(0, 8)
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

/**
 * Le plan de la carte d'une réponse, calculé une fois par dessin.
 * @returns {{ couches, styles, ordre, couleur: (k) => string, echelle: (k, champ?) => [string, string][], classement: boolean, encreRenvois: boolean }}
 */
export function planDeCarte(r, T) {
  const couches = couchesDe(r, T)
  const composees = r.composition?.couches
  const styles = {}
  for (const [k, m] of Object.entries(couches)) {
    const choix = composees?.find((c) => c.key === k)
    const pres = r.pres[k], reglage = r.reglages[k] || {}
    // Une fois la carte composée, une couche que le moteur n'a pas retenue reste cachée (les réglages peuvent l'afficher).
    // Une couche que son outil déclare toujours visible (les lignes d'un réseau demandé) reste affichée.
    let s = choix || { forme: (m.ctx || Array.isArray(composees)) && !pres?.toujours ? 'masquee' : m.ligne ? 'lignes' : 'pastilles', fond: false, seulement: null, mettre_en_avant: null }
    // Un moteur d'avant `seulement` disait « ne garder que ces objets » par une mise en avant sur une couche en fond.
    if (choix && !('seulement' in choix) && choix.fond && conditions(choix.mettre_en_avant).length) s = { ...s, seulement: choix.mettre_en_avant, mettre_en_avant: null }
    if (pres?.couleur_par && !s.couleur_par && m.champs[pres.couleur_par]) s = { ...s, couleur_par: pres.couleur_par }
    if (pres?.couleurs && s.couleur_par === pres.couleur_par && !s.couleurs) s = { ...s, couleurs: pres.couleurs }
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
    if (s.forme === 'lignes' && !m.ligne) s.forme = 'pastilles'
    // Des centaines de pastilles au premier plan ne se lisent plus : chaleur, sauf choix explicite du moteur ou de la personne.
    if (!reglage.forme && !choix && s.forme === 'pastilles' && !s.fond && !m.ligne && m.n > DENSE) s.forme = 'chaleur'
    styles[k] = s
  }
  const retenues = (composees || []).map((c) => c.key)
  const rangOrdre = (k) => (retenues.includes(k) ? retenues.indexOf(k) : retenues.length)
  const ordre = Object.keys(couches).sort((a, b) => rangOrdre(a) - rangOrdre(b))

  // Une même valeur garde sa couleur d'une couche à l'autre de la carte (une zone en rouge partout).
  const registre = {}
  const echelleDe = (valeurs, champ, imposees) => {
    const vs = Object.keys(valeurs).slice(0, 8)
    if (imposees && vs.some((x) => imposees[x])) return echelleDe(valeurs, champ).map(([x, c]) => [x, imposees[x] || c])
    if (vs.length && vs.every((x) => /^-?\d+(\.\d+)?$/.test(x))) {
      vs.sort((a, b) => a - b)
      return vs.map((x, i) => [x, SEQUENCE[Math.round((i * (SEQUENCE.length - 1)) / Math.max(1, vs.length - 1))]])
    }
    const reg = registre[champ] ||= {}
    return vs.map((x) => [x, reg[x] ||= CATEGORIES[Object.keys(reg).length % CATEGORIES.length]])
  }
  const echelle = (k, champ = styles[k]?.couleur_par) => (champ && couches[k]?.champs[champ] ? echelleDe(couches[k].champs[champ], champ, champ === styles[k]?.couleur_par ? styles[k].couleurs : null) : [])

  // Couleur de chaque couche sur cette carte : sa couleur habituelle, sauf si une couche dessinée avant a une teinte voisine.
  const visibles = Object.keys(styles).filter((x) => styles[x].forme !== 'masquee').sort((a, b) => styles[a].fond - styles[b].fond)
  const aussi = (layer) => r.ov.some((f) => f.properties.layer === layer)
  // Les couleurs déjà portées par la carte : aucune couche de données n'en prend une voisine.
  const prises = [VIOLET, ...(aussi('hotspots') ? [RANG] : []), ...(aussi('temps_trajet') ? [rampeTemps(false)[3]] : []), ...(aussi('trafic') ? Object.values(TRAFIC) : [])]
  for (const x of visibles) if (styles[x].couleur_par && styles[x].forme !== 'chaleur') prises.push(...echelle(x).map(([, c]) => c))
  const couleurs = {}
  for (const x of visibles) {
    let c = x !== base(x) ? GRIS_CONTEXTE : couleurDeCle(x)
    if (x === base(x) && prises.some((u) => voisines(u, c) && u !== GRIS_CONTEXTE)) c = PALETTE.find((p) => !prises.some((u) => voisines(u, p))) || c
    couleurs[x] = c
    prises.push(c)
  }
  const couleur = (k) => couleurs[k] || couleurDeCle(base(k))

  const classement = r.ov.some((f) => ['hotspots_label', 'area_rank_label'].includes(f.properties.layer))
  // Quand une couche est coloriée par valeur, les renvois passent en encre neutre pour ne ressembler à aucune valeur.
  const encreRenvois = Object.values(styles).some((x) => x.couleur_par && x.forme !== 'masquee' && !x.fond)
  return { couches, styles, ordre, couleur, echelle, classement, encreRenvois }
}

/** La couleur d'un renvoi : celle que son objet prend sur la carte, pour que la pastille du texte et le repère se ressemblent. */
export function couleurRenvoi(plan, ref) {
  if (plan.encreRenvois) return '#2b2b44'
  const k = ref.startsWith('osm:') ? 'osm' : ref.split('#')[0]
  return plan.couches[k] ? plan.couleur(k) : couleurDeCle(k)
}

const enMinuscule = (x) => (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x)
// « vélo », « sans piste cyclable sur le lieu », « 2021 ou 2024 », « Tué »
export function texteCondition(c, T) {
  const nomChamp = c.champ === 'cite' ? 'cité dans la réponse' : T.champ(c.champ)
  if (c.valeurs.length === 1 && c.valeurs[0] === 'oui') return nomChamp
  if (c.valeurs.length === 1 && c.valeurs[0] === 'non') return `sans ${nomChamp}`
  if (c.valeurs.every((v) => /^\d+$/.test(v)) && c.champ !== 'annee') return `${enMinuscule(nomChamp)} : ${c.valeurs.join(', ')}`
  return c.valeurs.map((v) => T.valeur(c.champ, v)).join(' ou ')
}
export const nomDeChamp = (c, T) => (c === 'cite' ? 'cité dans la réponse' : T.champ(c))

/** Le nom d'une couche dans la légende : sans sa source ni ses années. */
export function nomCourt(k, label, T) {
  const b = base(k)
  const court = (l) => String(l).replace(/\s*\([^)]*\)/g, '').replace(/\s*·.*?(?=,|$)/g, '').replace(/\s+\d{4}\s*(à|-)\s*\d{4}/g, '').trim()
  if (b === 'osm_poi' && label && label !== T.nom(b)) return court(label)
  const n = T.court(b)
  return n && n !== b ? (b === k ? n : `${n}, reste de la zone`) : court(label || k)
}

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
  if (zones.some((z) => z.properties.minutes == null && !z.properties.couverte) && !couvre) items.push({ texte: 'Zone étudiée', forme: 'ligne', couleur: VIOLET })
  // Les temps de trajet, une fois refaits : leur échelle, puis les lieux qui n'en portent pas.
  if (r.echelleTemps) {
    const { min, max } = r.echelleTemps, nom = r.labels.temps_trajet || 'Temps de trajet'
    items.push({ texte: min === max ? `${nom} : ${enMinutes(min)}` : `${nom}, de ${enMinutes(min)} à ${enMinutes(max)}`, forme: 'degrade', degrade: rampeTemps(sombre) })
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
  if (cles.has('hotspots')) items.push({ texte: `${r.hotLabel || 'Rues classées'}, numérotées comme la liste`, forme: 'ligne', couleur: RANG })
  if (cles.has('area_rank')) items.push({ texte: `${r.labels.area_rank || 'Quartiers classés'} : rang 1 le plus foncé`, forme: 'degrade', degrade: [RANG, rgba(RANG, 0.15)] })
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
    const texteDe = (cs) => cs.map((c) => texteCondition(c, T)).join(' et ').toLowerCase()
    const suffixe = `${seules.length ? `, ${texteDe(seules)}` : ''}${enAvant.length ? ` : ${texteDe(enAvant)} en avant` : ''}`
    const gardes = r.ov.filter((f) => f.properties.layer === k && remplit(f, seules))
    const nom = nomCourt(k, m.label, T), c = plan.couleur(k)
    const champ = s.couleur_par && m.champs[s.couleur_par] && s.forme !== 'chaleur' && !s.fond ? s.couleur_par : null
    if (champ) {
      const valeurs = Object.keys(m.champs[champ])
      // Un champ chiffré se lit sur un dégradé, pas sur une ligne par valeur.
      if (valeurs.length > 3 && valeurs.every((v) => /^-?\d+(\.\d+)?$/.test(v))) {
        const ech = plan.echelle(k), vs = ech.map(([v]) => Number(v))
        items.push({ texte: `${nom} par ${enMinuscule(nomDeChamp(champ, T))}, de ${Math.min(...vs)} à ${Math.max(...vs)}`, forme: 'degrade', degrade: ech.map(([, x]) => x) })
        continue
      }
      items.push({ texte: `${r.pres[k]?.couleur_par === champ ? nom : `${nom} par ${enMinuscule(nomDeChamp(champ, T))}`}${seules.length ? `, ${texteDe(seules)}` : ''}`, forme: 'titre' })
      plan.echelle(k).forEach(([v, x]) => items.push({ texte: texteCondition({ champ, valeurs: [v] }, T), forme: m.ligne ? 'ligne' : 'point', couleur: x }))
      continue
    }
    // Des lignes qui portent chacune leur couleur (un réseau) : une entrée par ligne quand elles sont peu nombreuses.
    if (m.ligne && gardes.every((f) => /^#[0-9a-f]{6}$/i.test(f.properties.couleur || ''))) {
      const vues = [...new Map(gardes.filter((f) => remplit(f, enAvant)).map((f) => [String(f.properties.text || '').split(' : ')[0], f.properties.couleur])).entries()]
      if (vues.length <= 8) { vues.forEach(([t, x]) => items.push({ texte: t, forme: 'ligne', couleur: x, fond: s.fond })); continue }
    }
    if (base(k) === 'accidents' && s.forme === 'pastilles' && !s.fond && !enAvant.length) {
      if (seules.length) items.push({ texte: `${nom}, ${texteDe(seules)}`, forme: 'titre' })
      for (const g of Object.keys(GRAVITE)) if (gardes.some((f) => f.properties.gravite === g)) items.push({ texte: `Accident, ${g.toLowerCase()}`, forme: 'point', couleur: GRAVITE[g] })
      continue
    }
    if (s.forme === 'chaleur') items.push({ texte: `${nom}${suffixe}`, forme: 'degrade', degrade: [rgba(c, 0.15), c], fond: s.fond })
    else items.push({ texte: `${nom}${suffixe}`, forme: m.ligne ? 'ligne' : 'point', couleur: c, fond: s.fond })
  }
  // Une entrée en double (une ligne tracée par deux outils) n'apparaît qu'une fois ; un titre sans entrée après lui disparaît.
  const vus = new Set()
  const uniques = items.filter((x) => { if (vus.has(x.texte)) return false; vus.add(x.texte); return true })
  return uniques.filter((x, i) => !(x.forme === 'titre' && (i === uniques.length - 1 || uniques[i + 1].forme === 'titre'))).slice(0, 9)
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
  const dessines = [...new Set(r.ov.filter((f) => SPECIALES.includes(f.properties.layer) && !f.properties.layer.endsWith('_label')).map((f) => r.labels[f.properties.layer] || T.nom(f.properties.layer)))]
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
    return ['compteurs', 'named_label'].includes(p.layer) || (p.etiquette && montre(r, plan, f))
  }
  const vues = new Set()
  return r.ov.filter(garde).map((f) => (f.properties.layer === 'hotspots_label' && retenu.rangsAffiches[f.properties.rang]
    ? { ...f, properties: { ...f.properties, rang: retenu.rangsAffiches[f.properties.rang] } } : f))
    .filter((f) => { const p = f.properties, cle = `${p.layer}|${p.rang ?? ''}|${p.etiquette ?? ''}|${p.text ?? ''}`; if (vues.has(cle)) return false; vues.add(cle); return true })
}

// Les zones atteintes en N minutes depuis un même lieu, de la même façon : une famille, nommée une fois.
const RE_TEMPS = /^À (\d+) min (.+)$/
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
  return [...familles.values()].map((f) => (f.reste ? { texte: `À ${enumerer([...f.minutes].sort((a, b) => a - b))} min ${f.reste}`, n: f.minutes.size } : { texte: f.nom, n: 1 }))
}

/** Le nom de la zone étudiée tel qu'on l'affiche : les mots de fabrication des outils deviennent des mots d'usage. */
export function nomDeZoneAffiche(label) {
  const parties = famillesDeTemps(String(label || '').split(' ; ').filter(Boolean)).map((f) => f.texte)
  const t = parties.length > 2 ? `${parties[0]}, et ${parties.length - 1} autres zones` : parties.join(' et ')
  return t.replace(/zones approchées/g, 'contours approximatifs').replace(/zone approchée/g, 'contour approximatif').replace(/^Territoire : /, '')
}
