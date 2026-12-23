import { base, espace, jeton, lignes, supprimees } from './client.js'
import { ilikeAny } from '../securite.js'

/* Le module Signalement : les signalements de l'espace, leurs catégories,
 * leurs statuts et leurs réglages. Les lectures passent sous les règles de la
 * base (réservées à l'équipe de l'espace) ; un signalement ne change que par
 * la fonction serveur /api/participer/update, qui revérifie le rôle et envoie
 * l'événement et le message dans le même appel. */

/* Colonnes d'un signalement servies au navigateur, jamais `*` : l'adresse
 * e-mail, l'empreinte de l'origine et les jetons ne quittent pas le serveur
 * (des privilèges par colonne le garantissent aussi en base). */
const COLONNES = 'id,ville,reference,category_key,statut_key,description,photo_path,photo_url,lat,lng,adresse,'
  + 'email_confirmed,published,doublon_de,created_at,updated_at,confirmed_at,closed_at,anonymized_at'
const COLONNES_APERCU = 'id,reference,category_key,statut_key,lat,lng,adresse,published,created_at,closed_at'

// Un dépôt non confirmé par e-mail n'existe pour personne
const confirmes = (colonnes, options) => base().from('participer_signalements').select(colonnes, options).eq('ville', espace()).eq('email_confirmed', true)

/**
 * La file : { rows, total }. Lève en cas d'erreur : sous les privilèges par
 * colonne, une erreur de droits ressemblerait sinon à une file vide.
 */
export async function listParticiperSignalements({ statutKeys = null, categoryKeys = null, page = 1, pageSize = 20, search = '' } = {}) {
  let q = confirmes(COLONNES, { count: 'exact' }).order('created_at', { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1)
  if (statutKeys?.length) q = q.in('statut_key', statutKeys)
  if (categoryKeys?.length) q = q.in('category_key', categoryKeys)
  // Le texte saisi devient un motif, jamais de la grammaire de filtre
  const recherche = ilikeAny(['reference', 'description', 'adresse'], search)
  if (recherche) q = q.or(recherche)
  const { data, error, count } = await q
  if (error) throw error
  return { rows: data || [], total: count || 0 }
}

export const getParticiperSignalement = (id) => lignes(confirmes(COLONNES).eq('id', id).maybeSingle())

/**
 * Tous les signalements de l'espace sans leur texte, pour la carte et les
 * chiffres de la file : lus par pages de 1 000 (la base plafonne chaque
 * réponse, en silence), tous, sans quoi les chiffres d'un grand espace
 * seraient faux. L'identifiant départage deux dépôts de la même seconde : une
 * page ne reprend ni ne saute jamais un signalement de la précédente.
 */
export async function getParticiperApercu() {
  const tous = []
  for (let debut = 0; ; debut += 1000) {
    const page = await lignes(confirmes(COLONNES_APERCU).order('created_at', { ascending: false }).order('id').range(debut, debut + 999))
    tous.push(...page)
    if (page.length < 1000) return tous
  }
}

/** L'historique d'un signalement, tous événements compris. */
export async function getParticiperEvents(id) {
  const { data, error } = await base().from('participer_events')
    .select('id,signalement_id,ville,type,old_statut,new_statut,message_public,author,created_at').eq('signalement_id', id).order('created_at')
  if (error) console.warn('[administration] historique du signalement', error)
  return data || []
}

/* ── Catégories et statuts ── */

const parOrdre = (table) => base().from(table).select('*').eq('ville', espace()).order('sort_order')

export async function getParticiperCategories() {
  const { data, error } = await parOrdre('participer_categories')
  if (error) console.warn('[administration] catégories de signalement', error)
  return data || []
}

/** Crée une catégorie, ou la change quand elle a un `id`. Sans icône ni couleur, la base pose les siennes. */
export function upsertParticiperCategory(cat) {
  const champs = { label: cat.label, help_text: cat.help_text ?? null, sort_order: cat.sort_order ?? 0, enabled: cat.enabled ?? true }
  if (cat.icon_class) champs.icon_class = cat.icon_class
  if (cat.color) champs.color = cat.color
  const table = base().from('participer_categories')
  const q = cat.id ? table.update(champs).eq('id', cat.id).eq('ville', espace()) : table.insert({ ...champs, ville: espace(), category_key: cat.category_key })
  return lignes(q.select().single())
}

export const deleteParticiperCategory = (id) => supprimees(base().from('participer_categories').delete().eq('id', id).eq('ville', espace()).select('id'))

export async function getParticiperStatuts() {
  const { data, error } = await parOrdre('participer_statuts')
  if (error) console.warn('[administration] statuts de signalement', error)
  return data || []
}

/** Change l'affichage d'un statut (libellé, couleur, ordre, message) ; sa clé ne change jamais. */
export function updateParticiperStatut(id, patch) {
  const champs = Object.fromEntries(['label', 'color', 'sort_order', 'notify'].filter((k) => patch[k] !== undefined).map((k) => [k, patch[k]]))
  return lignes(base().from('participer_statuts').update(champs).eq('id', id).eq('ville', espace()).select().single())
}

/* ── Réglages ── */

/** Lève en cas d'échec : un espace sans réglages (null) et une lecture impossible ne se confondent pas, sinon les valeurs par défaut écraseraient les vraies. */
export const getParticiperSettings = () => lignes(base().from('participer_settings').select('*').eq('ville', espace()).maybeSingle())

export const saveParticiperSettings = (patch) =>
  lignes(base().from('participer_settings').upsert({ ...patch, ville: espace() }, { onConflict: 'ville' }).select().single())

/** Pose les statuts, catégories et réglages de départ de l'espace (sans rien écraser). */
export const seedParticiper = () => lignes(base().rpc('participer_seed_ville', { p_ville: espace() }))

/** Change un signalement par la fonction serveur : { action, id, ...paramètres de l'action }. */
export async function participerAction(action, id, extra = {}) {
  const r = await fetch('/api/participer/update', {
    method: 'POST',
    headers: { Authorization: `Bearer ${jeton()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, id, ville: espace(), ...extra }),
  })
  const corps = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(corps.error || `Le serveur a répondu ${r.status}.`)
  if (action === 'publish') window.OPAnalytics?.capture('participer_published', {})
  if (action === 'set_statut') window.OPAnalytics?.capture('participer_status_changed', { statut: extra.statut_key || null })
  return corps
}
