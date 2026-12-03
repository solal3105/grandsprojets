/**
 * Le fond de la carte du diagnostic : le Plan IGN en gris de la Géoplateforme,
 * ses gris resserrés pour s'effacer derrière les données, et sa version sombre
 * obtenue en inversant ces gris (le style ne contient que des gris, ce qui
 * rend l'inversion exacte). L'eau garde une teinte bleutée pour se lire.
 */

const STYLE = 'https://data.geopf.fr/annexes/ressources/vectorTiles/styles/PLAN.IGN/gris.json'
const EAU = { clair: [222, 229, 236], sombre: [24, 32, 42] }
// Ce qui charge la carte sans aider à lire les données : relief, pictogrammes, numéros de routes.
const RETIRES = /orographie|pictogramme|picto|toponyme - numero|limite administrative - ligne de changement de date|ocs - vegetation/i
export const ATTRIBUTION = '© IGN Plan IGN · OpenStreetMap'

let brut = null

function gris(couleur, sombre, eau) {
  const hex = couleur.match(/^#([0-9a-f]{6})$/i)
  const rgba = couleur.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/i)
  let g, a = 1
  if (hex) g = parseInt(hex[1].slice(0, 2), 16)
  else if (rgba) { g = Number(rgba[1]); a = rgba[4] === undefined ? 1 : Number(rgba[4]) }
  else return couleur
  if (eau && g > 120) {
    const [r, v, b] = sombre ? EAU.sombre : EAU.clair
    return `rgba(${r}, ${v}, ${b}, ${a})`
  }
  // Clair : les gris remontent vers le blanc cassé, les traits restent lisibles. Sombre : inversion vers le fond du thème.
  const v = sombre ? Math.round(16 + (255 - g) * 0.56) : Math.round(255 - (255 - g) * 0.72)
  return `rgba(${v}, ${v}, ${v}, ${a})`
}

function convertir(valeur, sombre, eau) {
  if (typeof valeur === 'string') return gris(valeur, sombre, eau)
  if (Array.isArray(valeur)) return valeur.map((x) => convertir(x, sombre, eau))
  if (valeur && typeof valeur === 'object') return Object.fromEntries(Object.entries(valeur).map(([k, x]) => [k, convertir(x, sombre, eau)]))
  return valeur
}

/** Le style MapLibre du fond, clair ou sombre. Le style de l'IGN n'est téléchargé qu'une fois. */
export async function fondDeCarte(sombre) {
  brut ||= fetch(STYLE).then((r) => {
    if (!r.ok) throw new Error(`fond de carte : HTTP ${r.status}`)
    return r.json()
  }).catch((e) => { brut = null; throw e })
  const style = structuredClone(await brut)
  style.layers = style.layers
    .filter((l) => !RETIRES.test(l.id))
    .map((l) => {
      const eau = /hydro/i.test(l.id) && l.type === 'fill'
      const paint = Object.fromEntries(Object.entries(l.paint || {}).map(([k, v]) => [k, k.includes('color') ? convertir(v, sombre, eau) : v]))
      return { ...l, paint }
    })
  return style
}
