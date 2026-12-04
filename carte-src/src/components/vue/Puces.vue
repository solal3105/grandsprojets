<script setup>
/* Les filtres d'une liste en pastilles qu'on fait défiler : « Tout », puis
 * chaque catégorie avec son icône et sa couleur. Plusieurs se combinent ; la
 * pastille choisie passe à l'encre, comme tout ce qui agit. */
defineProps({
  options: { type: Array, required: true }, // [{ cle, nom, icone?, couleur? , nombre? }]
  libelle: { type: String, required: true },
})
const actives = defineModel({ type: Array, default: () => [] })

function basculer(cle) {
  actives.value = actives.value.includes(cle) ? actives.value.filter((c) => c !== cle) : [...actives.value, cle]
}
const PUCE = 'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[0.8125rem] font-medium transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/30 active:scale-[0.97]'
const ACTIVE = 'border-foreground bg-foreground text-background'
const INACTIVE = 'border-foreground/10 bg-background/50 text-foreground/80 hover:border-foreground/20 hover:text-foreground dark:bg-white/5'
</script>

<template>
  <div role="group" :aria-label="libelle" class="defilement-x -mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1">
    <button type="button" :class="[PUCE, !actives.length ? ACTIVE : INACTIVE]" :aria-pressed="!actives.length" @click="actives = []">
      Tout
    </button>
    <button
      v-for="o in options"
      :key="o.cle"
      type="button"
      :class="[PUCE, actives.includes(o.cle) ? ACTIVE : INACTIVE]"
      :aria-pressed="actives.includes(o.cle)"
      @click="basculer(o.cle)"
    >
      <i v-if="o.icone" :class="[o.icone, 'text-[0.75rem]']" :style="{ color: actives.includes(o.cle) ? undefined : o.couleur }" aria-hidden="true" />
      <span v-else-if="o.couleur" class="size-2 rounded-full" :style="{ backgroundColor: o.couleur }" aria-hidden="true" />
      {{ o.nom }}
      <span v-if="o.nombre != null" class="tabular-nums opacity-55">{{ o.nombre }}</span>
    </button>
  </div>
</template>
