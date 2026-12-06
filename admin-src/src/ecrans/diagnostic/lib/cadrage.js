/* Ce sur quoi se cadre la carte d'une réponse : les objets qu'elle montre au
 * premier plan, et la zone étudiée seulement si elle n'est pas beaucoup plus
 * grande qu'eux. Sinon quelques quartiers ou quelques écoles se perdent au
 * milieu de toute une métropole (06/12/2026, quartiers de Besançon montrés à
 * l'échelle du Grand Besançon). Sans objet au premier plan, la zone. */
import { emprise } from '../../../lib/geo.js'

const aire = (b) => (b ? Math.max(1e-12, (b[1][0] - b[0][0]) * (b[1][1] - b[0][1])) : 0)
const places = (objets) => objets.filter((f) => f?.geometry?.coordinates)

/** Les entités GeoJSON que le cadre doit contenir, d'après les zones étudiées et le sujet montré. */
export function objetsDuCadre({ zones = [], sujet = [] }) {
  const s = places(sujet), z = places(zones)
  if (!s.length) return z
  if (!z.length) return s
  return aire(emprise(z)) <= 4 * aire(emprise(s)) ? [...s, ...z] : s
}
