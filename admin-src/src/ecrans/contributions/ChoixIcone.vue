<script setup>
import { computed, inject, ref } from 'vue'
import ChampRecherche from '@console/components/ChampRecherche.vue'
import ChoixSegments from '@console/components/ChoixSegments.vue'
import { comparable } from '@console/lib/texte.js'

/* Le choix de l'icône d'une catégorie, parmi le catalogue Font Awesome de
 * l'administration (admin/components/icon-picker.js) : par famille, ou par
 * un mot cherché dans les noms et les mots-clés. */
const icone = defineModel({ type: String, required: true })
const { icones } = inject('contexte')

const recherche = ref('')
const groupe = ref(icones.catalogue.find((i) => i.cls === icone.value)?.cat || icones.groupes[0].id)
const familles = icones.groupes.map((g) => ({ valeur: g.id, libelle: g.label }))

const visibles = computed(() => {
  const q = comparable(recherche.value.trim())
  if (!q) return icones.catalogue.filter((i) => i.cat === groupe.value)
  return icones.catalogue.filter((i) => comparable([i.label, ...(i.kw || [])].join(' ')).includes(q))
})
</script>

<template>
  <div class="space-y-3">
    <ChampRecherche v-model="recherche" etiquette="Chercher une icône" indication="Chercher : vélo, arbre, école…" />
    <ChoixSegments v-if="!recherche.trim()" v-model="groupe" :options="familles" etiquette="Familles d'icônes" a-la-ligne />
    <div v-if="visibles.length" class="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1.5" role="group" aria-label="Icônes">
      <button
        v-for="i in visibles"
        :key="i.cls"
        type="button"
        :aria-pressed="icone === i.cls"
        :aria-label="i.label"
        :title="i.label"
        :class="['flex h-10 items-center justify-center rounded-md text-base transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                 icone === i.cls ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground']"
        @click="icone = i.cls"
      >
        <i :class="i.cls" aria-hidden="true" />
      </button>
    </div>
    <p v-else class="text-sm text-muted-foreground">Aucune icône pour « {{ recherche.trim() }} ». Essayez un mot plus courant : vélo, arbre, école, travaux.</p>
  </div>
</template>
