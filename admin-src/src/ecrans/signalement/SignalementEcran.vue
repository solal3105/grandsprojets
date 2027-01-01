<script setup>
import { computed, provide, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AnimatePresence, Motion } from 'motion-v'
import {
  Add01Icon, Alert02Icon, Download01Icon, InboxIcon, LockIcon, Settings02Icon, Tag01Icon, TaskDone01Icon,
} from '@hugeicons/core-free-icons'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { TooltipProvider } from '@/components/ui/tooltip'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import { PAGES, pageDe } from './adresses.js'
import CategoriesSignalement from './CategoriesSignalement.vue'
import FileSignalements from './FileSignalements.vue'
import ReglagesSignalement from './ReglagesSignalement.vue'
import StatutsSignalement from './StatutsSignalement.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'

/* La section Signalement : la file des signalements des habitants, que toute
 * l'équipe traite, et pour les administrateurs ce qu'on peut signaler, les
 * mots des statuts et les réglages du module, en onglets. Les catégories et
 * les statuts de l'espace sont lus une fois et partagés par les onglets. La
 * file contient des données personnelles : la section est fermée à qui n'est
 * pas de l'équipe, la base restant la vraie barrière. */
const route = useRoute()
const router = useRouter()

const equipe = store.isAdmin || store.isInvited
// Les onglets autres que la file sont réservés aux administrateurs
const page = computed(() => (store.isAdmin ? pageDe(route) : 'file'))
const referentiel = reactive({ categories: [], statuts: [], lu: false })

async function relireReferentiel() {
  const [categories, statuts] = await Promise.all([api.getParticiperCategories(), api.getParticiperStatuts()])
  Object.assign(referentiel, { categories, statuts, lu: true })
}

/* L'aperçu de tous les signalements (sans texte ni photo) : la carte, les
 * chiffres de la file et le nombre de chaque catégorie et de chaque statut.
 * Relu après chaque changement d'un signalement. Le délai de rappel des
 * réglages dit quand un signalement à traiter est en retard. */
const apercu = reactive({ lignes: [], lu: false, erreur: '', alerte: 7 })
let jetonApercu = 0
async function relireApercu() {
  const n = ++jetonApercu
  try {
    const lignes = await api.getParticiperApercu()
    if (n === jetonApercu) Object.assign(apercu, { lignes, lu: true, erreur: '' })
  } catch (e) {
    console.error('[administration] aperçu des signalements', e)
    if (n === jetonApercu) Object.assign(apercu, { lu: true, erreur: e.message })
  }
}
/* Sans adresse, la carte annonce aux habitants que leurs signalements ne sont
 * transmis à personne : la file le dit à ceux qui peuvent la régler. */
const sansAdresse = ref(false)
function prendreReglages(r) {
  if (r?.alerte_jours) apercu.alerte = r.alerte_jours
  sansAdresse.value = !r?.notify_email
}
if (equipe) {
  relireReferentiel()
  relireApercu()
  // Les réglages ne se lisent que par les administrateurs : le délai par défaut vaut pour les autres
  if (store.isAdmin) api.getParticiperSettings().then(prendreReglages).catch(() => {})
}
provide('referentiel', referentiel)
provide('relireReferentiel', relireReferentiel)
provide('apercu', apercu)
provide('relireApercu', relireApercu)

const onglets = [
  { valeur: 'file', libelle: 'Signalements', icone: InboxIcon, attrs: { 'data-tab': 'file' } },
  { valeur: 'categories', libelle: 'Catégories', icone: Tag01Icon, attrs: { 'data-tab': 'categories' } },
  { valeur: 'statuts', libelle: 'Statuts', icone: TaskDone01Icon, attrs: { 'data-tab': 'statuts' } },
  { valeur: 'reglages', libelle: 'Réglages', icone: Settings02Icon, attrs: { 'data-tab': 'reglages' } },
]
const onglet = computed({
  get: () => page.value,
  set: (p) => router.replace(PAGES[p]),
})
// Une adresse réservée est ramenée à la file
if (equipe && route.name !== PAGES[page.value].name) router.replace({ ...PAGES[page.value], query: route.query })

const file = ref(null)
const categories = ref(null)
</script>

<template>
  <TooltipProvider :delay-duration="200">
    <div :class="['mx-auto', page === 'file' ? 'max-w-[90rem]' : 'max-w-6xl']">
      <EnTete titre="Signalement" module="participer">
        <template v-if="equipe">
          <Button v-if="page === 'file'" id="pt-export-btn" variant="outline" :disabled="file?.exportEnCours" @click="file?.exporter()">
            <Icone :icone="Download01Icon" /> Exporter en tableur
          </Button>
          <Button v-else-if="page === 'categories'" id="ptcat-add" @click="categories?.nouvelle()">
            <Icone :icone="Add01Icon" /> Nouvelle catégorie
          </Button>
        </template>
      </EnTete>

      <EtatVide v-if="!equipe" seul class="mt-8" :icone="LockIcon" titre="Section réservée à l'équipe" texte="Les signalements des habitants ne sont lisibles que par l'équipe de la collectivité. Demandez à un administrateur de l'espace de vous inviter." />

      <Onglets v-else-if="store.isAdmin" v-model="onglet" :options="onglets" etiquette="Pages de la section Signalement" ligne class="mt-6">
        <AnimatePresence mode="wait" :initial="false">
          <Motion :key="page" :initial="{ opacity: 0, y: 6 }" :animate="{ opacity: 1, y: 0 }" :exit="{ opacity: 0 }" :transition="{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }">
            <Alert v-if="page === 'file' && sansAdresse" id="pt-sans-adresse" variant="warning" class="mb-6">
              <Icone :icone="Alert02Icon" />
              <AlertTitle>Personne n'est prévenu des nouveaux signalements</AlertTitle>
              <AlertDescription>
                <p>L'espace n'a pas d'adresse où les recevoir, et la carte dit aux habitants que leur signalement n'est transmis à personne.</p>
                <Button variant="outline" size="sm" class="mt-2" @click="onglet = 'reglages'">Ajouter une adresse dans les réglages</Button>
              </AlertDescription>
            </Alert>
            <FileSignalements v-if="page === 'file'" ref="file" />
            <CategoriesSignalement v-else-if="page === 'categories'" ref="categories" />
            <StatutsSignalement v-else-if="page === 'statuts'" />
            <ReglagesSignalement v-else @enregistres="prendreReglages" />
          </Motion>
        </AnimatePresence>
      </Onglets>

      <FileSignalements v-else ref="file" class="mt-8" />
    </div>
  </TooltipProvider>
</template>
