<script setup>
import { ArrowRight01Icon, Clock01Icon, MapsLocation01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icone from '@/components/Icone.vue'
import { Spinner } from '@/components/ui/spinner'
import { useSansAnimation } from '@/composables/ecran.js'
import { evanouir } from '@/composables/demo/evanescence.js'
import { chercherCommunes, dureeEstimee, habitants } from '@/lib/demo/communes.js'

/* Le champ de la commune : il propose les communes de l'annuaire pendant la
 * frappe (les plus peuplées d'abord, les homonymes départagés par leur
 * département), annonce la durée à prévoir, et lance la génération. Le nom
 * tapé part en poussière au lancement : le champ émet `retenir` dès le
 * geste, puis `choisir` une fois la poussière retombée. Quand il est vide,
 * il fait défiler des communes qui ont déjà leur carte. La page des cartes lui dit aussi
 * lesquelles ont déjà la leur (`reconnaitre`) : elles l'annoncent au lieu de
 * la durée, et s'ouvrent au lieu de se construire. */
const props = defineProps({
  exemples: { type: Array, default: () => [] },
  initial: { type: String, default: '' },
  focusAuDepart: { type: Boolean, default: true },
  reconnaitre: { type: Function, default: null },
  ident: { type: String, default: 'demo-commune' },
  action: { type: String, default: 'Construire la carte de cette commune' },
})
const existe = (c) => Boolean(props.reconnaitre?.(c))
const emit = defineEmits(['retenir', 'choisir'])

const champ = ref()
const toile = ref()
const texte = ref(props.initial)
const propositions = ref([])
const actif = ref(-1)
const recherche = ref('repos') // repos | encours | vide | panne
const part = ref(false)
const sansAnimation = useSansAnimation()

let attente = 0
let controleur = null

async function chercher(q) {
  controleur?.abort()
  if (q.length < 2) { propositions.value = []; recherche.value = 'repos'; return }
  controleur = new AbortController()
  const moi = controleur
  recherche.value = 'encours'
  try {
    const liste = await chercherCommunes(q, { signal: moi.signal })
    if (moi !== controleur) return
    propositions.value = liste
    actif.value = liste.length ? 0 : -1
    recherche.value = liste.length ? 'repos' : 'vide'
  } catch (e) {
    if (e.name === 'AbortError' || moi !== controleur) return
    propositions.value = []
    recherche.value = 'panne'
  }
}

watch(texte, (q) => {
  clearTimeout(attente)
  attente = setTimeout(() => chercher(q.trim()), 180)
})

async function choisir(commune) {
  if (!commune || part.value) return
  emit('retenir', commune)
  controleur?.abort()
  propositions.value = []
  texte.value = commune.nom
  await nextTick()
  part.value = true
  if (!sansAnimation.value) await evanouir(champ.value, toile.value)
  part.value = false
  texte.value = ''
  emit('choisir', commune)
}

async function valider() {
  if (propositions.value.length) return choisir(propositions.value[Math.max(0, actif.value)])
  if (texte.value.trim().length < 2) return
  await chercher(texte.value.trim())
  if (propositions.value[0]) choisir(propositions.value[0])
}

function clavier(e) {
  const n = propositions.value.length
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    if (n) actif.value = (actif.value + (e.key === 'ArrowDown' ? 1 : -1) + n) % n
  } else if (e.key === 'Escape') {
    propositions.value = []
  }
}

/* Le texte d'invite : « Tapez le nom de votre commune », puis des communes qui
 * ont déjà leur carte, une toutes les trois secondes */
const invites = computed(() => ['Tapez le nom de votre commune', ...props.exemples.map((n) => `Par exemple ${n}`)])
const invite = ref(0)
let rotation = 0
onMounted(() => {
  rotation = setInterval(() => { if (!texte.value) invite.value = (invite.value + 1) % invites.value.length }, 3200)
  if (props.focusAuDepart) champ.value?.focus()
  if (props.initial) chercher(props.initial)
})
onBeforeUnmount(() => { clearInterval(rotation); clearTimeout(attente); controleur?.abort() })

const ouvert = computed(() => propositions.value.length > 0 || recherche.value === 'vide' || recherche.value === 'panne')
defineExpose({ focus: () => champ.value?.focus() })
</script>

<template>
  <div class="relative w-full">
    <form
      data-slot="input-group"
      class="verre relative flex h-16 items-center gap-2 rounded-full pr-2 pl-6 transition-shadow duration-300 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--foreground)_10%,transparent),var(--shadow-flottant)] sm:h-[4.5rem] sm:pl-8"
      role="search"
      @submit.prevent="valider"
    >
      <label :for="ident" class="sr-only">Nom de votre commune</label>
      <div class="relative h-full min-w-0 flex-1">
        <input
          :id="ident"
          ref="champ"
          v-model="texte"
          type="text"
          role="combobox"
          autocomplete="off"
          spellcheck="false"
          aria-autocomplete="list"
          :aria-controls="`${ident}-propositions`"
          :aria-expanded="ouvert"
          :aria-activedescendant="actif >= 0 && propositions.length ? `${ident}-proposition-${actif}` : undefined"
          :disabled="part"
          class="relative z-10 size-full bg-transparent text-lg font-medium tracking-tight outline-none sm:text-xl"
          :class="part && 'text-transparent'"
          @keydown="clavier"
        >
        <!-- La toile où le nom part en poussière, à la place du texte -->
        <canvas
          ref="toile"
          aria-hidden="true"
          class="pointer-events-none absolute top-1/2 left-0 z-20 origin-top-left -translate-y-[24px] scale-50"
          :class="part ? 'opacity-100' : 'opacity-0'"
        />
        <div v-if="!texte" class="pointer-events-none absolute inset-0 flex items-center overflow-hidden" aria-hidden="true">
          <AnimatePresence mode="wait">
            <Motion
              :key="invite"
              as="p"
              class="truncate text-lg text-muted-foreground sm:text-xl"
              :initial="sansAnimation ? false : { opacity: 0, y: 14, filter: 'blur(6px)' }"
              :animate="{ opacity: 1, y: 0, filter: 'blur(0px)' }"
              :exit="sansAnimation ? undefined : { opacity: 0, y: -14, filter: 'blur(6px)' }"
              :transition="{ duration: 0.35 }"
            >
              {{ invites[invite] }}
            </Motion>
          </AnimatePresence>
        </div>
      </div>
      <Spinner v-if="recherche === 'encours'" class="size-5 shrink-0 text-muted-foreground" />
      <button
        type="submit"
        :disabled="texte.trim().length < 2 || part"
        class="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all duration-300 outline-none hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/40 disabled:scale-90 disabled:opacity-30 sm:size-14"
        :aria-label="action"
      >
        <Icone :icone="ArrowRight01Icon" class="size-6" />
      </button>
    </form>

    <AnimatePresence>
      <Motion
        v-if="ouvert"
        as="div"
        class="verre absolute inset-x-0 top-full z-30 mt-3 overflow-hidden rounded-3xl p-2"
        :initial="sansAnimation ? false : { opacity: 0, y: -8, scale: 0.98 }"
        :animate="{ opacity: 1, y: 0, scale: 1 }"
        :exit="sansAnimation ? undefined : { opacity: 0, y: -8, scale: 0.98 }"
        :transition="{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }"
      >
        <ul :id="`${ident}-propositions`" role="listbox" aria-label="Communes proposées">
          <Motion
            v-for="(c, i) in propositions"
            :id="`${ident}-proposition-${i}`"
            :key="c.code"
            as="li"
            role="option"
            :aria-selected="i === actif"
            class="flex cursor-pointer items-center gap-4 rounded-2xl px-4 py-3 transition-colors"
            :class="i === actif ? 'bg-foreground/8' : 'hover:bg-foreground/5'"
            :initial="sansAnimation ? false : { opacity: 0, x: -10 }"
            :animate="{ opacity: 1, x: 0 }"
            :transition="{ delay: i * 0.04, duration: 0.3 }"
            @pointerenter="actif = i"
            @click="choisir(c)"
          >
            <span class="min-w-0 flex-1">
              <span class="block truncate text-base font-semibold tracking-tight">{{ c.nom }}</span>
              <span class="block truncate text-sm text-muted-foreground">{{ c.departement?.nom }} · {{ habitants(c.population) }}</span>
            </span>
            <span v-if="existe(c)" class="flex shrink-0 items-center gap-1.5 rounded-full bg-foreground px-3 py-1 text-sm font-medium text-background">
              <Icone :icone="MapsLocation01Icon" class="size-4" />
              Sa carte existe
            </span>
            <span v-else class="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
              <Icone :icone="Clock01Icon" class="size-4" />
              {{ dureeEstimee(c.population).texte }}
            </span>
          </Motion>
        </ul>
        <p v-if="recherche === 'vide'" class="px-4 py-3 text-sm text-muted-foreground" role="status">
          Aucune commune ne porte ce nom. Vérifiez l’orthographe, ou tapez le début du nom.
        </p>
        <p v-else-if="recherche === 'panne'" class="px-4 py-3 text-sm text-muted-foreground" role="status">
          L’annuaire des communes ne répond pas pour le moment. Réessayez dans quelques secondes.
        </p>
      </Motion>
    </AnimatePresence>
  </div>
</template>
