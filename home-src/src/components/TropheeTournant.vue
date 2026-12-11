<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'
import { useReducedMotion } from '../composables/useReducedMotion.js'

/* Un objet photographié sous tous ses angles (vues calculées dans Blender, sur
 * fond transparent), qui tourne avec la page : le défilement le fait pivoter,
 * le pointeur l'oriente sur un écran à souris. Les vues ne se chargent qu'à
 * l'approche ; avant, sans elles ou pour qui limite les animations, la vue de
 * repos reste seule. */

const props = defineProps({
  // dossier des vues, nommées 01.webp, 02.webp…, de la plus à gauche à la plus à droite,
  // en 960 px ; les mêmes en 640 px dans son sous-dossier 640/, pour les petits écrans
  dossier: { type: String, required: true },
  nombre: { type: Number, required: true },
  // la vue (numérotée depuis 1) montrée au repos, la page au milieu de l'écran
  repos: { type: Number, required: true },
  description: { type: String, required: true },
  // largeur affichée, pour que le navigateur choisisse la vue de repos (attribut sizes)
  sizes: { type: String, required: true },
})

const BALAYAGE_DEFILEMENT = 0.6 // part des vues parcourue en traversant l'écran
const BALAYAGE_POINTEUR = 0.32 // part des vues parcourue d'un bord à l'autre de la section

const nom = (n) => `${String(n).padStart(2, '0')}.webp`
const reposSrcset = computed(() => `${props.dossier}640/${nom(props.repos)} 640w, ${props.dossier}${nom(props.repos)} 960w`)

const boite = ref(null)
const toile = ref(null)
const prete = ref(false)
const calme = useReducedMotion()

let images = []
let chargement = null
let actuelle = props.repos - 1
let visee = actuelle
let dessinee = -1
let pointeur = 0
let anime = 0

function dessiner(i) {
  const c = toile.value
  const im = images[i]
  if (!c || !im || i === dessinee) return
  if (c.width !== im.naturalWidth) { c.width = im.naturalWidth; c.height = im.naturalHeight }
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.drawImage(im, 0, 0)
  dessinee = i
  boite.value.dataset.vue = String(i + 1)
}

// la vue visée : celle du repos, décalée par la place de la section dans l'écran et par le pointeur
function viser() {
  const r = boite.value.getBoundingClientRect()
  const h = window.innerHeight
  const place = Math.max(-1, Math.min(1, (r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2)))
  const n = props.nombre - 1
  visee = Math.max(0, Math.min(n, props.repos - 1 - place * BALAYAGE_DEFILEMENT * n + pointeur * BALAYAGE_POINTEUR * n))
  if (!anime) anime = requestAnimationFrame(pas)
}

// la vue rejoint la visée en douceur, et la boucle s'arrête dès qu'elle y est
function pas() {
  anime = 0
  actuelle += (visee - actuelle) * 0.14
  if (Math.abs(visee - actuelle) < 0.02) actuelle = visee
  dessiner(Math.round(actuelle))
  if (actuelle !== visee) anime = requestAnimationFrame(pas)
}

function surPointeur(e) {
  if (e.pointerType !== 'mouse') return
  const section = boite.value.closest('section') ?? boite.value
  const r = section.getBoundingClientRect()
  pointeur = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
  viser()
}

function charger() {
  if (chargement || calme.value) return
  // 960 px quand la place affichée le demande (densité comptée jusqu'à 2), sinon 640 px
  const fin = boite.value.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2) > 640
  const adresse = (n) => `${props.dossier}${fin ? '' : '640/'}${nom(n)}`
  images = Array.from({ length: props.nombre }, (_, i) => {
    const im = new Image()
    im.decoding = 'async'
    im.src = adresse(i + 1)
    return im
  })
  chargement = Promise.all(images.map((im) => im.decode()))
    .then(() => {
      prete.value = true
      window.addEventListener('scroll', viser, { passive: true })
      window.addEventListener('resize', viser, { passive: true })
      window.addEventListener('pointermove', surPointeur, { passive: true })
      actuelle = visee = props.repos - 1
      dessiner(actuelle)
      viser()
    })
    .catch(() => { chargement = null })
}

useIntersectionObserver(boite, ([e]) => { if (e?.isIntersecting) charger() }, { rootMargin: '400px' })

onBeforeUnmount(() => {
  cancelAnimationFrame(anime)
  window.removeEventListener('scroll', viser)
  window.removeEventListener('resize', viser)
  window.removeEventListener('pointermove', surPointeur)
})
</script>

<template>
  <div ref="boite" class="relative aspect-square" role="img" :aria-label="description">
    <img
      :src="`${dossier}640/${nom(repos)}`"
      :srcset="reposSrcset"
      :sizes="sizes"
      alt=""
      width="960" height="960"
      loading="lazy"
      class="absolute inset-0 h-full w-full"
      :class="prete && !calme ? 'invisible' : ''"
    />
    <canvas
      ref="toile"
      aria-hidden="true"
      class="absolute inset-0 h-full w-full"
      :class="prete && !calme ? '' : 'invisible'"
    />
  </div>
</template>
