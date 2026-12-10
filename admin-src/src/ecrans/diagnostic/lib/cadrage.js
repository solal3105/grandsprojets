/* Ce sur quoi se cadre la carte d'une réponse : les objets qu'elle montre au
 * premier plan, et la zone étudiée seulement si elle n'est pas beaucoup plus
 * grande qu'eux. Sinon quelques quartiers ou quelques écoles se perdent au
 * milieu de toute une métropole (06/12/2026, quartiers de Besançon montrés à
 * l'échelle du Grand Besançon). Sans objet au premier plan, la zone. */
import { emprise } from '../../../lib/geo.js'

const aire = (b) => (b ? Math.max(1e-12, (b[1][0] - b[0][0]) * (b[1][1] - b[0][1])) : 0)
const places = (objets) => objets.filter((f) => f?.geometry?.coordinates)
// La diagonale d'une emprise, en mètres.
const diagonale = (b) => Math.hypot((b[1][0] - b[0][0]) * 111320 * Math.cos((((b[0][1] + b[1][1]) / 2) * Math.PI) / 180), (b[1][1] - b[0][1]) * 110540)

// Un sujet fait d'un seul point (le total d'une commune posé en son centre) ne dit rien de l'échelle : le cadre prend
// aussi ce que la carte montre autour, sinon il se serrait sur une rue (banc B10, W4 : les dix bornes de Caluire-et-Cuire
// hors du cadre). Autour, ce sont les objets de contexte les plus proches du point, tous quand la carte en montre peu,
// jamais un contexte étendu à tout le territoire (banc B11, X2 : une crèche de Villeurbanne cadrée sur le bruit routier
// de toute la Métropole).
const VOISINS = 12
const memePosition = (a, b) => a[0] === b[0] && a[1] === b[1]
const unSeulPoint = (s) => s.length > 0 && s.every((f) => f.geometry.type === 'Point' && memePosition(f.geometry.coordinates, s[0].geometry.coordinates))
// La distance d'un point à l'emprise d'un objet, en mètres (nulle quand le point y est).
function distance([x, y], f) {
  const b = emprise([f]), kx = 111320 * Math.cos((y * Math.PI) / 180)
  return Math.hypot(Math.max(b[0][0] - x, 0, x - b[1][0]) * kx, Math.max(b[0][1] - y, 0, y - b[1][1]) * 110540)
}
const autour = (p, contexte) => contexte.map((f) => [distance(p, f), f]).sort((a, b) => a[0] - b[0]).slice(0, VOISINS).map(([, f]) => f)

/**
 * Les entités GeoJSON que le cadre doit contenir, d'après les zones étudiées, le sujet montré et, quand le sujet n'est
 * qu'un point, ce que la carte montre en contexte.
 */
export function objetsDuCadre({ zones = [], sujet = [], contexte = [] }) {
  const s0 = places(sujet), s = unSeulPoint(s0) ? [...s0, ...autour(s0[0].geometry.coordinates, places(contexte))] : s0, z = places(zones)
  if (!s.length) return z
  if (!z.length) return s
  // Des lignes qui passent par la zone et filent bien au-delà (les lignes de car qui desservent un hôpital de Dijon et
  // vont jusqu'à Gray) ne font pas le cadre quand le sujet a aussi des objets à l'échelle de la zone (ses arrêts) : le
  // cadre se tient à ces objets et à la zone, les lignes en sortent (CHU de Dijon, nuit du 10/12/2026 : l'hôpital tenait
  // en quelques pixels au milieu de 60 km de lignes).
  const locaux = s0.filter((f) => !f.geometry.type.endsWith('LineString'))
  if (locaux.length && locaux.length < s0.length && diagonale(emprise(s0)) > 4 * diagonale(emprise([...locaux, ...z]))) return [...locaux, ...z]
  const bz = emprise(z), bs = emprise(s0)
  // Un sujet tout entier hors de la zone (les compteurs les plus proches d'une avenue qui n'en a pas) se lit par rapport à
  // elle : les deux entrent dans le cadre, tant que l'ensemble reste à l'échelle de l'un d'eux (avenue Rockefeller,
  // 09/12/2026 : la légende citait des lieux hors du cadre).
  const disjoints = bs[1][0] < bz[0][0] || bs[0][0] > bz[1][0] || bs[1][1] < bz[0][1] || bs[0][1] > bz[1][1]
  if (disjoints) return aire(emprise([...s, ...z])) <= 16 * Math.max(aire(bz), aire(emprise(s))) ? [...s, ...z] : s
  // Une zone faite d'une ligne (un trajet, une rue) n'a pas de surface : c'est le fil de la question, comparé au sujet
  // par sa longueur. Des bancs tous au bout d'un trajet à pied de 1,1 km se cadraient sans le trajet, et sans les 784 m
  // sans banc qu'il fallait voir (de la gare de Dijon à la place de la Libération, nuit du 10/12/2026).
  if (z.every((f) => f.geometry.type.endsWith('LineString'))) return diagonale(bz) <= 4 * diagonale(emprise(s)) ? [...s, ...z] : s
  return aire(bz) <= 4 * aire(emprise(s)) ? [...s, ...z] : s
}
