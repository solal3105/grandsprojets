/* Ce qu'un espace dit de lui-même : sa marque, ses modules, ses catégories de
 * projets, ses couches et les fonds de carte. Tout vient de la base, rien
 * n'est propre à une ville dans le code. */
import { supabase } from '@site/supabase.js'
import { couleurCategorie, iconeCategorie, nomCategorie, styleCategorie } from '@admin/categories.js'
import { couleurDonnee, iconeDonnee } from '@admin/presentation.js'
import { lire, unefois } from './memoire.js'

// Le même contrôle que la carte actuelle (SecurityUtils.isValidCityCode)
export const estCodeVille = (ville) => /^[a-z0-9-]{1,60}$/.test(String(ville || ''))

/** La catégorie telle que l'écran l'emploie : nom, icône, couleur, style de tracé. */
function categorie(ligne) {
  return {
    cle: ligne.category,
    nom: nomCategorie(ligne),
    icone: iconeCategorie(ligne, 'fa-solid fa-layer-group'),
    couleur: couleurCategorie(ligne, '#64748b'),
    style: styleCategorie(ligne),
    couches: (ligne.layers_to_display || []).filter((n) => n && n !== ligne.category),
    ordre: ligne.display_order ?? 100,
  }
}

function couche(ligne) {
  let style = ligne.style
  if (typeof style === 'string') { try { style = JSON.parse(style) } catch { style = {} } }
  return { nom: ligne.name, url: ligne.url || '', style: style || {}, parDefaut: Boolean(ligne.is_default) }
}

function module(ligne) {
  return {
    cle: ligne.module_key,
    nom: ligne.label || ligne.module_key,
    icone: iconeDonnee(ligne.icon_class, 'fa-solid fa-map'),
    // La couleur des tracés du module, quand la collectivité en a réglé une (Travaux)
    couleur: couleurDonnee(ligne.config?.color, ''),
    config: ligne.config || {},
  }
}

/** L'espace d'une ville, lu une fois par visite. `null` si la ville n'existe pas. */
export function lireEspace(ville) {
  if (!estCodeVille(ville)) return Promise.resolve(null)
  return unefois(`espace:${ville}`, async () => {
    const [marques, modules, categories, couches, fonds] = await Promise.all([
      lire(supabase.from('city_branding').select('*').eq('ville', ville).limit(1)),
      lire(supabase.from('city_modules').select('module_key,label,icon_class,sort_order,enabled,config').eq('ville', ville).eq('enabled', true).order('sort_order')),
      lire(supabase.from('category_icons').select('category,icon_class,display_order,layers_to_display,category_styles').eq('ville', ville).order('display_order')),
      lire(supabase.from('layers').select('name,url,style,is_default').eq('ville', ville)),
      lire(supabase.from('basemaps_v2').select('*').eq('active', true).order('sort_order')),
    ])
    const marque = marques[0]
    if (!marque) return null
    const listeModules = modules.map(module).filter((m) => ['carte', 'travaux', 'participer'].includes(m.cle))
    return {
      ville,
      nom: marque.brand_name || ville,
      logo: marque.logo_url || '',
      logoSombre: marque.dark_logo_url || marque.logo_url || '',
      couleur: couleurDonnee(marque.primary_color, '#14AE5C'),
      centre: [Number(marque.center_lng) || 2.35, Number(marque.center_lat) || 46.6],
      zoom: Number(marque.zoom) || 11,
      fondPrefere: marque.default_basemap || null,
      modules: listeModules.length ? listeModules : [module({ module_key: 'carte', label: 'Carte' })],
      categories: categories.map(categorie).sort((a, b) => a.ordre - b.ordre),
      couches: couches.map(couche),
      fonds,
    }
  })
}
