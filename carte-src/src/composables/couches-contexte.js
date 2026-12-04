/* Les couches de contexte de l'espace (table layers) : celles qu'il montre
 * d'office, celles que le visiteur allume ou éteint dans « Fond et couches »,
 * et celles des catégories qu'il choisit dans le module Carte. L'écran les
 * pose une fois pour tous les modules : elles restent quand on en change. */
import { computed, inject, onBeforeUnmount, provide, ref, watch } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { faireEntrer } from '@admin/carte/animer.js'
import { poserCoucheDonnees, retirerCoucheDonnees } from '@/lib/carte/couches-donnees.js'

const CLE = Symbol('couches-contexte')

/**
 * @param {object} espace - l'espace (ses `couches`)
 * @param {import('vue').ShallowRef} map - la carte, quand elle est prête
 * @param {import('vue').Ref<boolean>} prete - vrai quand le style de la carte est chargé
 */
export function fournirCouchesContexte(espace, map, prete) {
  const allumees = ref(new Set(espace.couches.filter((c) => c.parDefaut).map((c) => c.nom)))
  const parCategories = ref(new Set())
  const voulues = computed(() => espace.couches.filter((c) => allumees.value.has(c.nom) || parCategories.value.has(c.nom)))

  const sansAnimation = useSansAnimation()
  let vivant = true
  const posees = new Map()
  watch([voulues, map, prete], ([liste, m, ok]) => {
    if (!m || !ok) return
    for (const [nom, c] of posees) {
      if (!liste.some((v) => v.nom === nom)) { retirerCoucheDonnees(m, c); posees.delete(nom) }
    }
    for (const c of liste) {
      if (posees.has(c.nom)) continue
      posees.set(c.nom, c)
      poserCoucheDonnees(m, c, () => vivant && posees.has(c.nom))
        .then((ids) => { if (ids && !sansAnimation.value) faireEntrer(m, ids) })
    }
  }, { immediate: true })
  onBeforeUnmount(() => { vivant = false })

  const api = {
    allumees,
    parCategories,
    /** Vrai si la couche est sur la carte, d'office, par choix ou par catégorie. */
    visible: (nom) => voulues.value.some((c) => c.nom === nom),
    basculer(nom) {
      const suivantes = new Set(allumees.value)
      if (suivantes.has(nom)) suivantes.delete(nom)
      else suivantes.add(nom)
      allumees.value = suivantes
    },
  }
  provide(CLE, api)
  return api
}

export const useCouchesContexte = () => inject(CLE)
