<script setup>
import { computed, ref } from 'vue'
import { RovingFocusGroup, RovingFocusItem } from 'reka-ui'
import ChampRecherche from '@/components/ChampRecherche.vue'
import Onglets from '@/components/Onglets.vue'
import { comparable } from '@/lib/texte.js'
import { FAMILLES, ICONES } from '@/lib/icones.js'

/* Le choix de l'icône d'une catégorie, parmi le catalogue Font Awesome de
 * l'administration (lib/icones.js) : par famille, ou par
 * un mot cherché dans les noms et les mots-clés. La grille est un seul arrêt
 * de Tab, sur l'icône choisie : les flèches la parcourent, Début et Fin vont
 * à la première et à la dernière. */
const icone = defineModel({ type: String, required: true })

const recherche = ref('')
const groupe = ref(ICONES.find((i) => i.cls === icone.value)?.cat || FAMILLES[0].id)
const familles = FAMILLES.map((g) => ({ valeur: g.id, libelle: g.label }))

const visibles = computed(() => {
  const q = comparable(recherche.value.trim())
  if (!q) return ICONES.filter((i) => i.cat === groupe.value)
  return ICONES.filter((i) => comparable([i.label, ...(i.kw || [])].join(' ')).includes(q))
})
</script>

<template>
  <div class="space-y-3">
    <ChampRecherche v-model="recherche" etiquette="Chercher une icône" indication="Chercher : vélo, arbre, école…" />
    <Onglets v-if="!recherche.trim()" v-model="groupe" :options="familles" etiquette="Familles d'icônes" a-la-ligne />
    <RovingFocusGroup v-if="visibles.length" as="div" loop class="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1" role="group" aria-label="Icônes">
      <RovingFocusItem
        v-for="i in visibles"
        :key="i.cls"
        as="button"
        :active="icone === i.cls"
        type="button"
        :aria-pressed="icone === i.cls"
        :aria-label="i.label"
        :title="i.label"
        :class="['flex h-11 items-center justify-center rounded-2xl text-base transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/30 active:translate-y-px',
                 icone === i.cls ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted hover:text-foreground']"
        @click="icone = i.cls"
      >
        <i :class="i.cls" aria-hidden="true" />
      </RovingFocusItem>
    </RovingFocusGroup>
    <p v-else class="text-sm text-muted-foreground">Aucune icône pour « {{ recherche.trim() }} ». Essayez un mot plus courant : vélo, arbre, école, travaux.</p>
  </div>
</template>
