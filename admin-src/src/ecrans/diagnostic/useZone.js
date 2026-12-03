import { onBeforeUnmount, shallowRef } from 'vue'
import * as mesure from './lib/mesure.js'
import { mesurerZone } from './lib/suivi.js'

/* La zone tracée sur la carte : sa géométrie, son nom, et ses chiffres que le
 * moteur calcule sans modèle (surface, communes, objets de chaque couche).
 * Tant qu'elle existe, la question suivante porte sur elle.
 *
 * `zone` : null, ou { geometry, label, chiffres, attente, erreur, definitive }. */
export function useZone(api) {
  const zone = shallowRef(null)
  let controle = null

  async function tracer(geometry, label) {
    controle?.abort()
    controle = new AbortController()
    const z = { geometry, label, chiffres: null, attente: true, erreur: '', definitive: false }, debut = Date.now()
    zone.value = z
    try {
      const chiffres = await mesurerZone(api, geometry, controle.signal)
      mesure.zoneMesuree(true, debut, chiffres)
      if (zone.value?.geometry === geometry) zone.value = { ...z, chiffres, attente: false }
    } catch (e) {
      if (e.name === 'AbortError' || zone.value?.geometry !== geometry) return
      mesure.zoneMesuree(false, debut)
      zone.value = { ...z, attente: false, erreur: e.message, definitive: Boolean(e.definitive) }
    }
  }

  function effacer() {
    controle?.abort()
    zone.value = null
  }

  const reessayer = () => zone.value && tracer(zone.value.geometry, zone.value.label)

  onBeforeUnmount(() => controle?.abort())
  return { zone, tracer, effacer, reessayer }
}
