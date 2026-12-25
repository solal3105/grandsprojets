import { ICONES_DE_DEPART } from '../icone-choisie.js'
import { base, espace, lignes, supprimees } from './client.js'

/* Les modules de l'espace (city_modules : libellé, icône, place, état et
 * réglages propres dans `config`), et les réglages du module Travaux. Une
 * écriture ne porte que ce qu'elle change : la page Modules et les réglages de
 * Travaux écrivent la même ligne, et une page restée ouverte n'efface pas ce
 * qu'une autre a réglé entre-temps. */

const COULEUR_TRAVAUX = '#FF6B35'
const maintenant = () => new Date().toISOString()

/** Une lecture en échec lève : une liste vide proposerait d'ajouter (et d'écraser) les modules en place. */
export const getCityModules = () => lignes(base().from('city_modules').select('*').eq('ville', espace()).order('sort_order'))

/** Ajoute un module ; un module déjà là est refusé (23505), jamais écrasé. Rend la ligne enregistrée. */
export const addCityModule = (cle, champs) =>
  lignes(base().from('city_modules').insert({ ...champs, ville: espace(), module_key: cle, updated_at: maintenant() }).select().single())

/** Change les seules colonnes données d'un module ; rend la ligne enregistrée. */
export const updateCityModule = (cle, champs) =>
  lignes(base().from('city_modules').update({ ...champs, updated_at: maintenant() }).eq('ville', espace()).eq('module_key', cle).select().single())

export const deleteCityModule = (cle) => supprimees(base().from('city_modules').delete().eq('ville', espace()).eq('module_key', cle).select('module_key'))

const moduleTravaux = (colonnes) => lignes(base().from('city_modules').select(colonnes).eq('ville', espace()).eq('module_key', 'travaux').maybeSingle())

/** Le module Travaux de l'espace, ses réglages à plat ; null s'il n'existe pas. */
export async function getTravauxConfig() {
  const data = await moduleTravaux('*')
  if (!data) return null
  const r = data.config || {}
  return {
    ville: data.ville, label: data.label, enabled: data.enabled, icon_class: data.icon_class, display_order: data.sort_order,
    source_type: r.source_type || 'city_travaux', url: r.url || null, color: r.color || COULEUR_TRAVAUX, layers_to_display: r.layers_to_display || ['travaux'],
  }
}

/**
 * Enregistre la source, le flux et les couches du module Travaux dans ses
 * réglages relus à l'instant : son nom, son icône, sa place, son état et ses
 * autres réglages restent ceux de la base. Un module jamais réglé naît
 * éteint : c'est la page Modules qui l'allume.
 */
export async function updateTravauxConfig({ source_type, url, layers_to_display }) {
  const reglages = { source_type, url, layers_to_display }
  const actuel = await moduleTravaux('config')
  if (actuel) return updateCityModule('travaux', { config: { ...actuel.config, ...reglages } })
  return addCityModule('travaux', { label: 'Travaux', icon_class: ICONES_DE_DEPART.travaux, sort_order: 5, enabled: false, config: { color: COULEUR_TRAVAUX, ...reglages } })
}
