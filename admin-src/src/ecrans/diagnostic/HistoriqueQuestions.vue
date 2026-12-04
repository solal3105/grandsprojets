<script setup>
import { computed, inject, ref, watch } from 'vue'
import { Archive02Icon, Clock01Icon } from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import { nomDuCompte } from '@/lib/espace.js'
import { comparable } from '@/lib/texte.js'
import { apercuDossier } from './lib/dossier-ancien.js'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { formatDate } from '@/lib/dates.js'

/* Les questions posées dans l'espace, par conversation et par période, avec
 * qui les a posées ; puis les dossiers de zone de l'ancien Diagnostic
 * terrain, qui se relisent sans se modifier. Relu à chaque ouverture. */
const ouvert = defineModel('open', { type: Boolean, default: false })
defineProps({ actuelle: { type: String, default: null } })
const emit = defineEmits(['ouvrir', 'dossier'])
const { equipe } = inject('diagnostic')

const etat = ref('chargement')
const conversations = ref([])
const dossiers = ref([])
const recherche = ref('')

async function charger() {
  etat.value = conversations.value.length ? 'pret' : 'chargement'
  const [questions, rapports] = await Promise.all([
    api.getDiagnosticQuestions({ limit: 300 }).catch(() => null),
    api.getDiagnosticReports(100).catch(() => []),
  ])
  dossiers.value = (rapports || []).map(apercuDossier)
  if (!questions) { etat.value = 'erreur'; return }
  const parConversation = new Map()
  for (const q of questions) {
    const c = parConversation.get(q.conversation_id) || { id: q.conversation_id, tours: [], derniere: q.created_at }
    c.tours.push(q)
    parConversation.set(q.conversation_id, c)
  }
  conversations.value = [...parConversation.values()].map((c) => {
    const premiere = c.tours.reduce((a, b) => (b.tour < a.tour ? b : a))
    return { ...c, premiere, auteur: nomDuCompte(premiere.user_id, store, equipe.value), cherche: comparable(c.tours.map((t) => t.question).join(' ')) }
  })
  etat.value = 'pret'
}
watch(ouvert, (o) => { if (o) charger() })

const JOUR = 86400000
function periode(date) {
  const debut = new Date(); debut.setHours(0, 0, 0, 0)
  const t = Date.parse(date)
  if (t >= debut.getTime()) return 'Aujourd\'hui'
  if (t >= debut.getTime() - 6 * JOUR) return 'Ces sept derniers jours'
  if (t >= debut.getTime() - 29 * JOUR) return 'Ces trente derniers jours'
  return 'Plus anciennes'
}
const groupes = computed(() => {
  const q = comparable(recherche.value.trim())
  const out = new Map()
  for (const c of conversations.value) {
    if (q && !c.cherche.includes(q)) continue
    const p = periode(c.derniere)
    if (!out.has(p)) out.set(p, [])
    out.get(p).push(c)
  }
  return [...out].map(([titre, liste]) => ({ titre, liste }))
})
const dossiersVus = computed(() => {
  const q = comparable(recherche.value.trim())
  return q ? dossiers.value.filter((d) => comparable(d.titre).includes(q)) : dossiers.value
})
const detail = (c) => [
  c.tours.length > 1 ? `${c.tours.length} questions` : null,
  c.auteur && (c.auteur === 'vous' ? 'Posée par vous' : `Posée par ${c.auteur}`),
  formatDate(c.derniere),
].filter(Boolean).join(', ')
</script>

<template>
  <PanneauLateral v-model="ouvert" titre="Questions posées" sous-titre="Les questions posées dans cet espace par ses administrateurs, puis les dossiers de l'ancien Diagnostic terrain." data-historique>
    <div class="flex flex-col gap-6">
      <ChampRecherche v-model="recherche" etiquette="Chercher dans les questions" indication="Chercher une question ou un lieu" />

      <div v-if="etat === 'chargement'" class="flex flex-col gap-2">
        <Skeleton v-for="i in 5" :key="i" class="h-16 rounded-2xl" />
      </div>
      <EtatVide v-else-if="etat === 'erreur'" :icone="Clock01Icon" titre="Les questions n'ont pas pu être lues" texte="Vérifiez votre connexion, puis rouvrez cette liste." />
      <EtatVide
        v-else-if="!groupes.length && !dossiersVus.length" :icone="Clock01Icon"
        :titre="recherche ? 'Aucune question ne correspond' : 'Aucune question posée pour l\'instant'"
        :texte="recherche ? 'Essayez un autre mot, ou le nom d\'un lieu.' : 'Les questions posées par les administrateurs de l\'espace s\'afficheront ici.'"
      />

      <template v-else>
        <section v-for="g in groupes" :key="g.titre" class="flex flex-col gap-1">
          <h3 class="mb-1 text-xs font-medium text-muted-foreground">{{ g.titre }}</h3>
          <button
            v-for="c in g.liste" :key="c.id" type="button" data-conversation
            :aria-current="c.id === actuelle ? 'true' : undefined"
            class="flex flex-col gap-0.5 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-[current]:bg-muted"
            @click="emit('ouvrir', c.id)"
          >
            <span class="flex items-start gap-2">
              <span class="line-clamp-2 flex-1 text-sm leading-snug text-pretty">{{ c.premiere.question }}</span>
              <Badge v-if="c.id === actuelle" variant="secondary" class="shrink-0">Ouverte</Badge>
            </span>
            <span class="text-xs text-muted-foreground">{{ detail(c) }}</span>
          </button>
        </section>

        <section v-if="dossiersVus.length" class="flex flex-col gap-1" aria-labelledby="titre-anciens-dossiers">
          <h3 id="titre-anciens-dossiers" class="mb-1 text-xs font-medium text-muted-foreground">Dossiers de l'ancien Diagnostic terrain</h3>
          <button
            v-for="d in dossiersVus" :key="d.id" type="button" data-dossier
            class="flex items-start gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            @click="emit('dossier', d.id)"
          >
            <Icone :icone="Archive02Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span class="flex min-w-0 flex-col gap-0.5">
              <span class="line-clamp-2 text-sm leading-snug text-pretty">{{ d.titre }}</span>
              <span class="text-xs text-muted-foreground">{{ [d.detail, formatDate(d.date)].filter(Boolean).join(', ') }}</span>
            </span>
          </button>
        </section>
      </template>
    </div>
  </PanneauLateral>
</template>
