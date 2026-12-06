<script setup>
import { computed, inject, ref } from 'vue'
import {
  AlertCircleIcon, ArrowRight01Icon, Attachment01Icon, Copy01Icon, Download04Icon, Globe02Icon, InformationCircleIcon, Location01Icon, Pdf01Icon, Pentagon01Icon,
  RepeatIcon, Tick02Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { nomDuCompte } from '@/lib/espace.js'
import { aEmporterEnGeojson, emporterGeojson, emporterTableaux, tableauxDe, texteACopier } from '../lib/emporter.js'
import * as mesure from '../lib/mesure.js'
import { aUneCarte, homonymes } from '../lib/reponse.js'
import DocumentReponse from './DocumentReponse.vue'
import EmpreinteReponse from './EmpreinteReponse.vue'
import EtapesRecherche from './EtapesRecherche.vue'
import SourcesReponse from './SourcesReponse.vue'
import TexteReponse from './TexteReponse.vue'
import { store } from '@/lib/store.js'
import { formatDateTime } from '@/lib/dates.js'

/* Un échange de la conversation : la question et ce qui est parti avec elle,
 * la recherche, la carte (sur téléphone), la réponse, la note, ses sources,
 * ce qu'on en emporte et les questions qui la prolongent. Quand l'assistant
 * demande de quel lieu on parle, la réponse propose les lieux possibles ; un
 * clic repose la question sur celui-là. */
const props = defineProps({
  echange: { type: Object, required: true },
  derniere: { type: Boolean, default: false },
})
const emit = defineEmits(['suite', 'reposer'])
const { territoire, equipe } = inject('diagnostic')

// La réponse, relue à chaque paquet d'événements : `r` n'est pas réactif, `v` l'est.
const r = computed(() => { void props.echange.v; return { ...props.echange.r } })
const aCarte = computed(() => { void props.echange.vc; return aUneCarte(props.echange.r) })
// Une réponse qui règle la carte (« en relief ») la montre aussi, même sans rien y placer : la page y met la carte d'avant.
const montreUneCarte = computed(() => { void props.echange.vc; return aCarte.value || Boolean(props.echange.r.vue) })
const geojson = computed(() => { void props.echange.vc; return aEmporterEnGeojson(props.echange.r) })
const aboutie = computed(() => r.value.termine && !r.value.erreur && !r.value.arretee && !r.value.demandeChoix)
const texte = computed(() => r.value.answer || r.value.brouillon)

const auteur = computed(() => {
  const nom = nomDuCompte(r.value.auteur, store, equipe.value)
  return nom && nom !== 'vous' ? `Posée par ${nom}, le ${formatDateTime(r.value.creeLe)}` : ''
})
const pastilles = computed(() => {
  const d = r.value.demande || {}
  return [
    d.zone && { icone: Pentagon01Icon, texte: d.zone.label },
    d.libelle && { icone: Location01Icon, texte: d.libelle },
    ...(d.fichiers || []).map((f) => ({ icone: Attachment01Icon, texte: f.nom })),
    d.note && { icone: Pdf01Icon, texte: 'Note PDF' },
    d.rapport && { icone: Pdf01Icon, texte: 'Rapport de la zone' },
    d.web && { icone: Globe02Icon, texte: 'Recherche sur le web' },
  ].filter(Boolean)
})

// Les autres voies du même nom, dans d'autres communes : la même question, posée sur l'une d'elles.
const autres = computed(() => (aboutie.value ? homonymes(r.value.events) : null))
const sansPoint = (q) => String(q).replace(/\s*\?\s*$/, '')
const demandeSansLieu = () => ({ ...r.value.demande, lieu: null, libelle: '' })

// Le troisième argument dit d'où la question repart, pour la mesure : un nouvel essai après un échec ou un arrêt, la même question reposée, un lieu, une commune.
const reposer = (origine) => emit('reposer', r.value.question, r.value.demande || {}, origine)
const choisirLieu = (o) => emit('reposer', r.value.question, {
  ...demandeSansLieu(), lieu: { place: o.place || o.label, commune: o.commune, ...(o.pres_de ? { pres_de: o.pres_de } : {}) }, libelle: o.label,
}, 'place_choice')
const autreCommune = (commune) => emit('reposer', `${sansPoint(r.value.question)} à ${commune} ?`, demandeSansLieu(), 'other_commune')

const copie = ref(false)
async function copier() {
  const reussi = await navigator.clipboard?.writeText(texteACopier(props.echange.r)).then(() => true, () => false)
  mesure.reponseEmportee(props.echange.r, 'copy', Boolean(reussi))
  copie.value = true
  setTimeout(() => { copie.value = false }, 1600)
}
const tableaux = computed(() => (aboutie.value ? tableauxDe(r.value).length : 0))
function emporter(format) {
  if (format === 'csv') emporterTableaux(props.echange.r)
  else emporterGeojson(props.echange.r, territoire.noms.value.nom)
  mesure.reponseEmportee(props.echange.r, format)
}
</script>

<template>
  <article class="flex flex-col gap-5" :aria-label="`Question : ${r.question}`">
    <header class="flex flex-col items-end gap-1.5 pl-10">
      <p class="rounded-3xl rounded-br-lg bg-muted px-4 py-2.5 text-[15px] leading-6 text-pretty" data-question>{{ r.question }}</p>
      <ul v-if="pastilles.length" class="flex flex-wrap justify-end gap-1.5" aria-label="Parti avec la question">
        <li v-for="p in pastilles" :key="p.texte" class="inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs text-muted-foreground ring-1 ring-foreground/10">
          <Icone :icone="p.icone" class="size-3.5 shrink-0" /><span class="truncate">{{ p.texte }}</span>
        </li>
      </ul>
      <p v-if="auteur" class="text-xs text-muted-foreground">{{ auteur }}</p>
    </header>

    <p v-if="r.instant" class="text-sm text-muted-foreground">Rédigée à partir des réponses précédentes, sans nouvelle recherche.</p>
    <EtapesRecherche v-else :echange="echange" />

    <slot v-if="montreUneCarte" name="carte" />

    <TexteReponse v-if="texte" :echange="echange" />

    <p v-if="echange.arret && !r.termine" class="flex items-center gap-2 text-sm text-muted-foreground" role="status">
      <Spinner class="size-3.5" />J'arrête la réponse.
    </p>

    <section v-if="r.choix" class="flex flex-col gap-2.5" aria-label="Lieux possibles" data-choix>
      <p v-if="!r.answer" class="text-[15px] leading-7">{{ r.choix.label }}</p>
      <div class="flex flex-wrap gap-2">
        <Button v-for="o in r.choix.options" :key="`${o.label}|${o.commune}`" variant="outline" size="sm" class="h-auto rounded-full py-1.5 text-left whitespace-normal" @click="choisirLieu(o)">
          <Icone :icone="Location01Icon" data-icon="inline-start" />
          <span>{{ o.label }}<span v-if="o.commune" class="text-muted-foreground">, {{ o.commune }}</span></span>
        </Button>
      </div>
    </section>

    <div v-if="r.erreur" class="flex flex-col items-start gap-3 rounded-2xl bg-muted px-4 py-3 text-sm" role="alert">
      <p class="flex items-start gap-2.5 text-pretty"><Icone :icone="AlertCircleIcon" class="mt-0.5 size-4 shrink-0 text-destructive" />{{ r.erreur }}</p>
      <Button size="sm" variant="outline" data-action="reessayer" @click="reposer('retry')"><Icone :icone="RepeatIcon" data-icon="inline-start" />Réessayer</Button>
    </div>
    <div v-else-if="r.arretee" class="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
      Vous avez arrêté la réponse.
      <Button size="sm" variant="outline" data-action="reessayer" @click="reposer('retry')"><Icone :icone="RepeatIcon" data-icon="inline-start" />Réessayer</Button>
    </div>

    <p v-if="r.manquantes.length" class="flex items-start gap-2.5 text-sm text-pretty text-muted-foreground">
      <Icone :icone="InformationCircleIcon" class="mt-0.5 size-4 shrink-0" />
      <span>{{ r.manquantes.length > 1 ? 'Ces fichiers de l\'espace n\'ont pas pu être lus' : 'Ce fichier de l\'espace n\'a pas pu être lu' }} pour cette question : {{ r.manquantes.join(', ') }}. Vérifiez {{ r.manquantes.length > 1 ? 'qu\'ils sont toujours' : 'qu\'il est toujours' }} dans l'onglet Données.</span>
    </p>

    <Transition enter-from-class="opacity-0 translate-y-1" enter-active-class="transition duration-500 ease-out">
      <div v-if="aboutie" class="flex flex-col gap-5">
        <p v-if="r.warning" class="flex items-start gap-2.5 text-sm text-pretty text-muted-foreground" data-avertissement>
          <Icone :icone="InformationCircleIcon" class="mt-0.5 size-4 shrink-0" /><span>{{ r.warning }}</span>
        </p>

        <DocumentReponse :echange="echange" />

        <section v-if="autres" class="flex flex-col gap-2" aria-label="Voies du même nom">
          <p class="text-sm text-muted-foreground">D'autres voies portent ce nom, en dehors de {{ autres.retenue }}.</p>
          <div class="flex flex-wrap gap-2">
            <Button v-for="c in autres.autres" :key="c" variant="outline" size="sm" class="rounded-full" @click="autreCommune(c)">Celle de {{ c }}</Button>
          </div>
        </section>

        <SourcesReponse :echange="echange" />

        <div class="-ml-2 flex flex-wrap items-center gap-1">
          <Button size="sm" variant="ghost" data-action="copier" @click="copier">
            <Icone :icone="copie ? Tick02Icon : Copy01Icon" data-icon="inline-start" />{{ copie ? 'Copiée' : 'Copier' }}
          </Button>
          <DropdownMenu v-if="tableaux || geojson">
            <DropdownMenuTrigger as-child>
              <Button size="sm" variant="ghost" data-action="emporter"><Icone :icone="Download04Icon" data-icon="inline-start" />Emporter</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" class="w-72">
              <DropdownMenuLabel>Emporter la réponse</DropdownMenuLabel>
              <DropdownMenuItem v-if="tableaux" data-emporter="csv" @select="emporter('csv')">{{ tableaux > 1 ? 'Ses tableaux' : 'Son tableau' }} pour un tableur (CSV)</DropdownMenuItem>
              <DropdownMenuItem v-if="geojson" data-emporter="geojson" @select="emporter('geojson')">La zone et les objets de la carte (GeoJSON)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" variant="ghost" data-action="reposer" @click="reposer('ask_again')"><Icone :icone="RepeatIcon" data-icon="inline-start" />Reposer la question</Button>
          <span class="ml-auto"><EmpreinteReponse :events="r.events" /></span>
        </div>

        <nav v-if="derniere && r.suites.length" aria-labelledby="titre-suites" class="flex flex-col">
          <p id="titre-suites" class="mb-1 text-sm font-medium">Pour aller plus loin</p>
          <button
            v-for="s in r.suites" :key="s" type="button" data-suite
            class="group/suite flex items-center gap-3 border-b py-2.5 text-left text-sm text-muted-foreground transition-colors last:border-b-0 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
            @click="emit('suite', s)"
          >
            <span class="flex-1 text-pretty">{{ s }}</span>
            <Icone :icone="ArrowRight01Icon" class="size-4 shrink-0 transition-transform group-hover/suite:translate-x-0.5" />
          </button>
        </nav>
      </div>
    </Transition>
  </article>
</template>
