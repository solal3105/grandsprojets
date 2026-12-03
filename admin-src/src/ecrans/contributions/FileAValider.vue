<script setup>
import { inject } from 'vue'
import { AnimatePresence, Motion } from 'motion-v'
import { ArrowRight01Icon, Tick02Icon, ViewIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import { ilYA } from '@/lib/dates.js'
import { suivreLien } from '@/lib/navigation.js'
import { adresses } from './adresses.js'
import { auteur } from './projets.js'
import RepereCategorie from './RepereCategorie.vue'
import VignetteProjet from './VignetteProjet.vue'

/* Les derniers projets proposés qui attendent un administrateur : ce qu'ils
 * sont, qui les a proposés, et les deux gestes qui les font avancer, les
 * publier ou les relire d'abord. Un projet publié quitte la file. */
const props = defineProps({
  projets: { type: Array, required: true },
  total: { type: Number, required: true },
  parCategorie: { type: Object, required: true },
  equipe: { type: Map, default: null },
  enCours: { type: Set, required: true },
})
const emit = defineEmits(['publier', 'tout-voir'])
const { store, formatDate } = inject('contexte')
const naviguer = inject('naviguer')

const texte = () => {
  const n = props.total
  const nombre = n === 1 ? 'Un projet attend' : `${n} projets attendent`
  return `${nombre} votre relecture. ${n === 1 ? 'Il n\'est' : 'Ils ne sont'} pas encore visible${n === 1 ? '' : 's'} sur la carte.`
}
</script>

<template>
  <section aria-labelledby="file-titre" class="mt-12">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id="file-titre" class="flex items-center gap-2.5 font-heading text-xl font-semibold tracking-tight">
          <span class="size-2.5 rounded-full bg-warning" aria-hidden="true" />
          À valider avant publication
        </h2>
        <p class="mt-1.5 text-sm text-pretty text-muted-foreground">{{ texte() }}</p>
      </div>
      <Button v-if="total > projets.length" variant="outline" @click="emit('tout-voir')">
        Voir les {{ total }} projets <Icone :icone="ArrowRight01Icon" data-icon="inline-end" />
      </Button>
    </div>

    <ul class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence :initial="false">
        <Motion
          v-for="(p, i) in projets"
          :key="p.id"
          as="li"
          layout
          :initial="{ opacity: 0, y: 12 }"
          :animate="{ opacity: 1, y: 0, transition: { delay: 0.12 + i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] } }"
          :exit="{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }"
          :data-id="p.id"
          class="group/carte flex flex-col overflow-hidden rounded-4xl bg-card text-card-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10"
        >
          <a
            :href="adresses.projet(p.id)"
            class="block overflow-hidden outline-none"
            tabindex="-1"
            aria-hidden="true"
            @click="suivreLien($event, adresses.projet(p.id), { navigate: naviguer })"
          >
            <VignetteProjet :image="p.cover_url" :categorie="parCategorie[p.category]" grande class="aspect-[16/9] w-full transition-transform duration-500 group-hover/carte:scale-[1.03]" />
          </a>
          <div class="flex flex-1 flex-col p-5">
            <RepereCategorie :categorie="parCategorie[p.category]" :nom="p.category" class="text-xs font-medium text-muted-foreground" />
            <h3 class="mt-2 line-clamp-2 font-medium text-balance">{{ p.project_name || 'Sans nom' }}</h3>
            <p class="mt-1 text-[0.8rem] text-muted-foreground">
              Proposé {{ ilYA(p.created_at, formatDate) }}<template v-if="auteur(p, store, equipe)">, par {{ auteur(p, store, equipe) }}</template>
            </p>
            <div class="mt-auto flex items-center gap-1 pt-5">
              <Button data-action="approve" :data-id="p.id" :disabled="enCours.has(p.id)" @click="emit('publier', p)">
                <Icone :icone="Tick02Icon" /> Publier
              </Button>
              <Button variant="ghost" as="a" :href="adresses.projet(p.id)" @click="suivreLien($event, adresses.projet(p.id), { navigate: naviguer })">
                <Icone :icone="ViewIcon" /> Relire
              </Button>
            </div>
          </div>
        </Motion>
      </AnimatePresence>
    </ul>
  </section>
</template>
