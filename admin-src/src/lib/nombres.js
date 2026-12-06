/* Les nombres et leurs pluriels, écrits à la française : l'administration, la carte (par
 * l'alias `@admin`), le site et les fonctions serveur les prennent ici, jamais recopiés. */

const formats = new Map()

/** « 1 234 », « 12,5 » : espace des milliers et virgule, au plus `decimales` chiffres après elle. */
export function nombre(n, decimales = 0) {
  if (!formats.has(decimales)) formats.set(decimales, new Intl.NumberFormat('fr-FR', { maximumFractionDigits: decimales }))
  return formats.get(decimales).format(Number(n) || 0)
}

/** Le mot seul, accordé au nombre quand celui-ci s'affiche à part : le pluriel commence à deux. */
export const accord = (n, un, plusieurs) => (Math.abs(Number(n) || 0) >= 2 ? plusieurs : un)

/** « 3 chantiers », « 1 chantier », « 0 chantier » : le nombre et son mot accordé. */
export const pluriel = (n, un, plusieurs) => `${nombre(n)} ${accord(n, un, plusieurs)}`
