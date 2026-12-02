/* Le fond de carte : le Plan IGN en gris de la Géoplateforme (le même
 * fournisseur que les photographies aériennes du diagnostic actuel), ses gris
 * resserrés pour s'effacer derrière les données, et sa version sombre obtenue
 * en inversant ces gris. Le style ne contient que des gris, ce qui rend
 * l'inversion exacte. */

const EAU = { clair: [222, 229, 236], sombre: [24, 32, 42] }

function gris(couleur, sombre, eau) {
  const hex = couleur.match(/^#([0-9a-f]{6})$/i)
  const rgba = couleur.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/i)
  let g
  let a = 1
  if (hex) g = parseInt(hex[1].slice(0, 2), 16)
  else if (rgba) { g = Number(rgba[1]); a = rgba[4] === undefined ? 1 : Number(rgba[4]) }
  else return couleur
  if (eau && g > 120) {
    const [r, v, b] = sombre ? EAU.sombre : EAU.clair
    return `rgba(${r}, ${v}, ${b}, ${a})`
  }
  // Clair : les gris clairs remontent vers le blanc cassé du preset, les traits restent lisibles.
  // Sombre : inversion, posée entre le fond du preset (oklch 0.145, ~#0a0a0a) et un gris moyen.
  const v = sombre ? Math.round(16 + (255 - g) * 0.56) : Math.round(255 - (255 - g) * 0.72)
  return `rgba(${v}, ${v}, ${v}, ${a})`
}

function convertir(valeur, sombre, eau) {
  if (typeof valeur === 'string') return gris(valeur, sombre, eau)
  if (Array.isArray(valeur)) return valeur.map((x) => convertir(x, sombre, eau))
  if (valeur && typeof valeur === 'object') return Object.fromEntries(Object.entries(valeur).map(([k, x]) => [k, convertir(x, sombre, eau)]))
  return valeur
}

// Ce qui charge la carte sans aider à lire les données : relief, pictogrammes, numéros de routes.
const RETIRES = /orographie|pictogramme|picto|toponyme - numero|limite administrative - ligne de changement de date|ocs - vegetation/i

export async function fondDeCarte(sombre) {
  const style = await (await fetch('./donnees/plan-ign-gris.json')).json()
  style.layers = style.layers
    .filter((l) => !RETIRES.test(l.id))
    .map((l) => {
      const eau = /hydro/i.test(l.id) && l.type === 'fill'
      const paint = Object.fromEntries(Object.entries(l.paint || {}).map(([k, v]) => [k, k.includes('color') ? convertir(v, sombre, eau) : v]))
      return { ...l, paint }
    })
  return style
}
