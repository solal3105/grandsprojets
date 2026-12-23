import { reactive } from 'vue'
import { supabase } from './session.js'

/* Le compte connecté et l'espace sur lequel il travaille. L'état est réactif :
 * un composant qui lit `store.city` ou `store.isAdmin` (gabarit, computed,
 * watch) suit l'espace et le compte sans s'abonner. L'espace est celui de
 * l'onglet, qui le retrouve en se rechargeant même si un autre onglet en a
 * choisi un autre ; un nouvel onglet reprend le dernier espace choisi. Deux
 * compteurs disent aux lecteurs de relire : la liste des espaces (une ville
 * créée ou supprimée) et la marque de l'espace (son nom ou son logo changés
 * par la page Structure). */
const CLE_ESPACE = 'adm-selected-city'

const etat = reactive({ session: null, profil: null, ville: null, versionEspaces: 0, versionMarque: 0 })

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
 * Ouvre la session de l'administration : le compte, son profil et l'espace de
 * départ (celui gardé s'il s'ouvre encore pour ce compte, sinon le premier du
 * compte). Rend false, après avoir envoyé la personne vers la connexion, s'il
 * n'y a pas de session ; lève si le profil ne se lit pas : sans lui, les
 * droits du compte ne sont pas connus.
 */
export async function ouvrirSession() {
  const { data } = await supabase.auth.getSession()
  etat.session = data?.session ?? null
  if (!etat.session?.user) {
    window.location.href = '/login/?redirect=/admin/'
    return false
  }

  const { data: profil, error } = await supabase
    .from('profiles')
    .select('role, ville')
    .eq('id', etat.session.user.id)
    .single()
  if (error) {
    console.error('[administration] profil illisible', error)
    throw new Error('Votre compte n\'a pas pu être lu. Réessayez dans un instant.')
  }
  etat.profil = profil

  // Retrouver l'espace gardé n'est pas un nouveau choix : le dernier espace
  // choisi, celui que reprend un nouvel onglet, ne change pas. Un espace gardé
  // que la base ne peut pas vérifier reste celui de l'onglet.
  const garde = espaceGarde()
  const siennes = store.villes.filter((v) => v !== 'global')
  if (garde && await espaceOuvrable(garde).catch(() => true)) {
    etat.ville = garde
    garderPourLOnglet(garde)
  } else if (siennes.length) store.setCity(siennes[0])

  // Une session perdue (déconnexion dans un autre onglet) ramène à la connexion
  supabase.auth.onAuthStateChange((_evenement, session) => {
    etat.session = session
    if (!session?.user) window.location.href = '/login/?redirect=/admin/'
  })
  return true
}

/** Ferme la session et ramène à la page de connexion. */
export async function fermerSession() {
  try {
    await supabase.auth.signOut()
  } catch (e) { console.warn('[administration] déconnexion', e) }
  // Poste partagé : sans ce reset, la session suivante serait attribuée au compte qui vient de se déconnecter
  window.OPAnalytics?.reset()
  window.location.href = '/login/'
}
