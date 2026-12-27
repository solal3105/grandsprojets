import { store } from '../store.js'
import { appeler, base, espace, lignes } from './client.js'

/* Les comptes de l'espace. La base ne rend à chacun que les comptes qu'il a
 * le droit de lire (can_read_profile) et garde seule la règle de qui change
 * les droits de qui (profiles_rights_guard) : ici, on ne fait que l'affichage
 * de l'espace sélectionné. */

// Le champ ville d'un profil arrive en tableau, ou en texte de tableau Postgres ({a,b})
function villesDe(brut) {
  if (Array.isArray(brut)) return brut
  if (typeof brut !== 'string' || !brut) return []
  if (brut.startsWith('{')) return brut.slice(1, -1).split(',').filter(Boolean)
  try { return JSON.parse(brut) } catch { return [] }
}

/**
 * Les comptes de l'espace sélectionné (et ceux qui ont accès à tout), sauf
 * le sien. `last_sign_in_at` vaut null pour un compte jamais connecté, et
 * reste indéfini si cet état ne se lit pas.
 */
export async function getUsers() {
  const c = base(), ville = espace()
  const comptes = await lignes(c.rpc('get_profiles_with_email'))
  const { data: etats, error } = await c.rpc('profils_etat_acces')
  if (error) console.warn('[administration] état des accès indisponible', error)
  const acces = new Map((etats || []).map((e) => [e.id, e.last_sign_in_at]))
  return (comptes || [])
    .map((u) => ({ ...u, ville: villesDe(u.ville) }))
    .filter((u) => u.id !== store.user?.id && (u.ville.includes(ville) || u.ville.includes('global')))
    .map((u) => ({
      id: u.id, email: u.email || `Compte ${u.id.slice(0, 8)}`, role: u.role, ville: u.ville, created_at: u.created_at,
      last_sign_in_at: acces.has(u.id) ? acces.get(u.id) : undefined,
    }))
}

/** Change le rôle d'un compte (admin, invited) ; le message d'un refus vient de la base, prêt à être montré. */
export async function updateUserRole(id, role) {
  const { error } = await base().rpc('set_profile_role', { p_profile: id, p_role: role })
  if (error) throw new Error(error.message)
}

/** Retire à un compte l'accès à l'espace ; il garde ses autres espaces. Le message d'un refus vient de la base. */
export async function removeUserAccess(id) {
  const { error } = await base().rpc('remove_profile_space', { p_profile: id, p_ville: espace() })
  if (error) throw new Error(error.message)
}

/**
 * Invite quelqu'un dans l'espace, ou lui renvoie son invitation : tout se
 * décide dans netlify/functions/invite-user.mjs. Une réponse qui n'est pas 2xx
 * est toujours un échec, rien ne doit dire « invitation envoyée » si
 * l'e-mail n'est pas parti.
 * @returns {Promise<{statut: 'invite'|'relance'|'ajoute'|'deja-membre', email: string, role: string, roleDemande?: string}>}
 */
export async function inviteUser(email, role) {
  let resultat
  try {
    resultat = await appeler('/api/invite-user', { email, ville: espace(), role })
  } catch (e) {
    if (e.detail) console.error('[administration] invitation', e.detail)
    // La fonction écrit ses refus en phrases entières ; une coupure ou un délai se dit après ce qu'on en sait
    throw e.serveur ? e : new Error(`L'invitation n'a pas été confirmée : ${e.message}.`, { cause: e })
  }
  if (!resultat?.statut) throw new Error('L\'invitation n\'a pas été confirmée : le serveur a répondu sans dire si l\'e-mail est parti. Regardez la liste des utilisateurs avant de réessayer.')
  return resultat
}
