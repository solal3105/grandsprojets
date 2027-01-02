<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import EnTeteVue from '@/components/vue/EnTeteVue.vue'
import Puces from '@/components/vue/Puces.vue'
import { Skeleton } from '@/components/ui/skeleton'
import { useCarte, useCouches } from '@/composables/carte.js'
import { useCouchesContexte } from '@/composables/couches-contexte.js'
import { useSansAnimation } from '@/composables/ecran.js'
import { useInteraction } from '@/composables/interaction.js'
import { useChoix, usePage } from '@/composables/page.js'
import { dessinerLigne } from '@admin/carte/animer.js'
import { attendrePoliceIcones } from '@admin/carte/pictos.js'
import { approcher } from '@admin/carte/outils.js'
import { accord } from '@admin/nombres.js'
import { couleurDuTheme } from '@/lib/couleur.js'
import { lireProjets, lireTraces } from '@/lib/donnees/projets.js'
import { mesurer } from '@/lib/mesure.js'
import DetailProjet from './DetailProjet.vue'
import TuileProjet from './TuileProjet.vue'
import { useApproche } from './approche.js'
import { apercuProjet } from './apercu.js'
import { useTheme } from '@admin/theme.js'
import {
  CHOISI, SOURCE, coucheInteractives, filtrerProjets, mettreEnAvant, ouvrirGroupeProjets, poserProjets, projetDe, teinterReperes,
} from '@admin/carte/projets.js'

/* Le module Carte : les projets de l'espace, en tuiles et en tracés. Les
 * catégories filtrent les deux à la fois ; survoler une tuile allume son
 * tracé, et y rapproche la carte si l'on s'y attarde ; choisir un projet dessine le sien, en rapproche la carte et ouvre sa
 * présentation, d'où l'on gagne sa fiche. */
defineProps({ module: { type: Object, required: true } })

const { espace, deplier } = usePage()
const { map } = useCarte()
const sansAnimation = useSansAnimation()
const choix = useChoix('projet')

const projets = shallowRef(null)
const traces = shallowRef(null)
const erreur = ref(false)
const sansTraces = ref(false)
// La liste s'affiche dès que les projets sont lus, les tracés rejoignent la carte ensuite.
// Les repères attendent la police de leurs icônes : dessinés avant, ils resteraient vides
lireProjets(espace.value.ville).then((p) => { projets.value = p }).catch(() => { erreur.value = true })
Promise.all([lireTraces(espace.value.ville), attendrePoliceIcones()])
  .then(([t]) => { traces.value = t })
  .catch(() => { sansTraces.value = true })

const categories = computed(() => espace.value.categories)
const categorie = (cle) => categories.value.find((c) => c.cle === cle)
const repli = couleurDuTheme('--mod-carte')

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

const { theme } = useTheme()
useCouches((m) => poserProjets(m, traces.value, categories.value, repli, { theme: theme.value }), () => traces.value)
watch(theme, (t) => map.value?.once('idle', () => teinterReperes(map.value, t)))

const { montrer } = useInteraction({
  couches: () => coucheInteractives(categories.value),
  source: SOURCE,
  cle: projetDe,
  apercu: (f) => apercuProjet(f, projets.value?.find((p) => p.id === f.properties.id), categorie(f.properties.category), repli, 'Voir le projet'),
  cliquer: (f) => (f.properties.cluster ? ouvrirGroupeProjets(map.value, f) : ouvrir(f.properties.id)),
})

// Survoler une tuile allume son tracé tout de suite, et y rapproche la carte si l'on s'attarde
const approche = useApproche(map, entitesDe, sansAnimation)
function survoler(id) {
  montrer(id)
  if (id == null) approche.sortir()
  else approche.entrer(id)
}
function ouvrir(id) {
  approche.ouvrir()
  choix.ouvrir(id)
}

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

// Choisir : le tracé se dessine et la carte s'en approche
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
    approcher(m, entites, { duree: sansAnimation.value ? 0 : 1300 })
    arreterDessin = dessinerLigne(m, trace, couleur, { duree: 1400, sansAnimation: sansAnimation.value })
  })
}, { flush: 'post' })
onBeforeUnmount(() => arreterDessin())

// Les premières lignes entrent en cascade, les suivantes sans attendre
const delai = (i) => (sansAnimation.value || i > 14 ? 0 : 0.05 + i * 0.03)
</script>

<template>
  <div class="pile h-full">
    <!-- La liste reste en place sous la présentation : on y revient là où on l'a laissée -->
    <div
      class="defilement overflow-y-auto px-5 pb-6 transition-[opacity,translate] duration-300 ease-sortie"
      :class="choisi && 'pointer-events-none absolute inset-0 -translate-x-6 opacity-0'"
      :inert="Boolean(choisi)"
    >
      <div class="space-y-4 pt-2">
        <EnTeteVue titre="Projets" :nombre="projets ? visibles.length : null" :unite="accord(visibles.length, 'projet', 'projets')" />
        <Puces v-if="options.length > 1" v-model="actives" :options="options" libelle="Catégories de projets" />
      </div>

      <p v-if="erreur" class="mt-8 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
        Les projets ne se chargent pas pour le moment. Rechargez la page dans un instant.
      </p>
      <div v-else-if="!projets" class="mt-5 grid grid-cols-2 gap-2.5" aria-busy="true">
        <div v-for="i in 6" :key="i" class="space-y-2"><Skeleton class="aspect-[4/3] w-full rounded-[20px]" /><Skeleton class="h-4 w-4/5" /><Skeleton class="h-3 w-1/3" /></div>
      </div>
      <p v-else-if="!visibles.length" class="mt-8 text-sm text-muted-foreground">
        {{ surLaCarte ? 'Ces informations s\'affichent directement sur la carte.' : 'Aucun projet dans cette catégorie pour le moment.' }}
      </p>

      <p v-if="sansTraces && projets?.length" class="mt-4 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
        Les projets ne se placent pas sur la carte pour le moment. Rechargez la page dans un instant.
      </p>

      <ul v-if="visibles.length" class="mt-4 grid grid-cols-2 gap-2.5">
        <Motion
          v-for="(p, i) in visibles"
          :key="p.id"
          as="li"
          :class="visibles.length === 1 && 'col-span-2'"
          :initial="delai(i) ? { opacity: 0, y: 8 } : false"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ delay: delai(i), duration: 0.35, ease: [0.16, 1, 0.3, 1] }"
        >
          <TuileProjet
            :projet="p"
            :categorie="categorie(p.categorie)"
            :repli="repli"
            :large="visibles.length === 1"
            @click="ouvrir(p.id)"
            @mouseenter="survoler(p.id)"
            @mouseleave="survoler(null)"
          />
        </Motion>
      </ul>
    </div>

    <AnimatePresence>
      <Motion
        v-if="choisi"
        :key="choisi.id"
        class="defilement overflow-y-auto px-5 pb-6"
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
