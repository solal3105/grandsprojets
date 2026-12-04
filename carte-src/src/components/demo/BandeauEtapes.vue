<script setup>
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, Motion } from 'motion-v'
import { ref, watch } from 'vue'
import Icone from '@/components/Icone.vue'
import { Spinner } from '@/components/ui/spinner'
import { useSansAnimation } from '@/composables/ecran.js'
import { ETAPES } from '@/lib/demo/recit.js'

/* Le bandeau du haut : la commune, les cinq étapes, l'action en cours, et
 * l'avancement en filet. Il ne change qu'aux changements d'étape : ce qui se
 * passe à l'instant vit dans l'établi du bas. */
const props = defineProps({ etat: { type: Object, required: true } })
const sansAnimation = useSansAnimation()

// Le logo remplace le nom de la commune s'il se charge ; sinon le nom reste
const logoPret = ref(false)
watch(() => props.etat.logo, () => { logoPret.value = false })
</script>

<template>
  <header class="verre relative mx-auto w-full max-w-5xl overflow-hidden rounded-[1.75rem]" aria-label="Construction de la carte">
    <div class="flex items-center gap-4 px-4 py-3 sm:gap-6 sm:px-5">
      <!-- La commune : son logo, ou son nom -->
      <div class="flex h-11 max-w-36 min-w-0 shrink-0 items-center sm:max-w-44">
        <img
          v-show="etat.logo && logoPret"
          :src="etat.logo || undefined"
          alt=""
          class="max-h-11 max-w-full object-contain"
          @load="logoPret = true"
          @error="logoPret = false"
        >
        <span v-if="!etat.logo || !logoPret" class="truncate text-lg font-semibold tracking-tight">{{ etat.commune?.nom }}</span>
      </div>

      <!-- Les cinq étapes : seule l'étape en cours porte son nom, les autres
           tiennent dans leur pastille ; aucun nom n'est jamais coupé -->
      <ol class="hidden shrink-0 items-center gap-2 md:flex" aria-label="Étapes de la construction">
        <li v-for="(nom, i) in ETAPES" :key="nom" class="flex items-center gap-2" :aria-current="i === etat.etape ? 'step' : undefined">
          <span
            class="relative flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all duration-500"
            :class="i < etat.etape ? 'bg-primary text-primary-foreground' : i === etat.etape ? 'bg-primary text-primary-foreground ring-4 ring-primary/15' : 'bg-foreground/8 text-muted-foreground'"
            :title="i === etat.etape ? undefined : nom"
          >
            <Icone v-if="i < etat.etape" :icone="Tick02Icon" class="size-4" />
            <template v-else>{{ i + 1 }}</template>
            <span v-if="i === etat.etape && !sansAnimation" class="absolute inset-0 animate-ping rounded-full bg-primary/25" aria-hidden="true" />
          </span>
          <Motion
            v-if="i === etat.etape"
            as="span"
            class="text-sm font-semibold whitespace-nowrap"
            :initial="sansAnimation ? false : { opacity: 0, x: -6 }"
            :animate="{ opacity: 1, x: 0 }"
            :transition="{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }"
          >
            {{ nom }}
          </Motion>
          <span v-else class="sr-only">{{ nom }}</span>
          <span v-if="i < ETAPES.length - 1" class="h-px w-6 bg-foreground/10" aria-hidden="true">
            <span class="block h-full origin-left bg-primary transition-transform duration-700" :class="i < etat.etape ? 'scale-x-100' : 'scale-x-0'" />
          </span>
        </li>
      </ol>

      <!-- L'action en cours -->
      <div class="flex min-w-0 flex-1 items-center justify-end gap-3 md:border-l md:pl-5" aria-live="polite">
        <span class="flex size-8 shrink-0 items-center justify-center">
          <Icone v-if="etat.etapeFaite" :icone="Tick02Icon" class="size-5" />
          <Spinner v-else class="size-5" />
        </span>
        <AnimatePresence mode="wait">
          <Motion
            :key="etat.libelle"
            as="span"
            class="min-w-0 flex-1 text-right md:text-left"
            :initial="sansAnimation ? false : { opacity: 0, y: 8 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="sansAnimation ? undefined : { opacity: 0, y: -8 }"
            :transition="{ duration: 0.3 }"
          >
            <span class="block truncate text-sm font-semibold">{{ etat.libelle }}</span>
            <span class="block truncate text-xs text-muted-foreground">
              <span class="md:hidden">Étape {{ Math.min(ETAPES.length, Math.max(1, etat.etape + 1)) }} sur {{ ETAPES.length }}<template v-if="etat.detail"> · </template></span>{{ etat.detail }}
            </span>
          </Motion>
        </AnimatePresence>
      </div>
      <!-- Ce que la page ajoute au bout du bandeau (le retour du stand) -->
      <slot name="fin" />
    </div>

    <!-- L'avancement, en filet sous le bandeau -->
    <div
      class="absolute inset-x-0 bottom-0 h-[3px] bg-foreground/5"
      role="progressbar"
      aria-label="Avancement de la construction"
      :aria-valuenow="Math.round(etat.avancement)"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span class="block h-full origin-left bg-primary transition-transform duration-700 ease-out" :style="{ transform: `scaleX(${Math.min(100, etat.avancement) / 100})` }" />
    </div>
  </header>
</template>
