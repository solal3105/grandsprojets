<template>
  <!-- La promesse en une phrase, entre les preuves et les modules : elle
       s'écrit mot à mot à mesure que le visiteur descend. -->
  <div class="conteneur">
    <TextScrollReveal
      class="max-w-[960px] text-balance py-24 font-heading text-[clamp(1.875rem,4.6vw,3.75rem)] font-semibold leading-[1.1] tracking-titre text-ink sm:py-32"
      texte="Vos habitants voient ce qui change dans leur rue. Vos services n'ont qu'une carte à tenir à jour."
    />
  </div>
</template>

<script setup>
import TextScrollReveal from '@/components/inspira/TextScrollReveal.vue'
</script>
