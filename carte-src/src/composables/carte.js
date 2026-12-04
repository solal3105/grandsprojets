/* La carte MapLibre, partagée entre le fond (CarteFond) et les vues des modules,
 * qui y posent leurs couches, et ce que survole le pointeur (`survol`, que
 * CarteFond montre en aperçu). Une couche posée par une vue lui appartient :
 * `useCouches` la pose quand la carte est prête, la fait entrer en douceur, et
 * la retire quand la vue disparaît (changement de module). */
import { inject, onBeforeUnmount, provide, ref, shallowRef, watch } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { faireEntrer } from '@admin/carte/animer.js'

const CLE = Symbol('carte')

export function fournirCarte() {
  const etat = { map: shallowRef(null), prete: ref(false), survol: shallowRef(null) }
  provide(CLE, etat)
  return etat
}

export const useCarte = () => inject(CLE)

/**
 * Pose des couches tant que la vue existe, dès que la carte et les données sont prêtes.
 * @param {(map) => string[]} poser - ajoute sources et couches, rend leurs identifiants
 * @param {() => unknown} donnees - vrai quand la vue a de quoi dessiner
 */
export function useCouches(poser, donnees = () => true) {
  const { map, prete } = useCarte()
  const sansAnimation = useSansAnimation()
  let poses = []
  const retirer = () => {
    const m = map.value
    if (!m?.style) return
    for (const id of poses) {
      if (m.getLayer(id)) m.removeLayer(id)
    }
    for (const id of poses) {
      if (m.getSource(id)) m.removeSource(id)
    }
    poses = []
  }
  const arret = watch([prete, donnees], ([ok, pretes]) => {
    if (!ok || !pretes || !map.value || poses.length) return
    poses = poser(map.value) || []
    if (!sansAnimation.value) faireEntrer(map.value, poses)
  }, { immediate: true })
  onBeforeUnmount(() => {
    arret()
    retirer()
  })
  return { map, prete }
}
