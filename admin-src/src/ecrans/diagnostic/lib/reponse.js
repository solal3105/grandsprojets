/**
 * Une réponse de l'assistant, construite événement par événement à partir du
 * flux du moteur (/api/diagnostic/evenements) : ses étapes, les zones qu'il
 * trace, les objets qu'il place sur la carte, son texte qui s'écrit, puis sa
 * forme finale (renvois, sources, suites, note). `appliquer` ne fait que
 * ranger : le dessin (dessin.js) et le texte (texte.js) se calculent à part.
 *
 * Événements lus : loading, tool, model, zone, zones_keep, zones_assign,
 * overlay, delta, delta_reset, choices, document, couches_manquantes,
 * warning, final, error.
 */
import { ordreDesRenvois } from './texte.js'

// Couches calculées par les outils (classements, lieux, lignes) : elles ont leur propre dessin.
export const SPECIALES = ['hotspots', 'hotspots_label', 'named', 'named_label', 'route_heat', 'transit_line', 'place_outline', 'area_rank', 'area_rank_label']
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
    brouillon: '', answer: null, refs: [], suites: [], graphique: null, sources: null, warning: null,
    document: null, choix: null, manquantes: [], instant: false, demandeChoix: false,
    // État
    cout: null, ms: 0, termine: false, arretee: false, erreur: null,
    // Carte composée après la réponse (couches retenues, cadrage, phrase) et réglages de la personne
    composition: null, reglages: {},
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
      const { meters = 0, ...geometrie } = e.geojson || {}
      r.zones.push({ type: 'Feature', geometry: geometrie, properties: { meters, route: Boolean(e.route), id: e.id, label: e.label } })
      // Une même zone citée plusieurs fois n'est nommée qu'une fois.
      r.zoneLabel = [...new Set([...(r.zoneLabel ? r.zoneLabel.split(' ; ') : []), e.label].filter(Boolean))].join(' ; ')
      break
    }
    // Zones de calcul retirées après coup (la commune mesurée pour comparer) : la carte ne garde que celles-ci.
    case 'zones_keep':
      r.zones = r.zones.filter((z) => e.ids?.includes(z.properties.id))
      r.zoneLabel = [...new Set(r.zones.map((z) => z.properties.label).filter(Boolean))].join(' ; ')
      break
    case 'overlay': ajouterCouche(r, e); break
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
  if (['zone', 'zones_keep', 'overlay', 'zones_assign', 'final'].includes(e.type)) r.versionCarte++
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
  if (e.label && (e.layer === 'area_rank' || !SPECIALES.includes(e.layer))) r.labels[e.layer] = e.label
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
  if (!e.context && CLASSEMENTS.includes(e.layer) && e.label) {
    const famille = e.layer.replace(/_label$/, '')
    r.ov = r.ov.filter((f) => !String(f.properties._src || '').startsWith(`${famille}|`) && !String(f.properties._src || '').startsWith(`${famille}_label|`))
    fs = fs.map((f) => ({ ...f, properties: { ...f.properties, _src: `${e.layer}|${e.label}` } }))
  }
  r.ov.push(...fs)
}

function terminer(r, e) {
  Object.assign(r, {
    answer: String(e.answer || ''), refs: e.refs || [], suites: e.suites || [], graphique: e.graphique || null,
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

/** Une réponse a une carte dès qu'elle trace une zone ou pose des objets autres que des rues citées. */
export const aUneCarte = (r) => r.zones.length > 0 || r.ov.some((f) => !f.properties._ctx && f.properties.layer !== 'named' && f.properties.layer !== 'named_label')
