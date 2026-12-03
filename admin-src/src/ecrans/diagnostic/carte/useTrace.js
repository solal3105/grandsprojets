import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { dessinerTrace, traceAuDessus } from '../lib/accueil.js'
import { apercuDuTrace, cliquer, consigne as consigneDe, fermer, nouveauTrace } from '../lib/trace.js'

/* Le tracé d'une zone sur la carte. Quand `mode` vaut contour ou cercle, les
 * clics posent les sommets (ou le centre, puis le rayon), le pointeur montre
 * la suite, un double-clic ou un clic sur le premier sommet ferme le contour,
 * et Échap annule. Hors tracé, la carte montre la zone déjà tracée : celle sur
 * laquelle portera la question suivante. */
export function useTrace(map, { mode, zone, finir, annuler }) {
  const trace = ref(null)
  const tic = ref(0)
  const consigne = computed(() => { void tic.value; return trace.value ? consigneDe(trace.value) : '' })

  function montrer(curseur = null) {
    const m = map.value
    if (!m?.getSource('acc-trace')) return
    if (trace.value) dessinerTrace(m, apercuDuTrace(trace.value, curseur))
    else dessinerTrace(m, zone.value ? [{ type: 'Feature', geometry: zone.value.geometry, properties: {} }] : [])
    traceAuDessus(m)
  }

  const point = (e) => [e.lngLat.lng, e.lngLat.lat]
  const proche = (a, b) => {
    const p = map.value.project(a), q = map.value.project(b)
    return Math.hypot(p.x - q.x, p.y - q.y) < 12
  }
  function terminer(z) {
    trace.value = null
    finir(z)
  }
  function clic(e) {
    if (!trace.value) return
    const fini = cliquer(trace.value, point(e), proche)
    tic.value++
    if (fini) terminer(fini)
    else montrer(point(e))
  }
  function double(e) {
    if (!trace.value) return
    e.preventDefault()
    const fini = fermer(trace.value)
    if (fini) terminer(fini)
  }
  const bouger = (e) => { if (trace.value) montrer(point(e)) }
  const touche = (e) => { if (e.key === 'Escape' && trace.value) annuler() }

  watch(map, (m) => {
    if (!m) return
    m.on('click', clic)
    m.on('dblclick', double)
    m.on('mousemove', bouger)
  }, { immediate: true })
  watch(mode, (md) => {
    trace.value = md ? nouveauTrace(md) : null
    tic.value++
    const m = map.value
    if (m) {
      m.getCanvas().style.cursor = md ? 'crosshair' : ''
      if (md) m.doubleClickZoom.disable()
      else m.doubleClickZoom.enable()
    }
    montrer()
  }, { immediate: true })
  watch(zone, () => montrer())

  onMounted(() => document.addEventListener('keydown', touche))
  onBeforeUnmount(() => document.removeEventListener('keydown', touche))

  return { consigne, montrer }
}
