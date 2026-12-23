import { store } from '../store.js'
import { base, deposer, espace, lignes, slug, supprimees } from './client.js'
import { compressImage, formatDepose } from './images.js'

/* Les espaces : ceux que le compte administre, la marque de chacun
 * (city_branding), les fonds de carte et les boutons proposés, la gestion des
 * villes et leur référencement, réservés aux super administrateurs (la base
 * refuse leurs écritures à tout autre compte). */

const capitale = (code) => code.charAt(0).toUpperCase() + code.slice(1)

/**
 * Les espaces où le compte travaille, sous leur nom : [{ value, label }]. Tous
 * pour un super administrateur ; pour les autres, ceux de leur compte, dans
 * son ordre, nommés par leur marque (lisible par tous, et déjà lue pour
 * l'espace ouvert), d'après leur code si elle ne se lit pas.
 */
export async function getAvailableCities() {
  if (store.isGlobalAdmin) {
    const villes = await lignes(base().from('city_branding').select('ville, brand_name').order('ville'))
    return villes.map((v) => ({ value: v.ville, label: v.brand_name || capitale(v.ville) }))
  }
  const siennes = store.villes.filter((v) => v !== 'global')
  const marquesSiennes = await Promise.all(siennes.map((v) => getBrandingForCity(v)))
  return siennes.map((v, i) => ({ value: v, label: marquesSiennes[i]?.brand_name || capitale(v) }))
}

/* La marque d'un espace, lue une fois par visite : on garde la promesse, les
 * lectures simultanées la partagent. Une lecture en échec, ou d'un espace qui
 * n'existe pas encore, est oubliée : la suivante relit. Une marque créée ou
 * enregistrée remplace celle gardée ; la page qui va l'écrire la relit
 * (`relire`), pour partir de la base et non d'une lecture ancienne. */
const marques = new Map()

export function getBrandingForCity(ville, { relire = false } = {}) {
  if (!ville) return Promise.resolve(null)
  if (relire || !marques.has(ville)) {
    marques.set(ville, Promise.resolve(base().from('city_branding').select('*').eq('ville', ville).maybeSingle()).then(({ data, error }) => {
      if (error) console.warn('[administration] marque de l\'espace', error)
      if (error || !data) marques.delete(ville)
      return data || null
    }))
  }
  return marques.get(ville)
}

export const getBranding = (options) => getBrandingForCity(espace(), options)

async function updateCity(ville, champs) {
  const ligne = await lignes(base().from('city_branding').update(champs).eq('ville', ville).select().single())
  marques.set(ville, Promise.resolve(ligne))
  return ligne
}

export const updateBranding = (champs) => updateCity(espace(), champs)

/** Dépose un logo, un logo sombre ou une icône d'onglet et rend son adresse. */
export async function uploadBrandingAsset(fichier, type) {
  // L'icône d'onglet reste en PNG : un .webp en <link rel="icon"> est mal pris en charge
  const reduite = await compressImage(fichier, type === 'favicon' ? { maxWidth: 128, mime: 'image/png' } : { maxWidth: 512 })
  const { ext, type: contentType } = formatDepose(fichier, reduite)
  return deposer('uploads', `branding/${slug(espace())}/${type}-${Date.now()}.${ext}`, reduite || fichier, contentType)
}

/** Les fonds de carte proposés (basemaps_v2, actifs). */
export async function getBasemaps() {
  const { data, error } = await base().from('basemaps_v2').select('*').eq('active', true).order('sort_order')
  if (error) console.warn('[administration] fonds de carte', error)
  return data || []
}

/** Le catalogue des boutons de la carte (ui_toggles). */
export async function getUIToggles() {
  const { data, error } = await base().from('ui_toggles').select('*').order('sort_order')
  if (error) console.warn('[administration] boutons de la carte', error)
  return data || []
}

/* ── Villes (super administrateurs) ── */

/** Toutes les villes, avec le nombre d'administrateurs de chacune (`admin_count`). */
export async function getAllCities() {
  const c = base()
  const [villes, { data: comptes }] = await Promise.all([
    lignes(c.from('city_branding').select('*').order('ville')),
    c.from('profiles').select('ville, role').eq('role', 'admin'),
  ])
  const admins = {}
  for (const v of (comptes || []).flatMap((p) => [].concat(p.ville || []))) if (v !== 'global') admins[v] = (admins[v] || 0) + 1
  return villes.map((v) => ({ ...v, admin_count: admins[v.ville] || 0 }))
}

export async function createCity(champs) {
  const ligne = await lignes(base().from('city_branding').insert(champs).select().single())
  marques.set(ligne.ville, Promise.resolve(ligne))
  return ligne
}

export async function deleteCity(ville) {
  await supprimees(base().from('city_branding').delete().eq('ville', ville).select('ville'))
  marques.delete(ville)
}

/* ── Référencement (super administrateurs) : la base garde le réglage et en tient le journal ── */

/** Chaque espace face aux moteurs de recherche (vue city_indexing_overview). */
export const getIndexingOverview = () => lignes(base().from('city_indexing_overview').select('*').order('ville'))

/**
 * Propose ou retire un espace des moteurs de recherche. La garde de la base
 * refuse en français, sous le code des droits (42501). Rend la ligne relue, ou
 * null si la relecture échoue : le changement, lui, est enregistré.
 */
export async function setCityIndexable(ville, indexable) {
  const c = base()
  await lignes(c.from('city_branding').update({ indexable: !!indexable }).eq('ville', ville).select('ville').single(), { gardes: ['42501'] })
  const { data, error } = await c.from('city_indexing_overview').select('*').eq('ville', ville).single()
  if (error) console.warn('[administration] relecture du référencement', error)
  return data
}

/** Les derniers changements d'indexation, du plus récent au plus ancien. */
export const getIndexingLog = (limit = 30) =>
  lignes(base().from('city_indexing_log').select('*').order('changed_at', { ascending: false }).order('id', { ascending: false }).limit(limit))
