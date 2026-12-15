<script setup>
import { computed, inject, ref, watch } from 'vue'
import { ArrowLeft01Icon, ArrowRight01Icon, Location01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import { friseDeLaRue, mesureDeLaRue, phraseDeLaSource } from '../lib/coupe.js'
import DessinComposition from './DessinComposition.vue'
import DessinCoupe from './DessinCoupe.vue'
import RubanDeLaRue from './RubanDeLaRue.vue'

/* La coupe d'une rue sous une réponse. Un tronçon : son dessin. Une rue en
 * séquences (profil en travers) : la rue entière vue de haut (RubanDeLaRue),
 * puis la coupe de la séquence choisie ; on passe de l'une à l'autre sur la
 * vue de haut, par les flèches, ou en ouvrant une séquence sur la carte, et
 * « Voir sur la carte » y emmène. Les largeurs sont celles du gestionnaire de voirie.
 * Une séquence qu'il ne mesure pas montre sa composition d'après
 * OpenStreetMap, sans échelle ni largeur (DessinComposition) ; une rue que
 * personne ne mesure n'a pas de vue de haut, seulement ses séquences. */
const props = defineProps({
  coupe: { type: Object, required: true }, // { titre, bandes… } ou { titre, sequences: [{ ref, numero, du, au, longueur_m, coupe }], choisie }
  echange: { type: Object, default: null },
})
const renvois = inject('renvois', {})

const frise = computed(() => friseDeLaRue(props.coupe))
const choisie = ref(Math.max(0, props.coupe.choisie ?? 0))
const seq = computed(() => frise.value[choisie.value])
// D'où viennent les largeurs : la même phrase que sous le dessin d'un document (lib/coupe.js).
const source = computed(() => phraseDeLaSource(props.coupe))

// Une séquence ouverte sur la carte, ou choisie dans le texte : la coupe la suit.
watch(() => renvois.ouvert?.value, (o) => {
  if (!o || (props.echange && o.e !== props.echange)) return
  const i = frise.value.findIndex((q) => q.ref === o.ref)
  if (i >= 0) choisie.value = i
})
const aller = (d) => { choisie.value = Math.min(frise.value.length - 1, Math.max(0, choisie.value + d)) }
// Une rue dont au moins une séquence est mesurée a sa vue de haut, à l'échelle.
const mesuree = computed(() => frise.value.some((q) => q.mesuree))
const surLaCarte = () => renvois.choisir?.(props.echange, seq.value.ref, 'coupe')
</script>

<template>
  <figure class="@container flex flex-col gap-3 rounded-3xl bg-card px-4 py-3.5 ring-1 ring-foreground/8" data-coupe>
    <template v-if="frise.length">
      <figcaption class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span class="text-sm font-medium">{{ coupe.titre }}</span>
        <span class="text-xs text-muted-foreground tabular-nums">{{ mesureDeLaRue(coupe) }}</span>
      </figcaption>

      <RubanDeLaRue v-if="mesuree" :coupe="coupe" :choisie="choisie" @choisir="(i) => (choisie = i)" @survoler="(r) => renvois.survoler?.(r)" />

      <!-- Large : flèches, nom de la séquence, carte sur une ligne. Étroit : le nom au-dessus, flèches et carte dessous. -->
      <div class="flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <div class="flex items-center">
          <Button variant="ghost" size="icon-sm" :disabled="choisie === 0" aria-label="Séquence précédente" @click="aller(-1)"><Icone :icone="ArrowLeft01Icon" class="size-4" /></Button>
          <Button variant="ghost" size="icon-sm" :disabled="choisie === frise.length - 1" aria-label="Séquence suivante" @click="aller(1)"><Icone :icone="ArrowRight01Icon" class="size-4" /></Button>
        </div>
        <span class="order-first basis-full text-xs leading-snug text-pretty text-muted-foreground @sm:order-none @sm:min-w-0 @sm:flex-1 @sm:basis-0" aria-live="polite">{{ seq.intitule }}</span>
        <Button v-if="echange && renvois.choisir" variant="outline" size="xs" class="ml-auto" data-action="sequence-sur-la-carte" @click="surLaCarte"><Icone :icone="Location01Icon" class="size-3" />Voir sur la carte</Button>
      </div>

      <DessinCoupe v-if="seq.coupe" :key="seq.ref" :coupe="{ ...seq.coupe, titre: `Séquence ${seq.numero}` }" />
      <DessinComposition v-else-if="seq.schema" :key="`${seq.ref}-schema`" :schema="{ ...seq.schema, titre: `Séquence ${seq.numero}` }" />
      <p v-else class="rounded-2xl border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">Le gestionnaire ne publie pas de largeur sur cette séquence.</p>
    </template>
    <DessinCoupe v-else :coupe="coupe" />
    <p v-if="source" class="text-xs text-muted-foreground">{{ source }}</p>
  </figure>
</template>
