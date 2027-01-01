/* Ce qu'un espace dit de lui-même : sa marque, ses modules, ses catégories de
 * projets, ses couches et les fonds de carte. Tout vient de la base, rien
 * n'est propre à une ville dans le code. */
import { client } from './client.js'
import { couleurCategorie, iconeCategorie, nomCategorie, styleCategorie } from '@admin/categories.js'
import { iconeDeLaGamme } from '@admin/icone-choisie.js'
import { couleurDonnee, iconeDonnee } from '@admin/presentation.js'
import { isValidCityCode, lienSur } from '@admin/securite.js'
import { departementCode } from '@catalogue'
import { ICONE_CATEGORIE } from '@mise-en-page-fiche'
import { MODULES_CARTE } from '@titres'
import { lire, unefois } from './memoire.js'

// Le contrôle commun des codes d'espace (@admin/securite.js), borné en longueur
export const estCodeVille = (ville) => String(ville || '').length <= 60 && isValidCityCode(ville)

/** La catégorie telle que l'écran l'emploie : nom, icône, couleur, style de tracé. */
function categorie(ligne) {
  return {
    cle: ligne.category,
    nom: nomCategorie(ligne),
    icone: iconeCategorie(ligne, ICONE_CATEGORIE),
    couleur: couleurCategorie(ligne, '#64748b'),
    style: styleCategorie(ligne),
    couches: (ligne.layers_to_display || []).filter((n) => n && n !== ligne.category),
    ordre: ligne.display_order ?? 100,
  }
}

/* Une couche de contexte, nommée comme la collectivité l'a écrit dans ses
 * filtres (filter_items), sinon par son nom de couche rendu lisible */
function couche(ligne, filtres) {
  let style = ligne.style
  if (typeof style === 'string') { try { style = JSON.parse(style) } catch { style = {} } }
  const filtre = filtres.find((f) => f.layer === ligne.name)
  return {
    nom: ligne.name,
    libelle: filtre?.label || lisible(ligne.name),
    icone: iconeDonnee(filtre?.icon || ligne.icon, 'fa-solid fa-layer-group'),
    url: ligne.url || '',
    style: style || {},
    parDefaut: Boolean(ligne.is_default),
  }
}

// « amenagementCyclable » ou « plan-velo » : « Amenagement cyclable », « Plan velo »
const lisible = (nom) => {
  const mots = String(nom).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' ').trim().toLowerCase()
  return mots.charAt(0).toUpperCase() + mots.slice(1)
}

/* Ce que l'espace montre sur sa carte (city_branding.enabled_toggles, réglé
 * dans l'administration) : sans réglage, tout. */
export const REGLAGES = ['filters', 'basemap', 'theme', 'search', 'location', 'city', 'info', 'login', 'mode3d']

function module(ligne) {
  return {
    cle: ligne.module_key,
    nom: ligne.label || ligne.module_key,
    icone: iconeDonnee(ligne.icon_class, 'fa-solid fa-map'),
    // L'espace n'a pas choisi d'autre icône : le module porte celle de la gamme
    gamme: iconeDeLaGamme(ligne.module_key, ligne.icon_class),
    // La couleur des tracés du module, quand la collectivité en a réglé une (Travaux)
    couleur: couleurDonnee(ligne.config?.color, ''),
    config: ligne.config || {},
  }
}

/* Le nom et l'icône des couches de contexte (filter_items), une courte liste
 * commune à tous les espaces : lue entière, elle part avec le reste. Sans elle,
 * une couche garde son propre nom. */
const lireFiltres = () => unefois('filtres', () => lire(client().from('filter_items').select('layer,label,icon'))).catch(() => [])

/** Les fonds de carte proposés (basemaps_v2), communs à tous les espaces. */
export const lireFonds = () => unefois('fonds', () => lire(client().from('basemaps_v2').select('*').eq('active', true).order('sort_order')))

/** L'espace d'une ville, lu une fois par visite. `null` si la ville n'existe pas,
 * une erreur levée si la base ne répond pas. */
export function lireEspace(ville) {
  if (!estCodeVille(ville)) return Promise.resolve(null)
  return unefois(`espace:${ville}`, async () => {
    const [marques, modules, categories, couches, filtres, fonds] = await Promise.all([
      lire(client().from('city_branding').select('*').eq('ville', ville).limit(1)),
      lire(client().from('city_modules').select('module_key,label,icon_class,sort_order,enabled,config').eq('ville', ville).eq('enabled', true).order('sort_order')),
      lire(client().from('category_icons').select('category,icon_class,display_order,layers_to_display,category_styles').eq('ville', ville).order('display_order')),
      lire(client().from('layers').select('name,url,style,is_default,icon').eq('ville', ville)),
      lireFiltres(),
      lireFonds(),
    ])
    const marque = marques[0]
    if (!marque) return null
    const reglages = new Set(Array.isArray(marque.enabled_toggles) ? marque.enabled_toggles : REGLAGES)
    // Les espaces entre lesquels on passe (city_branding.enabled_cities), l'espace courant compris
    const voisins = (marque.enabled_cities || []).filter((v) => estCodeVille(v))
    if (voisins.length && !voisins.includes(ville)) voisins.unshift(ville)
    // Seuls les modules qui ont une page sur la carte : le Diagnostic terrain, activé
    // dans l'administration, n'y prend pas d'onglet
    const listeModules = modules.map(module).filter((m) => MODULES_CARTE.includes(m.cle))
    return {
      ville,
      nom: marque.brand_name || ville,
      logo: marque.logo_url || '',
      logoSombre: marque.dark_logo_url || marque.logo_url || '',
      favicon: lienSur(marque.favicon_url),
      couleur: couleurDonnee(marque.primary_color, '#14AE5C'),
      centre: [Number(marque.center_lng) || 2.35, Number(marque.center_lat) || 46.6],
      // Le département de sa commune (city_branding.insee), vide sans elle
      departement: departementCode(marque.insee),
      zoom: Number(marque.zoom) || 11,
      fondPrefere: marque.default_basemap || null,
      modules: listeModules.length ? listeModules : [module({ module_key: 'carte', label: 'Carte' })],
      categories: categories.map(categorie).sort((a, b) => a.ordre - b.ordre),
      couches: couches.map((c) => couche(c, filtres)),
      fonds,
      reglages,
      voisins: reglages.has('city') && voisins.length > 1 ? voisins : [],
    }
  })
}

/** Le nom et le logo des espaces entre lesquels on passe, pour le menu de l'espace. */
export function lireVoisins(villes) {
  if (!villes.length) return Promise.resolve([])
  return unefois(`voisins:${villes.join(',')}`, async () => {
    const lignes = await lire(client().from('city_branding').select('ville,brand_name,logo_url,dark_logo_url,primary_color').in('ville', villes))
    return villes.map((v) => lignes.find((l) => l.ville === v)).filter(Boolean).map((l) => ({
      ville: l.ville,
      nom: l.brand_name || l.ville,
      logo: l.logo_url || '',
      logoSombre: l.dark_logo_url || l.logo_url || '',
      couleur: couleurDonnee(l.primary_color, '#737373'),
    }))
  })
}
