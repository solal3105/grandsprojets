import { store } from '../store.js'
import { base, espace, jeton, lignes } from './client.js'

/* Diagnostic terrain : les données que la collectivité ajoute pour
 * l'assistant (diagnostic_layers et leurs fichiers, dans le compartiment
 * privé `diagnostic` que seuls les administrateurs de l'espace lisent), les
 * dossiers de zone de l'ancien outil, les questions posées, et le relais de
 * l'assistant (netlify/functions/assistant-diagnostic.mjs). */

/**
 * Ajoute une couche. Un import fixe son espace quand il commence (`ville`) :
 * si l'administrateur change d'espace pendant la lecture d'un fichier, la
 * couche est enregistrée là où il l'a demandée.
 */
export const addDiagnosticLayer = (couche, ville = espace()) => lignes(base().from('diagnostic_layers').insert({
  ville,
  label: couche.label,
  group_label: couche.group_label ?? '',
  source_type: couche.source_type || 'storage',
  source_ref: couche.source_ref,
  style: couche.style || {},
  popup: couche.popup || {},
  ai_context: couche.ai_context ?? '',
  enabled: true,
  sort_order: couche.sort_order ?? 0,
  created_by: store.user?.id || null,
}).select().single())

/** Change le nom, la description pour l'assistant ou l'état d'une couche ; le reste ne bouge pas. */
export function updateDiagnosticLayer(id, champs) {
  const maj = Object.fromEntries(['label', 'ai_context', 'enabled'].filter((k) => champs[k] !== undefined).map((k) => [k, champs[k]]))
  return lignes(base().from('diagnostic_layers').update({ ...maj, updated_at: new Date().toISOString() }).eq('id', id).eq('ville', espace()).select().single())
}

/**
 * Le fichier déposé par une couche, d'après sa référence : le compartiment
 * privé (« storage:diagnostic/<ville>/<fichier> »), ou pour une couche plus
 * ancienne l'adresse publique …/uploads/diagnostic/<ville>/<fichier>. null
 * s'il ne s'agit pas d'un fichier déposé pour cet espace.
 */
function fichierDeCouche(ville, ref, adresseBase = base().supabaseUrl) {
  const s = String(ref || '')
  let m = s.match(/^storage:diagnostic\/([a-z0-9-]+)\/([A-Za-z0-9._-]+)$/i)
  if (m) return m[1] === ville ? { compartiment: 'diagnostic', chemin: `${m[1]}/${m[2]}` } : null
  m = s.match(/^(.+)\/storage\/v1\/object\/public\/uploads\/diagnostic\/([a-z0-9-]+)\/([A-Za-z0-9._-]+)$/i)
  if (m && m[1] === adresseBase && m[2] === ville) return { compartiment: 'uploads', chemin: `diagnostic/${m[2]}/${m[3]}` }
  return null
}

/**
 * Retire une couche, puis le fichier qu'elle avait déposé. Le retrait de la
 * couche ne dépend pas de celui du fichier : rend false quand un fichier est
 * resté en place (signalé dans la console), true sinon.
 */
export async function deleteDiagnosticLayer(id) {
  const c = base(), ville = espace()
  const [couche] = await lignes(c.from('diagnostic_layers').delete().eq('id', id).eq('ville', ville).select('source_type, source_ref'))
  if (!couche) throw new Error('la base n\'a retiré aucune couche, vérifiez vos droits sur cet espace')
  const fichier = couche.source_type === 'storage' ? fichierDeCouche(ville, couche.source_ref) : null
  if (!fichier) return true
  const { data, error } = await c.storage.from(fichier.compartiment).remove([fichier.chemin])
  const retire = !error && data?.length > 0
  if (!retire) console.warn('[administration] fichier de couche resté en place', fichier, error || '')
  return retire
}

/** Arrondit les coordonnées à 6 décimales (~10 cm) : un tracé de SIG en porte souvent 12 pour rien. */
function compacter(geojson) {
  const arrondi = (n) => (typeof n === 'number' ? Math.round(n * 1e6) / 1e6 : n)
  const parcourir = (c) => (Array.isArray(c) ? (typeof c[0] === 'number' ? c.map(arrondi) : c.map(parcourir)) : c)
  return { ...geojson, features: (geojson.features || []).map((f) => (f?.geometry?.coordinates ? { ...f, geometry: { ...f.geometry, coordinates: parcourir(f.geometry.coordinates) } } : f)) }
}

const POIDS_MAX = 45 * 1024 * 1024

/**
 * Dépose une couche dans le compartiment privé, compressée (gzip du
 * navigateur : 100 Mo en pèsent 10 à 15, sous le plafond par fichier, et le
 * moteur la décompresse). Rend sa référence « storage:diagnostic/<ville>/<fichier> »,
 * que le relais signe pour le moteur.
 */
export async function uploadDiagnosticGeoJSON(geojson, ville = espace()) {
  let fichier = new Blob([JSON.stringify(compacter(geojson))], { type: 'application/geo+json' })
  let ext = 'geojson', type = 'application/geo+json'
  if (typeof CompressionStream === 'function') {
    fichier = await new Response(fichier.stream().pipeThrough(new CompressionStream('gzip'))).blob()
    ext = 'geojson.gz'
    type = 'application/gzip'
  }
  if (fichier.size > POIDS_MAX) {
    throw Object.assign(new Error(`Ce fichier reste trop volumineux pour être enregistré (${Math.round(fichier.size / 1048576)} Mo compressés). Gardez moins de champs, une seule année ou un territoire plus petit.`), { lisible: true })
  }
  const chemin = `${ville}/${crypto.randomUUID()}.${ext}`
  const { error } = await base().storage.from('diagnostic').upload(chemin, fichier, { contentType: type, upsert: false })
  if (error) throw error
  return `storage:diagnostic/${chemin}`
}

/* ── Les dossiers de zone de l'ancien outil, en lecture seule ── */

export async function getDiagnosticReports(limit = 30) {
  const { data, error } = await base().from('diagnostic_reports').select('id,ville,title,zone,stats,point_count,created_at')
    .eq('ville', espace()).order('created_at', { ascending: false }).limit(limit)
  if (error) console.warn('[administration] dossiers de zone', error)
  return data || []
}

/** Un dossier entier, figures comprises. */
export function getDiagnosticReport(id) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Adresse de dossier invalide.')
  return lignes(base().from('diagnostic_reports').select('*').eq('ville', espace()).eq('id', id).maybeSingle())
}

/** Une image de carte d'un dossier (« <ville>/figures/<empreinte>.jpg »), lue avec la session. */
export async function downloadDiagnosticFigure(chemin) {
  if (!String(chemin || '').startsWith(`${espace()}/figures/`)) throw new Error('Emplacement d\'image invalide')
  const { data, error } = await base().storage.from('diagnostic').download(chemin)
  if (error || !data) throw error || new Error('Image introuvable')
  return data
}

/**
 * Les questions posées dans l'espace, communes à ses administrateurs.
 * `conversation` limite la liste aux tours d'une conversation, dans l'ordre.
 */
export function getDiagnosticQuestions({ conversation = null, limit = 60 } = {}) {
  const q = base().from('diagnostic_questions').select('id, conversation_id, tour, question, status, zone, created_at, finished_at, user_id').eq('ville', espace())
  return lignes(conversation ? q.eq('conversation_id', conversation).order('tour') : q.order('created_at', { ascending: false }).limit(limit))
}

/* ── Le relais de l'assistant ── */

/**
 * Appelle le relais avec la session du compte. Rend le corps JSON, ou lève
 * une erreur au message lisible ; `statut` porte le code HTTP (429 : la
 * journée de l'espace est épuisée, 409 : territoire pas encore prêt).
 */
async function relais(route, { method = 'GET', params = {}, body, signal } = {}) {
  const ville = espace()
  const init = { method, headers: { Authorization: `Bearer ${jeton()}` }, signal, cache: 'no-store' }
  if (body) {
    init.headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify({ ville, ...body })
  }
  let r
  try {
    r = await fetch(`/api/diagnostic/${route}?${new URLSearchParams({ ville, ...params })}`, init)
  } catch (e) {
    if (e.name === 'AbortError') throw e
    throw Object.assign(new Error(e.name === 'TimeoutError' ? 'Le serveur a mis trop de temps à répondre. Réessayez dans quelques instants.' : 'Nous ne joignons pas le serveur. Vérifiez la connexion, puis réessayez.'), { statut: 0 })
  }
  if (r.status === 204) return null
  const data = await r.json().catch(() => null)
  if (!r.ok) throw Object.assign(new Error(data?.error || `Le serveur a répondu ${r.status}.`), { statut: r.status })
  return data
}

/** Le territoire de l'assistant qui couvre l'espace, ce qu'il lit, et les données de l'espace ({ territoire, espace }). */
export const getDiagnosticTerritory = () => relais('territoire')
/** Aperçu des données du territoire pour la carte d'accueil (voir ecrans/diagnostic/lib/apercu.js). */
export const getDiagnosticOverview = () => relais('apercu')
/** Contours des communes du territoire (FeatureCollection). */
export const getDiagnosticOutline = () => relais('contour')
/** Pose une question : { id, conversation, tour, question, fichiers?, zone_tracee?, place?, note?, web? }. */
export const askDiagnostic = (demande) => relais('question', { method: 'POST', body: demande })
/** Événements d'une réponse à partir du morceau `depuis` : { events, done, next, status, complete? }. */
export const getDiagnosticEvents = (id, depuis, signal) => relais('evenements', { params: { id, depuis }, signal })
export const stopDiagnostic = (id) => relais('arret', { method: 'POST', params: { id } })
/** Demande la carte composée d'une réponse terminée (description de ses couches, voir lib/carte.js). */
export const requestDiagnosticMap = (id, description) => relais('carte', { method: 'POST', body: { id, ...description } })
export const getDiagnosticMap = (id) => relais('carte', { params: { id } })
/** Lance les chiffres d'une zone tracée (sans modèle) : rend { job }, à suivre par getDiagnosticJob. */
export const measureDiagnosticZone = (geometry) => relais('zone', { method: 'POST', body: { geometry } })
/** Charge le territoire dans le moteur avant la première question. */
export const preheatDiagnostic = () => relais('prechauffer', { method: 'POST', body: {} })
export const getDiagnosticJob = (job, depuis = 0) => relais('job', { params: { job, depuis } })
/** Relie le flux Waze for Cities de l'espace (ses deux couches remplacent celles d'un flux relié avant) : { alertes, ralentissements } du moment. */
export const linkWazeFeed = (feed) => relais('waze', { method: 'POST', body: { feed }, signal: AbortSignal.timeout(40000) })
