<script setup>
import maplibregl from 'maplibre-gl'
import { onKeyStroke } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref, shallowRef, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CarteFond from '@/components/carte/CarteFond.vue'
import CommandesCarte from '@/components/carte/CommandesCarte.vue'
import EncartDemo from '@/components/coque/EncartDemo.vue'
import EnTeteEspace from '@/components/coque/EnTeteEspace.vue'
import EspaceIntrouvable from '@/components/coque/EspaceIntrouvable.vue'
import OngletsModules from '@/components/coque/OngletsModules.vue'
import Recherche from '@/components/coque/Recherche.vue'
import Tiroir from '@/components/coque/Tiroir.vue'
import { Skeleton } from '@/components/ui/skeleton'
import { fournirCarte } from '@/composables/carte.js'
import { useTelephone } from '@/composables/ecran.js'
import { fournirPage } from '@/composables/page.js'
import { lireEspace } from '@/lib/donnees/espace.js'
import VueParticiper from '@/vues/participer/VueParticiper.vue'
import VueProjets from '@/vues/projets/VueProjets.vue'
import VueTravaux from '@/vues/travaux/VueTravaux.vue'

/* La carte d'un espace : la carte en plein écran, et par-dessus, le panneau
 * du module ouvert (à gauche sur ordinateur, en tiroir sur téléphone), les
 * commandes de la carte et la recherche. Chaque module est une vue qui pose
 * ses couches sur la carte et sa liste dans le panneau. */
const route = useRoute()
const router = useRouter()
const telephone = useTelephone()
const { map } = fournirCarte()

const espace = shallowRef(undefined) // undefined : en lecture ; null : introuvable
watch(() => route.params.ville, async (ville) => {
  espace.value = undefined
  espace.value = await lireEspace(ville).catch(() => null)
}, { immediate: true })

const VUES = { carte: VueProjets, travaux: VueTravaux, participer: VueParticiper }
const module = computed(() => espace.value?.modules.find((m) => m.cle === route.params.module))

// Un module que l'espace n'a pas ouvert mène au premier des siens (comme carte-seo)
watchEffect(() => {
  if (espace.value && !module.value) router.replace({ name: 'carte', params: { ville: espace.value.ville, module: espace.value.modules[0].cle } })
})
watchEffect(() => {
  if (espace.value && module.value) document.title = `${module.value.nom} · ${espace.value.nom} | Open Projets`
})

// La place que prend le panneau : la carte centre ce qu'on regarde à côté
const niveau = ref('milieu')
const hauteurTiroir = ref(0)
const marges = computed(() => (telephone.value
  ? { top: 72, right: 0, bottom: hauteurTiroir.value, left: 0 }
  : { top: 24, right: 72, bottom: 24, left: 440 }))
fournirPage({
  espace,
  telephone,
  marges,
  // Le tiroir prend sa hauteur, puis la carte sa marge (CarteFond l'anime) : on ne la
  // déplace qu'ensuite, sans quoi son mouvement serait interrompu
  deplier: (n) => new Promise((fait) => {
    if (!telephone.value || niveau.value === n) return fait()
    niveau.value = n
    setTimeout(fait, 650)
  }),
})

const fond = ref(null)
const relief = ref(false)
const recherche = ref(false)
onKeyStroke((e) => (e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)), (e) => {
  e.preventDefault()
  recherche.value = true
})

// Une adresse trouvée : la carte y va et la marque d'un repère
let repere = null
function montrerAdresse(a) {
  const el = document.createElement('span')
  el.className = 'repere-adresse'
  repere?.remove()
  repere = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(a.position).addTo(map.value)
  map.value.flyTo({ center: a.position, zoom: 16.5, duration: 1800, essential: true })
}
</script>

<template>
  <EspaceIntrouvable v-if="espace === null" />

  <div v-else-if="espace === undefined" class="fixed inset-0 bg-muted/40">
    <div class="absolute top-3 bottom-3 left-3 hidden w-[408px] flex-col gap-4 rounded-[28px] bg-background/80 p-5 md:flex">
      <div class="flex items-center gap-3"><Skeleton class="size-9 rounded-xl" /><Skeleton class="h-4 w-40" /></div>
      <Skeleton class="h-11 rounded-full" />
      <Skeleton class="mt-4 h-7 w-48" />
      <Skeleton v-for="i in 6" :key="i" class="h-16 rounded-2xl" />
    </div>
  </div>

  <div v-else class="fixed inset-0 overflow-hidden">
    <CarteFond :espace="espace" :fond="fond" :marges="marges" :relief="relief" />

    <!-- Ordinateur : le panneau à gauche -->
    <Motion
      v-if="!telephone"
      as="aside"
      :initial="{ opacity: 0, x: -24 }"
      :animate="{ opacity: 1, x: 0 }"
      :transition="{ type: 'spring', bounce: 0.12, duration: 0.7, delay: 0.15 }"
      class="verre absolute top-3 bottom-3 left-3 z-10 flex w-[408px] flex-col rounded-[28px]"
      aria-label="Panneau de la carte"
    >
      <div class="shrink-0 space-y-4 px-5 pt-5 pb-3">
        <EnTeteEspace :espace="espace" @chercher="recherche = true" />
        <OngletsModules :ville="espace.ville" :modules="espace.modules" :actif="route.params.module" />
      </div>
      <div class="relative min-h-0 flex-1">
        <AnimatePresence mode="wait">
          <Motion
            v-if="module"
            :key="module.cle"
            class="absolute inset-0"
            :initial="{ opacity: 0, y: 10 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, y: -6 }"
            :transition="{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }"
          >
            <component :is="VUES[module.cle]" :module="module" />
          </Motion>
        </AnimatePresence>
      </div>
    </Motion>

    <!-- Téléphone : la barre de l'espace en haut, le tiroir en bas -->
    <template v-else>
      <div class="verre absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-20 rounded-full py-1.5 pr-1.5 pl-4">
        <EnTeteEspace :espace="espace" compact @chercher="recherche = true" />
      </div>
      <Tiroir v-model:niveau="niveau" @hauteur="hauteurTiroir = $event">
        <template #entete>
          <OngletsModules :ville="espace.ville" :modules="espace.modules" :actif="route.params.module" />
        </template>
        <component :is="VUES[module.cle]" v-if="module" :key="module.cle" :module="module" />
      </Tiroir>
    </template>

    <CommandesCarte
      v-model:fond="fond"
      v-model:relief="relief"
      :espace="espace"
      :telephone="telephone"
      class="absolute right-3 z-10"
      :class="telephone ? 'top-[76px]' : 'top-3'"
    />

    <EncartDemo
      :ville="espace.ville"
      :replie-par-defaut="telephone"
      class="absolute z-10"
      :class="telephone ? 'top-[76px] left-3' : 'right-3 bottom-10'"
    />

    <Recherche v-model:open="recherche" :espace="espace" @adresse="montrerAdresse" />
  </div>
</template>
