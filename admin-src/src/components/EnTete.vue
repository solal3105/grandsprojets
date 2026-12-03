<script setup>
/* L'en-tête d'une page : son titre et ses actions principales, rien de plus.
 * Le slot `avant` reçoit un lien de retour au-dessus du titre, le slot
 * `apres` ce qui suit le titre sur la même ligne (l'état d'un projet). */
defineProps({ titre: { type: String, required: true } })
</script>

<template>
  <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div class="min-w-0">
      <slot name="avant" />
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 class="font-heading text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-[1.75rem]">{{ titre }}</h1>
        <slot name="apres" />
      </div>
    </div>
    <div v-if="$slots.default" class="flex shrink-0 flex-wrap items-center gap-2"><slot /></div>
  </header>
</template>
