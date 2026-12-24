/* SSO Phaos : quand la carte tourne dans le cadre de Phaos, celui-ci lui envoie
 * le jeton Azure B2C de la personne par postMessage, que la carte échange
 * contre une session Supabase (/api/auth/token). Elle ne l'attend pas : elle
 * s'affiche tout de suite et suit la session quand elle arrive. Hors cadre,
 * rien ne s'écoute. Doc complète : phaos-integration.md à la racine. */
import { supabase } from '@admin/session.js'

// Le garde-fou du SSO : un message venu d'une autre origine est ignoré.
// Ne jamais élargir sans validation (les origines https sont aussi celles de frame-ancestors, essai 0.58.1).
export const PHAOS_ORIGINS = [
  'https://phaos.groupe-helios.com', // production
  'https://phaos-qa.groupe-helios.com', // recette
  'http://localhost:3001', // netlify dev et essais
  'http://localhost:8888', // netlify dev, port par défaut
]

// L'origine de Phaos, retenue au premier jeton reçu d'elle
let originePhaos = null

/** Vrai une fois qu'un jeton est arrivé d'une origine de PHAOS_ORIGINS : le cadre est bien Phaos. */
export const estDansPhaos = () => originePhaos !== null

// Dans un cadre, et pas celui d'un site connu pour ne pas être Phaos (un referrer vide, Phaos peut le masquer, ne l'exclut pas)
function dansUnCadreDePhaos() {
  if (window.self === window.top) return false
  try {
    const origine = document.referrer ? new URL(document.referrer).origin : ''
    return !origine || PHAOS_ORIGINS.includes(origine)
  } catch {
    return true
  }
}

/* Dans le cadre d'une page de notre propre site (l'écran du stand, la vitrine), qui règle elle-même ce que
 * font les gestes. Le navigateur ne laisse lire l'adresse de la page hôte qu'à une page de même origine : celle
 * d'une commune ou de Phaos lève, et le referrer, qui suit les pages ouvertes dans le cadre, ne le dirait pas. */
function dansUnePageDuSite() {
  try {
    return window.parent.location.origin === window.location.origin
  } catch {
    return false
  }
}

/** Vrai dans le cadre d'un autre site que Phaos (la page d'une commune) : la carte y est un bloc de sa page, qui défile avec elle. */
export const integreeAUnSite = () => window.self !== window.top && !dansUnCadreDePhaos() && !dansUnePageDuSite()

// Une minute avant que la session Supabase expire, Phaos est prévenu : il renvoie un jeton, et l'échange recommence
let renouvellement = null
function prevenirAvantExpiration(secondes) {
  clearTimeout(renouvellement)
  renouvellement = setTimeout(() => {
    console.log('[PhaosAuth] Session Supabase bientôt expirée - notification Phaos')
    window.parent.postMessage({ type: 'TOKEN_EXPIRED' }, originePhaos)
  }, Math.max((secondes - 60) * 1000, 0))
}

async function ouvrirSession(idToken) {
  // La ville vient du chemin /ville/{ville}/... ; l'ancien ?city= reste lu pour un cadre qui n'a pas changé d'adresse
  const city = /^\/ville\/([a-z0-9-]+)\//i.exec(window.location.pathname)?.[1]?.toLowerCase()
    || new URLSearchParams(window.location.search).get('city') || null
  const r = await fetch('/api/auth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken, city }),
  })
  if (!r.ok) throw new Error(`auth-token HTTP ${r.status}: ${(await r.json().catch(() => ({}))).error ?? 'inconnu'}`)
  const { access_token, refresh_token, expires_in } = await r.json()
  const { error } = await supabase.auth.setSession({ access_token, refresh_token })
  if (error) throw error
  console.log('[PhaosAuth] Session Supabase active')
  prevenirAvantExpiration(expires_in)
}

/** Écoute les jetons de Phaos quand la page est dans son cadre. Un échec laisse la carte hors session. */
export function ecouterPhaos() {
  if (!dansUnCadreDePhaos()) return
  console.log('[PhaosAuth] Mode iframe Phaos détecté - en attente du token')
  window.addEventListener('message', async (event) => {
    if (!PHAOS_ORIGINS.includes(event.origin)) return
    if (event.data?.type !== 'ID_TOKEN' || typeof event.data.idToken !== 'string' || !event.data.idToken) return
    console.log('[PhaosAuth] ID_TOKEN reçu depuis', event.origin)
    originePhaos = event.origin
    try {
      await ouvrirSession(event.data.idToken)
    } catch (err) {
      console.error('[PhaosAuth] Échec échange token :', err.message)
    }
  })
}
