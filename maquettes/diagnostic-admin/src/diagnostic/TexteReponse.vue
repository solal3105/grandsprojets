<script setup>
import { computed } from 'vue'
import { blocs } from '@/lib/reponse.js'
import Renvoi from './Renvoi.vue'
import TableauReponse from './TableauReponse.vue'

/* Le texte de la réponse, tel que le moteur l'écrit : paragraphes, gras,
 * tableaux et renvois numérotés vers les objets lus. */
const props = defineProps({
  texte: { type: String, default: '' },
  refs: { type: Array, default: () => [] },
  enCours: { type: Boolean, default: false },
})
const emit = defineEmits(['survol', 'choisir'])

const lecture = computed(() => blocs(props.texte, props.refs).blocs)
</script>

<template>
  <div class="flex flex-col gap-3.5 text-[15px] leading-7 text-foreground/90">
    <template v-for="(b, i) in lecture" :key="i">
      <template v-if="b.type === 'tableau'">
        <TableauReponse :tableau="b" />
        <p v-if="b.renvoisApres?.length" class="-mt-1.5 text-sm text-muted-foreground">
          Exemples sur la carte
          <Renvoi v-for="r in b.renvoisApres" :key="r.numero" :renvoi="r" @survol="emit('survol', $event)" @choisir="emit('choisir', $event)" />
        </p>
      </template>
      <p v-else class="text-pretty">
        <template v-for="(m, j) in b.morceaux" :key="j">
          <strong v-if="m.type === 'gras'" class="font-semibold text-foreground">{{ m.texte }}</strong>
          <span v-else-if="m.type === 'renvois'" class="whitespace-nowrap">
            <Renvoi v-for="r in m.refs" :key="r.numero" :renvoi="r" @survol="emit('survol', $event)" @choisir="emit('choisir', $event)" />
          </span>
          <template v-else>{{ m.texte }}</template>
        </template>
        <span v-if="b.renvoisApres?.length" class="whitespace-nowrap">
          <Renvoi v-for="r in b.renvoisApres" :key="r.numero" :renvoi="r" @survol="emit('survol', $event)" @choisir="emit('choisir', $event)" />
        </span>
        <span v-if="enCours && i === lecture.length - 1" class="curseur" aria-hidden="true" />
      </p>
    </template>
  </div>
</template>

<style scoped>
.curseur { display: inline-block; width: 0.5rem; height: 1rem; margin-left: 0.2rem; vertical-align: -0.15em; border-radius: 2px; background: var(--primary); animation: clignote 1s steps(2) infinite; }
@keyframes clignote { 50% { opacity: 0; } }
</style>
