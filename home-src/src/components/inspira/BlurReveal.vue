<script setup>
// Adapté d'Inspira UI, Blur Reveal (MIT). Chaque enfant direct apparaît en
// sortant du flou, l'un après l'autre, une seule fois. L'original passe par
// une bibliothèque d'animation ; une transition CSS fait le même geste sans
// alourdir le premier chargement.
import { useSlots, computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { useApparition } from '@/composables/useApparition.js'

const props = defineProps({
  duration: { type: Number, default: 0.8 },
  delay: { type: Number, default: 0.12 },
  blur: { type: String, default: '12px' },
  yOffset: { type: Number, default: 16 },
  as: { type: String, default: 'div' },
  // Le haut d'une page : déjà peint par le prérendu au premier chargement
  ouverture: { type: Boolean, default: false },
})

const slots = useSlots()
const anime = useApparition({ ouverture: props.ouverture })
// Les fragments (v-for, v-if) sont aplatis : chaque élément réel est animé.
const enfants = computed(() => {
  const aplatir = (n) => n.flatMap((v) => (Array.isArray(v.children) && typeof v.type === 'symbol' ? aplatir(v.children) : [v]))
  return slots.default ? aplatir(slots.default()) : []
})

// L'apparition part quand un cinquième du bloc est à l'écran.
const racine = ref(null)
const visible = ref(false)
let observateur
onMounted(() => {
  if (!anime.value || !racine.value) return
  const el = racine.value.$el || racine.value
  observateur = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    visible.value = true
    observateur.disconnect()
  }, { threshold: 0.2 })
  observateur.observe(el)
})
onBeforeUnmount(() => observateur?.disconnect())
</script>

<template>
  <component :is="as" ref="racine">
    <template v-if="!anime">
      <component :is="enfant" v-for="(enfant, i) in enfants" :key="i" />
    </template>
    <template v-else>
      <div
        v-for="(enfant, i) in enfants" :key="i"
        class="apparition" :class="{ 'est-visible': visible }"
        :style="{ '--duree': `${duration}s`, '--delai': `${delay * i}s`, '--flou': blur, '--decalage': `${yOffset}px` }"
      >
        <component :is="enfant" />
      </div>
    </template>
  </component>
</template>

<style scoped>
.apparition {
  opacity: 0;
  filter: blur(var(--flou));
  transform: translateY(var(--decalage));
  transition-property: opacity, filter, transform;
  transition-duration: var(--duree);
  transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: var(--delai);
}
.apparition.est-visible { opacity: 1; filter: none; transform: none; }
</style>
