/* Le jeton public du compte Mapbox d'Open Projets, lu dans la variable
 * VITE_MAPBOX_TOKEN : celle du site sur Netlify, ou un fichier .env.local à la
 * racine du dépôt sur un poste. L'administration et les pages publiques le
 * lisent au même endroit. Construire sans lui livrerait des cartes vides : la
 * construction s'arrête. */
import { loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'

export const RACINE_DU_DEPOT = fileURLToPath(new URL('..', import.meta.url))

export function exigerJetonMapbox(command, mode) {
  if (command !== 'build' || loadEnv(mode, RACINE_DU_DEPOT, 'VITE_MAPBOX_').VITE_MAPBOX_TOKEN) return
  throw new Error('VITE_MAPBOX_TOKEN manque : le jeton public de Mapbox, à poser dans les variables du site sur Netlify ou dans .env.local à la racine du dépôt.')
}
