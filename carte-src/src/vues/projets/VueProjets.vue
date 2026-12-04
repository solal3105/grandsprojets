<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import EnTeteVue from '@/components/vue/EnTeteVue.vue'
import Puces from '@/components/vue/Puces.vue'
import { Skeleton } from '@/components/ui/skeleton'
import { useCarte, useCouches } from '@/composables/carte.js'
import { useCouchesContexte } from '@/composables/couches-contexte.js'
import { useSansAnimation } from '@/composables/ecran.js'
import { useInteraction } from '@/composables/interaction.js'
import { useChoix, usePage } from '@/composables/page.js'
import { dessinerLigne } from '@/lib/carte/animer.js'
import { cadrer } from '@/lib/carte/outils.js'
import { couleurDuTheme } from '@/lib/couleur.js'
import { lireProjets, lireTraces } from '@/lib/donnees/projets.js'
import { mesurer } from '@/lib/mesure.js'
import DetailProjet from './DetailProjet.vue'
import { CHOISI, SOURCE, coucheInteractives, filtrerProjets, mettreEnAvant, poserProjets } from './couches.js'

/* Le module Carte : les projets de l'espace, en liste et en tracés. Les
 * catégories filtrent les deux à la fois ; survoler une ligne allume son
 * tracé ; choisir un projet efface les autres, dessine le sien et ouvre sa
 * présentation, d'où l'on gagne sa fiche. */
defineProps({ module: { type: Object, required: true } })

const { espace, deplier } = usePage()
const { map } = useCarte()
const sansAnimation = useSansAnimation()
const choix = useChoix('projet')

const projets = shallowRef(null)
const traces = shallowRef(null)
const erreur = ref(false)
Promise.all([lireProjets(espace.value.ville), lireTraces(espace.value.ville)])
  .then(([p, t]) => { projets.value = p; traces.value = t })
  .catch(() => { erreur.value = true })

const categories = computed(() => espace.value.categories)
const categorie = (cle) => categories.value.find((c) => c.cle === cle)
const repli = couleurDuTheme('--module-carte')

// Les catégories qui ont des projets, avec leur nombre ; celles qui n'ont que des couches suivent
const actives = ref([])
const options = computed(() => {
  const n = new Map()
  for (const p of projets.value || []) n.set(p.categorie, (n.get(p.categorie) || 0) + 1)
  return categories.value
    .filter((c) => n.has(c.cle) || c.couches.length)
    .map((c) => ({ cle: c.cle, nom: c.nom, icone: c.icone, couleur: c.couleur, nombre: n.get(c.cle) ?? null }))
})
const visibles = computed(() => (projets.value || []).filter((p) => !actives.value.length || actives.value.includes(p.categorie)))
// Une catégorie faite de ses seules couches (un réseau de transport) n'est pas vide : elle est sur la carte
const surLaCarte = computed(() => actives.value.length > 0 && actives.value.every((cle) => categorie(cle)?.couches.length))

const choisi = computed(() => projets.value?.find((p) => p.id === choix.valeur.value) || null)

// La consultation d'un projet et le choix d'une catégorie, mêmes événements que la carte d'avant
watch(() => choisi.value?.id, (id) => {
  if (id != null) mesurer('project_opened', { project_name: choisi.value.nom, category: choisi.value.categorie || null })
})
watch(actives, (cles, avant) => {
  for (const cle of cles) if (!avant?.includes(cle)) mesurer('category_opened', { module: 'carte', category: cle })
})
const entitesDe = (id) => (traces.value?.features || []).filter((f) => f.properties.id === id)

useCouches((m) => poserProjets(m, traces.value, categories.value, repli), () => traces.value)

const { montrer, relier } = useInteraction({
  couches: () => coucheInteractives(categories.value),
  source: SOURCE,
  bulle: (f) => ({ titre: f.properties.project_name, detail: categorie(f.properties.category)?.nom }),
  cliquer: (f) => choix.ouvrir(f.properties.id),
})
watch(traces, (t) => { if (t) requestAnimationFrame(relier) })

// Filtrer : la carte suit la liste
watch([actives, () => traces.value], () => {
  if (map.value?.getSource(SOURCE)) filtrerProjets(map.value, categories.value, actives.value)
}, { flush: 'post' })

// Les couches de contexte des catégories choisies rejoignent celles de l'écran
const contexte = useCouchesContexte()
watch(actives, (cles) => {
  contexte.parCategories.value = new Set(cles.flatMap((cle) => categorie(cle)?.couches || []))
}, { immediate: true })
onBeforeUnmount(() => { contexte.parCategories.value = new Set() })

// Choisir : les autres s'effacent, le tracé se dessine, la carte s'y pose
let arreterDessin = () => {}
watch([choisi, () => map.value, () => traces.value], ([p, m, t]) => {
  if (!m || !t || !m.getSource(CHOISI)) return
  arreterDessin()
  const entites = p ? entitesDe(p.id) : []
  const couleur = p ? (categorie(p.categorie)?.couleur || repli) : repli
  const trace = mettreEnAvant(m, categories.value, p?.id ?? null, entites, couleur)
  if (!p || !entites.length) return
  deplier('milieu').then(() => {
    if (choisi.value !== p) return
    cadrer(m, entites, { maxZoom: 16, duree: sansAnimation.value ? 0 : 1300 })
    arreterDessin = dessinerLigne(m, trace, couleur, { duree: 1400, sansAnimation: sansAnimation.value })
  })
}, { flush: 'post' })
onBeforeUnmount(() => arreterDessin())

// Les premières lignes entrent en cascade, les suivantes sans attendre
const delai = (i) => (sansAnimation.value || i > 14 ? 0 : 0.05 + i * 0.03)
</script>

<template>
  <div class="relative h-full">
    <!-- La liste reste en place sous la présentation : on y revient là où on l'a laissée -->
    <div
      class="defilement absolute inset-0 overflow-y-auto px-5 pb-6 transition-[opacity,translate] duration-300 ease-sortie"
      :class="choisi && 'pointer-events-none -translate-x-6 opacity-0'"
      :inert="Boolean(choisi)"
    >
      <div class="space-y-4 pt-2">
        <EnTeteVue titre="Projets" module="carte" :nombre="projets ? visibles.length : null" :unite="visibles.length > 1 ? 'projets' : 'projet'" />
        <Puces v-if="options.length > 1" v-model="actives" :options="options" libelle="Catégories de projets" />
      </div>

      <p v-if="erreur" class="mt-8 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
        Les projets ne se chargent pas pour le moment. Rechargez la page dans un instant.
      </p>
      <div v-else-if="!projets" class="mt-5 space-y-2" aria-busy="true">
        <div v-for="i in 7" :key="i" class="flex gap-3.5 p-2"><Skeleton class="size-16 rounded-xl" /><div class="flex-1 space-y-2 pt-1"><Skeleton class="h-4 w-4/5" /><Skeleton class="h-3 w-1/3" /></div></div>
      </div>
      <p v-else-if="!visibles.length" class="mt-8 text-sm text-muted-foreground">
        {{ surLaCarte ? 'Ces informations s\'affichent directement sur la carte.' : 'Aucun projet dans cette catégorie pour le moment.' }}
      </p>

      <ul v-else class="mt-4 -mx-2 space-y-0.5">
        <Motion
          v-for="(p, i) in visibles"
          :key="p.id"
          as="li"
          :initial="delai(i) ? { opacity: 0, y: 8 } : false"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: delai(i), duration: 0.35, ease: [0.16, 1, 0.3, 1] }"
        >
          <button
            type="button"
            class="group flex w-full items-center gap-3.5 rounded-2xl p-2 text-left transition-colors outline-none hover:bg-foreground/[0.045] focus-visible:bg-foreground/[0.045] focus-visible:ring-3 focus-visible:ring-ring/30"
            @click="choix.ouvrir(p.id)"
            @mouseenter="montrer(p.id)"
            @mouseleave="montrer(null)"
          >
            <span class="relative size-16 shrink-0 overflow-hidden rounded-[14px] bg-muted">
              <img
                v-if="p.couverture"
                :src="p.couverture"
                alt=""
                loading="lazy"
                class="size-full object-cover transition-transform duration-500 ease-sortie group-hover:scale-[1.06]"
              />
              <IconeDonnee v-else :icone="categorie(p.categorie)?.icone" :couleur="categorie(p.categorie)?.couleur" class="size-full rounded-none text-lg" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="line-clamp-2 text-[0.9375rem] leading-snug font-medium">{{ p.nom }}</span>
              <span class="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <span class="size-1.5 shrink-0 rounded-full" :style="{ backgroundColor: categorie(p.categorie)?.couleur || repli }" aria-hidden="true" />
                <span class="truncate">{{ categorie(p.categorie)?.nom || p.categorie }}</span>
              </span>
            </span>
          </button>
        </Motion>
      </ul>
    </div>

    <AnimatePresence>
      <Motion
        v-if="choisi"
        :key="choisi.id"
        class="defilement absolute inset-0 overflow-y-auto px-5 pb-6"
        :initial="{ opacity: 0, x: 28 }"
        :animate="{ opacity: 1, x: 0 }"
        :exit="{ opacity: 0, x: 28 }"
        :transition="{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }"
      >
        <DetailProjet
          :projet="choisi"
          :categorie="categorie(choisi.categorie)"
          :entites="entitesDe(choisi.id)"
          :ville="espace.ville"
          @fermer="choix.fermer()"
        />
      </Motion>
    </AnimatePresence>
  </div>
</template>
