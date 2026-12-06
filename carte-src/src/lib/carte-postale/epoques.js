/* Les époques de la carte postale : les fonds de l'IGN, du XVIIIe siècle à
 * aujourd'hui, servis par la Géoplateforme (data.geopf.fr) sans clé d'API.
 *
 * Ce catalogue vit dans le code et non en base : ce ne sont pas des données
 * qu'une collectivité règle, mais la description technique de services
 * extérieurs (couche, style, grille de tuiles, zoom). Chaque ligne a été
 * vérifiée par un vrai appel de tuile, et deux pièges s'y cachent :
 * - les photographies historiques n'exposent pas le style `normal`, seulement
 *   `BDORTHOHISTORIQUE` (`normal` rend une erreur 400) ;
 * - leur grille de tuiles (`PM_0_18`, `PM_3_18`) n'est pas celle des couches
 *   courantes (`PM`).
 * La couche 1980-1995 est déclarée par l'IGN mais ne sert aucune tuile (404 à
 * Bourgoin-Jallieu, Paris, Vannes et Montpellier) : elle n'est pas proposée.
 *
 * Les tuiles passent par la source de tuiles.js : une partie des serveurs
 * WMTS de l'IGN ignorait les vues aériennes 1950-1980 le 04/12/2026 (400
 * « Layer unknown »), la même tuile est alors demandée au WMS. */

// Chemin relatif, pas l'alias @admin : les essais lisent ce module dans Node
import { deLaCommune } from '../../../../admin-src/src/lib/texte.js'

const WMTS = 'https://data.geopf.fr/wmts'

const tuiles = ({ couche, style = 'normal', grille = 'PM', format = 'image/jpeg' }) => [
  `${WMTS}?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0`
  + `&LAYER=${couche}&STYLE=${style}&TILEMATRIXSET=${grille}`
  + `&FORMAT=${encodeURIComponent(format)}`
  + '&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
]

/* `annee` est l'année qu'affiche l'atelier et dont l'accroche tire l'âge de
 * la carte (« Cette carte a 69 ans ») : pour une période, c'est son milieu,
 * plus juste qu'une borne. `annee: null` est le présent. `court` nomme
 * l'époque sur la frise, où la place manque. `zoomMax` est le niveau le plus
 * fin que sert l'IGN ; `nette`, pour une carte dessinée, celui où son trait
 * reste net (Cassini, levé au 1/86 400, n'est qu'agrandi bien avant son
 * dernier niveau) : la caméra n'y descend pas plus bas. */
export const EPOQUES = [
  { id: 'cassini', titre: 'Carte de Cassini', court: 'Cassini', periode: 'XVIIIe siècle', annee: 1760, zoomMax: 14, nette: 13, nature: 'dessin',
    tiles: tuiles({ couche: 'BNF-IGNF_GEOGRAPHICALGRIDSYSTEMS.CASSINI', format: 'image/png' }) },
  { id: 'etat-major', titre: "Carte de l'état-major", court: 'État-major', periode: '1820 - 1866', annee: 1843, zoomMax: 15, nette: 14.6, nature: 'dessin',
    tiles: tuiles({ couche: 'GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR40' }) },
  { id: 'scan50', titre: 'Carte de 1950', court: 'Carte', periode: '1950', annee: 1950, zoomMax: 15, nette: 14.8, nature: 'dessin',
    tiles: tuiles({ couche: 'GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN50.1950' }) },
  { id: 'photo-1950', titre: 'Vue aérienne', court: 'Photo', periode: '1950 - 1965', annee: 1957, zoomMax: 18, nature: 'photo',
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS.1950-1965', style: 'BDORTHOHISTORIQUE', grille: 'PM_0_18', format: 'image/png' }) },
  { id: 'photo-1965', titre: 'Vue aérienne', court: 'Photo', periode: '1965 - 1980', annee: 1972, zoomMax: 18, nature: 'photo',
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS.1965-1980', style: 'BDORTHOHISTORIQUE', grille: 'PM_3_18', format: 'image/png' }) },
  { id: 'photo-2000', titre: 'Vue aérienne', court: 'Photo', periode: '2000 - 2005', annee: 2002, zoomMax: 18, nature: 'photo',
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS2000-2005' }) },
  { id: 'photo-2011', titre: 'Vue aérienne', court: 'Photo', periode: '2011 - 2015', annee: 2013, zoomMax: 18, nature: 'photo',
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS2011-2015' }) },
  { id: 'photo-2021', titre: 'Vue aérienne', court: 'Photo', periode: '2021 - 2023', annee: 2022, zoomMax: 19, nature: 'photo',
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS2021-2023' }) },
  { id: 'aujourdhui', titre: "Aujourd'hui", court: 'Actuelle', periode: 'vue actuelle', annee: null, zoomMax: 19, nature: 'photo',
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS' }) },
]

// L'époque qui ouvre l'atelier : un centre-bourg entouré de champs, là où il y a
// aujourd'hui des lotissements. C'est elle qui provoque la réaction.
export const EPOQUE_DE_DEPART = 'photo-1950'

export const epoque = (id) => EPOQUES.find((e) => e.id === id) || null

/** L'année qu'on montre : celle de l'époque, ou l'année en cours pour le présent. */
export const anneeAffichee = (e, anneeCourante) => e?.annee || anneeCourante

/** L'âge de la carte, au moins un an ; `null` pour le présent. */
export const age = (e, anneeCourante) => (e?.annee ? Math.max(1, anneeCourante - e.annee) : null)

/** Les années qui séparent deux époques comparées. */
export const ecart = (a, b, anneeCourante) => Math.abs(anneeAffichee(a, anneeCourante) - anneeAffichee(b, anneeCourante))

/** Le nom court d'une époque comparée, dans la bascule des deux parties : sa période, ou « Aujourd'hui ». */
export const etiquette = (e) => (e?.annee ? e.periode : "Aujourd'hui")

/* Dans une inscription, qui passe à la ligne, une période ne se coupe jamais
 * (« 1950 - » puis « 1965 ») ni un âge : leurs espaces sont insécables, et le
 * trait d'union aussi (U+2011, le même dessin dans Geist), car le navigateur
 * coupe volontiers après un trait. Les noms de la bascule, sur une ligne, n'en
 * ont pas besoin, et les lecteurs d'écran les lisent tels quels. */
const insecable = (texte) => texte.replaceAll(' ', '\u00a0').replaceAll('-', '\u2011')
const ans = (n) => `${n}\u00a0an${n > 1 ? 's' : ''}`
// Dans une phrase, le présent s'écrit sans majuscule
const moment = (e) => (e.annee ? insecable(e.periode) : "aujourd'hui")
// Deux époques se disent dans l'ordre du temps, quel que soit leur côté sur la carte
const dansLOrdre = (a, b) => ((a.annee ?? Infinity) <= (b.annee ?? Infinity) ? [a, b] : [b, a])

/** L'accroche du bandeau, en deux lignes. Le présent n'a pas d'âge : la formule bascule ;
 * deux époques comparées comptent ce qui les sépare. */
export function accroche(e, anneeCourante, autre = null) {
  if (!e) return "Votre commune a une histoire.\nÀ vous d'écrire la suite."
  if (autre) return `${ans(ecart(e, autre, anneeCourante))} entre ces deux vues.\nÀ vous d'écrire la suite.`
  const n = age(e, anneeCourante)
  return n ? `Cette carte a ${ans(n)}.\nÀ vous d'écrire la suite.` : "Votre commune aujourd'hui.\nÀ vous d'écrire la suite."
}

/** L'inscription du recto selon un modèle, qui reste le même quand l'époque change.
 * Avec une seconde époque (`autre`), elle nomme les deux, ou ce qui les sépare. */
export function inscription(commune, e, modele, anneeCourante, autre = null) {
  const nom = commune || 'Votre commune'
  if (!e || modele === 'nom') return nom
  if (autre) {
    const [avant, apres] = dansLOrdre(e, autre)
    if (modele === 'ecart') return `${nom}, ${ans(ecart(avant, apres, anneeCourante))} plus tard`
    return `${nom}, ${moment(avant)} et ${moment(apres)}`
  }
  const periode = moment(e)
  if (modele === 'ciel') return `${nom} vue du ciel${e.annee ? `, ${periode}` : ''}`
  if (modele === 'souvenir') return `Souvenir ${deLaCommune(nom).join('')}, ${periode}`
  if (modele === 'age' && e.annee) return `${nom}, il y a ${ans(age(e, anneeCourante))}`
  return `${nom}, ${periode}`
}

/** Les inscriptions proposées, dans l'ordre d'utilité ; le présent n'a pas d'âge. */
export function suggestions(commune, e, anneeCourante, autre = null) {
  const modeles = !e ? ['nom'] : autre ? ['periode', 'ecart', 'nom'] : e.annee ? ['periode', 'ciel', 'age', 'souvenir'] : ['periode', 'ciel', 'nom']
  return modeles.map((id) => ({ id, texte: inscription(commune, e, id, anneeCourante, autre) }))
}
