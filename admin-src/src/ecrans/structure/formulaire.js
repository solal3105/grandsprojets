import { HEX6 } from '@/lib/couleur.js'

/* Le formulaire de la Structure face à la ligne de sa marque (city_branding) :
 * ce qu'il lit d'une ligne, puis les seules colonnes que la personne a
 * changées. Une colonne qu'elle n'a pas touchée n'est pas renvoyée : ce
 * qu'une autre page a réglé entre-temps reste en place. */

const COULEUR_PAR_DEFAUT = '#14AE5C'
export const PLATEFORME = 'plateforme' // le fond de la plateforme, faute d'un choix (une liste n'accepte pas de valeur vide)

/** Le formulaire tiré d'une ligne. */
export const lire = (m) => ({
  nom: m.brand_name || '',
  couleur: HEX6.test(m.primary_color || '') ? m.primary_color.toLowerCase() : COULEUR_PAR_DEFAUT.toLowerCase(),
  fond: m.default_basemap || PLATEFORME,
  vue: m.center_lng != null && m.center_lat != null ? { centre: [Number(m.center_lng), Number(m.center_lat)], zoom: Math.round(Number(m.zoom) || 12) } : null,
  boutons: [...(m.enabled_toggles || [])],
  espaces: [...(m.enabled_cities || [])],
})

export const copie = (v) => ({ ...v, vue: v.vue && { ...v.vue }, boutons: [...v.boutons], espaces: [...v.espaces] })

const memes = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Les colonnes que le formulaire `v` change par rapport à `avant`, lu de la
 * base, images à part. Les boutons s'écrivent dans l'ordre du `catalogue`,
 * sans perdre ceux qu'il ne liste pas.
 */
export function changements(v, avant, catalogue) {
  const ligne = {}
  if (v.nom.trim() !== avant.nom.trim()) ligne.brand_name = v.nom.trim()
  if (v.couleur !== avant.couleur) ligne.primary_color = v.couleur.toUpperCase()
  if (v.fond !== avant.fond) ligne.default_basemap = v.fond === PLATEFORME ? null : v.fond
  if (v.vue && !memes(v.vue, avant.vue)) Object.assign(ligne, { center_lng: v.vue.centre[0], center_lat: v.vue.centre[1], zoom: v.vue.zoom })
  if (!memes([...v.boutons].sort(), [...avant.boutons].sort())) {
    const connus = new Set(catalogue.map((b) => b.key))
    ligne.enabled_toggles = [...catalogue.filter((b) => v.boutons.includes(b.key)).map((b) => b.key), ...v.boutons.filter((k) => !connus.has(k))]
  }
  if (!memes(v.espaces, avant.espaces)) ligne.enabled_cities = v.espaces.length ? v.espaces : null
  return ligne
}
