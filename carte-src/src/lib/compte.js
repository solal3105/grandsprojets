/* La connexion et la déconnexion : ce que disent la fonction du lien
 * (/api/lien-connexion), Supabase et le profil, sans rien d'écran. La session
 * est celle de @admin/session.js, commune à la carte et à l'administration. */
import { client } from '@/lib/donnees/client.js'

/** Une adresse qui a la forme d'une adresse e-mail. */
export const adresseValide = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

/**
 * Demande un lien de connexion. Le lien part de notre fonction, pas de
 * Supabase : il mène à /login/, qui n'ouvre la session qu'au clic
 * (netlify/functions/lib/lien-connexion.mjs).
 * @returns {Promise<'envoye'|'inconnu'|'plafond'|'invalide'|'echec'>}
 */
export async function demanderLien(email) {
  try {
    const r = await fetch('/api/lien-connexion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim() }),
    })
    return (await r.json().catch(() => ({}))).issue || 'echec'
  } catch {
    return 'echec'
  }
}

/** Le lien reçu par e-mail (`?token_hash=…&type=…`), ou rien. */
export function lienRecu(recherche = window.location.search) {
  const p = new URLSearchParams(recherche)
  const jeton = p.get('token_hash')
  const type = p.get('type')
  return jeton && ['invite', 'magiclink'].includes(type) ? { jeton, type } : null
}

/** Échange le jeton du lien contre une session. Seul le clic l'appelle :
 * l'antivirus d'une messagerie visite le lien sans cliquer, il ne le consomme pas. */
export async function confirmerLien({ jeton, type }) {
  try {
    const { error } = await client().auth.verifyOtp({ token_hash: jeton, type })
    return !error
  } catch {
    return false
  }
}

/** L'erreur que Supabase pose dans le fragment au retour d'un lien périmé. */
export function erreurDuRetour(fragment = window.location.hash) {
  if (!fragment) return null
  const p = new URLSearchParams(fragment.replace(/^#/, ''))
  if (!p.get('error')) return null
  return p.get('error_code') === 'otp_expired' ? 'perime' : 'refus'
}

export const suivreSession = (rappel) => client().auth.onAuthStateChange((_, session) => rappel(session?.user ? session : null))

export async function connecterAvecGithub() {
  // Retour sur la page de connexion : c'est elle qui sait où mener la personne
  try {
    const { error } = await client().auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${window.location.origin}/login/`, scopes: 'read:user,user:email' },
    })
    return !error
  } catch {
    return false
  }
}

/**
 * Après la connexion : la carte de la collectivité de la personne (la
 * première si elle en a plusieurs, le menu de l'espace fait le reste), ou
 * l'administration pour un compte sans collectivité (administrateur global).
 * La racine est le site vitrine : on n'y renvoie pas quelqu'un qui vient de
 * se connecter.
 * @returns {Promise<{ adresse: string, ville: string|null }>}
 */
export async function destinationApresConnexion(utilisateur) {
  try {
    const { data } = await client().from('profiles').select('ville').eq('id', utilisateur.id).single()
    const ville = (Array.isArray(data?.ville) ? data.ville : [])
      .map((v) => String(v || '').toLowerCase().trim())
      .find((v) => v && v !== 'global' && /^[a-z0-9-]+$/.test(v))
    if (ville) return { adresse: `/ville/${encodeURIComponent(ville)}/carte`, ville }
  } catch (e) {
    console.error('[connexion] profil illisible, direction l\'administration :', e)
  }
  return { adresse: '/admin/', ville: null }
}

/** Ferme la session. Rend vrai si elle est fermée (ou qu'il n'y en avait pas). */
export async function deconnecter() {
  let error
  try { ({ error } = await client().auth.signOut()) } catch (e) { error = e }
  if (error && error.name !== 'AuthSessionMissingError') return false
  window.OPAnalytics?.reset?.()
  return true
}
