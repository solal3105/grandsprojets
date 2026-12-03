import { onBeforeUnmount, ref, toValue, watch } from 'vue'

/* Ce qu'on dit d'un fichier choisi par quelqu'un, avant son envoi. */

/** « 820 Ko », « 2,4 Mo » : le poids d'un fichier, en mots. */
export function poidsFichier(octets) {
  if (octets < 1024 * 1024) return `${Math.max(1, Math.round(octets / 1024))} Ko`
  return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`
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
