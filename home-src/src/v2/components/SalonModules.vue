<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { ArrowRight } from 'lucide-vue-next'

/* Les cinq modules sur l'écran du stand, chacun sur sa couleur, son nom en
 * grand et ce qu'on y trouve en une phrase. Tant que personne n'ouvre rien,
 * ils s'offrent l'un après l'autre : celui qui s'offre montre la flèche
 * pleine, pour qu'on voie de loin que l'écran se touche. Le nom du lien reste
 * le nom du module, la phrase en est la description. */
const props = defineProps({
  vues: { type: Array, required: true },
  enPause: { type: Boolean, default: false },
})
const emit = defineEmits(['ouvrir'])

const id = useId()
const offert = ref(0)
let minuteur = null

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    offert.value = -1
    return
  }
  minuteur = setInterval(() => {
    if (!props.enPause) offert.value = (offert.value + 1) % props.vues.length
  }, 3200)
})
onBeforeUnmount(() => clearInterval(minuteur))
</script>

<template>
  <nav class="flex flex-col gap-2.5" aria-label="Les cinq modules">
    <p class="text-[15px] font-medium text-white/70 2xl:text-lg">Touchez un module pour l'essayer</p>
    <a
      v-for="(v, i) in vues"
      :key="v.key"
      :href="v.lien"
      class="tuile"
      :class="[v.socle, { 'tuile--offerte': i === offert }]"
      :style="{ '--rang': i }"
      :aria-labelledby="`${id}-${v.key}`"
      :aria-describedby="`${id}-${v.key}-phrase`"
      @click="emit('ouvrir', $event, v)"
    >
      <component :is="v.icone" class="tuile__picto" aria-hidden="true" />
      <span class="min-w-0 flex-1">
        <span :id="`${id}-${v.key}`" class="tuile__nom">{{ v.court }}</span>
        <span :id="`${id}-${v.key}-phrase`" class="tuile__phrase">{{ v.accroche }}</span>
      </span>
      <span class="tuile__fleche" aria-hidden="true">
        <ArrowRight class="w-5 h-5" />
      </span>
    </a>
  </nav>
</template>

<style scoped>
.tuile {
  position: relative;
  flex: 1 1 0;
  min-height: 76px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 14px 12px 18px;
  border-radius: 20px;
  color: #fff;
  -webkit-tap-highlight-color: transparent;
  animation: arrivee 0.6s cubic-bezier(0.16, 1, 0.3, 1) backwards;
  animation-delay: calc(var(--rang) * 70ms + 150ms);
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), filter 0.2s ease;
}
.tuile:hover {
  filter: brightness(1.08);
}
.tuile:active {
  transform: scale(0.98);
}
.tuile:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}
.tuile__picto {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
}
.tuile__nom {
  display: block;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 22px;
  line-height: 1.15;
  letter-spacing: -0.01em;
}
.tuile__phrase {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-top: 3px;
  font-size: 14px;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.88);
}
/* La flèche : un trait sur la couleur du module, pleine sur celui qui
   s'offre. */
.tuile__fleche {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.5);
  transition: background-color 0.4s ease, color 0.4s ease, box-shadow 0.4s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.tuile--offerte .tuile__fleche {
  background: #fff;
  color: var(--color-ink);
  box-shadow: none;
  transform: translateX(4px);
}
@media (min-width: 1536px) {
  .tuile {
    gap: 20px;
    padding: 16px 18px 16px 24px;
    border-radius: 24px;
  }
  .tuile__picto { width: 34px; height: 34px; }
  .tuile__nom { font-size: 28px; }
  .tuile__phrase { font-size: 16px; }
  .tuile__fleche { width: 52px; height: 52px; }
}
@keyframes arrivee {
  from { opacity: 0; transform: translateX(24px); }
}
@media (prefers-reduced-motion: reduce) {
  .tuile { animation: none; transition: none; }
}
</style>
