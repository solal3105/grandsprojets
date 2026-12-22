/**
 * La mesure de Diagnostic terrain dans PostHog (docs/analytics.md) : chaque
 * geste qui compte, sous un nom `diagnostic_*`. Rien de ce que la personne
 * écrit ou dépose ne part : ni le texte d'une question, ni le nom d'un
 * fichier, ni un lien, ni la forme d'une zone. Seulement des identifiants
 * techniques, des comptes, des durées, des états et les clés des couches.
 * Sans PostHog (bloqueur, essais, aperçu), ces appels ne font rien.
 */
import { tableauxDe } from './emporter.js'
import { aUneCarte } from './reponse.js'

const mesurer = (nom, proprietes = {}) => window.OPAnalytics?.capture(`diagnostic_${nom}`, proprietes)
const duree = (debut) => Math.max(0, Math.round(Date.now() - debut))
const coucheDe = (k) => String(k || '').replace(/__ctx$/, '') || null

/**
 * Une question part. `origine` : typed, idea, idea_edited (une idée de
 * l'accueil, envoyée telle quelle ou retouchée), fact, fact_edited (la question
 * d'un chiffre qui distingue le territoire, de même), follow_up (une suite
 * proposée), retry, ask_again, place_choice, other_commune (reposée depuis une
 * réponse), zone_suggestion, zone_report (depuis le panneau de la zone).
 */
export function questionPosee(r, origine) {
  const d = r.demande || {}
  const fichiers = d.fichiers || []
  mesurer('question_asked', {
    question_id: r.id, conversation_id: r.conversation, turn: r.tour, origin: origine,
    question_length: String(r.question || '').length,
    file_count: fichiers.length, file_types: [...new Set(fichiers.map((f) => f.joint?.type).filter(Boolean))].sort(),
    has_zone: Boolean(d.zone), has_place: Boolean(d.lieu), pdf_note: Boolean(d.note), zone_report: Boolean(d.rapport && d.zone), web: Boolean(d.web),
  })
}

/**
 * Une réponse posée d'ici se termine, ou la page la quitte avant. `issue` :
 * complete, clarification (l'assistant demande de quel lieu on parle),
 * failed, stopped, refused (la question n'est pas partie : `statut` porte
 * le code HTTP, 429 pour l'enveloppe du jour épuisée), abandoned (la page
 * a été quittée avant la fin, la réponse continue chez le moteur).
 */
export function reponseFinie(r, { issue = null, statut = null } = {}) {
  const fin = issue || (r.erreur ? 'failed' : r.arretee ? 'stopped' : r.demandeChoix ? 'clarification' : 'complete')
  mesurer('answer_finished', {
    question_id: r.id, conversation_id: r.conversation, turn: r.tour, outcome: fin,
    ...(statut != null ? { http_status: statut } : {}),
    ...(r.erreur ? { error_message: String(r.erreur).slice(0, 160) } : {}),
    duration_ms: duree(r.creeLe), cost_usd: r.cout, instant: r.instant,
    tool_count: r.events.filter((e) => e.type === 'tool').length,
    answer_length: String(r.answer || '').length,
    has_map: aUneCarte(r), table_count: r.answer ? tableauxDe(r).length : 0, has_chart: Boolean(r.graphique),
    mapbox_calculation_count: r.calculs.length,
    reference_count: r.refs.length, source_count: r.sources?.length || 0, follow_up_count: r.suites.length,
    document: r.document ? (r.document.rapport ? 'zone_report' : 'pdf_note') : null,
    has_warning: Boolean(r.warning), missing_file_count: r.manquantes.length,
  })
}

/** La carte d'une réponse, composée par le moteur après le texte (`composee` faux : elle garde les couches de la recherche). */

/** Ce qu'on emporte d'une réponse. `format` : copy, csv, geojson, pdf_note, powerpoint, word, excel, zone_report. */
export const reponseEmportee = (r, format, reussi = true) => mesurer('answer_exported', { question_id: r.id, format, succeeded: reussi })

/** Un renvoi choisi pour le voir sur la carte. `depuis` : text, sources ou map. */
export const renvoiChoisi = (r, depuis) => mesurer('reference_opened', { question_id: r.id, from: depuis })

/** Une conversation rouverte. `depuis` : history, recent (accueil), address (adresse ouverte), navigation (retour arrière). */
export const conversationOuverte = (id, tours, depuis) => mesurer('conversation_opened', { conversation_id: id, turn_count: tours, from: depuis })

export const historiqueOuvert = () => mesurer('history_opened')

/** Une question de l'accueil placée dans la zone de question : `origine` idea (une idée) ou fact (un chiffre qui distingue le territoire). */
export const questionPlacee = (origine, theme) => mesurer(`${origine}_picked`, { theme })

/** Un fichier joint à la question qui n'a pas pu être lu. */
export const pieceRefusee = (fichier) => mesurer('attachment_failed', { extension: String(fichier?.name || '').split('.').pop().toLowerCase().slice(0, 8) || null })

/** Une zone tracée. `forme` : contour ou cercle. */
export const zoneTracee = (forme) => mesurer('zone_drawn', { shape: { contour: 'polygon', cercle: 'circle' }[forme] || forme })

/** Les chiffres d'une zone tracée, calculés par le moteur. */
export const zoneMesuree = (reussi, debut, chiffres = null) => mesurer('zone_measured', {
  succeeded: reussi, duration_ms: duree(debut), ...(Number.isFinite(chiffres?.area_km2) ? { area_km2: Math.round(chiffres.area_km2 * 100) / 100 } : {}),
})

/** La carte en grand sur téléphone. `depuis` : answer ou territory. */
export const carteAgrandie = (depuis) => mesurer('map_expanded', { from: depuis })

/** La fiche d'un objet de la carte, ouverte d'un clic. */
export const objetOuvert = (couche) => mesurer('map_object_opened', { layer: coucheDe(couche) })

/** Une couche de l'aperçu du territoire montrée ou cachée sur la carte d'accueil. */
export const coucheBasculee = (couche, visible) => mesurer('map_layer_toggled', { layer: coucheDe(couche), visible })

const REGLAGES = { forme: 'shape', couleur_par: 'color_by', seulement: 'filter', mettre_en_avant: 'highlight', fond: 'background' }
/** Un réglage de la carte d'une réponse. Sans couche : retour au choix de l'assistant. */
export function carteReglee(r, couche = null, changement = {}) {
  if (!couche) return mesurer('map_styled', { question_id: r.id, setting: 'reset' })
  const [cle, valeur] = Object.entries(changement)[0] || []
  mesurer('map_styled', { question_id: r.id, layer: coucheDe(couche), setting: REGLAGES[cle] || cle, value: cle === 'forme' ? valeur : Boolean(valeur) })
}

const VUE = { fond: 'base_map', relief: 'terrain', volumes: 'buildings_3d', lumiere: 'light', trafic: 'live_traffic', inclinaison: 'tilt', orientation: 'bearing', couleurs: 'colors', noms: 'labels', epoque: 'era', mouvement: 'camera_move', rapprocher: 'zoom_step' }
/**
 * La vue de la carte d'une conversation changée : fond, relief, volumes,
 * lumière, trafic du moment, inclinaison, orientation, couleurs du plan,
 * noms affichés, époque où elle remonte, et les gestes de caméra (tour, survol, rapprochement). `source` : assistant
 * (demandé dans une question) ou panel (réglages de la carte). Une lumière
 * rendue au thème vaut `theme`, une époque quittée `today`.
 */
export function vueReglee(changement, source, conversation) {
  for (const [cle, valeur] of Object.entries(changement)) {
    if (!VUE[cle]) continue
    const value = valeur == null ? (cle === 'epoque' ? 'today' : 'theme') : typeof valeur === 'boolean' || typeof valeur === 'number' ? valeur : String(valeur)
    mesurer('map_view_changed', { conversation_id: conversation, setting: VUE[cle], value, source })
  }
}

const manques = new WeakMap()
/**
 * Un calcul de Mapbox que la page n'a pas pu refaire, une fois par réponse et
 * par service (isochrone, matrice, itineraire ou itineraires) : les trois
 * zones d'une même requête manquée ne comptent qu'une fois.
 */
export function calculManque(r, service) {
  const vus = manques.get(r) || new Set()
  if (vus.has(service)) return
  manques.set(r, vus.add(service))
  mesurer('map_calculation_failed', { question_id: r.id, service })
}

/** Le territoire de l'espace lu à l'ouverture. `etat` : pret, absent, indisponible, erreur. */
export const territoireLu = (etat, debut, territoire = null) => mesurer('territory_opened', {
  state: { pret: 'ready', eteint: 'module_off', absent: 'not_covered', indisponible: 'unavailable', erreur: 'error' }[etat] || etat,
  duration_ms: duree(debut), ...(territoire ? { territory: territoire.ville || null, layer_count: Object.keys(territoire.layers || {}).length } : {}),
})

/** Le territoire chargé par le moteur : à l'ouverture, ou par un rappel (`fond`). `froid` : il n'était pas déjà en mémoire. */
export const territoireCharge = (reussi, debut, { fond, froid }) => mesurer('territory_loaded', { succeeded: reussi, duration_ms: duree(debut), background: fond, cold: froid })

/** La préparation des données d'un espace sans territoire : lancée par un super administrateur, puis vue aboutir ou échouer dans la page. */
export const preparationLancee = () => mesurer('territory_preparation_started')
export const preparationFinie = (reussie, debut) => mesurer('territory_preparation_finished', { succeeded: reussie, ...(debut ? { duration_ms: duree(Date.parse(debut)) } : {}) })

/** L'ajout d'une donnée ouvert. `genre` : file ou waze. */
export const ajoutOuvert = (genre) => mesurer('data_add_opened', { kind: genre })

/** Un fichier de la collectivité lu dans le navigateur, puis enregistré. */
export function fichierAjoute(lecture, reglage, formats) {
  mesurer('data_added', {
    kind: 'file', formats, recipe: lecture.recette?.id || null, feature_count: lecture.features.length, joined_table: Boolean(lecture.rattache),
    nature: reglage.nature, field_count: reglage.champs.length, metric_count: reglage.mesures.length,
  })
}

/** Le flux Waze relié, avec ce qu'il porte en ce moment. */
export const wazeRelie = (alertes, ralentissements, remplace) => mesurer('data_added', { kind: 'waze', alert_count: alertes, jam_count: ralentissements, replaced: remplace })

/** Un ajout qui échoue. `etape` : read (lecture du fichier), save (enregistrement), link (lien Waze refusé). */
export const ajoutEchoue = (genre, etape, formats = null) => mesurer('data_add_failed', { kind: genre, step: etape, ...(formats ? { formats } : {}) })

/** Une donnée de l'espace changée. `action` : enabled, disabled, described, removed. */
export const donneeChangee = (couche, action, reussi) => mesurer('data_changed', { layer_id: couche.id, kind: couche.popup?.source === 'waze' ? 'waze' : 'file', action, succeeded: reussi })

/** Les extensions des fichiers d'un dépôt (geojson, csv, zip…), sans leur nom. */
export const formatsDe = (fichiers) => [...new Set([...fichiers].map((f) => String(f.name).split('.').pop().toLowerCase().slice(0, 8)))].sort()
