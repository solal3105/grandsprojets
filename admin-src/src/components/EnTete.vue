<script setup>
import { Motion } from 'motion-v'

/* L'en-tête d'une page : un surtitre qui situe, un grand titre dont la suite
 * dit à quoi sert la page, une phrase, et les actions principales à droite.
 * Le slot `avant` reçoit un lien de retour au-dessus du surtitre. */
defineProps({
  surtitre: { type: String, default: '' },
  titre: { type: String, required: true },
  suite: { type: String, default: '' },
  texte: { type: String, default: '' },
})
</script>

<template>
  <Motion
    as="header"
    :initial="{ opacity: 0, y: 12 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }"
    class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
  >
    <div class="min-w-0 max-w-3xl">
      <slot name="avant" />
      <p v-if="surtitre" class="text-sm font-medium text-muted-foreground">{{ surtitre }}</p>
      <h1 class="mt-2 font-heading text-[2rem] leading-[1.08] font-semibold tracking-tight text-balance sm:text-[2.5rem] xl:text-5xl">
        {{ titre }} <span v-if="suite" class="text-muted-foreground/80">{{ suite }}</span>
      </h1>
      <p v-if="texte" class="mt-4 max-w-2xl text-base text-pretty text-muted-foreground">{{ texte }}</p>
    </div>
    <div v-if="$slots.default" class="flex shrink-0 flex-wrap gap-2"><slot /></div>
  </Motion>
</template>
