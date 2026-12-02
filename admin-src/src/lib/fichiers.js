/* Ce qu'on dit d'un fichier choisi par quelqu'un, avant son envoi. */

/** « 820 Ko », « 2,4 Mo » : le poids d'un fichier, en mots. */
export function poidsFichier(octets) {
  if (octets < 1024 * 1024) return `${Math.max(1, Math.round(octets / 1024))} Ko`
  return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`
}
