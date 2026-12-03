import { onBeforeUnmount, ref, toValue, watch } from 'vue'

/* Ce qu'on dit d'un fichier choisi par quelqu'un, avant son envoi. */

/** « 820 Ko », « 2,4 Mo » : le poids d'un fichier, en mots. */
export function poidsFichier(octets) {
  if (octets < 1024 * 1024) return `${Math.max(1, Math.round(octets / 1024))} Ko`
  return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`
}

/**
 * Pourquoi une image choisie ne convient pas (type, poids), en une phrase à
 * montrer telle quelle, ou '' si elle convient. `types` associe chaque type
 * accepté au nom qu'on lui donne (« JPG », « PNG »).
 */
export function refusImage(fichier, types, maxMo) {
  if (!types[fichier.type]) {
    const noms = [...new Set(Object.values(types))]
    return `L'image doit être un fichier ${noms.slice(0, -1).join(', ')} ou ${noms.at(-1)}.`
  }
  if (fichier.size > maxMo * 1024 * 1024) return `Cette image pèse ${poidsFichier(fichier.size)} : la limite est de ${maxMo} Mo.`
  return ''
}

/**
 * L'adresse locale d'un fichier choisi, pour le montrer avant son envoi. Elle
 * est rendue au navigateur quand le fichier change ou que l'écran se ferme.
 */
export function useAdresseFichier(fichier) {
  const adresse = ref('')
  const rendre = () => { if (adresse.value) URL.revokeObjectURL(adresse.value) }
  watch(() => toValue(fichier), (f) => {
    rendre()
    adresse.value = f ? URL.createObjectURL(f) : ''
  }, { immediate: true })
  onBeforeUnmount(rendre)
  return adresse
}
