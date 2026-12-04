<script setup>
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref } from 'vue'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'
import ChampRecherche from '@/components/ville/ChampRecherche.vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { projets } from '@/lib/cartes/catalogue.js'
import { comparable, initialesNom } from '@admin/texte.js'

/* Toutes les communes qui ont déjà leur carte : une recherche qui filtre en
 * direct, les régions en puces, et la liste. Sur le site, chaque commune mène
 * à sa page (`/ville/<slug>`) ; sur le stand, elle ouvre sa carte en couche.
 * Une commune absente se propose à la construction. */
const props = defineProps({
  villes: { type: Array, required: true },
  // Sur le stand, une commune est un bouton qui ouvre sa carte, en plus grand
  stand: { type: Boolean, default: false },
  // Sans recherche, la liste s'ouvre sur ce nombre de communes (0 : toutes)
  limite: { type: Number, default: 0 },
})
const emit = defineEmits(['ouvrir', 'construire'])
const sansAnimation = useSansAnimation()

const recherche = ref('')
const region = ref('')
const indexees = computed(() => props.villes.map((v) => ({ ...v, cle: comparable(`${v.nom} ${v.departement} ${v.region}`) })))
const regions = computed(() => [...new Set(props.villes.map((v) => v.region).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')))
const montrees = computed(() => {
  const q = comparable(recherche.value.trim())
  return indexees.value.filter((v) => (!region.value || v.region === region.value) && (!q || v.cle.includes(q)))
})
const tape = computed(() => recherche.value.trim())
const depliee = ref(false)
const coupee = computed(() => props.limite > 0 && !depliee.value && !tape.value && !region.value && montrees.value.length > props.limite)
const affichees = computed(() => (coupee.value ? montrees.value.slice(0, props.limite) : montrees.value))

const PUCE = 'relative inline-flex shrink-0 items-center rounded-full font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30'
// Les premières communes entrent en cascade, les suivantes sans attendre
const arrivee = (i) => (sansAnimation.value || i > 23 ? {} : {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: i * 0.015 },
})
</script>

<template>
  <div>
    <div class="space-y-3">
      <ChampRecherche v-model="recherche" libelle="Chercher une commune" exemple="Chercher une commune, un département, une région" />
      <div v-if="regions.length > 1" role="group" aria-label="Régions" class="defilement-x -mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        <button
          v-for="r in ['', ...regions]"
          :key="r || 'toutes'"
          type="button"
          :class="[PUCE, stand ? 'h-11 px-4 text-base' : 'h-8 px-3.5 text-[0.8125rem]', region === r ? 'text-background' : 'text-foreground/75 hover:bg-foreground/[0.06] hover:text-foreground']"
          :aria-pressed="region === r"
          @click="region = r"
        >
          <Motion
            v-if="region === r"
            :layout-id="`region-${stand ? 'stand' : 'site'}`"
            class="absolute inset-0 rounded-full bg-foreground"
            :transition="sansAnimation ? { duration: 0 } : { type: 'spring', bounce: 0.2, duration: 0.5 }"
          />
          <span class="relative">{{ r || 'Toutes les régions' }}</span>
        </button>
      </div>
    </div>

    <p class="mt-4 text-sm text-muted-foreground" aria-live="polite">
      {{ montrees.length }} {{ montrees.length > 1 ? 'cartes' : 'carte' }}<template v-if="montrees.length !== villes.length"> sur {{ villes.length }}</template>
    </p>

    <ul class="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3" :class="stand && 'xl:grid-cols-4'">
      <Motion v-for="(v, i) in affichees" :key="v.slug" as="li" v-bind="arrivee(i)">
        <component
          :is="stand ? 'button' : 'a'"
          :type="stand ? 'button' : undefined"
          :href="stand ? undefined : `/ville/${encodeURIComponent(v.slug)}`"
          class="group flex w-full items-center gap-3.5 rounded-2xl p-2 text-left outline-none transition-colors hover:bg-foreground/[0.05] focus-visible:bg-foreground/[0.05] focus-visible:ring-3 focus-visible:ring-ring/30"
          :class="stand && 'min-h-16'"
          @click="stand && emit('ouvrir', v)"
        >
          <span class="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-black/[0.06]">
            <img v-if="v.logo" :src="v.logo" alt="" loading="lazy" decoding="async" class="size-full object-contain">
            <span v-else class="text-xs font-semibold text-neutral-500" aria-hidden="true">{{ initialesNom(v.nom) }}</span>
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate font-medium" :class="stand && 'text-lg'">{{ v.nom }}</span>
            <span class="block truncate text-xs text-muted-foreground" :class="stand && 'text-sm'">
              {{ [v.departement, projets(v.total)].filter(Boolean).join(' · ') }}
            </span>
          </span>
          <Icone :icone="ArrowRight01Icon" class="size-4 shrink-0 text-muted-foreground opacity-0 transition-[opacity,translate] duration-300 ease-sortie group-hover:translate-x-0.5 group-hover:opacity-100" />
        </component>
      </Motion>
    </ul>
    <Button v-if="coupee" variant="outline" class="mt-4 rounded-full" @click="depliee = true">
      Afficher les {{ montrees.length - limite }} autres cartes
    </Button>

    <AnimatePresence>
      <Motion
        v-if="!montrees.length"
        key="vide"
        as="div"
        class="mt-2 rounded-3xl bg-foreground/[0.04] p-6"
        :initial="sansAnimation ? false : { opacity: 0, y: 8 }"
        :animate="{ opacity: 1, y: 0 }"
      >
        <p class="font-medium">Aucune commune de la liste ne correspond à « {{ tape || region }} ».</p>
        <p class="mt-1 text-sm leading-relaxed text-muted-foreground">
          Nous pouvons construire sa carte à partir du site de la commune et de la presse locale, en quelques minutes.
        </p>
        <Button class="mt-4 rounded-full" :size="stand ? 'lg' : 'default'" @click="emit('construire', tape)">
          Construire la carte de {{ tape ? `« ${tape} »` : 'ma commune' }}
        </Button>
      </Motion>
    </AnimatePresence>
  </div>
</template>
