import { base, espace, lignes, supprimees } from './client.js'

/* Les modules de l'espace (city_modules : libellé, icône, place, état et
 * réglages propres dans `config`), et les réglages du module Travaux. */

/** Une lecture en échec lève : une liste vide proposerait d'ajouter (et d'écraser) les modules en place. */
export const getCityModules = () => lignes(base().from('city_modules').select('*').eq('ville', espace()).order('sort_order'))

export const upsertCityModule = (cle, champs) => lignes(base().from('city_modules').upsert({
  ville: espace(),
  module_key: cle,
  label: champs.label || cle,
  icon_class: champs.icon_class || 'fa-solid fa-layer-group',
  sort_order: champs.sort_order ?? 0,
  enabled: champs.enabled ?? true,
  config: champs.config || {},
  updated_at: new Date().toISOString(),
}, { onConflict: 'ville,module_key' }).select().single())

export const deleteCityModule = (cle) => supprimees(base().from('city_modules').delete().eq('ville', espace()).eq('module_key', cle).select('module_key'))

/** Le module Travaux de l'espace, ses réglages à plat ; null s'il n'existe pas. */
export async function getTravauxConfig() {
  const { data, error } = await base().from('city_modules').select('*').eq('ville', espace()).eq('module_key', 'travaux').maybeSingle()
  if (error) throw error
  if (!data) return null
  const r = data.config || {}
  return {
    ville: data.ville, label: data.label, enabled: data.enabled, icon_class: data.icon_class, display_order: data.sort_order,
    source_type: r.source_type || 'city_travaux', url: r.url || null, color: r.color || '#FF6B35', layers_to_display: r.layers_to_display || ['travaux'],
  }
}

/** Enregistre les réglages du module Travaux ; son nom, son icône et sa place restent ceux de la page Modules. */
export const updateTravauxConfig = (r) => upsertCityModule('travaux', {
  label: r.label || 'Travaux',
  icon_class: r.icon_class || 'fa-solid fa-helmet-safety',
  sort_order: r.display_order ?? 5,
  enabled: r.enabled ?? true,
  config: { source_type: r.source_type || 'city_travaux', url: r.url || null, color: r.color || '#FF6B35', layers_to_display: r.layers_to_display || ['travaux'] },
})
