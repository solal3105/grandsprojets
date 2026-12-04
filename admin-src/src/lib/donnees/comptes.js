import { store } from '../store.js'
import { base, espace, lignes } from './client.js'

/* Les comptes de l'espace. La base ne rend à chacun que les comptes qu'il a
 * le droit de lire (can_read_profile) et garde seule la règle de qui change
 * le rôle de qui (profiles_rights_guard) : ici, on ne fait que l'affichage de
 * l'espace sélectionné. */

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

/**
 * Invite quelqu'un dans l'espace, ou lui renvoie son invitation : tout se
 * décide dans supabase/functions/invite-user. Une réponse qui n'est pas 2xx
 * est toujours un échec, rien ne doit dire « invitation envoyée » si
 * l'e-mail n'est pas parti.
 * @returns {Promise<{statut: 'invite'|'relance'|'ajoute'|'deja-membre', email: string, role: string, roleDemande?: string}>}
 */
export async function inviteUser(email, role) {
  const { data, error } = await base().functions.invoke('invite-user', {
    body: { email, ville: espace(), role, redirectUrl: location.origin },
  })
  if (error || !data?.statut) {
    // Une réponse en erreur garde son corps : le message de la fonction s'y lit
    const corps = await error?.context?.json?.().catch(() => null)
    if (corps?.detail) console.error('[administration] invitation', corps.detail)
    const statut = error?.context?.status
    throw new Error(corps?.error || `L'invitation a échoué${statut ? ` (erreur ${statut})` : ''}. Rien n'a été envoyé.`)
  }
  return data
}
