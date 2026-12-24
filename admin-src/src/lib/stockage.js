/* Ce que le navigateur garde d'une visite à l'autre (`local`) ou le temps de
 * l'onglet (`session`), quand il l'accorde. Une carte intégrée au site d'une
 * commune sous un navigateur qui bloque les cookies tiers, Safari réglé sur
 * « Bloquer tous les cookies » : le navigateur refuse alors jusqu'à la
 * lecture de localStorage et de sessionStorage, qui lève au lieu de rendre un
 * objet. Tout accès au stockage passe par ici (sauf modules/theme-init.js, un
 * script classique qui ne peut rien importer) : un refus ne coûte que la
 * mémoire, et ce qui devait être retenu vaut pour la visite. */

const ouvrir = (duree) => (duree === 'session' ? window.sessionStorage : window.localStorage)

/** La valeur gardée sous cette clé, ou null : rien n'est gardé, ou le navigateur refuse le stockage. */
export function lire(cle, duree = 'local') {
  try {
    return ouvrir(duree).getItem(cle)
  } catch {
    return null
  }
}

/** Garde la valeur sous cette clé ; rend faux si le navigateur la refuse (stockage bloqué ou plein). */
export function garder(cle, valeur, duree = 'local') {
  try {
    ouvrir(duree).setItem(cle, valeur)
    return true
  } catch {
    return false
  }
}

/** Retire la valeur gardée sous cette clé, quand le navigateur l'accorde. */
export function oublier(cle, duree = 'local') {
  try {
    ouvrir(duree).removeItem(cle)
  } catch {
    // Stockage refusé : rien n'y était gardé
  }
}
