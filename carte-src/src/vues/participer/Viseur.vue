<script setup>
import { useWindowSize } from '@vueuse/core'
import { Motion } from 'motion-v'
import { computed } from 'vue'
import { usePage } from '@/composables/page.js'

/* Le repère de la pose d'un signalement : il reste au centre de ce qu'on voit
 * de la carte, et c'est la carte qui bouge dessous. Il se soulève pendant
 * qu'on la déplace, et se pose quand elle s'arrête. */
defineProps({ leve: { type: Boolean, default: false }, couleur: { type: String, default: '' } })
const { marges } = usePage()
const { width, height } = useWindowSize()
const position = computed(() => ({
  left: `${marges.value.left + (width.value - marges.value.left - marges.value.right) / 2}px`,
  top: `${marges.value.top + (height.value - marges.value.top - marges.value.bottom) / 2}px`,
}))
</script>

<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed z-[5] transition-[left,top] duration-500 ease-sortie" :style="position" aria-hidden="true">
      <Motion
        class="absolute bottom-0 left-1/2 -translate-x-1/2"
        :initial="{ y: -40, opacity: 0 }"
        :animate="{ y: leve ? -14 : 0, opacity: 1 }"
        :transition="{ type: 'spring', bounce: 0.45, duration: 0.5 }"
      >
        <svg width="44" height="56" viewBox="0 0 44 56" class="drop-shadow-[0_6px_10px_rgb(0_0_0/0.3)]">
          <path d="M22 54c-1.4-6.6-6.3-12-11.6-17.2A17 17 0 1 1 39 25.1c0 4.5-1.8 8.6-4.7 11.7C29 42 23.6 47.4 22 54Z" fill="#fff" />
          <circle cx="22" cy="22" r="13.6" :fill="couleur || 'oklch(0.145 0 0)'" />
          <circle cx="22" cy="22" r="4.5" fill="#fff" />
        </svg>
      </Motion>
      <span
        class="absolute -bottom-1 left-1/2 h-2 w-4 -translate-x-1/2 rounded-[50%] bg-black/30 blur-[2px] transition-transform duration-300"
        :class="leve ? 'scale-50' : 'scale-100'"
      />
    </div>
  </Teleport>
</template>
