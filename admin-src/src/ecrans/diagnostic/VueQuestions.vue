<script setup>
import { computed, inject, nextTick, provide, reactive, ref, shallowRef, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Cancel01Icon, InformationCircleIcon } from '@hugeicons/core-free-icons'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import Icone from '@/components/Icone.vue'
import { planDeCarte } from './lib/carte.js'
import { aUneCarte } from './lib/reponse.js'
import { FICHIERS_MAX, envoyables, lireFichier } from './lib/fichiers.js'
import * as mesure from './lib/mesure.js'
import AccueilDiagnostic from './AccueilDiagnostic.vue'
import CarteDiagnostic from './carte/CarteDiagnostic.vue'
import CarteReduite from './carte/CarteReduite.vue'
import EchangeDiagnostic from './reponse/EchangeDiagnostic.vue'
import EtatTerritoire from './EtatTerritoire.vue'
import ZoneQuestion from './ZoneQuestion.vue'

/* Les questions : la conversation à gauche, la carte à droite, qui suit la
 * réponse que l'on lit (celle dont le haut a passé le premier tiers du fil, ou
 * celle dont on vient de choisir un renvoi). Avant la première question, la
 * carte montre le territoire et ses données, et l'on peut y tracer une zone.
 * Sur téléphone, chaque réponse porte une carte réduite qui s'ouvre en grand. */
const emit = defineEmits(['posee', 'donnees', 'rouvrir'])
// `garde` : l'essai public retient une question quand le crédit du visiteur est épuisé (il ouvre alors son offre)
const { territoire, conversation, zone, garde = () => true } = inject('diagnostic')
const { echanges } = conversation
const petit = useMediaQuery('(max-width: 1023px)')

const question = ref('')
const joints = ref([])
const options = reactive({ note: false, web: false })
const avis = ref('')
const lecture = ref(0)
const actif = ref(-1)
const survol = ref(null)
const focus = ref(null)
const trace = ref(null)
const agrandie = ref(null)
const fil = ref(null)
const saisie = ref(null)
const accueil = ref(null)
const focaliser = () => (saisie.value || accueil.value)?.focaliser()

// Le plan de carte d'une réponse, calculé une fois par état de sa carte et partagé par le texte et la carte.
// Il dépend de la taille de la grande carte, que celle-ci donne : des pastilles qui s'y recouvriraient passent en chaleur.
const plans = new WeakMap()
// Avant que la carte ne soit posée, celle de l'écran entier en tient lieu.
const tailleCarte = shallowRef(typeof window === 'undefined' ? null : { largeur: window.innerWidth, hauteur: window.innerHeight, marges: { top: 96, bottom: 72, left: 80, right: 120 } })
function planDe(e) {
  const T = territoire.noms.value, vc = e.vc, vue = tailleCarte.value
  const c = plans.get(e.r)
  if (c?.vc === vc && c.T === T && c.vue === vue) return c.plan
  const plan = planDeCarte(e.r, T, vue)
  plans.set(e.r, { vc, T, vue, plan })
  return plan
}
provide('planDe', planDe)
provide('tailleCarte', tailleCarte)
// Le dernier objet choisi ou ouvert, dans le texte ou sur la carte : la coupe d'une rue y suit sa séquence.
const ouvert = ref(null)
// Le point d'un profil en long que l'on survole : la carte de sa réponse le montre.
const pointe = ref(null)
provide('renvois', {
  survoler: (ref) => { survol.value = ref },
  pointe,
  pointer: (e, lonLat) => { pointe.value = lonLat ? { e, lonLat } : null },
  ouvert,
  ouvrir: (e, ref) => { ouvert.value = { e, ref, n: Date.now() } },
  choisir: (e, ref, depuis = 'text') => {
    ouvert.value = { e, ref, n: Date.now() }
    mesure.renvoiChoisi(e.r, depuis)
    actif.value = echanges.indexOf(e)
    focus.value = { ref, n: Date.now() }
    if (petit.value) agrandie.value = actif.value
  },
})

// Une réponse qui ne place rien sur la carte montre celle de la réponse d'avant : réglée quand elle ne fait que régler la
// carte (« mets la carte en relief »), telle quelle pour une suite (« combien d'habitants cela représente ? » laissait
// une carte vide de toute la Métropole, banc B5, R1). Pendant qu'une réponse s'écrit, la carte d'avant reste jusqu'à
// ce que la sienne arrive.
function rangDeCarte(i) {
  const e = echanges[i]
  if (!e) return i
  void e.vc
  if (aUneCarte(e.r)) return i
  for (let k = i - 1; k >= 0; k--) { void echanges[k].vc; if (aUneCarte(echanges[k].r)) return k }
  return i
}
const rangCarte = computed(() => rangDeCarte(actif.value))
const echangeActif = computed(() => echanges[rangCarte.value] || null)
// La réponse lue, quand la carte montre celle d'une réponse d'avant sans la régler : la carte le dit.
const reprise = computed(() => { const e = echanges[actif.value]; void e?.v; return e && rangCarte.value !== actif.value && e.r.termine && !e.r.vue ? actif.value : -1 })
const dernier = computed(() => echanges.at(-1) || null)
// `v` est lu pour suivre la réponse : l'objet `r` n'est pas réactif.
const occupe = computed(() => Boolean(dernier.value && dernier.value.v >= 0 && !dernier.value.r.termine))
watch(() => echanges.length, (n, avant) => { if (n > avant) actif.value = n - 1; if (!n) actif.value = -1 })

async function joindre(fichiers) {
  lecture.value += fichiers.length
  for (const f of fichiers) {
    try {
      const lu = await lireFichier(f)
      if (joints.value.length >= FICHIERS_MAX) throw new Error(`Une question part avec ${FICHIERS_MAX} fichiers au plus.`)
      joints.value = [...joints.value, { nom: f.name, ...lu }]
    } catch (e) {
      avis.value = e.message
      mesure.pieceRefusee(f)
    } finally {
      lecture.value--
    }
  }
}

function partir(q, demande, origine) {
  avis.value = ''
  conversation.poser(q, demande, origine)
  emit('posee')
  nextTick(() => [...(fil.value?.querySelectorAll('[data-echange]') || [])].at(-1)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

// Une question posée d'ici : elle part avec ce qui est ajouté à la zone de question, qui se vide ensuite.
// `origine` dit d'où elle vient, pour la mesure : écrite, idée de l'accueil, suite proposée, panneau de la zone.
function poser(texte, extra = {}, origine = 'typed') {
  const q = String(texte || '').trim()
  if (!q || occupe.value || lecture.value || !garde()) return
  if (!envoyables(joints.value.map((j) => j.joint))) { avis.value = 'Les fichiers joints sont trop lourds pour partir ensemble. Retirez-en un.'; return }
  const z = zone.zone.value
  partir(q, { fichiers: joints.value, zone: z && { geometry: z.geometry, label: z.label }, note: options.note, web: options.web, ...extra }, origine)
  question.value = ''
  joints.value = []
  Object.assign(options, { note: false, web: false })
  trace.value = null
}

// Une question reposée depuis une réponse (un lieu choisi, une autre commune, un nouvel essai) : elle part avec ce
// qui accompagnait la première, et ce qu'on est en train d'écrire reste en place.
function reposer(texte, demande, origine) {
  if (!occupe.value && garde()) partir(texte, demande, origine)
}
// Une question du panneau de la zone tracée : une idée, ou le rapport de la zone.
const depuisLaCarte = (q, extra = {}) => poser(q, extra, extra.rapport ? 'zone_report' : 'zone_suggestion')

// Un outil de la zone de question ou de la carte. Sur téléphone, un tracé se fait sur la carte en grand.
function outil(nom) {
  if (nom === 'donnees') return emit('donnees')
  if (nom === 'contour' || nom === 'cercle') {
    trace.value = nom
    if (petit.value && agrandie.value === null) agrandie.value = 'territoire'
  }
}

// Sur téléphone, la carte reste ouverte sur la zone tracée : son panneau propose déjà des questions.
function tracee({ geometry, label }) {
  mesure.zoneTracee(trace.value)
  trace.value = null
  zone.tracer(geometry, label)
  if (!petit.value) focaliser()
}

// La carte suit l'échange dont le haut a passé le premier tiers du fil, une fois le fil arrêté : un défilement,
// celui de la page vers la question posée ou celui de la personne à travers dix réponses, ne redessine pas
// chaque carte croisée.
let arret = 0
function suivre() {
  clearTimeout(arret)
  arret = setTimeout(() => {
    const f = fil.value, els = f?.querySelectorAll('[data-echange]') || []
    if (!els.length) return
    const repere = f.getBoundingClientRect().top + f.clientHeight * 0.35
    let i = 0
    els.forEach((el, k) => { if (el.getBoundingClientRect().top <= repere) i = k })
    actif.value = i
  }, 120)
}

const agrandieEchange = computed(() => (typeof agrandie.value === 'number' ? echanges[agrandie.value] : null))
watch(agrandie, (a, avant) => { if (a !== null && avant === null) mesure.carteAgrandie(typeof a === 'number' ? 'answer' : 'territory') })
</script>

<template>
  <div class="flex min-h-0">
    <section
      class="flex min-w-0 flex-1 flex-col lg:max-w-[40rem] lg:min-w-[28rem] lg:flex-none lg:basis-[44%]" aria-label="Conversation"
      @dragover.prevent @drop.prevent="joindre([...($event.dataTransfer?.files || [])])"
    >
      <div ref="fil" :class="['min-h-0 flex-1 overflow-y-auto overscroll-contain [container-type:size]', echanges.length && 'fil-fondu']" @scroll.passive="suivre">
        <div :class="['mx-auto flex w-full max-w-2xl flex-col px-4 sm:px-8', echanges.length ? 'gap-12 pt-8 pb-12' : 'py-8 lg:py-14']">
          <EtatTerritoire v-if="territoire.etat.value !== 'pret'" />
          <AccueilDiagnostic
            v-else-if="!echanges.length" v-model="question" v-model:note="options.note" v-model:web="options.web" :joints="joints" :lecture="lecture"
            ref="accueil" @poser="poser" @outil="outil" @joindre="joindre" @retirer="joints = joints.filter((j) => j !== $event)"
            @rouvrir="emit('rouvrir', $event)"
          >
            <template v-if="petit" #carte>
              <CarteReduite :echange="null" :trace="trace" @agrandir="agrandie = 'territoire'" />
            </template>
          </AccueilDiagnostic>
          <!-- Le dernier échange tient au moins la hauteur du fil : une question posée y monte tout en haut, quel que soit l'écran, et la carte la suit -->
          <div v-for="(e, i) in echanges" :key="e.r.id" data-echange :class="['scroll-mt-6', i === echanges.length - 1 && 'min-h-[calc(100cqh-4.5rem)]']">
            <EchangeDiagnostic :echange="e" :derniere="i === echanges.length - 1" @suite="(s) => poser(s, {}, 'follow_up')" @reposer="reposer">
              <!-- Une suite sans carte ne redit pas sous elle la carte de la réponse d'avant, déjà au-dessus -->
              <template v-if="petit && (rangDeCarte(i) === i || e.r.vue || !e.r.termine)" #carte>
                <CarteReduite :echange="echanges[rangDeCarte(i)]" @agrandir="agrandie = rangDeCarte(i)" />
              </template>
            </EchangeDiagnostic>
          </div>
        </div>
      </div>

      <div v-if="echanges.length || avis" class="shrink-0 px-3 pb-3 sm:px-8 sm:pb-5">
        <div class="mx-auto flex max-w-2xl flex-col gap-2">
          <Transition enter-from-class="opacity-0 translate-y-1" enter-active-class="transition duration-300 ease-out" leave-to-class="opacity-0" leave-active-class="transition duration-150">
            <p v-if="avis" role="status" class="flex items-start gap-2.5 rounded-2xl bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
              <Icone :icone="InformationCircleIcon" class="mt-0.5 size-4 shrink-0" />
              <span class="flex-1 text-pretty">{{ avis }}</span>
              <button type="button" class="-mr-1 grid size-6 shrink-0 place-items-center rounded-full hover:bg-background/60" aria-label="Fermer le message" @click="avis = ''">
                <Icone :icone="Cancel01Icon" class="size-3.5" />
              </button>
            </p>
          </Transition>
          <ZoneQuestion
            v-if="echanges.length" ref="saisie" v-model="question" :joints="joints" v-model:note="options.note" v-model:web="options.web" :lecture="lecture" :occupe="occupe"
            invite="Une autre question, ou une précision" @envoyer="poser" @arreter="conversation.arreter(dernier)" @outil="outil" @joindre="joindre"
            @retirer="joints = joints.filter((j) => j !== $event)"
          />
        </div>
      </div>
    </section>

    <section v-if="!petit" class="flex min-w-0 flex-1 p-3 pl-0" aria-label="Carte">
      <div class="relative flex-1 overflow-hidden rounded-4xl ring-1 ring-foreground/8">
        <CarteDiagnostic
          :echange="echangeActif" :rang="rangCarte" :reprise="reprise" :total="echanges.length" :survol="survol" :focus="focus" :trace="trace"
          @tracer="outil" @tracee="tracee" @annuler-trace="trace = null" @question="depuisLaCarte"
        />
      </div>
    </section>

    <Sheet :open="agrandie !== null" @update:open="(o) => { if (!o) { agrandie = null; trace = null } }">
      <!-- La hauteur se pose sous la même variante que le `h-auto` du composant, sans quoi la feuille retombe à rien -->
      <SheetContent side="bottom" class="gap-0 overflow-hidden rounded-t-3xl p-0 data-[side=bottom]:h-[92svh]" :show-close-button="false" @open-auto-focus.prevent>
        <SheetHeader class="sr-only">
          <SheetTitle>{{ agrandieEchange ? 'Carte de la réponse' : 'Carte du territoire' }}</SheetTitle>
          <SheetDescription>La carte en grand. Glissez pour la déplacer, pincez pour zoomer.</SheetDescription>
        </SheetHeader>
        <div class="relative min-h-0 flex-1">
          <CarteDiagnostic
            v-if="agrandie !== null" :echange="agrandieEchange" :rang="agrandie" :total="echanges.length" :focus="focus" :trace="trace" fermable
            @fermer="agrandie = null" @tracer="outil" @tracee="tracee" @annuler-trace="trace = null" @question="(q, extra) => { agrandie = null; depuisLaCarte(q, extra) }"
          />
        </div>
      </SheetContent>
    </Sheet>
  </div>
</template>

<style scoped>
/* Le bas du fil s'efface sous la zone de question au lieu d'y être coupé net. */
.fil-fondu { mask-image: linear-gradient(to bottom, black calc(100% - 2.5rem), transparent); }
</style>
