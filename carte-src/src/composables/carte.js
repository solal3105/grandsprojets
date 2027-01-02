/* La carte Mapbox, partagée entre le fond (CarteFond) et les vues des modules,
 * qui y posent leurs couches, et ce que survole le pointeur (`survol`, que
 * CarteFond montre en aperçu). Une couche posée par une vue lui appartient :
 * `useCouches` la pose quand la carte est prête, la fait entrer en douceur, et
 * la retire quand la vue disparaît (changement de module), même pendant qu'un
 * autre fond se charge : il ne la reprend pas. */
import { inject, onBeforeUnmount, provide, ref, shallowRef, watch } from 'vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { faireEntrer } from '@admin/carte/animer.js'
import { quandFondPose, retirerCouches } from '@admin/carte/fond-pose.js'

const CLE = Symbol('carte')

export function fournirCarte() {
  // `posees` compte les poses de couches : les interactions se branchent sur les nouvelles ;
  // `panne` : le plan ne se charge pas, et `map` ne viendra pas (CarteFond)
  const etat = { map: shallowRef(null), prete: ref(false), survol: shallowRef(null), posees: ref(0), panne: ref(false) }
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
  const { map, prete, posees } = useCarte()
  const sansAnimation = useSansAnimation()
  let poses = []
  let active = true
  // Un fond qui se charge n'accepte pas encore de couches : on pose une fois qu'il est là
  let attente = false
  const poserMaintenant = () => {
    attente = false
    const m = map.value
    if (!active || !m || poses.length || !donnees()) return
    poses = poser(m) || []
    posees.value++
    if (!sansAnimation.value) faireEntrer(m, poses)
  }
  const arret = watch([prete, donnees], ([ok, pretes]) => {
    if (!ok || !pretes || !map.value || poses.length || attente) return
    attente = true
    quandFondPose(map.value, poserMaintenant)
  }, { immediate: true })
  onBeforeUnmount(() => {
    active = false
    arret()
    if (map.value && poses.length) retirerCouches(map.value, poses)
    poses = []
  })
  return { map, prete }
}
