<script setup>
import { computed, inject, ref } from 'vue'
import Recherche from '@console/ui/Recherche.vue'
import Segments from '@console/ui/Segments.vue'

/* Le choix de l'icône d'une catégorie, parmi le catalogue Font Awesome de
 * l'administration (admin/components/icon-picker.js) : par famille, ou par
 * un mot cherché dans les noms et les mots-clés. */
const icone = defineModel({ type: String, required: true })
const { icones } = inject('contexte')

const recherche = ref('')
const groupe = ref(icones.catalogue.find((i) => i.cls === icone.value)?.cat || icones.groupes[0].id)
const familles = icones.groupes.map((g) => ({ valeur: g.id, libelle: g.label }))
const simple = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const visibles = computed(() => {
  const q = simple(recherche.value.trim())
  if (!q) return icones.catalogue.filter((i) => i.cat === groupe.value)
  return icones.catalogue.filter((i) => simple([i.label, ...(i.kw || [])].join(' ')).includes(q))
})
</script>

<template>
  <div class="space-y-3">
    <Recherche v-model="recherche" etiquette="Chercher une icône" indication="Chercher : vélo, arbre, école…" />
    <Segments v-if="!recherche.trim()" v-model="groupe" :options="familles" etiquette="Familles d'icônes" a-la-ligne />
    <div v-if="visibles.length" class="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1.5" role="group" aria-label="Icônes">
      <button
        v-for="i in visibles"
        :key="i.cls"
        type="button"
        :aria-pressed="icone === i.cls"
        :aria-label="i.label"
        :title="i.label"
        :class="['flex h-11 items-center justify-center rounded-xl text-[16px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 dark:focus-visible:ring-white/40',
                 icone === i.cls ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'text-ink-soft hover:bg-paper hover:text-ink dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white']"
        @click="icone = i.cls"
      >
        <i :class="i.cls" aria-hidden="true" />
      </button>
    </div>
    <p v-else class="text-[13px] text-ink-muted dark:text-white/60">Aucune icône pour « {{ recherche.trim() }} ». Essayez un mot plus courant : vélo, arbre, école, travaux.</p>
  </div>
</template>
