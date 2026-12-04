/* La page des cartes tenue par le stand (/cartes/?kiosk=1) : ce que l'adresse
 * lui dit, et les adresses qu'elle donne à l'écran de génération.
 *
 * - `kiosk=1` : l'écran du stand ; `k=<clé>` : la clé du stand, transmise à
 *   l'écran de génération (levée du quota par adresse IP, docs/demo.md) ;
 * - `salon=1` : dans le cadre de l'écran du salon (/video), qui porte alors
 *   le seul bouton de retour (ignoré hors cadre) ;
 * - `ouvrir=<slug>&nom=<Nom>` : ouvrir tout de suite cette carte (retour de
 *   l'écran de génération quand il s'est retrouvé seul). */
import { PREFIXE_ESSAI, VILLE_LYON } from '@catalogue'

const params = new URLSearchParams(window.location.search)

export const KIOSQUE = params.get('kiosk') === '1'
export const SALON = KIOSQUE && params.get('salon') === '1' && window.self !== window.top
const CLE = (params.get('k') || '').slice(0, 80)

/* Seules les cartes d'essai et l'espace de démonstration s'ouvrent depuis le
 * stand : un message ou une adresse ne peut pas y faire ouvrir autre chose. */
const OUVRABLE = new RegExp(`^(${PREFIXE_ESSAI}[a-z0-9-]{1,60}|${VILLE_LYON})$`)
export const ouvrable = (slug) => OUVRABLE.test(String(slug || ''))

export const DEMANDE = (() => {
  const slug = (params.get('ouvrir') || '').toLowerCase()
  return ouvrable(slug) ? { slug, nom: (params.get('nom') || '').slice(0, 120) } : null
})()

/** L'accueil du stand, où l'écran de génération revient */
export function urlAccueil() {
  const u = new URL('/cartes/', window.location.origin)
  if (KIOSQUE) u.searchParams.set('kiosk', '1')
  if (CLE) u.searchParams.set('k', CLE)
  if (SALON) u.searchParams.set('salon', '1')
  return u.pathname + u.search
}

/* L'écran de génération. Sur le stand, il reçoit l'adresse de retour : c'est
 * le signe qu'il est tenu par le stand, et son repli s'il se retrouve seul.
 * Ouvert en couche, il prévient la page par message (lib/demo/stand.js). */
export function urlDemo(commune) {
  const u = new URL('/demo/', window.location.origin)
  if (commune?.code) {
    u.searchParams.set('commune', commune.code)
    u.searchParams.set('auto', '1')
  } else if (commune?.nom) {
    u.searchParams.set('q', commune.nom)
  }
  if (KIOSQUE) {
    u.searchParams.set('kiosk', '1')
    if (CLE) u.searchParams.set('k', CLE)
    if (SALON) u.searchParams.set('salon', '1')
    u.searchParams.set('retour', urlAccueil())
  }
  return u.pathname + u.search
}
