/* Les époques de l'IGN : ses fonds, du XVIIIe siècle à aujourd'hui, servis
 * par la Géoplateforme (data.geopf.fr) sans clé d'API. La carte postale y
 * voyage (carte-src/src/lib/carte-postale/epoques.js, qui ajoute ses textes)
 * et le Diagnostic terrain y remonte le temps (ecrans/diagnostic/lib/vue-carte.js).
 *
 * Ce catalogue vit dans le code et non en base : ce ne sont pas des données
 * qu'une collectivité règle, mais la description technique de services
 * extérieurs (couche, style, grille de tuiles, zoom). Chaque ligne a été
 * vérifiée par un vrai appel de tuile, et deux pièges s'y cachent :
 * - les photographies historiques n'exposent pas le style `normal`, seulement
 *   `BDORTHOHISTORIQUE` (`normal` rend une erreur 400) ;
 * - leur grille de tuiles (`PM_0_18`, `PM_3_18`) n'est pas celle des couches
 *   courantes (`PM`).
 * La couche 1980-1995 est déclarée par l'IGN mais ne couvre qu'une partie du
 * pays (le 14/12/2026 : des tuiles à Rennes et à Ajaccio, 404 à Lyon, Lille,
 * Brest, Aurillac et Crest) : elle n'est pas proposée.
 *
 * Les tuiles passent par tuiles-ign.js : une partie des serveurs WMTS de
 * l'IGN ignorait les vues aériennes 1950-1980 le 04/12/2026 (400 « Layer
 * unknown »), la même tuile est alors demandée au WMS.
 *
 * Ce module ne lit ni alias ni navigateur : les essais le lisent dans Node. */

const WMTS = 'https://data.geopf.fr/wmts'

const tuiles = ({ couche, style = 'normal', grille = 'PM', format = 'image/jpeg' }) => [
  `${WMTS}?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0`
  + `&LAYER=${couche}&STYLE=${style}&TILEMATRIXSET=${grille}`
  + `&FORMAT=${encodeURIComponent(format)}`
  + '&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
]

// Ce que toute photographie aérienne laisse ignorer : l'IGN a volé département par département
const ANNEE_VARIABLE = "L'année de la prise de vue varie d'un lieu à l'autre."
// Une carte dessinée n'est qu'agrandie quand on s'approche plus près que son échelle : nos cartes s'arrêtent avant
const TRAIT = "Son trait ne se lit plus à l'échelle d'une rue : la carte ne s'en approche pas davantage."

/* `annee` est l'année qu'affiche la carte postale et dont son accroche tire
 * l'âge de la carte (« Cette carte a 69 ans ») : pour une période, c'est son
 * milieu, plus juste qu'une borne. `annee: null` est le présent. `court` nomme
 * l'époque sur une frise, où la place manque. `zoomMax` est le niveau le plus
 * fin que sert l'IGN ; `nette`, pour une carte dessinée, celui où son trait
 * reste net (Cassini, levé au 1/86 400, n'est qu'agrandi bien avant son
 * dernier niveau) : ni la carte postale ni celle du diagnostic ne descendent
 * plus bas. `limite` dit
 * ce qu'il faut savoir avant de s'y fier (couverture, finesse, datation),
 * mesuré par de vraies tuiles le 14/12/2026. */
export const EPOQUES = [
  { id: 'cassini', titre: 'Carte de Cassini', court: 'Cassini', periode: 'XVIIIe siècle', annee: 1760, zoomMax: 14, nette: 13, nature: 'dessin',
    limite: `Elle ne couvre ni la Corse ni l'outre-mer. ${TRAIT}`,
    tiles: tuiles({ couche: 'BNF-IGNF_GEOGRAPHICALGRIDSYSTEMS.CASSINI', format: 'image/png' }) },
  { id: 'etat-major', titre: "Carte de l'état-major", court: 'État-major', periode: '1820 - 1866', annee: 1843, zoomMax: 15, nette: 14.6, nature: 'dessin',
    limite: `Elle ne couvre pas l'outre-mer. ${TRAIT}`,
    tiles: tuiles({ couche: 'GEOGRAPHICALGRIDSYSTEMS.ETATMAJOR40' }) },
  { id: 'scan50', titre: 'Carte de 1950', court: 'Carte', periode: '1950', annee: 1950, zoomMax: 15, nette: 14.8, nature: 'dessin',
    limite: TRAIT,
    tiles: tuiles({ couche: 'GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN50.1950' }) },
  { id: 'photo-1950', titre: 'Vue aérienne', court: 'Photo', periode: '1950 - 1965', annee: 1957, zoomMax: 18, nature: 'photo',
    limite: `En noir et blanc. ${ANNEE_VARIABLE}`,
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS.1950-1965', style: 'BDORTHOHISTORIQUE', grille: 'PM_0_18', format: 'image/png' }) },
  { id: 'photo-1965', titre: 'Vue aérienne', court: 'Photo', periode: '1965 - 1980', annee: 1972, zoomMax: 18, nature: 'photo',
    limite: `En noir et blanc, sans l'outre-mer. ${ANNEE_VARIABLE}`,
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS.1965-1980', style: 'BDORTHOHISTORIQUE', grille: 'PM_3_18', format: 'image/png' }) },
  { id: 'photo-2000', titre: 'Vue aérienne', court: 'Photo', periode: '2000 - 2005', annee: 2002, zoomMax: 18, nature: 'photo',
    limite: ANNEE_VARIABLE,
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS2000-2005' }) },
  { id: 'photo-2011', titre: 'Vue aérienne', court: 'Photo', periode: '2011 - 2015', annee: 2013, zoomMax: 18, nature: 'photo',
    limite: ANNEE_VARIABLE,
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS2011-2015' }) },
  { id: 'photo-2021', titre: 'Vue aérienne', court: 'Photo', periode: '2021 - 2023', annee: 2022, zoomMax: 19, nature: 'photo',
    limite: ANNEE_VARIABLE,
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS2021-2023' }) },
  { id: 'aujourdhui', titre: "Aujourd'hui", court: 'Actuelle', periode: 'vue actuelle', annee: null, zoomMax: 19, nature: 'photo',
    tiles: tuiles({ couche: 'ORTHOIMAGERY.ORTHOPHOTOS' }) },
]

export const epoque = (id) => EPOQUES.find((e) => e.id === id) || null

/** Les époques passées, de la plus ancienne à la plus récente : celles où l'on remonte. */
export const EPOQUES_PASSEES = EPOQUES.filter((e) => e.annee)

/** Le nom entier d'une époque dans une liste : son titre, et sa période quand le titre ne la dit pas. */
export const nomEpoque = (e) => (e.titre.includes(e.periode) || !e.annee ? e.titre : `${e.titre}, ${e.periode}`)

/** Le crédit dû dès qu'une de ces images est montrée. */
export const CREDIT_IGN = '© IGN'
