<script setup>
import { mapboxgl } from '@admin/carte/nouvelle.js'
import { onKeyStroke } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref, toRef, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CarteFond from '@/components/carte/CarteFond.vue'
import CommandesCarte from '@/components/carte/CommandesCarte.vue'
import EncartDemo from '@/components/coque/EncartDemo.vue'
import EnTeteEspace from '@/components/coque/EnTeteEspace.vue'
import OngletsModules from '@/components/coque/OngletsModules.vue'
import Recherche from '@/components/coque/Recherche.vue'
import Tiroir from '@/components/coque/Tiroir.vue'
import { fournirCarte } from '@/composables/carte.js'
import { fournirCouchesContexte } from '@/composables/couches-contexte.js'
import { useSansAnimation, useTelephone } from '@/composables/ecran.js'
import { fournirPage } from '@/composables/page.js'
import { lireProjets } from '@/lib/donnees/projets.js'
import { mesurer } from '@/lib/mesure.js'
import { poserTete } from '@/lib/tete.js'
import VueParticiper from '@/vues/participer/VueParticiper.vue'
import VueProjets from '@/vues/projets/VueProjets.vue'
import VueTravaux from '@/vues/travaux/VueTravaux.vue'
import { useAvisConfirmation } from '@/vues/participer/avis.js'
import { metaCarte } from '@titres'

/* L'écran d'un espace : la carte en plein écran, et par-dessus, le panneau
 * du module ouvert (à gauche sur ordinateur, en tiroir sur téléphone), les
 * commandes de la carte et la recherche. Chaque module est une vue qui pose
 * ses couches sur la carte et sa liste dans le panneau. Ce que l'espace a
 * choisi de montrer (ses réglages) décide des commandes présentes. */
const props = defineProps({ espace: { type: Object, required: true } })

const route = useRoute()
const router = useRouter()
const telephone = useTelephone()
const sansAnimation = useSansAnimation()
const { map, prete } = fournirCarte()
fournirCouchesContexte(props.espace, map, prete)
const reglage = (cle) => props.espace.reglages.has(cle)

const VUES = { carte: VueProjets, travaux: VueTravaux, participer: VueParticiper }
const module = computed(() => props.espace.modules.find((m) => m.cle === route.params.module))
// Un seul module : pas d'onglets, le panneau commence par ce qu'il montre
const plusieurs = computed(() => props.espace.modules.length > 1)

// Un module que l'espace n'a pas ouvert mène au premier des siens (comme carte-seo)
watchEffect(() => {
  if (!module.value) router.replace({ name: 'carte', params: { ville: props.espace.ville, module: props.espace.modules[0].cle }, query: route.query })
})

// Le titre et le h1 que carte-seo a posés pour les robots, et les mêmes en changeant de module
watch(module, (m) => {
  if (!m) return
  const meta = metaCarte(m.cle, props.espace.nom)
  poserTete({ titre: meta.title, entete: meta.name, description: meta.description, favicon: props.espace.favicon })
  mesurer('module_opened', { module: m.cle })
}, { immediate: true })

useAvisConfirmation()

// Les anciennes adresses d'un projet (?cat=…&project=…, partagées depuis la
// carte d'avant) ouvrent le même projet
const { cat, project } = route.query
if (project && route.params.module === 'carte') {
  lireProjets(props.espace.ville).then((liste) => {
    const slug = String(project).toLowerCase()
    const categorie = String(cat || '').toLowerCase()
    const trouve = liste.find((p) => p.slug === slug && (!categorie || [p.slugCategorie, String(p.categorie).toLowerCase()].includes(categorie)))
      || liste.find((p) => p.slug === slug)
    const reste = { ...route.query }
    delete reste.cat
    delete reste.project
    router.replace({ query: trouve ? { ...reste, projet: trouve.id } : reste })
  }).catch(() => {})
}

// La place que prend le panneau : la carte centre ce qu'on regarde à côté
const niveau = ref('milieu')
const hauteurTiroir = ref(0)
// Une fenêtre trop basse pour le tiroir (Tiroir.vue) : la carte en haut de la page, le panneau dessous
const serre = ref(false)
const marges = computed(() => (telephone.value
  ? { top: 72, right: 0, bottom: hauteurTiroir.value, left: 0 }
  : { top: 24, right: 72, bottom: 24, left: 440 }))
fournirPage({
  espace: toRef(props, 'espace'),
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
const penchee = ref(false)
const recherche = ref(false)
onKeyStroke((e) => (e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)), (e) => {
  if (!reglage('search')) return
  e.preventDefault()
  recherche.value = true
})

// Une adresse trouvée : la carte y va et la marque d'un repère
let repere = null
function montrerAdresse(a) {
  const m = map.value
  if (!m) return
  const el = document.createElement('span')
  el.className = 'repere-adresse'
  repere?.remove()
  repere = new mapboxgl.Marker({ element: el, anchor: 'bottom' }).setLngLat(a.position).addTo(m)
  m.flyTo({ center: a.position, zoom: 16.5, duration: 1800, essential: true })
}

const ARRIVEE = { type: 'spring', bounce: 0.12, duration: 0.7 }
const arrivee = (delai, depart) => (sansAnimation.value ? {} : { initial: { opacity: 0, ...depart }, animate: { opacity: 1, x: 0, y: 0 }, transition: { ...ARRIVEE, delay: delai } })
</script>

<template>
  <!-- Sur le papier, la page s'écoule : le panneau et sa liste entière, sans la carte (style.css) ni ses commandes -->
  <div
    class="fixed inset-0 print:static print:overflow-visible"
    :class="telephone && serre ? 'flex flex-col overflow-y-auto' : 'overflow-hidden'"
    :style="{ '--tiroir': `${telephone ? hauteurTiroir : 0}px` }"
  >
    <!-- Ordinateur : le panneau à gauche -->
    <Motion
      v-if="!telephone"
      as="aside"
      v-bind="arrivee(0.15, { x: -24 })"
      class="verre absolute top-3 left-3 z-10 flex max-h-[calc(100%-1.5rem)] w-[408px] flex-col rounded-[28px] print:static print:max-h-none print:w-auto"
      aria-label="Panneau de la carte"
    >
      <div class="shrink-0 space-y-4 px-5 pt-5 pb-3">
        <EnTeteEspace :espace="espace" @chercher="recherche = true" />
        <OngletsModules v-if="plusieurs" :ville="espace.ville" :modules="espace.modules" :actif="route.params.module" />
      </div>
      <!-- Le panneau prend la hauteur de ce qu'il montre, jusqu'au bas de l'écran -->
      <div class="pile min-h-0">
        <AnimatePresence mode="wait">
          <Motion
            v-if="module"
            :key="module.cle"
            class="pile"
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
      <Motion
        v-bind="arrivee(0.1, { y: -16 })"
        class="verre absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-20 rounded-full py-1.5 pr-1.5 pl-4 print:static"
      >
        <EnTeteEspace :espace="espace" compact @chercher="recherche = true" />
      </Motion>
      <Tiroir v-model:niveau="niveau" :class="serre && 'order-2'" @hauteur="hauteurTiroir = $event" @serre="serre = $event">
        <template v-if="plusieurs" #entete>
          <OngletsModules :ville="espace.ville" :modules="espace.modules" :actif="route.params.module" />
        </template>
        <component :is="VUES[module.cle]" v-if="module" :key="module.cle" :module="module" />
      </Tiroir>
    </template>

    <!-- Le tiroir déplié couvre les commandes : elles ne se laissent plus atteindre au clavier.
         Dans une fenêtre trop basse, elles tiennent tout le haut de la page, au-dessus du panneau -->
    <Motion
      v-bind="arrivee(0.3, { x: 16 })"
      class="z-10 print:hidden"
      :class="!telephone ? 'absolute top-3 right-3' : serre ? 'pointer-events-none order-1 flex min-h-dvh shrink-0 justify-end px-3 pt-[76px] pb-3 *:pointer-events-auto' : 'absolute top-[76px] right-3'"
      :inert="(telephone && !serre && niveau === 'haut') || undefined"
    >
      <CommandesCarte v-model:fond="fond" v-model:penchee="penchee" :espace="espace" :telephone="telephone" />
    </Motion>

    <EncartDemo
      :ville="espace.ville"
      :replie-par-defaut="telephone"
      class="absolute z-10"
      :class="telephone ? 'top-[76px] left-3' : 'right-3 bottom-10'"
    />

    <Recherche v-if="reglage('search')" v-model:open="recherche" :espace="espace" @adresse="montrerAdresse" />

    <!-- Sous tout le reste, mais la dernière au clavier : le panneau et les commandes passent avant la carte et ses sources -->
    <CarteFond :espace="espace" :fond="fond" :marges="marges" :penchee="penchee" class="-z-10" />
  </div>
</template>
