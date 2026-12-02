<script setup>
// Adapté d'Inspira UI, Flickering Grid (MIT). Une trame de petits carrés dont
// l'opacité varie doucement ; dessinée sur un canvas, arrêtée hors de l'écran.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const props = defineProps({
  squareSize: { type: Number, default: 3 },
  gridGap: { type: Number, default: 6 },
  flickerChance: { type: Number, default: 0.25 },
  color: { type: String, default: '#000000' },
  maxOpacity: { type: Number, default: 0.2 },
})

const conteneur = ref(null)
const toile = ref(null)
const reduit = useReducedMotion()
let ctx, grille, raf, ro, io, visible = false, dernier = 0

const rgb = () => {
  const n = Number.parseInt(props.color.replace('#', ''), 16)
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`
}

function preparer() {
  const c = toile.value, w = conteneur.value.clientWidth, h = conteneur.value.clientHeight
  const dpr = window.devicePixelRatio || 1
  c.width = w * dpr; c.height = h * dpr
  c.style.width = `${w}px`; c.style.height = `${h}px`
  const pas = props.squareSize + props.gridGap
  const cols = Math.floor(w / pas), rows = Math.floor(h / pas)
  const carres = new Float32Array(cols * rows).map(() => Math.random() * props.maxOpacity)
  grille = { cols, rows, carres, dpr }
  dessiner()
}

function dessiner() {
  const { cols, rows, carres, dpr } = grille
  const pas = props.squareSize + props.gridGap, teinte = rgb()
  ctx.clearRect(0, 0, toile.value.width, toile.value.height)
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      ctx.fillStyle = `rgba(${teinte}, ${carres[i * rows + j]})`
      ctx.fillRect(i * pas * dpr, j * pas * dpr, props.squareSize * dpr, props.squareSize * dpr)
    }
  }
}

function animer(t) {
  if (!visible) return
  const dt = (t - dernier) / 1000
  dernier = t
  const { carres } = grille
  for (let i = 0; i < carres.length; i++) {
    if (Math.random() < props.flickerChance * dt) carres[i] = Math.random() * props.maxOpacity
  }
  dessiner()
  raf = requestAnimationFrame(animer)
}

onMounted(() => {
  ctx = toile.value.getContext('2d')
  preparer()
  ro = new ResizeObserver(preparer)
  ro.observe(conteneur.value)
  if (reduit.value) return
  io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) { dernier = performance.now(); raf = requestAnimationFrame(animer) }
  })
  io.observe(toile.value)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); ro?.disconnect(); io?.disconnect() })
</script>

<template>
  <div ref="conteneur" class="h-full w-full" aria-hidden="true">
    <canvas ref="toile" class="pointer-events-none" />
  </div>
</template>
