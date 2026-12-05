import { onBeforeUnmount } from 'vue'
import { emprise } from '@admin/geo.js'

/* Une tuile survolée une seconde rapproche la carte de son projet, un peu
 * seulement ; la quitter sans l'ouvrir rend la vue d'avant. L'attente laisse
 * lire la liste sans que la carte bouge à chaque passage de la souris, et un
 * geste sur la carte la laisse là où on l'a mise. */
const ATTENTE = 1000
const RETOUR = 400 // le temps de passer d'une tuile à l'autre sans revenir entre les deux
const RAPPROCHE_MAX = 2 // niveaux de zoom gagnés au plus

export function useApproche(map, entitesDe, sansAnimation) {
  let minuterie = null
  let retour = null
  let vueDeDepart = null

  const oublier = (e) => { if (e.originalEvent) vueDeDepart = null }
  const ecouter = (m, oui) => ['dragstart', 'zoomstart', 'rotatestart', 'pitchstart'].forEach((t) => (oui ? m.on(t, oublier) : m.off(t, oublier)))

  function rapprocher(id) {
    const m = map.value
    const boite = m && emprise(entitesDe(id))
    if (!boite) return
    const camera = m.cameraForBounds(boite, { padding: 60, maxZoom: 16 })
    if (!camera) return
    if (!vueDeDepart) {
      vueDeDepart = { center: m.getCenter(), zoom: m.getZoom(), bearing: m.getBearing(), pitch: m.getPitch() }
      ecouter(m, true)
    }
    m.easeTo({ center: camera.center, zoom: Math.min(camera.zoom, vueDeDepart.zoom + RAPPROCHE_MAX), duration: sansAnimation.value ? 0 : 1600, essential: true })
  }

  function revenir() {
    const m = map.value
    if (m && vueDeDepart) {
      ecouter(m, false)
      m.easeTo({ ...vueDeDepart, duration: sansAnimation.value ? 0 : 1200, essential: true })
    }
    vueDeDepart = null
  }

  function arreter() {
    clearTimeout(minuterie)
    clearTimeout(retour)
  }
  // Garder la vue où elle est : un projet ouvert prend la main sur la carte, ou le module se ferme
  function lacher() {
    arreter()
    if (map.value && vueDeDepart) ecouter(map.value, false)
    vueDeDepart = null
  }
  onBeforeUnmount(lacher)

  return {
    entrer(id) {
      arreter()
      minuterie = setTimeout(() => rapprocher(id), ATTENTE)
    },
    sortir() {
      arreter()
      retour = setTimeout(revenir, RETOUR)
    },
    ouvrir: lacher,
  }
}
