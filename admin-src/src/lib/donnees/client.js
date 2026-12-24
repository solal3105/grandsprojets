import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { store } from '../store.js'
import { supabase } from '../session.js'
import { isValidCityCode, slugify } from '../securite.js'

/* Ce que toutes les lectures et écritures de l'administration partagent : le
 * client Supabase de la session (session.js, le même que sur la carte),
 * l'espace administré, le dépôt d'un fichier. Les
 * droits ne se décident pas ici : la base les tient (règles par ville,
 * gardes), ce code ne fait que lui demander. */

export const base = () => supabase

/**
 * L'espace administré ; une page sans espace choisi ne lit ni n'écrit rien.
 * Son code entre dans les requêtes et les chemins du stockage : il passe par
 * le validateur partagé (le choix gardé d'une visite à l'autre se modifie).
 */
export function espace() {
  const ville = store.city
  if (!ville) throw new Error('Aucune structure sélectionnée')
  if (!isValidCityCode(ville)) throw new Error(`Code d'espace invalide : ${ville}`)
  return ville
}

/* Un refus ou une panne se dit en une phrase : ce qui s'est passé et quoi
 * faire, sans majuscule au début ni point à la fin, car l'écran la pose après
 * « … n'a pas été enregistré : ». Elle se choisit par le code de la réponse
 * (HTTP, PostgREST, Postgres), jamais par les mots du message, qui sont en
 * anglais. Les gardes de la base écrivent déjà en français et gardent leur
 * message : celles de nos fonctions (classe P0), et celles que l'appel déclare
 * (`gardes`) quand elles lèvent un code que Postgres emploie aussi. */
function phrase(code, statut) {
  if (!statut) return 'le serveur ne répond pas. Vérifiez votre connexion, puis réessayez'
  if (statut === 408) return 'le serveur n\'a pas répondu à temps, et la demande a peut-être abouti. Vérifiez-le avant de réessayer'
  if (statut === 401) return 'votre session a expiré. Reconnectez-vous, puis réessayez'
  if (code === '42501' || statut === 403) return 'votre compte n\'en a pas le droit. Rechargez la page pour voir vos droits à jour'
  if (code === 'PGRST116') return 'ce que vous modifiez a disparu, ou votre compte n\'a plus le droit d\'y toucher. Rechargez la page, puis réessayez'
  if (code === '23505') return 'ce nom ou ce code est déjà pris. Choisissez-en un autre'
  if (statut === 413) return 'le fichier dépasse la taille permise. Choisissez-en un plus léger'
  if (/^2[23]/.test(code)) return 'une des valeurs saisies n\'est pas acceptée. Vérifiez-les, puis réessayez'
  if (statut >= 500) return 'le serveur n\'a pas pu traiter la demande. Réessayez dans quelques instants'
  return `le serveur a refusé la demande (code ${code || statut}). Rechargez la page, puis réessayez`
}

/* Le jeton périmé n'a pas pu être renouvelé, faute de réseau (un téléphone
 * qui sort de veille) : supabase-js garde la session et ne retente qu'une
 * minute plus tard (REFRESH_FAILURE_COOLDOWN_MS d'auth-js). */
const SANS_RENOUVELLEMENT = 'votre session n\'a pas pu être renouvelée, faute de réseau. Vérifiez votre connexion, puis réessayez dans une minute'

/**
 * L'erreur d'une réponse, dite en français ; son code reste lisible par
 * l'écran (23505 : déjà pris). Une requête partie sans session valable
 * (supabase-js prend la clé publique quand il ne peut pas renouveler le
 * jeton) est écartée par les règles de la base : quand le serveur a répondu,
 * son refus est celui de la session (fermée, ou pas renouvelée), pas des
 * droits du compte.
 */
function refus(erreur, statut, gardes = []) {
  const code = String(erreur?.code || '')
  const francais = code.startsWith('P0') || gardes.includes(code)
  const sansSession = Boolean(statut) && !store.sessionValable
  const texte = francais ? erreur.message : sansSession ? (store.session ? SANS_RENOUVELLEMENT : phrase(code, 401)) : phrase(code, statut)
  return Object.assign(new Error(texte, { cause: erreur }), { code })
}

/** Rend la réponse entière (ses lignes et leur décompte), ou lève son erreur dite en français. */
export async function reponse(requete, { gardes } = {}) {
  const r = await requete
  if (r.error) throw refus(r.error, r.status, gardes)
  return r
}

/** Rend les lignes d'une réponse, ou lève son erreur dite en français. */
export const lignes = async (requete, options) => (await reponse(requete, options)).data

/**
 * Supprime et rend les lignes retirées : la requête demande leur retour
 * (`.select(…)`). Une ligne que les règles de la base écartent ne lève rien ;
 * aucune ligne retirée est donc un refus, jamais un succès.
 */
export async function supprimees(requete) {
  const retirees = await lignes(requete)
  if (!retirees?.length) throw new Error('votre compte n\'en a pas le droit, ou la suppression était déjà faite. Rechargez la page pour voir ce qui reste')
  return retirees
}

/**
 * Le jeton de la session, pour les fonctions serveur qui revérifient le
 * compte. Demandé à supabase-js, qui renouvelle d'abord un jeton périmé (un
 * téléphone sorti de veille) : celui gardé en mémoire peut l'être.
 */
export async function jeton() {
  const { data, error } = await base().auth.getSession()
  const t = data?.session?.access_token
  if (!t) throw new Error(isAuthRetryableFetchError(error) ? SANS_RENOUVELLEMENT : phrase('', 401))
  return t
}

/* Netlify arrête une fonction synchrone au bout de 60 secondes (« Synchronous
 * execution limit », docs.netlify.com/build/functions/configuration, relevé
 * le 24/12/2026, non réglable) : passé ce délai et le temps du trajet, aucune
 * réponse ne peut plus venir. */
const DELAI_FONCTION = 65_000

/**
 * Appelle une fonction serveur de l'administration (/api/…) avec la session
 * du compte, et rend son corps JSON. Une coupure, un délai dépassé, une
 * session expirée ou une réponse sans message se disent par `phrase` ; un
 * refus de nos fonctions garde le sien, déjà écrit en français (`serveur`
 * le dit à l'écran). Le code HTTP reste lisible (`statut`).
 */
export async function appeler(chemin, corps) {
  const t = await jeton()
  let r
  try {
    r = await fetch(chemin, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
      signal: AbortSignal.timeout(DELAI_FONCTION),
    })
  } catch (e) {
    throw Object.assign(new Error(phrase('', e?.name === 'TimeoutError' ? 408 : 0), { cause: e }), { statut: 0 })
  }
  const donnees = await r.json().catch(() => null)
  if (r.ok) return donnees
  const serveur = r.status !== 401 && typeof donnees?.error === 'string'
  throw Object.assign(new Error(serveur ? donnees.error : phrase('', r.status)), { statut: r.status, serveur, detail: donnees?.detail })
}

/** Un nom de fichier lisible tiré d'un nom saisi : la même règle que la colonne `slug` de la base. */
export const slug = (texte) => slugify(texte)

/** Dépose un fichier dans un compartiment public et rend son adresse. */
export async function deposer(compartiment, chemin, contenu, contentType) {
  const stockage = base().storage.from(compartiment)
  const { error } = await stockage.upload(chemin, contenu, { upsert: false, contentType })
  // Le stockage met le statut de son refus dans sa réponse (« 403 » sous un HTTP 400) ; une coupure n'en a aucun
  if (error) throw refus(error, Number(error.statusCode) || error.status)
  return stockage.getPublicUrl(chemin).data.publicUrl
}

/** Le chemin, dans un compartiment, d'une de ses adresses publiques ; null pour une adresse d'ailleurs. */
export function cheminDans(compartiment, adresse) {
  const marque = `/object/public/${compartiment}/`
  const i = String(adresse || '').indexOf(marque)
  return i === -1 ? null : adresse.slice(i + marque.length)
}

/** Le chemin, dans le compartiment `uploads`, d'une de ses adresses publiques. */
export const cheminDepose = (adresse) => cheminDans('uploads', adresse)

/** Pour un écran qui traite le refus sur place : { data, error } au lieu d'une erreur levée. */
export const resultat = (promesse) => promesse.then((data) => ({ data, error: null }), (error) => ({ data: null, error }))
