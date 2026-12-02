<script setup>
// Adapté d'Inspira UI, Text Scroll Reveal (MIT). Une phrase reste au milieu
// de l'écran pendant qu'on fait défiler la page, et ses mots passent un à un du
// gris clair à l'encre. Le texte n'est écrit qu'une fois : chaque mot change
// seulement d'opacité. Au prérendu et pour qui a coupé les animations, la
// phrase est simplement écrite, sans la hauteur qui sert au défilement.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useApparition } from '@/composables/useApparition.js'

// La classe donnée au composant habille la phrase, pas son conteneur
defineOptions({ inheritAttrs: false })

const props = defineProps({
  texte: { type: String, required: true },
})

const anime = useApparition()
const mots = computed(() => props.texte.split(' '))
const progression = ref(0)
const racine = ref(null)

// Les mots s'allument sur les quatre premiers cinquièmes de la course : la
// phrase entière reste lisible un moment avant que la page ne reprenne.
const COURSE = 0.8
function opacite(i) {
  const n = mots.value.length
  const p = Math.min(1, progression.value / COURSE) * n
  return 0.14 + 0.86 * Math.min(1, Math.max(0, p - i))
}

let image = 0
function mesurer() {
  image = 0
  const r = racine.value?.getBoundingClientRect()
  if (!r) return
  const course = r.height - window.innerHeight
  progression.value = course > 0 ? Math.min(1, Math.max(0, -r.top / course)) : 1
}
function planifier() { if (!image) image = requestAnimationFrame(mesurer) }

onMounted(() => {
  if (!anime.value) return
  mesurer()
  window.addEventListener('scroll', planifier, { passive: true })
  window.addEventListener('resize', planifier, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', planifier)
  window.removeEventListener('resize', planifier)
  cancelAnimationFrame(image)
})
</script>

<template>
  <div v-if="anime" ref="racine" class="relative h-[170svh]">
    <div class="sticky top-0 flex h-svh items-center">
      <p v-bind="$attrs">
        <template v-for="(mot, i) in mots" :key="i">
          <span :style="{ opacity: opacite(i) }">{{ mot }}</span>{{ ' ' }}
        </template>
      </p>
    </div>
  </div>
  <p v-else v-bind="$attrs">{{ texte }}</p>
</template>
