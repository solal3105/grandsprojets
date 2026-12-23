import { base, deposer, espace, lignes } from './client.js'

/* Les chantiers saisis dans l'espace (city_travaux) et leurs tracés, déposés
 * dans le compartiment public `travaux-geojson`, rangés par ville. */

/** Tous les chantiers de l'espace, publiés ou non, les plus récents d'abord. Une liste illisible lève : ce n'est pas une liste vide. */
export const getTravaux = () => lignes(base().from('city_travaux').select('*').eq('ville', espace()).order('created_at', { ascending: false }))

/** Un chantier (entier, ou ses seules `colonnes`), ou null s'il n'existe pas (ou plus) pour ce compte. */
export async function getTravauxItem(id, colonnes = '*') {
  const { data, error } = await base().from('city_travaux').select(colonnes).eq('id', id).maybeSingle()
  if (error) console.warn('[administration] chantier', error)
  return data || null
}

export const createTravaux = (champs) => lignes(base().from('city_travaux').insert({ ...champs, ville: espace() }).select().single())

export const updateTravaux = (id, champs) => lignes(base().from('city_travaux').update(champs).eq('id', id).select().single())

export const deleteTravaux = (id) => lignes(base().from('city_travaux').delete().eq('id', id))

/** Dépose le tracé d'un chantier (FeatureCollection) et rend son adresse. */
export const uploadTravauxGeoJSON = (geojson) =>
  deposer('travaux-geojson', `${espace()}/${crypto.randomUUID()}.geojson`, new Blob([JSON.stringify(geojson)], { type: 'application/json' }), 'application/json')
