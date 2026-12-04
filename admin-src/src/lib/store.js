import { reactive } from 'vue'

/* Le compte connecté et l'espace sur lequel il travaille. L'état est réactif :
 * un composant qui lit `store.city` ou `store.isAdmin` (gabarit, computed,
 * watch) suit l'espace et le compte sans s'abonner. Le choix de l'espace est
 * gardé d'une visite à l'autre. Deux compteurs disent aux lecteurs de
 * relire : la liste des espaces (une ville créée ou supprimée) et la marque
 * de l'espace (son nom ou son logo changés par la page Structure). */
const CLE_ESPACE = 'adm-selected-city'

const etat = reactive({ session: null, profil: null, ville: null, versionEspaces: 0, versionMarque: 0 })

function garderEspace(code) {
  try { localStorage.setItem(CLE_ESPACE, code) } catch { /* le choix vaut pour la visite */ }
}

function espaceGarde() {
  try { return localStorage.getItem(CLE_ESPACE) } catch { return null }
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
    garderEspace(code)
  },

  /** Une ville a été créée ou supprimée : la liste des espaces se relit. */
  espacesChanges() { etat.versionEspaces++ },

  /** Le nom ou le logo de l'espace a changé : sa marque se relit. */
  marqueChangee() { etat.versionMarque++ },
}

/**
 * Ouvre la session de l'administration : le compte, son profil et l'espace de
 * départ (celui gardé s'il est encore permis, sinon le premier du compte).
 * Rend false, après avoir envoyé la personne vers la connexion, s'il n'y a
 * pas de session.
 */
export async function ouvrirSession() {
  const auth = window.AuthModule
  if (!auth) throw new Error('Le module de connexion ne s\'est pas chargé.')

  const { data } = await auth.getSession()
  etat.session = data?.session ?? null
  if (!etat.session?.user) {
    window.location.href = '/login/?redirect=/admin/'
    return false
  }

  const { data: profil, error } = await auth.getClient()
    .from('profiles')
    .select('role, ville')
    .eq('id', etat.session.user.id)
    .single()
  if (error) console.error('[administration] profil illisible', error)
  etat.profil = error ? { role: 'invited', ville: [] } : profil

  const garde = espaceGarde()
  const siennes = store.villes.filter((v) => v !== 'global')
  if (garde && (store.isGlobalAdmin || siennes.includes(garde))) etat.ville = garde
  else if (siennes.length) store.setCity(siennes[0])

  // Une session perdue (déconnexion dans un autre onglet) ramène à la connexion
  auth.onAuthStateChange((_evenement, session) => {
    etat.session = session
    if (!session?.user) window.location.href = '/login/?redirect=/admin/'
  })
  return true
}

/** Ferme la session et ramène à la page de connexion. */
export async function fermerSession() {
  try {
    await window.AuthModule?.getClient()?.auth.signOut()
  } catch (e) { console.warn('[administration] déconnexion', e) }
  // Poste partagé : sans ce reset, la session suivante serait attribuée au compte qui vient de se déconnecter
  window.OPAnalytics?.reset()
  window.location.href = '/login/'
}
