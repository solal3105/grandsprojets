<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowDown01Icon, ArrowUpRight01Icon, FileNotFoundIcon, InformationCircleIcon, MessageSearch01Icon, Pdf01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import LienRetour from '@/components/LienRetour.vue'
import { donneesEspace } from '@/lib/espace.js'
import { contourSvg, lireDossier } from '../lib/dossier-ancien.js'
import { imageDeCarte, telechargerDossier } from '../lib/dossier-ancien-pdf.js'
import * as mesure from '../lib/mesure.js'
import CarteDossier from './CarteDossier.vue'
import ConstatDossier from './ConstatDossier.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* Un dossier de zone de l'ancien Diagnostic terrain, en lecture seule : tel
 * qu'il a été enregistré, quel que soit son format (lib/dossier-ancien.js).
 * On le télécharge en PDF, ou l'on pose une question sur sa zone à
 * l'assistant, qui la trace sur la carte des questions. */
const props = defineProps({
  id: { type: String, required: true },
  // La page des questions où l'on revient (la conversation en cours, s'il y en a une)
  retour: { type: Object, required: true },
})
const emit = defineEmits(['questionner'])

const etat = ref('chargement')
const lecture = ref(null)
const contour = computed(() => (lecture.value && !lecture.value.carte ? contourSvg(lecture.value.polygone) : null))
const date = computed(() => lecture.value && new Date(lecture.value.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }))

// Les images des cartes : en ligne dans le dossier, ou lues dans le compartiment privé de la ville, une fois par fichier.
const images = reactive(new Map())
const fichiers = new Map(), adresses = []
function chargerImages(l) {
  const cartes = [l.carte, ...l.parties.flatMap((p) => p.constats.map((c) => c.carte))].filter(Boolean)
  for (const c of cartes) {
    if (c.image) { images.set(c, c.image); continue }
    if (!fichiers.has(c.chemin)) {
      fichiers.set(c.chemin, api.downloadDiagnosticFigure(c.chemin).then((blob) => {
        const url = URL.createObjectURL(blob)
        adresses.push(url)
        return url
      }).catch(() => ''))
    }
    fichiers.get(c.chemin).then((url) => images.set(c, url))
  }
}
onBeforeUnmount(() => adresses.forEach((u) => URL.revokeObjectURL(u)))

api.getDiagnosticReport(props.id).then((row) => {
  mesure.ancienDossierOuvert(props.id, Boolean(row))
  if (!row) { etat.value = 'introuvable'; return }
  lecture.value = lireDossier(row, store.city)
  etat.value = 'pret'
  chargerImages(lecture.value)
}).catch(() => { etat.value = 'erreur' })

const prepare = ref(false)
async function telecharger() {
  prepare.value = true
  try {
    const composees = new Map()
    for (const [c, src] of images) if (src) composees.set(c, await imageDeCarte(src, c).catch(() => null))
    const { marque } = await donneesEspace()
    await telechargerDossier(lecture.value, composees, { espace: marque?.brand_name || store.city })
    mesure.ancienDossierTelecharge(props.id, true)
  } catch {
    toast('Le PDF n\'a pas pu être préparé. Réessayez.', 'error')
    mesure.ancienDossierTelecharge(props.id, false)
  } finally {
    prepare.value = false
  }
}
const paragraphes = (t) => String(t || '').split(/\n+/).filter(Boolean)
</script>

<template>
  <div class="overflow-y-auto overscroll-contain" data-dossier-ancien>
    <div class="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-8 sm:px-8">
      <LienRetour :vers="retour" class="mb-0">Questions</LienRetour>

      <div v-if="etat === 'chargement'" class="flex flex-col gap-4" aria-busy="true">
        <Skeleton class="h-4 w-48" /><Skeleton class="h-10 w-3/4" /><Skeleton class="h-24 w-full rounded-2xl" /><Skeleton class="aspect-[3/2] w-full rounded-2xl" />
      </div>
      <EtatVide
        v-else-if="etat !== 'pret'" seul :icone="FileNotFoundIcon"
        :titre="etat === 'introuvable' ? 'Ce dossier n\'existe pas dans cet espace' : 'Le dossier n\'a pas pu être ouvert'"
        :texte="etat === 'introuvable' ? 'Il a peut-être été enregistré dans un autre espace. Les dossiers de cet espace sont dans la liste des questions posées.' : 'Vérifiez votre connexion, puis rechargez la page.'"
      >
        <Button variant="outline" as-child><RouterLink :to="retour">Revenir aux questions</RouterLink></Button>
      </EtatVide>

      <template v-else>
        <header class="flex flex-col gap-3">
          <p class="text-sm text-muted-foreground">Dossier de zone du {{ date }}{{ lecture.version > 1 ? `, version ${lecture.version}` : '' }}</p>
          <h2 class="font-heading text-3xl font-semibold tracking-tight text-balance">{{ lecture.titre }}</h2>
          <p v-if="lecture.objet" class="text-[15px] leading-7 text-pretty text-muted-foreground">{{ lecture.objet }}</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <Button v-if="lecture.polygone" data-action="questionner-zone" @click="emit('questionner', lecture.polygone, lecture.titre)">
              <Icone :icone="MessageSearch01Icon" data-icon="inline-start" />Poser une question sur cette zone
            </Button>
            <Button variant="outline" :disabled="prepare" data-action="pdf-dossier" @click="telecharger">
              <Spinner v-if="prepare" data-icon="inline-start" /><Icone v-else :icone="Pdf01Icon" data-icon="inline-start" />Télécharger en PDF
            </Button>
          </div>
          <p class="flex items-start gap-2.5 rounded-2xl bg-muted px-4 py-3 text-sm text-pretty text-muted-foreground">
            <Icone :icone="InformationCircleIcon" class="mt-0.5 size-4 shrink-0" />
            <span>Ce dossier a été constitué avec l'ancien Diagnostic terrain. Il se lit tel qu'il a été enregistré. Pour une lecture à jour de cette zone, posez-lui une question : l'assistant la reprend telle qu'elle a été tracée.</span>
          </p>
        </header>

        <dl v-if="lecture.chiffres.length" class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div v-for="c in lecture.chiffres" :key="c.libelle" class="rounded-2xl bg-muted/70 px-4 py-3">
            <dd class="text-xl leading-tight font-semibold tabular-nums">{{ c.valeur }}<span v-if="c.unite" class="ml-1 text-sm font-normal text-muted-foreground">{{ c.unite }}</span></dd>
            <dt class="mt-0.5 text-xs leading-4 text-pretty text-muted-foreground">{{ c.libelle }}</dt>
          </div>
        </dl>

        <section v-if="lecture.resume || lecture.essentiel.length" class="flex flex-col gap-3" aria-labelledby="titre-retenir">
          <h3 id="titre-retenir" class="font-heading text-xl font-semibold tracking-tight">Ce qu'il faut retenir</h3>
          <p v-if="lecture.resumeCollectivite" class="text-xs text-muted-foreground">Synthèse de la collectivité</p>
          <p v-for="p in paragraphes(lecture.resume)" :key="p" class="text-[15px] leading-7 text-pretty">{{ p }}</p>
          <ol v-if="lecture.essentiel.length" class="ml-5 flex list-decimal flex-col gap-1.5 text-[15px] leading-7">
            <li v-for="t in lecture.essentiel" :key="t" class="text-pretty">{{ t }}</li>
          </ol>
        </section>

        <CarteDossier v-if="lecture.carte" :carte="lecture.carte" :src="images.get(lecture.carte) ?? null" titre="Le périmètre étudié et les observations disponibles" />
        <figure v-else-if="contour" class="flex flex-col gap-1.5">
          <svg :viewBox="contour.viewBox" role="img" aria-label="Le périmètre étudié" class="max-h-72 w-full rounded-2xl bg-muted/60 p-4">
            <path :d="contour.d" class="fill-mod-diagnostic/15 stroke-mod-diagnostic" stroke-width="4" stroke-linejoin="round" />
          </svg>
          <figcaption class="text-xs text-muted-foreground">Le périmètre étudié. Ce dossier n'a pas gardé d'image de carte.</figcaption>
        </figure>

        <section v-if="lecture.notes" class="flex flex-col gap-3" aria-labelledby="titre-notes">
          <h3 id="titre-notes" class="font-heading text-xl font-semibold tracking-tight">Les observations de la collectivité</h3>
          <p v-for="p in paragraphes(lecture.notes)" :key="p" class="text-[15px] leading-7 text-pretty">{{ p }}</p>
        </section>

        <section v-for="(p, i) in lecture.parties" :key="p.titre + i" class="flex flex-col gap-6" :aria-labelledby="`titre-partie-${i}`">
          <div class="flex flex-col gap-2">
            <h3 :id="`titre-partie-${i}`" class="font-heading text-xl font-semibold tracking-tight">{{ p.titre }}</h3>
            <p v-if="p.intro" class="text-[15px] leading-7 text-pretty text-muted-foreground">{{ p.intro }}</p>
          </div>
          <ConstatDossier v-for="c in p.constats" :key="c.id" :constat="c" :src="c.carte ? images.get(c.carte) ?? null : null" />
        </section>

        <section v-for="t in lecture.tableaux" :key="t.titre" class="flex flex-col gap-3">
          <h3 class="font-heading text-xl font-semibold tracking-tight">{{ t.titre }}</h3>
          <Table>
            <TableHeader><TableRow><TableHead v-for="c in t.colonnes" :key="c">{{ c }}</TableHead></TableRow></TableHeader>
            <TableBody>
              <TableRow v-for="l in t.lignes" :key="l.libelle + l.valeur"><TableCell class="align-top">{{ l.libelle }}</TableCell><TableCell class="whitespace-normal">{{ l.valeur }}</TableCell></TableRow>
            </TableBody>
          </Table>
          <p v-if="t.note" class="text-xs text-pretty text-muted-foreground">{{ t.note }}</p>
        </section>

        <section v-if="lecture.sources.length" class="flex flex-col gap-3" aria-labelledby="titre-sources">
          <h3 id="titre-sources" class="font-heading text-xl font-semibold tracking-tight">Les sources du dossier</h3>
          <ul class="flex flex-col divide-y rounded-2xl ring-1 ring-foreground/8">
            <li v-for="s in lecture.sources" :key="s.libelle + s.contenu" class="flex flex-col gap-0.5 px-4 py-3 text-sm">
              <p class="font-medium text-pretty">{{ s.libelle }}</p>
              <p class="text-pretty text-muted-foreground">{{ [s.provenance, s.periode, s.contenu].filter(Boolean).join(' · ') }}</p>
              <a v-if="s.lien" :href="s.lien" target="_blank" rel="noopener noreferrer" class="flex w-fit items-center gap-1 text-sm underline-offset-4 hover:underline">Consulter la source<Icone :icone="ArrowUpRight01Icon" class="size-3.5" /></a>
            </li>
          </ul>
        </section>

        <Collapsible>
          <CollapsibleTrigger class="group/limites flex items-center gap-1.5 rounded-full text-sm font-medium transition-colors hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
            Méthode et limites<Icone :icone="ArrowDown01Icon" class="size-4 transition-transform group-data-[state=open]/limites:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
            <ul class="mt-3 ml-5 flex list-disc flex-col gap-1.5 text-sm text-pretty text-muted-foreground">
              <li v-for="t in lecture.limites" :key="t">{{ t }}</li>
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </template>
    </div>
  </div>
</template>
