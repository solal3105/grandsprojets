/* Ce que les écrans lisent de l'espace : sa marque (centre, zoom, fond par
 * défaut), ses fonds de carte et les comptes de son équipe. */
import * as api from './api.js'
import { store } from './store.js'
import { nomLisible } from './texte.js'
import { fondMapbox } from './carte/fonds-mapbox.js'

// Lues une fois par espace, et relues après un changement de sa marque (oublierEspace)
const espaces = new Map()
export function donneesEspace(ville = store.city) {
  if (!espaces.has(ville)) {
    espaces.set(ville, Promise.all([
      api.getBranding().catch(() => null),
      api.getBasemaps().catch(() => []),
    ]).then(([marque, fonds]) => ({ marque: marque && { ...marque, default_basemap: fondMapbox(marque.default_basemap) }, fonds })))
  }
  return espaces.get(ville)
}

/** La page Structure a changé la marque de l'espace : la prochaine carte la relit. */
export function oublierEspace(ville) {
  espaces.delete(ville)
}

/** Le centre et le zoom de l'espace, ceux de sa carte publique. */
export function vueEspace(marque) {
  return {
    centre: [parseFloat(marque?.center_lng) || 4.835, parseFloat(marque?.center_lat) || 45.764],
    zoom: parseFloat(marque?.zoom) || 12,
  }
}

/** L'adresse de chaque membre de l'équipe, pour dire qui a écrit quoi : lue
 * une fois par espace, et seulement par un administrateur (un contributeur ne
 * lit pas les comptes de l'équipe). */
const equipes = new Map()
export function auteursEspace() {
  if (!store.isAdmin) return Promise.resolve(new Map())
  if (!equipes.has(store.city)) {
    equipes.set(store.city, api.getUsers()
      .then((comptes) => new Map(comptes.map((c) => [c.id, c.email])))
      .catch(() => new Map()))
  }
  return equipes.get(store.city)
}

/** Le nom d'un compte de l'équipe : « vous », son nom lisible, ou rien. */
export function nomDuCompte(id, store, equipe) {
  if (!id) return ''
  if (id === store.user?.id) return 'vous'
  return nomLisible(equipe?.get(id))
}
