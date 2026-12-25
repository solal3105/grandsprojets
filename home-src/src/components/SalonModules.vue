<script setup>
import Icone from '@/components/Icone.vue'
import IconeModule from '@/components/IconeModule.vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { TROPHEE_IDEALCO as trophee } from '../data/distinctions.js'

/* Les cinq modules sur l'écran du stand, à la manière de l'Expandable Gallery
 * d'Inspira UI : un panneau par module, sur sa couleur, et l'un d'eux ouvert
 * en grand sur la vraie capture du produit. Tant que personne n'ouvre rien,
 * ils s'ouvrent l'un après l'autre : l'écran bouge de lui-même et montre de
 * loin ce qu'on peut toucher. Un appui ouvre le module, ouvert ou non. */
const props = defineProps({
  vues: { type: Array, required: true },
  enPause: { type: Boolean, default: false },
})
const emit = defineEmits(['ouvrir'])

const BASE = import.meta.env.BASE_URL
const ouvert = ref(0)
let minuteur = null

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  minuteur = setInterval(() => {
    if (!props.enPause) ouvert.value = (ouvert.value + 1) % props.vues.length
  }, 4000)
})
onBeforeUnmount(() => clearInterval(minuteur))
</script>

<template>
  <nav class="galerie" aria-label="Les cinq modules">
    <a
      v-for="(v, i) in vues"
      :key="v.key"
      :href="v.lien"
      class="panneau"
      :class="[v.socle, { 'panneau--ouvert': i === ouvert }]"
      :style="{ '--teinte': `var(--mod-${v.key})`, '--rang': i }"
      :aria-describedby="v.distinction ? `distinction-${v.key}` : null"
      @click="emit('ouvrir', $event, v)"
    >
      <img class="panneau__image" :src="`${BASE}${v.capture}`" alt="" decoding="async">
      <span class="panneau__voile" aria-hidden="true" />
      <span class="panneau__titre">
        <span class="panneau__picto"><IconeModule :module="v.key" class="size-full" /></span>
        <!-- Le Trophée idealCO, sur le module qui l'a reçu : sous son nom, la
             statuette d'idealCO et le prix. Le lien garde le nom du module
             pour nom, le prix le décrit. -->
        <span class="panneau__libelle">
          <span class="panneau__nom">{{ v.court }}</span>
          <span v-if="v.distinction" :id="`distinction-${v.key}`" class="panneau__distinction" aria-hidden="true">
            <img :src="`${BASE}${trophee.statuette}`" alt="" width="243" height="467" class="panneau__statuette">
            <span class="truncate">{{ trophee.titre }}</span>
          </span>
        </span>
        <span class="panneau__fleche" aria-hidden="true">
          <Icone :icone="ArrowRight02Icon" class="w-5 h-5" />
        </span>
      </span>
    </a>
  </nav>
</template>

<style scoped>
.galerie {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
@media (max-width: 899px), (orientation: portrait) {
  .galerie { min-height: 440px; }
}
.panneau {
  position: relative;
  isolation: isolate;
  flex: 1 1 0;
  min-height: 56px;
  overflow: hidden;
  border-radius: 20px;
  color: #fff;
  -webkit-tap-highlight-color: transparent;
  animation: arrivee 0.7s cubic-bezier(0.16, 1, 0.3, 1) backwards;
  animation-delay: calc(var(--rang) * 80ms + 150ms);
  transition: flex-grow 0.8s cubic-bezier(0.65, 0, 0.35, 1), transform 0.15s ease;
}
.panneau--ouvert {
  flex-grow: 4.2;
}
.panneau:active {
  transform: scale(0.985);
}
.panneau:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

/* La capture : à peine visible sur la couleur d'un panneau fermé, entière et
   qui s'approche lentement sur le panneau ouvert. */
.panneau__image {
  position: absolute;
  inset: 0;
  z-index: -2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: left 30%;
  opacity: 0;
  transform: scale(1.12);
  transition: opacity 0.8s ease, transform 4.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.panneau--ouvert .panneau__image {
  opacity: 1;
  transform: scale(1);
}
/* Sous le nom, la couleur du module remonte sur la capture pour qu'il se lise. */
.panneau__voile {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(to top, var(--teinte) 0%, color-mix(in oklab, var(--teinte) 75%, transparent) 22%, transparent 55%);
  opacity: 0;
  transition: opacity 0.8s ease;
}
.panneau--ouvert .panneau__voile {
  opacity: 1;
}

.panneau__titre {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 14px 0 20px;
  height: 100%;
  max-height: 72px;
}
/* L'icône du module sur un carré blanc : ses couleurs se perdraient sur la
   sienne. */
.panneau__picto {
  width: 40px;
  height: 40px;
  padding: 5px;
  flex-shrink: 0;
  border-radius: 11px;
  background: #fff;
}
.panneau__libelle {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.panneau__nom {
  min-width: 0;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 22px;
  line-height: 1.1;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: font-size 0.6s cubic-bezier(0.65, 0, 0.35, 1);
}
.panneau--ouvert .panneau__nom {
  font-size: 28px;
}
.panneau__distinction {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.2;
  color: rgba(255, 255, 255, 0.9);
}
.panneau__statuette {
  height: 22px;
  width: auto;
  flex-shrink: 0;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3));
}
.panneau__fleche {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.5);
  transition: background-color 0.5s ease, color 0.5s ease, box-shadow 0.5s ease;
}
.panneau--ouvert .panneau__fleche {
  background: #fff;
  color: var(--color-ink);
  box-shadow: none;
}

@media (min-width: 1536px) {
  .galerie { gap: 12px; }
  .panneau { border-radius: 24px; }
  .panneau__titre { max-height: 92px; padding: 0 20px; gap: 18px; }
  .panneau__picto { width: 52px; height: 52px; padding: 7px; border-radius: 14px; }
  .panneau__nom { font-size: 28px; }
  .panneau__distinction { font-size: 17px; gap: 8px; }
  .panneau__statuette { height: 28px; }
  .panneau--ouvert .panneau__nom { font-size: 38px; }
  .panneau__fleche { width: 56px; height: 56px; }
}
@keyframes arrivee {
  from { opacity: 0; transform: translateX(32px); }
}
@media (prefers-reduced-motion: reduce) {
  .panneau,
  .panneau__image,
  .panneau__voile,
  .panneau__nom { animation: none; transition: none; }
}
</style>
