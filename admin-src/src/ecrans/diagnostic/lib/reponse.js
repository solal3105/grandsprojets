/**
 * Une réponse de l'assistant, construite événement par événement à partir du
 * flux du moteur (/api/diagnostic/evenements) : ses étapes, les zones qu'il
 * trace, les objets qu'il place sur la carte, son texte qui s'écrit, puis sa
 * forme finale (renvois, sources, suites, note). `appliquer` ne fait que
 * ranger : le dessin (dessin.js) et le texte (texte.js) se calculent à part.
 *
 * Événements lus : loading, tool, model, zone, zones_keep, zones_assign,
 * overlay, carte_composee, vue, delta, delta_reset, choices, document, couches_manquantes,
 * warning, final, error.
 *
 * Un calcul de Mapbox (zone atteinte en N minutes, itinéraire en voiture,
 * temps de trajet) n'arrive que par sa recette (`calcul`) : la zone ou la
 * couche est rangée sans tracé, et la recette dans `r.calculs`, que la page
 * refait (trajets.js) avant de poser le résultat à sa place.
 */
import { ordreDesRenvois } from './texte.js'

// Couches calculées par les outils (classements, lieux, lignes, temps de trajet, trafic d'un itinéraire) : elles ont leur propre dessin.
export const SPECIALES = ['hotspots', 'hotspots_label', 'named', 'named_label', 'route_heat', 'transit_line', 'place_outline', 'area_rank', 'area_rank_label', 'temps_trajet', 'temps_trajet_label', 'trafic', 'depart_zone']
// Le lieu d'où part une zone atteinte en N minutes, dans le libellé du moteur : « À 10 min à pied d'Alésia Muséoparc
// (Alise-Sainte-Reine), mardi à 8 h » (navigation.mjs, libelleIsochrone).
const RE_DEPART = /^À \d+ min (?:à pied|à vélo|en voiture) (?:de |d['’])(.+?)(?:, [a-z]+ à \d+ h(?: \d+)?)?$/
// Une réponse n'a qu'une numérotation : un nouveau classement remplace le précédent.
const CLASSEMENTS = ['hotspots', 'hotspots_label', 'area_rank', 'area_rank_label']

/** Une réponse vide, au moment où la question part. */
export function nouvelleReponse({ id, question, tour = 1, conversation = null, auteur = null, creeLe = Date.now() } = {}) {
  return {
    id, question, tour, conversation, auteur, creeLe,
    events: [],
    // Carte : zones étudiées, objets posés (ov), repères des renvois (pins), noms et présentations données par les outils
    zones: [], ov: [], pins: [], labels: {}, pres: {}, hotLabel: null, zoneLabel: '',
    // Texte
    brouillon: '', answer: null, refs: [], suites: [], graphique: null, coupes: [], profilsEnLong: [], photos: [], sources: null, warning: null,
    document: null, choix: null, manquantes: [], instant: false, demandeChoix: false,
    // État
    cout: null, ms: 0, termine: false, arretee: false, erreur: null,
    // Carte composée par l'assistant lui-même (couches montrées et leur réglage), sinon après la réponse (couches retenues,
    // cadrage, phrase), et réglages de la personne
    carte: null, composition: null, reglages: {},
    // Calculs de Mapbox à refaire dans la page ({ calcul, zone } ou { calcul, couche }), et ce qu'ils ont donné : l'échelle
    // des temps de trajet ({ min, max }), le nombre de calculs posés et manqués
    calculs: [], echelleTemps: null, trajetsFaits: 0, trajetsManques: 0,
    // Réglages de la carte demandés à l'assistant (fond, relief, volumes, lumière, trafic, inclinaison, orientation) et
    // la zone sur laquelle la cadrer
    vue: null, cadrerSur: null, geste: null,
    // Compteurs des changements, que l'écran suit : tout événement, et ceux qui changent la carte
    version: 0, versionCarte: 0,
  }
}

const nomDeZone = (z) => (Array.isArray(z) ? (z.length > 2 ? 'Plusieurs zones' : z.length === 2 ? 'Les deux zones' : z[0]) : z)

/** Range un événement dans la réponse. */
export function appliquer(r, e) {
  r.events.push(e)
  switch (e.type) {
    case 'zone': {
      // La partie de la carte affichée n'est que le cadre de l'écran : ni tracée, ni légendée, ni nommée en titre.
      if (e.affichee) break
      const proprietes = { route: Boolean(e.route), id: e.id, label: e.label }
      // Ce que Mapbox calcule n'a pas encore de tracé : un objet par recette, que la page remplit une fois le calcul refait.
      for (const calcul of e.calcul || []) {
        const zone = { type: 'Feature', geometry: null, properties: { ...proprietes, meters: e.meters ?? 0, mapbox: true, ...(calcul.service === 'isochrone' ? { minutes: calcul.contour } : {}) } }
        r.zones.push(zone)
        r.calculs.push({ calcul, zone })
        // Une zone atteinte en N minutes ne se lit qu'avec son point de départ : un point à l'encre, nommé (Alise-Sainte-Reine,
        // nuit du 09/12/2026 : le contour à 10 minutes à pied du MuséoParc, sans le MuséoParc).
        const depart = calcul.service === 'isochrone' && calcul.points?.[0], nom = String(e.label || '').match(RE_DEPART)?.[1]
        const deja = depart && nom && r.ov.find((f) => f.properties.layer === 'depart_zone' && f.properties.text === nom)
        if (deja) deja.properties.zones = [...new Set([...deja.properties.zones, e.id])]
        else if (depart && nom) r.ov.push({ type: 'Feature', geometry: { type: 'Point', coordinates: depart }, properties: { layer: 'depart_zone', zones: [e.id], text: nom, etiquette: nom, mapbox: true } })
      }
      // Le tracé de la zone, ou de ce qui, dans une réunion, ne vient pas de Mapbox.
      if (e.geojson) {
        const { meters = 0, ...geometrie } = e.geojson
        r.zones.push({ type: 'Feature', geometry: geometrie, properties: { ...proprietes, meters } })
      }
      // Une même zone citée plusieurs fois n'est nommée qu'une fois.
      r.zoneLabel = [...new Set([...(r.zoneLabel ? r.zoneLabel.split(' ; ') : []), e.label].filter(Boolean))].join(' ; ')
      break
    }
    // Zones de calcul retirées après coup (la commune mesurée pour comparer) : la carte ne garde que celles-ci.
    case 'zones_keep':
      r.zones = r.zones.filter((z) => e.ids?.includes(z.properties.id))
      r.ov = r.ov.filter((f) => f.properties.layer !== 'depart_zone' || f.properties.zones.some((id) => e.ids?.includes(id)))
      r.zoneLabel = [...new Set(r.zones.map((z) => z.properties.label).filter(Boolean))].join(' ; ')
      break
    case 'overlay': ajouterCouche(r, e); break
    // La carte que l'assistant compose : ses couches remplacent celles qu'il avait déjà montrées, ou s'y ajoutent.
    case 'carte_composee': {
      const couches = Array.isArray(e.couches) ? e.couches : []
      r.carte = e.remplacer || !r.carte ? couches : [...r.carte, ...couches]
      const gardees = new Set(r.carte.map((c) => c.key))
      r.ov = r.ov.filter((f) => !f.properties._carte || gardees.has(f.properties.layer))
      break
    }
    // La carte réglée à la demande de la personne : ces réglages valent pour la suite de la conversation (useConversation).
    // Un mouvement (tour, survol) et un rapprochement ne valent qu'une fois, sur la carte de cette réponse (CarteDiagnostic).
    case 'vue': {
      const { cadrer_sur: zone, mouvement, rapprocher, ...reglages } = e
      delete reglages.type
      r.vue = { ...r.vue, ...reglages }
      if (zone) r.cadrerSur = zone
      if (mouvement || rapprocher) r.geste = { mouvement: mouvement || null, rapprocher: rapprocher || 0, n: (r.geste?.n || 0) + 1 }
      break
    }
    // Plusieurs zones comparées : la zone de chaque objet déjà reçu, pour colorier la comparaison.
    case 'zones_assign':
      for (const f of r.ov) { const z = e.assign?.[f.properties.ref]; if (z) f.properties.zone = nomDeZone(z) }
      break
    case 'delta': r.brouillon += e.text || ''; break
    // Le brouillon est abandonné : la réponse est réécrite (chiffre refusé, ou texte final nettoyé).
    case 'delta_reset': r.brouillon = ''; break
    case 'choices': r.choix = e; break
    case 'document': r.document = e.doc; break
    case 'couches_manquantes': r.manquantes = e.noms || []; break
    case 'warning': r.warning = e.message || r.warning; break
    case 'final': terminer(r, e); break
    case 'error':
      if (e.message === 'Réponse arrêtée.') r.arretee = true
      else r.erreur = e.message || 'La réponse s\'est interrompue.'
      r.termine = true
      break
  }
  // Une carte composée par l'assistant ne montre un classement calculé que s'il l'y a mis (couche hotspots ou area_rank).
  if (r.carte?.length && ['overlay', 'carte_composee'].includes(e.type)) {
    const gardees = new Set(r.carte.map((c) => c.key))
    r.ov = r.ov.filter((f) => !CLASSEMENTS.includes(f.properties.layer) || gardees.has(f.properties.layer.replace(/_label$/, '')))
  }
  if (['zone', 'zones_keep', 'overlay', 'carte_composee', 'zones_assign', 'vue', 'final'].includes(e.type)) r.versionCarte++
  r.version++
}

function ajouterCouche(r, e) {
  let fs = e.features || []
  // Les rues citées ne redoublent ni les rues classées, ni les lignes, ni la zone étudiée elle-même.
  if (e.layer === 'named') {
    const classees = new Set(r.ov.filter((f) => f.properties.layer === 'hotspots').map((f) => f.properties.text))
    const lignes = new Set(r.ov.map((f) => f.properties.ligne).filter(Boolean))
    fs = fs.filter((f) => !classees.has(f.properties.text) && !lignes.has(f.properties.text) && !r.zoneLabel.startsWith(f.properties.text))
  }
  if (e.layer === 'hotspots') r.hotLabel = e.label
  if (e.label && (['area_rank', 'temps_trajet'].includes(e.layer) || !SPECIALES.includes(e.layer))) r.labels[e.layer] = e.label
  // L'outil qui a produit une couche peut dire comment elle se lit (une couleur par ligne d'un réseau).
  if (e.presentation && !e.context) r.pres[e.layer] = e.presentation
  // Le reste de la zone (contexte) : une couche à part quand la recherche a déjà posé des objets de la même couche.
  if (e.context) {
    const vue = r.ov.some((f) => f.properties.layer === e.layer && !f.properties._ctx)
    const cle = vue ? `${e.layer}__ctx` : e.layer
    if (vue) r.labels[cle] = `${e.label || r.labels[e.layer] || e.layer}, reste de la zone`
    fs = fs.map((f) => ({ ...f, properties: { ...f.properties, layer: cle, _ctx: true } }))
  }
  fs = fs.map((f) => (Array.isArray(f.properties?.zone) ? { ...f, properties: { ...f.properties, zone: nomDeZone(f.properties.zone) } } : f))
  // Une couche composée par l'assistant : ses objets le disent, pour qu'une carte recomposée retire les précédents.
  if (e.carte) fs = fs.map((f) => ({ ...f, properties: { ...f.properties, _carte: true } }))
  if (!e.context && CLASSEMENTS.includes(e.layer) && e.label) {
    const famille = e.layer.replace(/_label$/, '')
    r.ov = r.ov.filter((f) => !String(f.properties._src || '').startsWith(`${famille}|`) && !String(f.properties._src || '').startsWith(`${famille}_label|`))
    fs = fs.map((f) => ({ ...f, properties: { ...f.properties, _src: `${e.layer}|${e.label}` } }))
  }
  // Des temps de trajet remplacent les précédents de la réponse : la carte n'a qu'une échelle de temps.
  if (e.layer === 'temps_trajet' && !e.context) {
    r.ov = r.ov.filter((f) => !['temps_trajet', 'temps_trajet_label'].includes(f.properties.layer))
    for (const c of r.calculs) if (c.couche) c.remplace = true
    r.echelleTemps = null
    fs = fs.map((f) => ({ ...f, properties: { ...f.properties, mapbox: true } }))
    if (e.calcul) r.calculs.push({ calcul: e.calcul, couche: fs })
  }
  r.ov.push(...fs)
}

function terminer(r, e) {
  Object.assign(r, {
    answer: String(e.answer || ''), refs: e.refs || [], suites: e.suites || [], graphique: e.graphique || null, coupes: e.coupes || [], profilsEnLong: e.profils_en_long || [], photos: e.photos || [],
    sources: e.sources || null, cout: Number.isFinite(e.total) ? e.total : null, termine: true, brouillon: '',
    // Rédigée sans nouvelle recherche, à partir des réponses précédentes ; ou simple question en retour (quel lieu ?).
    instant: Boolean(e.instant), demandeChoix: Boolean(e.choices),
  })
  if (e.warning) r.warning = e.warning
  // Chaque objet sait s'il est cité par la réponse : la carte composée peut ne garder que ceux-là.
  const cites = new Set(ordreDesRenvois(r.answer))
  for (const f of r.ov) if (f.properties.ref && !SPECIALES.includes(f.properties.layer)) f.properties.cite = cites.has(f.properties.ref) ? 'oui' : 'non'
  const ordre = ordreDesRenvois(r.answer)
  r.pins = r.refs.filter((x) => x.lon != null && x.lat != null && ordre.includes(x.ref)).map((x) => ({
    type: 'Feature', geometry: { type: 'Point', coordinates: [x.lon, x.lat] }, properties: { ref: x.ref, n: ordre.indexOf(x.ref) + 1 },
  }))
}

/**
 * Les autres voies du même nom que le moteur signale (« 3 voies portent ce
 * nom (…) ; celle de … a été retenue ») : la page propose les autres communes.
 */
export function homonymes(events) {
  for (const e of events) {
    if (e.type !== 'tool') continue
    const m = String(e.result || '').match(/(\d+) voies portent ce nom \(([^)]+)\) ; celle de ([^ ]+(?: [^ ]+)*?) a été retenue/)
    if (m) return { retenue: m[3], autres: m[2].split(', ').filter((c) => c !== m[3]) }
  }
  return null
}

/**
 * Le brouillon déjà écrit a été refusé par le contrôle des chiffres : il reste
 * à l'écran, pâli, jusqu'à sa réécriture.
 */
export function enRelecture(r) {
  if (r.termine || !r.brouillon) return false
  const refus = r.events.findLastIndex((e) => e.type === 'tool' && e.name === 'answer' && e.error)
  return refus > r.events.findLastIndex((e) => e.type === 'delta')
}

/** La réponse sous forme lisible : en cours, en rédaction, terminée, arrêtée ou en échec. */
export function phase(r) {
  if (r.erreur) return 'erreur'
  if (r.arretee) return 'arretee'
  if (r.termine) return 'terminee'
  if (r.choix) return 'choix'
  return r.brouillon ? 'redaction' : 'recherche'
}

/**
 * Une réponse a une carte dès qu'elle trace une zone, pose des objets autres que des rues citées, ou dessine la coupe
 * d'une rue dont le moteur a envoyé le tracé (la rue se pose alors à l'échelle sur la carte).
 */
export const aUneCarte = (r) => r.zones.length > 0 || r.ov.some((f) => !f.properties._ctx && f.properties.layer !== 'named' && f.properties.layer !== 'named_label')
  || (r.coupes || []).some((c) => c.sequences?.some((q) => q.trace?.length))
