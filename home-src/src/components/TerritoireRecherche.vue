<template>
  <!-- La recherche d'une collectivité : on tape son nom, on choisit dans la
       liste. Même combobox que la démo de l'accueil (DemoChoice). -->
  <div class="relative">
    <label :for="id" class="sr-only">{{ etiquette }}</label>
    <InputGroup class="h-12">
      <InputGroupAddon class="pl-4"><Icone :icone="Search01Icon" class="size-4" /></InputGroupAddon>
      <InputGroupInput
        :id="id"
        ref="champ"
        v-model="saisie"
        type="text"
        autocomplete="off"
        :placeholder="placeholder"
        class="text-corps md:text-corps"
        role="combobox"
        :aria-controls="`${id}-suggestions`"
        :aria-expanded="ouvert"
        :aria-activedescendant="index >= 0 ? `${id}-option-${index}` : undefined"
        @keydown.down.prevent="deplacer(1)"
        @keydown.up.prevent="deplacer(-1)"
        @keydown.enter.prevent="choisirCourant"
        @keydown.esc.stop="ouvert = false"
        @blur="fermerBientot"
      />
      <InputGroupAddon v-if="recherche" align="inline-end" class="pr-4">
        <Icone :icone="Loading03Icon" class="size-4 animate-spin" aria-hidden="true" />
      </InputGroupAddon>
    </InputGroup>

    <ul
      v-show="ouvert && propositions.length"
      :id="`${id}-suggestions`"
      role="listbox"
      class="mt-2 bg-white border border-line rounded-2xl p-2 text-left overflow-hidden"
      :class="enLigne ? '' : 'absolute left-0 right-0 top-full z-30 shadow-card'"
    >
      <li
        v-for="(p, i) in propositions" :key="p.cle"
        :id="`${id}-option-${i}`"
        role="option"
        :aria-selected="i === index"
        :data-territoire="p.cle"
        class="flex items-center justify-between gap-4 px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
        :class="i === index ? 'bg-paper' : 'hover:bg-paper'"
        @mousedown.prevent="choisir(p)"
        @mouseenter="index = i"
      >
        <span class="min-w-0">
          <span class="block text-corps font-medium text-ink truncate">{{ p.nom }}</span>
          <span class="block text-xs text-ink-muted">{{ p.detail }}</span>
        </span>
        <span v-if="p.population" class="text-xs text-ink-muted tabular-nums shrink-0">{{ nombre(p.population) }} hab.</span>
      </li>
    </ul>
    <p v-if="aucun" class="mt-2 text-sm text-ink-muted" role="status">Nous n'avons trouvé aucune collectivité à ce nom. Vérifiez l'orthographe.</p>
  </div>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ref, watch, onUnmounted } from 'vue'
import { Loading03Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { chercherTerritoires } from '../data/territoires.mjs'
import { nombre } from '@admin/nombres.js'

const props = defineProps({
  id: { type: String, required: true },
  etiquette: { type: String, default: 'Nom de votre collectivité' },
  // Court : il doit tenir en entier dans le champ d'un téléphone
  placeholder: { type: String, default: 'Commune ou intercommunalité' },
  departements: { type: Boolean, default: false },
  // Dans une fenêtre qui défile, une liste flottante serait coupée : elle
  // prend alors sa place dans le flux, sous le champ
  enLigne: { type: Boolean, default: false },
})
const emit = defineEmits(['choisir'])

const saisie = ref('')
const propositions = ref([])
const ouvert = ref(false)
const index = ref(-1)
const recherche = ref(false)
const aucun = ref(false)
const champ = ref(null)

let minuteur = null
// Les réponses n'arrivent pas dans l'ordre des frappes : sans ce compteur, une
// requête lente écraserait une réponse plus récente.
let sequence = 0

function chercher() {
  index.value = -1
  aucun.value = false
  clearTimeout(minuteur)
  const q = saisie.value.trim()
  if (q.length < 2) { propositions.value = []; ouvert.value = false; recherche.value = false; return }
  recherche.value = true
  minuteur = setTimeout(async () => {
    const seq = ++sequence
    const liste = await chercherTerritoires(q, { departements: props.departements }).catch(() => [])
    if (seq !== sequence) return
    recherche.value = false
    propositions.value = liste
    ouvert.value = liste.length > 0
    aucun.value = liste.length === 0
  }, 250)
}

function deplacer(pas) {
  if (!propositions.value.length) return
  ouvert.value = true
  const n = propositions.value.length
  index.value = (index.value + pas + n) % n
}

function choisir(p) {
  ouvert.value = false
  saisie.value = ''
  propositions.value = []
  emit('choisir', p)
}

function choisirCourant() {
  const p = propositions.value[index.value >= 0 ? index.value : 0]
  if (p) choisir(p)
}

let fermeture = null
function fermerBientot() {
  fermeture = setTimeout(() => { ouvert.value = false }, 150)
}

// Chaque frappe relance la recherche : le champ commun rend sa valeur par v-model,
// un tick après l'événement de saisie
watch(saisie, chercher)

onUnmounted(() => { clearTimeout(minuteur); clearTimeout(fermeture) })

// Le champ est le composant commun : son élément de saisie est sa racine
defineExpose({ focus: () => champ.value?.$el?.focus() })
</script>
