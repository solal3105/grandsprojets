<script setup>
// Adapté d'Inspira UI, Animated Beam (MIT). Trace une courbe entre deux
// éléments d'un même conteneur, parcourue par un dégradé lumineux.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  containerRef: { type: Object, default: null },
  fromRef: { type: Object, default: null },
  toRef: { type: Object, default: null },
  curvature: { type: Number, default: 0 },
  reverse: { type: Boolean, default: false },
  pathColor: { type: String, default: '#000' },
  pathWidth: { type: Number, default: 1.5 },
  pathOpacity: { type: Number, default: 0.1 },
  gradientStartColor: { type: String, default: '#FF0037' },
  gradientStopColor: { type: String, default: '#7546CC' },
  delay: { type: Number, default: 0 },
  duration: { type: Number, default: 5 },
  startYOffset: { type: Number, default: 0 },
  endYOffset: { type: Number, default: 0 },
})

const id = `beam-${Math.random().toString(36).slice(2, 10)}`
const d = ref('')
const taille = ref({ width: 0, height: 0 })
const versLaGauche = ref(false)

const x1 = computed(() => ((props.reverse ? !versLaGauche.value : versLaGauche.value) ? '90%; -10%;' : '10%; 110%;'))
const x2 = computed(() => ((props.reverse ? !versLaGauche.value : versLaGauche.value) ? '100%; 0%;' : '0%; 100%;'))

function tracer() {
  const c = props.containerRef, a = props.fromRef, b = props.toRef
  if (!c || !a || !b) return
  const rc = c.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect()
  taille.value = { width: rc.width, height: rc.height }
  const sx = ra.left - rc.left + ra.width / 2
  const sy = ra.top - rc.top + ra.height / 2 + props.startYOffset
  const ex = rb.left - rc.left + rb.width / 2
  const ey = rb.top - rc.top + rb.height / 2 + props.endYOffset
  versLaGauche.value = ex < sx
  d.value = `M ${sx},${sy} Q ${(sx + ex) / 2},${sy - props.curvature} ${ex},${ey}`
}

let observateur
onMounted(() => {
  observateur = new ResizeObserver(tracer)
  watch(() => [props.containerRef, props.fromRef, props.toRef], () => {
    if (props.containerRef) observateur.observe(props.containerRef)
    tracer()
  }, { immediate: true })
})
onBeforeUnmount(() => observateur?.disconnect())
</script>

<template>
  <svg
    fill="none" aria-hidden="true"
    :width="taille.width" :height="taille.height"
    :viewBox="`0 0 ${taille.width} ${taille.height}`"
    class="pointer-events-none absolute left-0 top-0"
  >
    <path :d="d" :stroke="pathColor" :stroke-width="pathWidth" :stroke-opacity="pathOpacity" stroke-linecap="round" />
    <path :d="d" :stroke="`url(#${id})`" :stroke-width="pathWidth" stroke-linecap="round" class="beam-lumiere" />
    <defs>
      <linearGradient :id="id" gradientUnits="userSpaceOnUse" x1="0%" x2="0%" y1="0%" y2="0%">
        <stop :stop-color="gradientStartColor" stop-opacity="0" />
        <stop :stop-color="gradientStartColor" />
        <stop offset="32.5%" :stop-color="gradientStopColor" />
        <stop offset="100%" :stop-color="gradientStopColor" stop-opacity="0" />
        <animate attributeName="x1" :values="x1" :dur="`${duration}s`" :begin="`${delay}s`" keyTimes="0; 1" keySplines="0.16 1 0.3 1" calcMode="spline" repeatCount="indefinite" />
        <animate attributeName="x2" :values="x2" :dur="`${duration}s`" :begin="`${delay}s`" keyTimes="0; 1" keySplines="0.16 1 0.3 1" calcMode="spline" repeatCount="indefinite" />
      </linearGradient>
    </defs>
  </svg>
</template>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  .beam-lumiere { display: none; }
}
</style>
