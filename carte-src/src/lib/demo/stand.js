/* L'écran de génération tenu par le stand (/cartes/?kiosk=1) : ce que
 * l'adresse lui dit, et comment il rend la main à la page des cartes.
 *
 * Sur le stand, la page des cartes ouvre cet écran en COUCHE (une iframe
 * par-dessus elle) plutôt qu'à sa place : changer de page ferait sortir la
 * tablette du plein écran. Revenir, c'est alors le lui dire (postMessage, même
 * origine), et c'est elle qui referme la couche et ouvre la carte demandée.
 * Ouvert seul, l'écran navigue vers son adresse de retour. Le contrat est
 * décrit dans cartes/README.md. */

const params = new URLSearchParams(window.location.search)

export const KIOSQUE = params.get('kiosk') === '1'
export const CLE_STAND = params.get('k') || ''
/* Dans l'écran du salon (/video), sa barre porte le seul bouton de retour */
export const SALON = params.get('salon') === '1'

/* Adresse de retour : même origine uniquement, un chemin absolu et jamais une
 * adresse complète (pas de redirection ouverte). */
export const RETOUR = (() => {
  const r = params.get('retour') || ''
  return KIOSQUE && /^\/(?!\/)\S*$/.test(r) ? r : ''
})()

export const EN_COUCHE = Boolean(RETOUR) && window.self !== window.top

/** L'adresse de retour, avec ce qu'elle doit ouvrir (`ouvrir`, `nom`). */
export function urlDeRetour(suite = {}) {
  const u = new URL(RETOUR, window.location.origin)
  for (const [k, v] of Object.entries(suite)) if (v) u.searchParams.set(k, v)
  return u.pathname + u.search
}

/** Rend la main à la page des cartes, en lui demandant éventuellement d'ouvrir une carte. */
export function revenir(suite = {}) {
  if (EN_COUCHE) {
    try {
      window.parent.postMessage({ type: 'cartes:retour', ...suite }, window.location.origin)
      return
    } catch { /* parent inaccessible : on navigue */ }
  }
  window.location.replace(urlDeRetour(suite))
}

/* Ce que l'adresse demande de lancer : une commune par son code INSEE
 * (`commune`, `auto=1` pour partir tout de suite, `regen=1` pour refaire le
 * recensement), ou un nom tapé ailleurs (`q`, depuis l'index des villes). La
 * lettre des codes corses est en DEUXIÈME position (2A004). */
const INSEE = /^(?:\d{2}|2[AB])\d{3}$/i
const code = params.get('commune') || ''
export const DEMANDE = {
  code: INSEE.test(code) ? code.toUpperCase() : '',
  auto: params.get('auto') === '1',
  regen: params.get('regen') === '1',
  nom: (params.get('q') || '').trim().slice(0, 60),
}
