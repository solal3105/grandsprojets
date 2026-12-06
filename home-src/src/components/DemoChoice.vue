<template>
  <!-- La carte de sa commune, construite sous ses yeux : le visiteur tape son
       nom ici, le simulateur s'ouvre dans un nouvel onglet. -->
  <section id="essayer" class="relative overflow-hidden bg-ink py-24 text-white sm:py-32">
    <FondTrame sombre class="inset-0" foyer="50% 50%" etendue="60% 70%" />
    <div class="conteneur relative">
      <div class="mx-auto max-w-[760px] text-center">
        <h2 class="titre-section text-white!">
          Voyez la carte de votre commune.
          <span class="text-white/45">Construite sous vos yeux.</span>
        </h2>
        <p class="mx-auto mt-6 max-w-[560px] text-accroche leading-relaxed text-white/60">
          Tapez son nom : nous cherchons ses projets sur le web et construisons sa carte devant vous,
          sans compte.
        </p>
      </div>

      <form class="mx-auto mt-12 max-w-[600px]" @submit.prevent="lancer()">
        <div class="relative">
          <div class="flex flex-col gap-2 rounded-[26px] bg-white p-2 shadow-sombre sm:flex-row sm:items-center sm:rounded-full">
            <label for="commune-demo" class="sr-only">Nom de votre commune</label>
            <span class="flex min-w-0 flex-1 items-center gap-3 px-4 py-2.5">
              <Icone :icone="Search01Icon" class="h-4 w-4 shrink-0 text-ink-muted" />
              <input
                id="commune-demo"
                v-model="saisie"
                type="text"
                autocomplete="off"
                placeholder="Nom de votre commune"
                class="w-full bg-transparent text-lecture text-ink outline-hidden placeholder:text-ink-muted"
                role="combobox"
                aria-controls="commune-suggestions"
                :aria-expanded="ouvert"
                :aria-activedescendant="index >= 0 ? `commune-option-${index}` : undefined"
                @input="chercher"
                @keydown.down.prevent="deplacer(1)"
                @keydown.up.prevent="deplacer(-1)"
                @keydown.esc="ouvert = false"
                @blur="fermerBientot"
              />
            </span>
            <button
              type="submit"
              class="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 text-corps font-medium text-white transition-colors hover:bg-ink-hover"
            >
              Construire sa carte
              <Icone :icone="ArrowRight02Icon" class="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <ul
            v-show="ouvert && communes.length"
            id="commune-suggestions"
            role="listbox"
            class="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl bg-white p-2 text-left shadow-sombre"
          >
            <li
              v-for="(c, i) in communes" :key="c.code"
              :id="`commune-option-${i}`"
              role="option"
              :aria-selected="i === index"
              class="flex cursor-pointer items-baseline justify-between gap-4 rounded-xl px-4 py-2.5 transition-colors"
              :class="i === index ? 'bg-paper' : 'hover:bg-paper'"
              @mousedown.prevent="lancer(c)"
              @mouseenter="index = i"
            >
              <span class="truncate text-corps font-medium text-ink">{{ c.nom }}</span>
              <span class="shrink-0 text-xs text-ink-muted">{{ c.departement?.nom }}</span>
            </li>
          </ul>
        </div>

        <p class="mt-6 text-center text-petit text-white/50">
          Vous préférez un espace déjà rempli ?
          <a :href="MAP_LYON_URL" target="_blank" rel="noopener" class="font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
            Ouvrir la démonstration de la Métropole de Lyon
          </a>
        </p>
      </form>
    </div>
  </section>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ref, onUnmounted } from 'vue'
import { ArrowRight02Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { DEMO_KIOSK_URL, MAP_LYON_URL } from '@/data/siteUrls.js'
import FondTrame from '@/components/FondTrame.vue'

const saisie = ref('')
const communes = ref([])
const ouvert = ref(false)
const index = ref(-1)

let minuteur = null
// Les réponses de l'API n'arrivent pas dans l'ordre des frappes : sans ce
// compteur, une requête lente écrase une réponse plus récente.
let sequence = 0

function chercher() {
  index.value = -1
  clearTimeout(minuteur)
  const q = saisie.value.trim()
  if (q.length < 2) { communes.value = []; ouvert.value = false; return }
  minuteur = setTimeout(async () => {
    const seq = ++sequence
    try {
      const r = await fetch(`https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q)}&fields=departement&boost=population&limit=6`)
      const liste = r.ok ? await r.json() : []
      if (seq !== sequence) return
      communes.value = liste
      ouvert.value = liste.length > 0
    } catch {
      if (seq !== sequence) return
      communes.value = []
      ouvert.value = false
    }
  }, 250)
}

function deplacer(pas) {
  if (!communes.value.length) return
  ouvert.value = true
  const n = communes.value.length
  index.value = (index.value + pas + n) % n
}

// Le clic sur une suggestion arrive après le blur du champ : sans ce délai,
// la liste disparaît avant que le clic soit compté.
function fermerBientot() { setTimeout(() => { ouvert.value = false }, 150) }

// Sans commune reconnue, le simulateur s'ouvre sur son propre champ.
function lancer(commune) {
  const choix = commune || communes.value[index.value] || communes.value[0] || null
  const url = choix ? `${DEMO_KIOSK_URL}?commune=${encodeURIComponent(choix.code)}&auto=1` : DEMO_KIOSK_URL
  window.OPAnalytics?.capture?.('demo_commune_lancee', { commune: choix?.code || null })
  ouvert.value = false
  window.open(url, '_blank', 'noopener')
}

onUnmounted(() => clearTimeout(minuteur))
</script>

