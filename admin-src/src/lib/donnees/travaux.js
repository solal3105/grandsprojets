import { base, cheminDans, deposer, espace, lignes, supprimees } from './client.js'

/* Les chantiers saisis dans l'espace (city_travaux) et leurs tracés, déposés
 * dans le compartiment public `travaux-geojson`, rangés par ville. */

const COMPARTIMENT = 'travaux-geojson'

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

/**
 * Supprime un chantier, puis son tracé : la ligne d'abord, pour qu'un refus
 * laisse le chantier entier. Seul un tracé rangé sous l'espace du chantier
 * est retiré ; un tracé resté en place n'empêche pas la suppression
 * (signalé dans la console).
 */
export async function deleteTravaux(id) {
  const c = base()
  const [chantier] = await supprimees(c.from('city_travaux').delete().eq('id', id).select('ville, geojson_url'))
  const chemin = cheminDans(COMPARTIMENT, chantier.geojson_url)
  if (!chemin?.startsWith(`${chantier.ville}/`)) return
  const { data, error } = await c.storage.from(COMPARTIMENT).remove([chemin])
  if (error || !data?.length) console.warn('[administration] tracé du chantier resté en place', chemin, error || '')
}

/** Dépose le tracé d'un chantier (FeatureCollection) et rend son adresse. */
export const uploadTravauxGeoJSON = (geojson) =>
  deposer(COMPARTIMENT, `${espace()}/${crypto.randomUUID()}.geojson`, new Blob([JSON.stringify(geojson)], { type: 'application/json' }), 'application/json')
