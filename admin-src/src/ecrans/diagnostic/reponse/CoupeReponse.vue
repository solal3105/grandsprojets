<script setup>
import { computed, inject, ref, watch } from 'vue'
import { ArrowLeft01Icon, ArrowRight01Icon, Location01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import { friseDeLaRue } from '../lib/coupe.js'
import { nombre, pluriel } from '@/lib/nombres.js'
import DessinCoupe from './DessinCoupe.vue'

/* La coupe d'une rue sous une réponse. Un tronçon : son dessin. Une rue en
 * séquences (profil en travers) : une seule coupe pour toute la rue, avec au
 * dessus la frise de ses séquences à l'échelle de leur longueur (les non
 * mesurées en pointillé) ; on passe de l'une à l'autre sur la frise, par les
 * flèches, ou en ouvrant une séquence sur la carte, et « Voir sur la carte »
 * y emmène. Les largeurs sont celles du gestionnaire de voirie. */
const props = defineProps({
  coupe: { type: Object, required: true }, // { titre, bandes… } ou { titre, sequences: [{ ref, numero, du, au, longueur_m, coupe }], choisie }
  echange: { type: Object, default: null },
})
const renvois = inject('renvois', {})

const frise = computed(() => friseDeLaRue(props.coupe))
const choisie = ref(Math.max(0, props.coupe.choisie ?? 0))
const seq = computed(() => frise.value[choisie.value])
const longueur = computed(() => props.coupe.sequences?.reduce((a, q) => a + (Number(q.longueur_m) || 0), 0) || 0)
const source = computed(() => (props.coupe.sequences ? props.coupe.sequences.find((q) => q.coupe?.source)?.coupe.source : props.coupe.source))

// Une séquence ouverte sur la carte, ou choisie dans le texte : la coupe la suit.
watch(() => renvois.ouvert?.value, (o) => {
  if (!o || (props.echange && o.e !== props.echange)) return
  const i = frise.value.findIndex((q) => q.ref === o.ref)
  if (i >= 0) choisie.value = i
})
const aller = (d) => { choisie.value = Math.min(frise.value.length - 1, Math.max(0, choisie.value + d)) }
const surLaCarte = () => renvois.choisir?.(props.echange, seq.value.ref, 'coupe')
</script>

<template>
  <figure class="@container flex flex-col gap-3 rounded-3xl bg-card px-4 py-3.5 ring-1 ring-foreground/8" data-coupe>
    <template v-if="frise.length">
      <figcaption class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span class="text-sm font-medium">{{ coupe.titre }}</span>
        <span class="text-xs text-muted-foreground tabular-nums">{{ pluriel(frise.length, 'séquence', 'séquences') }}<template v-if="longueur">, {{ nombre(longueur) }} m</template></span>
      </figcaption>

      <div class="flex gap-0.5" role="group" :aria-label="`Séquences de ${coupe.titre}`" data-frise>
        <button
          v-for="(q, i) in frise" :key="q.ref" type="button"
          :class="['flex h-6 items-center justify-center overflow-hidden rounded-sm text-[11px] tabular-nums transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                   i === choisie ? 'min-w-6 bg-foreground text-background' : q.mesuree ? 'min-w-2 bg-muted-foreground/25 text-muted-foreground hover:bg-muted-foreground/40' : 'min-w-2 border border-dashed border-muted-foreground/45 text-muted-foreground hover:bg-muted']"
          :style="{ flexGrow: q.part, flexBasis: 0 }"
          :aria-pressed="i === choisie" :aria-label="q.mesuree ? q.intitule : `${q.intitule}, pas de largeur mesurée`" :title="q.intitule"
          @click="choisie = i"
        >
          <span v-if="i === choisie || q.part >= 0.05">{{ q.numero }}</span>
        </button>
      </div>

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
      <p v-else class="rounded-2xl border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">Le gestionnaire ne publie pas de largeur sur cette séquence.</p>
    </template>
    <DessinCoupe v-else :coupe="coupe" />
    <p v-if="source" class="text-xs text-muted-foreground">Largeurs mesurées par {{ source }}.</p>
  </figure>
</template>
