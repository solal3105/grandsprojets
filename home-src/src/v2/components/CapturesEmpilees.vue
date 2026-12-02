<template>
  <!-- Les captures de plusieurs fonctions, posées l'une sur l'autre : seule
       celle de la fonction lue est visible et répond à la souris, au doigt et
       au clavier. -->
  <div class="relative aspect-[16/10] bg-white">
    <div
      v-for="(f, i) in fonctions" :key="f.titre"
      class="absolute inset-0 transition-opacity duration-500"
      :class="i === active ? 'opacity-100' : 'pointer-events-none opacity-0'"
      :aria-hidden="i !== active || undefined" :inert="i !== active || undefined"
    >
      <CaptureFonction :fonction="f" :actif="i === active" />
    </div>
  </div>
</template>

<script setup>
import CaptureFonction from './CaptureFonction.vue'

defineProps({
  fonctions: { type: Array, required: true },
  active: { type: Number, default: 0 },
})
</script>
