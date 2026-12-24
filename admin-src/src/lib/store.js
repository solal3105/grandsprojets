import { reactive } from 'vue'
import { saisieEnCours } from './garde.js'
import { isValidCityCode } from './securite.js'
import { fermerSession, supabase } from './session.js'

/* Le compte connecté et l'espace sur lequel il travaille. L'état est réactif :
 * un composant qui lit `store.city` ou `store.isAdmin` (gabarit, computed,
 * watch) suit l'espace et le compte sans s'abonner. L'espace est celui de
 * l'onglet, qui le retrouve en se rechargeant même si un autre onglet en a
 * choisi un autre ; un nouvel onglet reprend le dernier espace choisi. Deux
 * compteurs disent aux lecteurs de relire : la liste des espaces (une ville
 * créée ou supprimée) et la marque de l'espace (son nom ou son logo changés
 * par la page Structure). */
const CLE_ESPACE = 'adm-selected-city'

const etat = reactive({ session: null, profil: null, ville: null, versionEspaces: 0, versionMarque: 0, sessionPerdue: false })

function garderPourLOnglet(code) {
  try { sessionStorage.setItem(CLE_ESPACE, code) } catch { /* l'onglet garde son espace jusqu'à sa fermeture */ }
}

function espaceGarde() {
  try { return sessionStorage.getItem(CLE_ESPACE) || localStorage.getItem(CLE_ESPACE) } catch { return null }
}

export const store = {
  get session() { return etat.session },
  get user() { return etat.session?.user ?? null },
  get role() { return etat.profil?.role ?? '' },
  get isAdmin() { return etat.profil?.role === 'admin' },
  get isInvited() { return etat.profil?.role === 'invited' },
  get villes() { return Array.isArray(etat.profil?.ville) ? etat.profil.ville : [] },
  get isGlobalAdmin() { return store.isAdmin && store.villes.includes('global') },
  get city() { return etat.ville },
  get versionEspaces() { return etat.versionEspaces },
  get versionMarque() { return etat.versionMarque },
  /** La session s'est fermée pendant qu'un formulaire avait des changements : la page reste, le cadre le dit. */
  get sessionPerdue() { return etat.sessionPerdue },
  /** Le jeton de la session est encore valable : une requête partie sans lui est anonyme, la base l'écarte. */
  get sessionValable() { return Boolean(etat.session?.access_token) && (etat.session.expires_at ?? Infinity) * 1000 > Date.now() },

  setCity(code) {
    if (!code || etat.ville === code) return
    etat.ville = code
    garderPourLOnglet(code)
    try { localStorage.setItem(CLE_ESPACE, code) } catch { /* le choix vaut pour la visite */ }
  },

  /** Une ville a été créée ou supprimée : la liste des espaces se relit. */
  espacesChanges() { etat.versionEspaces++ },

  /** Le nom ou le logo de l'espace a changé : sa marque se relit. */
  marqueChangee() { etat.versionMarque++ },
}

/**
 * L'espace s'ouvre pour ce compte : un des siens, ou pour un super
 * administrateur un espace qui existe (une ville supprimée ne se rouvre pas).
 * Lève si la base ne répond pas.
 */
export async function espaceOuvrable(ville) {
  if (!ville || ville === 'global') return false
  if (!store.isGlobalAdmin) return store.villes.includes(ville)
  const { data, error } = await supabase.from('city_branding').select('ville').eq('ville', ville).maybeSingle()
  if (error) throw error
  return !!data
}

/**
 * La page de connexion, qui ramène ensuite à `retour` (par défaut la page
 * ouverte, son chemin et sa requête). `raison` dit pourquoi on y va, pour que
 * la page le dise : `session` (la session s'est fermée).
 */
export function adresseDeConnexion(raison, retour = `${window.location.pathname}${window.location.search}${window.location.hash}`) {
  const p = new URLSearchParams({ redirect: retour })
  if (raison) p.set('raison', raison)
  return `/login/?${p}`
}

// L'espace qu'un lien demande (l'avis d'un nouveau signalement), lu avant le routeur, qui le retire ensuite de l'adresse
function espaceDuLien() {
  const ville = new URLSearchParams(window.location.search).get('espace')
  return ville && isValidCityCode(ville) ? ville : null
}

let depart = false

/**
 * La session suivie pendant le travail. Fermée ailleurs (un autre onglet, un
 * autre appareil, un renouvellement refusé) : sans changement à enregistrer,
 * la connexion, qui ramènera à la page ; avec, la page reste, et le cadre dit
 * de se reconnecter dans un autre onglet (supabase-js fait passer la session
 * d'un onglet à l'autre). Rouverte pour un autre compte, la page se recharge :
 * ses droits et ses données sont ceux de l'autre compte.
 */
function suivreLaSession() {
  const compte = etat.session.user.id
  supabase.auth.onAuthStateChange((_evenement, session) => {
    etat.session = session
    if (session?.user) {
      if (session.user.id !== compte) window.location.reload()
      etat.sessionPerdue = false
      return
    }
    if (depart) return
    if (saisieEnCours()) etat.sessionPerdue = true
    else window.location.replace(adresseDeConnexion('session'))
  })
}

/**
 * Ouvre la session de l'administration : le compte, son profil et l'espace de
 * départ (celui que demande le lien s'il s'ouvre pour ce compte, sinon celui
 * gardé, sinon le premier du compte). Rend false, après avoir envoyé la
 * personne vers la connexion, s'il n'y a pas de session ; lève si le profil
 * ne se lit pas : sans lui, les droits du compte ne sont pas connus.
 */
export async function ouvrirSession() {
  const { data } = await supabase.auth.getSession()
  etat.session = data?.session ?? null
  if (!etat.session?.user) {
    window.location.href = adresseDeConnexion()
    return false
  }

  const { data: profil, error } = await supabase
    .from('profiles')
    .select('role, ville')
    .eq('id', etat.session.user.id)
    .single()
  if (error) {
    console.error('[administration] profil illisible', error)
    throw new Error('Votre compte n\'a pas pu être lu. Réessayez dans un instant ; si cela continue, déconnectez-vous puis reconnectez-vous.')
  }
  etat.profil = profil

  // Retrouver l'espace gardé n'est pas un nouveau choix : le dernier espace
  // choisi, celui que reprend un nouvel onglet, ne change pas. Un espace gardé
  // que la base ne peut pas vérifier reste celui de l'onglet. L'espace d'un
  // lien, lui, est choisi.
  const demande = espaceDuLien()
  const garde = espaceGarde()
  const siennes = store.villes.filter((v) => v !== 'global')
  if (demande && await espaceOuvrable(demande).catch(() => false)) store.setCity(demande)
  else if (garde && await espaceOuvrable(garde).catch(() => true)) {
    etat.ville = garde
    garderPourLOnglet(garde)
  } else if (siennes.length) store.setCity(siennes[0])

  suivreLaSession()
  return true
}

/** Se déconnecter depuis le menu du compte : la session quitte l'appareil, puis la connexion le dit. */
export async function seDeconnecter() {
  depart = true
  window.location.href = (await fermerSession()) ? '/login/' : '/login/?raison=appareil'
}
