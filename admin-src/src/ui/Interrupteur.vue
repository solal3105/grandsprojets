<script setup>
/* Un interrupteur oui / non, avec son libellé et une phrase qui dit ce qu'il
 * change. C'est un vrai rôle « switch » : clavier et lecteurs d'écran inclus. */
const actif = defineModel({ type: Boolean, default: false })
defineProps({
  id: { type: String, required: true },
  libelle: { type: String, required: true },
  aide: { type: String, default: '' },
})
</script>

<template>
  <div class="flex items-start justify-between gap-4">
    <div class="min-w-0">
      <label :for="id" class="block cursor-pointer text-[14px] font-medium text-ink dark:text-white">{{ libelle }}</label>
      <p v-if="aide" :id="`${id}-aide`" class="mt-0.5 text-[13px] leading-snug text-ink-muted dark:text-white/60">{{ aide }}</p>
    </div>
    <button
      :id="id"
      type="button"
      role="switch"
      :aria-checked="actif"
      :aria-describedby="aide ? `${id}-aide` : undefined"
      :class="['relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 dark:focus-visible:ring-white/40 dark:focus-visible:ring-offset-nuit-carte',
               actif ? 'bg-ink dark:bg-white' : 'bg-black/15 dark:bg-white/20']"
      @click="actif = !actif"
    >
      <span :class="['inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 dark:bg-nuit-carte', actif ? 'translate-x-[22px] dark:bg-ink' : 'translate-x-0.5']" />
    </button>
  </div>
</template>
