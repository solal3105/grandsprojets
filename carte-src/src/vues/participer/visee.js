/* L'adresse choisie dans la recherche de la carte pendant un signalement :
 * Recherche la dépose, le formulaire y place son repère sans se fermer, à
 * quelque étape qu'il en soit. Une seule carte par page, donc une seule
 * visée à la fois. */
import { shallowRef } from 'vue'

export const adresseVisee = shallowRef(null)
