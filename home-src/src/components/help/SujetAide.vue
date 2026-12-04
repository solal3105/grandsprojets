<script setup>
import { computed } from 'vue'

/* Un sujet de l'aide (src/v2/data/aide.js) : son titre, ses paragraphes, ses
 * étapes numérotées, sa note et sa capture. Le même rendu sert la page de
 * l'aide et les guides imprimables. */
const props = defineProps({
  sujet: { type: Object, required: true },
})

const paragraphes = computed(() => [].concat(props.sujet.texte || []))
const image = computed(() => props.sujet.image && `${import.meta.env.BASE_URL}img/aide/${props.sujet.image}.webp`)
</script>

<template>
  <section class="sujet">
    <h3 class="font-heading text-lg font-semibold text-ink">{{ sujet.titre }}</h3>
    <p v-for="p in paragraphes" :key="p" class="texte mt-3">{{ p }}</p>
    <ol v-if="sujet.etapes" class="etapes mt-4">
      <li v-for="e in sujet.etapes" :key="e" class="texte">{{ e }}</li>
    </ol>
    <p v-if="sujet.note" class="mt-4 rounded-xl bg-paper px-4 py-3 text-[14px] leading-relaxed text-ink-soft">{{ sujet.note }}</p>
    <img
      v-if="image"
      :src="image"
      :alt="`Capture de l'administration : ${sujet.titre.toLowerCase()}`"
      class="mt-5 w-full rounded-xl border border-line"
      loading="lazy"
      width="1600"
      height="1000"
    >
  </section>
</template>

<style scoped>
.etapes {
  counter-reset: etape;
  display: grid;
  gap: 0.75rem;
}
.etapes li {
  counter-increment: etape;
  position: relative;
  padding-left: 2.25rem;
}
.etapes li::before {
  content: counter(etape);
  position: absolute;
  left: 0;
  top: 0.1rem;
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 9999px;
  background: var(--color-ink);
  color: var(--color-paper);
  font-size: 0.75rem;
  font-weight: 600;
}
</style>
