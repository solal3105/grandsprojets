<script setup>
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import FondTrame from '@/components/ui/FondTrame.vue'

/* L'ouverture d'un écran de l'administration, sur le modèle des pages du site :
 * un chapeau, un titre en deux temps (la chose, puis ce qu'elle change),
 * une phrase, les actions à droite, et la trame de carte en fond. */
defineProps({
  chapeau: { type: String, default: '' },
  titre: { type: String, required: true },
  suite: { type: String, default: '' },
  texte: { type: String, default: '' },
})
</script>

<template>
  <header class="relative">
    <FondTrame class="-inset-x-10 -top-10 h-[320px] dark:hidden" foyer="15% 0%" etendue="80% 70%" />
    <FondTrame sombre class="-inset-x-10 -top-10 hidden h-[320px] dark:block" foyer="15% 0%" etendue="80% 70%" />
    <div class="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <BlurReveal :delay="0.08">
        <p v-if="chapeau" class="chapeau dark:text-white/60">{{ chapeau }}</p>
        <h1 class="adm-page-title mt-2 text-balance font-heading text-[34px] font-semibold leading-[1.02] tracking-display text-ink dark:text-white sm:text-[44px]">
          {{ titre }}<template v-if="suite">{{ " " }}<span class="text-ink-muted dark:text-white/45">{{ suite }}</span></template>
        </h1>
        <p v-if="texte" class="mt-3 max-w-lg text-pretty text-[15px] leading-relaxed text-ink-soft dark:text-white/65">{{ texte }}</p>
      </BlurReveal>
      <div v-if="$slots.default" class="flex shrink-0 flex-wrap gap-2"><slot /></div>
    </div>
  </header>
</template>
