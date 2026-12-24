/* La connexion et la déconnexion : ce que disent la fonction du lien
 * (/api/lien-connexion), Supabase et le profil, sans rien d'écran. La session
 * est celle de @admin/session.js, commune à la carte et à l'administration. */
import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { cheminInterne } from '@admin/securite.js'
import { garder, lire, oublier } from '@admin/stockage.js'
import { client } from '@/lib/donnees/client.js'

/** Une adresse qui a la forme d'une adresse e-mail. */
export const adresseValide = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

// La page demandée attend dans l'onglet le retour de GitHub (connecterAvecGithub)
const RETOUR_GITHUB = 'op-connexion-retour'

/**
 * La page où mener la personne une fois connectée, quand elle venait d'une
 * page qui demande la session (`?redirect=`, posé par l'administration), ou
 * celle qu'elle avait demandée avant de passer par GitHub : un chemin de
 * notre site, sinon rien.
 */
export function retourDemande(recherche = window.location.search) {
  const avantGithub = lire(RETOUR_GITHUB, 'session')
  oublier(RETOUR_GITHUB, 'session')
  return cheminInterne(new URLSearchParams(recherche).get('redirect')) || cheminInterne(avantGithub)
}

/**
 * Demande un lien de connexion. Le lien part de notre fonction, pas de
 * Supabase : il mène à /login/, qui n'ouvre la session qu'au clic
 * (netlify/functions/lib/lien-connexion.mjs). `retour` voyage dans le lien :
 * on l'ouvre souvent ailleurs que dans l'onglet qui l'a demandé.
 * @returns {Promise<'envoye'|'inconnu'|'plafond'|'invalide'|'echec'>}
 */
export async function demanderLien(email, retour = null) {
  try {
    const r = await fetch('/api/lien-connexion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), ...(retour ? { redirect: retour } : {}) }),
    })
    return (await r.json().catch(() => ({}))).issue || 'echec'
  } catch {
    return 'echec'
  }
}

/**
 * Le lien reçu par e-mail (`?type=…&token_hash=…`) : { jeton, type } ;
 * { abime: true } quand le jeton est là sans type qu'on sache ouvrir (une
 * messagerie a coupé l'adresse) ; rien sinon.
 */
export function lienRecu(recherche = window.location.search) {
  const p = new URLSearchParams(recherche)
  const jeton = p.get('token_hash')
  const type = p.get('type')
  if (!jeton) return null
  return ['invite', 'magiclink'].includes(type) ? { jeton, type } : { abime: true }
}

/**
 * Échange le jeton du lien contre une session. Seul le clic l'appelle :
 * l'antivirus d'une messagerie visite le lien sans cliquer, il ne le consomme
 * pas. Rend { issue: 'ouverte', session } avec la session que ce lien a
 * ouverte, { issue: 'refuse' } (le jeton a servi ou a expiré) ou
 * { issue: 'coupure' } (le serveur n'a pas répondu : le jeton n'a peut-être
 * pas été lu, il peut resservir).
 */
export async function confirmerLien({ jeton, type }) {
  try {
    const { data, error } = await client().auth.verifyOtp({ token_hash: jeton, type })
    if (!error && data?.session) return { issue: 'ouverte', session: data.session }
    return { issue: error && isAuthRetryableFetchError(error) ? 'coupure' : 'refuse' }
  } catch {
    return { issue: 'coupure' }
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

/**
 * Part se connecter chez GitHub, qui ramène à /login/ : c'est elle qui sait
 * où mener la personne. L'adresse de retour donnée à Supabase reste celle que
 * ses réglages acceptent ; la page demandée (`retour`) attend dans l'onglet.
 */
export async function connecterAvecGithub(retour = null) {
  if (retour) garder(RETOUR_GITHUB, retour, 'session')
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
 * Après la connexion : la page demandée (`retour`, déjà validé), sinon la
 * carte de la collectivité de la personne (la première si elle en a
 * plusieurs, le menu de l'espace fait le reste), ou l'administration pour un
 * compte sans collectivité (administrateur global). La racine est le site
 * vitrine : on n'y renvoie pas quelqu'un qui vient de se connecter. Rend
 * `adresse: null` quand le profil ne se lit pas : l'administration le dirait
 * aussi, et la connexion y ramènerait en boucle.
 * @returns {Promise<{ adresse: string|null, ville: string|null }>}
 */
export async function destinationApresConnexion(utilisateur, retour = null) {
  if (retour) return { adresse: retour, ville: null }
  const { data, error } = await client().from('profiles').select('ville').eq('id', utilisateur.id).single()
    .then((r) => r, (e) => ({ data: null, error: e }))
  if (error) {
    console.error('[connexion] profil illisible :', error)
    return { adresse: null, ville: null }
  }
  const ville = (Array.isArray(data?.ville) ? data.ville : [])
    .map((v) => String(v || '').toLowerCase().trim())
    .find((v) => v && v !== 'global' && /^[a-z0-9-]+$/.test(v))
  return ville ? { adresse: `/ville/${encodeURIComponent(ville)}/carte`, ville } : { adresse: '/admin/', ville: null }
}
