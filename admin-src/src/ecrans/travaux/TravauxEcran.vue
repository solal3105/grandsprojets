<script setup>
import { computed, provide, ref } from 'vue'
import { AnimatePresence, Motion } from 'motion-v'
import { Add01Icon, ArrowUpRight01Icon, HardHatIcon, Settings02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import EnTete from '@/components/EnTete.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import { suivreLien } from '@/lib/navigation.js'
import { adresses, lireAdresse } from './adresses.js'
import { modeDe } from './etat.js'
import FormulaireChantier from './FormulaireChantier.vue'
import ListeTravaux from './ListeTravaux.vue'
import ReglagesTravaux from './ReglagesTravaux.vue'

/* La section Travaux : les chantiers que l'espace saisit pour sa carte
 * publique, leur création et leur modification, et pour les administrateurs
 * les réglages du module (onglet). Quand la carte lit un flux open data, les
 * chantiers saisis ici restent consultables mais ne se créent ni ne se
 * modifient plus. Les réglages sont lus une fois et partagés par les pages. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, router } = props.contexte

const vue = ref(lireAdresse(location.pathname))
if (vue.value.page === 'reglages' && !store.isAdmin) vue.value = { page: 'liste' }

// undefined tant que la lecture n'est pas finie ; null pour un module jamais réglé
const reglages = ref(undefined)
const mode = computed(() => modeDe(reglages.value))

/** Ouvre une autre page de la section, l'adresse suit. */
function naviguer(adresse, { remplacer = false } = {}) {
  router.navigate(adresse, { replace: remplacer, skipRender: true })
  vue.value = lireAdresse(adresse)
  window.scrollTo({ top: 0 })
}
provide('naviguer', naviguer)

async function lireReglages() {
  reglages.value = await api.getTravauxConfig().catch(() => null)
  // Un flux open data remplace la saisie : création et modification ramènent à la liste
  if (vue.value.page === 'formulaire' && mode.value.source !== 'saisie') naviguer(adresses.liste, { remplacer: true })
}
lireReglages()

// Une adresse qui ne correspond à rien, ou réservée, est ramenée à la page montrée
const montree = vue.value.page === 'reglages' ? adresses.reglages : vue.value.page === 'liste' ? adresses.liste : null
if (montree && location.pathname !== montree) router.navigate(montree + location.search, { replace: true, skipRender: true })

const cle = computed(() => (vue.value.page === 'formulaire' ? `formulaire-${vue.value.id ?? ''}` : 'section'))
const onglets = [
  { valeur: 'liste', libelle: 'Chantiers', icone: HardHatIcon, attrs: { 'data-tab': 'chantiers' } },
  { valeur: 'reglages', libelle: 'Réglages', icone: Settings02Icon, attrs: { 'data-tab': 'reglages' } },
]
const onglet = computed({
  get: () => vue.value.page,
  set: (page) => naviguer(page === 'reglages' ? adresses.reglages : adresses.liste, { remplacer: true }),
})
// La page Travaux de la carte publique de l'espace, que l'agent compare à ce qu'il saisit
const carte = computed(() => (store.city ? `/ville/${encodeURIComponent(store.city)}/travaux` : null))
const peutCreer = computed(() => reglages.value !== undefined && mode.value.source === 'saisie')
</script>

<template>
  <AnimatePresence mode="wait" :initial="false">
    <Motion
      :key="cle"
      :initial="{ opacity: 0, y: 8 }"
      :animate="{ opacity: 1, y: 0 }"
      :exit="{ opacity: 0, y: -4 }"
      :transition="{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }"
    >
      <FormulaireChantier v-if="vue.page === 'formulaire'" :id="vue.id" :reglages="reglages ?? null" />

      <div v-else class="mx-auto max-w-7xl">
        <EnTete titre="Travaux" module="travaux">
          <Button v-if="carte" as="a" :href="carte" target="_blank" rel="noopener" variant="outline">
            Voir sur la carte publique <Icone :icone="ArrowUpRight01Icon" />
          </Button>
          <Button v-if="vue.page === 'liste' && peutCreer" id="tw-new" as="a" :href="adresses.nouveau" @click="suivreLien($event, adresses.nouveau, { navigate: naviguer })">
            <Icone :icone="Add01Icon" /> Nouveau chantier
          </Button>
        </EnTete>

        <Onglets v-if="store.isAdmin" v-model="onglet" :options="onglets" etiquette="Pages de la section Travaux" ligne class="mt-6">
          <AnimatePresence mode="wait" :initial="false">
            <Motion :key="vue.page" :initial="{ opacity: 0, y: 6 }" :animate="{ opacity: 1, y: 0 }" :exit="{ opacity: 0 }" :transition="{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }">
              <ListeTravaux v-if="vue.page === 'liste'" :reglages="reglages" />
              <ReglagesTravaux v-else :reglages="reglages" @enregistre="reglages = $event" />
            </Motion>
          </AnimatePresence>
        </Onglets>
        <ListeTravaux v-else :reglages="reglages" class="mt-8" />
      </div>
    </Motion>
  </AnimatePresence>
</template>
