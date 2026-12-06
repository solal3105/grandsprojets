<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { Location01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { onBeforeUnmount, ref } from 'vue'
import Icone from '@/components/Icone.vue'
import { Input } from '@/components/ui/input'
import { avecSaCommune, chercher } from '@/lib/carte-postale/adresse.js'

/* Le champ unique de la carte postale : une adresse, une rue, un lieu ou une
 * commune. Les propositions arrivent après trois caractères ; flèches et
 * Entrée choisissent au clavier, Échap ferme. Une réponse dépassée par une
 * nouvelle saisie ne rouvre jamais une liste fermée. Le choix retrouve la
 * commune du lieu, puis le rend à la page. */
const emit = defineEmits(['choisir'])
defineProps({ sansAnimation: { type: Boolean, default: false } })

const saisie = ref('')
const resultats = ref([])
const actif = ref(-1)
const etat = ref('')
const champ = ref()
let minuteur = null
let requete = null
let numero = 0

const elementChamp = () => champ.value?.$el

function fermer() {
  clearTimeout(minuteur)
  requete?.abort()
  requete = null
  numero++
  resultats.value = []
  actif.value = -1
  etat.value = ''
}

/** Une requête bornée à huit secondes, oubliée dès qu'une autre la remplace. */
async function demander(faire, { attente, echec }) {
  const moi = numero
  const controle = new AbortController()
  requete = controle
  const borne = setTimeout(() => controle.abort(), 8000)
  etat.value = attente
  try {
    const reponse = await faire(controle.signal)
    return moi === numero ? reponse : undefined
  } catch {
    if (moi === numero) etat.value = echec
    return undefined
  } finally {
    clearTimeout(borne)
    if (requete === controle) requete = null
  }
}

async function rechercher() {
  fermer()
  const q = saisie.value.trim()
  if (q.length < 3) return
  const trouves = await demander((signal) => chercher(q, signal), {
    attente: 'Recherche en cours...',
    echec: 'La recherche ne répond pas. Appuyez sur Entrée pour réessayer dans un instant.',
  })
  if (!trouves) return
  resultats.value = trouves
  etat.value = trouves.length
    ? ''
    : 'Aucun lieu trouvé. Essayez sans le numéro, ou ajoutez la ville ou le code postal.'
}

async function choisir(i) {
  const lieu = resultats.value[i]
  if (!lieu) return
  fermer()
  saisie.value = lieu.libelle
  elementChamp()?.focus({ preventScroll: true })
  const complet = await demander((signal) => avecSaCommune(lieu, signal), {
    attente: 'Ouverture de la carte...',
    echec: "La commune de ce lieu n'a pas pu être retrouvée. Choisissez un autre résultat ou réessayez.",
  })
  if (!complet) return
  etat.value = ''
  emit('choisir', complet)
}

function surSaisie(e) {
  fermer()
  if (e.isComposing) return
  if (saisie.value.trim().length >= 3) minuteur = setTimeout(rechercher, 250)
}

function surTouche(e) {
  if (e.isComposing) return
  const n = resultats.value.length
  if (e.key === 'Tab') fermer()
  else if (e.key === 'Escape') {
    e.preventDefault()
    fermer()
  } else if (e.key === 'Enter') {
    e.preventDefault()
    if (n) choisir(Math.max(actif.value, 0))
    else rechercher()
  } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n) {
    e.preventDefault()
    const pas = e.key === 'ArrowDown' ? 1 : -1
    actif.value = actif.value < 0 ? (pas > 0 ? 0 : n - 1) : (actif.value + pas + n) % n
    document.getElementById(`lieu-${actif.value}`)?.scrollIntoView({ block: 'nearest' })
  }
}

// On attend le clic complet : retirer la liste avant le relâchement ferait
// perdre son clic au réglage qui se trouvait dessous
const racine = ref()
const ailleurs = (e) => {
  if (!e.composedPath().includes(racine.value) && (resultats.value.length || requete)) fermer()
}
document.addEventListener('click', ailleurs)
onBeforeUnmount(() => {
  document.removeEventListener('click', ailleurs)
  fermer()
})

defineExpose({
  /** Rend la main au champ, texte sélectionné, pour chercher un autre lieu. */
  reprendre() {
    elementChamp()?.focus()
    elementChamp()?.select()
  },
})
</script>

<template>
  <div ref="racine" class="space-y-2">
    <label for="lieu" class="text-sm font-medium">Adresse, rue ou commune</label>
    <div class="relative">
      <Icone :icone="Search01Icon" class="pointer-events-none absolute top-1/2 left-4 z-10 size-[1.125rem] -translate-y-1/2 text-muted-foreground" />
      <Input
        id="lieu"
        ref="champ"
        v-model="saisie"
        type="search"
        autocomplete="off"
        spellcheck="false"
        placeholder="12 rue de la Liberté, Bourgoin"
        role="combobox"
        aria-autocomplete="list"
        aria-controls="lieux"
        aria-describedby="lieu-aide"
        :aria-expanded="resultats.length > 0"
        :aria-activedescendant="actif >= 0 ? `lieu-${actif}` : undefined"
        class="h-12 rounded-full bg-foreground/[0.07] pr-5 pl-11 text-base md:text-[0.9375rem] [&::-webkit-search-cancel-button]:hidden"
        @input="surSaisie"
        @keydown="surTouche"
      />
    </div>
    <p id="lieu-aide" class="text-xs leading-relaxed text-pretty text-muted-foreground">
      Ajoutez la ville ou le code postal pour préciser les résultats.
    </p>

    <AnimatePresence>
      <Motion
        v-if="resultats.length"
        id="lieux"
        key="lieux"
        as="ul"
        role="listbox"
        aria-label="Adresses et lieux proposés"
        class="max-h-72 overflow-y-auto rounded-3xl border border-foreground/10 bg-popover p-1.5 shadow-flottant"
        :initial="sansAnimation ? false : { opacity: 0, y: -6, scale: 0.98 }"
        :animate="{ opacity: 1, y: 0, scale: 1 }"
        :exit="{ opacity: 0, y: -4, transition: { duration: 0.12 } }"
        :transition="{ type: 'spring', bounce: 0.15, duration: 0.35 }"
        @mousedown.prevent
      >
        <li v-for="(r, i) in resultats" :key="`${r.libelle}-${i}`" role="presentation">
          <button
            :id="`lieu-${i}`"
            type="button"
            role="option"
            tabindex="-1"
            :aria-selected="i === actif"
            class="flex min-h-11 w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors outline-none hover:bg-foreground/[0.07] aria-selected:bg-foreground/10"
            @click="choisir(i)"
          >
            <Icone :icone="Location01Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span class="min-w-0 [overflow-wrap:anywhere]">
              <span class="block text-sm font-medium">{{ r.nom }}</span>
              <span v-if="r.contexte" class="block text-xs text-muted-foreground">{{ r.contexte }}</span>
            </span>
          </button>
        </li>
      </Motion>
    </AnimatePresence>
    <p role="status" aria-live="polite" class="text-xs leading-relaxed text-pretty text-muted-foreground empty:hidden">{{ etat }}</p>
  </div>
</template>
