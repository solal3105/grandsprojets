<script setup>
import { computed, inject, nextTick, onBeforeUnmount, ref, toRef, watch } from 'vue'
import {
  Add01Icon, Cancel01Icon, CircleIcon, DroneIcon, FullScreenIcon, MinusSignIcon, Pentagon01Icon, Rotate360Icon, SlidersHorizontalIcon, Target02Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import Icone from '@/components/Icone.vue'
import { stylePose } from '@/lib/carte/outils.js'
import { poserTrace, traceAuDessus } from '../lib/accueil.js'
import { nomDeZoneAffiche, sujetDeLaCarte } from '../lib/carte.js'
import { descriptionDeCarte, inscrireCarte } from '../lib/carte-affichee.js'
import { allerAuRenvoi, cadrer, calquesInteractifs, dessiner, eventail, marquerRenvois, preparer, sujetDuCadre, viderReponse } from '../lib/dessin.js'
import { creditDeLEpoque, epoqueDeLaVue } from '../lib/epoque.js'
import { ficheDObjet, ficheDeCalcul, ficheDeRenvoi } from '../lib/fiche.js'
import { carteSombre, fondDiagnostic } from '../lib/fond.js'
import * as mesure from '../lib/mesure.js'
import { arreter, cheminDe, faireLeTour, rapprocher, survoler } from '../lib/mouvements.js'
import { montrerLeJalon } from '../lib/point-sur-la-carte.js'
import { aUneCarte } from '../lib/reponse.js'
import { doserEpoque, poserVue } from '../lib/vue-carte.js'
import CadreChargement from './CadreChargement.vue'
import CurseurEpoque from './CurseurEpoque.vue'
import FicheObjet from './FicheObjet.vue'
import Flottant from './Flottant.vue'
import LegendeCarte from './LegendeCarte.vue'
import PanneauZone from './PanneauZone.vue'
import ReglagesCarte from './ReglagesCarte.vue'
import { useAccueilCarte } from './useAccueilCarte.js'
import { useCarte } from './useCarte.js'
import { useTrace } from './useTrace.js'

/* La carte des questions. Avant la première question, elle montre le
 * territoire et ses données au rythme de leur lecture, et l'on peut y tracer
 * une zone. Ensuite, elle montre la réponse qu'on lit : sa zone, ses couches,
 * ses renvois numérotés, sa légende et ses réglages. Un clic sur un objet
 * ouvre sa fiche, un clic sur un renvoi le choisit dans le texte. En version
 * compacte (sur téléphone, dans le fil), elle ne fait que montrer, et un
 * toucher l'agrandit. Toutes prennent la vue de la conversation (fond,
 * relief, volumes, lumière, trafic du moment, époque, inclinaison :
 * useConversation). Quand la conversation remonte le temps, un curseur fait
 * passer la carte de l'époque à aujourd'hui (lib/epoque.js). */
const props = defineProps({
  echange: { type: Object, default: null },
  rang: { type: Number, default: -1 },
  reprise: { type: Number, default: -1 }, // la réponse lue, quand la carte reste celle de la réponse `rang`
  total: { type: Number, default: 0 },
  survol: { type: String, default: null },
  focus: { type: Object, default: null }, // { ref, n } : le renvoi choisi, la carte s'y rend
  trace: { type: String, default: null }, // contour ou cercle pendant un tracé
  fermable: { type: Boolean, default: false },
  compacte: { type: Boolean, default: false },
})
const emit = defineEmits(['tracee', 'annuler-trace', 'tracer', 'question', 'fermer', 'agrandir'])
const { territoire, zone, sombre, conversation } = inject('diagnostic')
const planDe = inject('planDe')
const renvois = inject('renvois')

const conteneur = ref(null)
const accueil = computed(() => !props.echange)
const fiche = ref(null)
// La réponse se cadre au-dessus de la légende, sans lui laisser plus de deux cinquièmes de la hauteur, et assez loin
// des bords et des commandes pour que le nom écrit sous un lieu du bord (une soixantaine de pixels de part et d'autre) se lise.
const basDeCarte = ref(null)
const MARGES = { top: 96, bottom: 72, left: 80, right: 120 }
function marges() {
  if (props.compacte) return { top: 20, bottom: 20, left: 20, right: 20 }
  const legende = basDeCarte.value?.offsetHeight || 0, hauteur = conteneur.value?.clientHeight || 0
  return { ...MARGES, bottom: Math.round(Math.max(MARGES.bottom, Math.min(legende + MARGES.bottom, hauteur * 0.4))) }
}
// La taille de cette carte, donnée au plan des réponses pour savoir si leurs pastilles s'y recouvrent (chevauchement.js).
// La légende n'y compte que pour sa marge la plus petite : la forme d'une couche change la légende, qui ne doit pas la
// faire changer en retour.
const tailleCarte = inject('tailleCarte', null)
if (!props.compacte && tailleCarte) {
  const suivreTaille = new ResizeObserver(([e]) => {
    const { width: largeur, height: hauteur } = e.contentRect
    if (largeur && hauteur) tailleCarte.value = { largeur: Math.round(largeur), hauteur: Math.round(hauteur), marges: MARGES }
  })
  watch(conteneur, (el, avant) => { if (avant) suivreTaille.unobserve(avant); if (el) suivreTaille.observe(el) })
  onBeforeUnmount(() => suivreTaille.disconnect())
}
const vueDeDepart = () => {
  const c = territoire.territoire.value?.centre
  return Array.isArray(c) ? { center: c, zoom: 11.5 } : { center: [2.4, 46.6], zoom: 5 }
}

// La vue de la conversation, le fond qu'elle donne, et les encres qui vont avec (claires sur un fond sombre).
const vueCarte = computed(() => conversation?.vue.value || {})
const sombreCarte = computed(() => carteSombre(sombre.value, vueCarte.value))
const fond = computed(() => fondDiagnostic(sombre.value, vueCarte.value))
const { map, etat } = useCarte(conteneur, { fond, sombre: sombreCarte, vue: vueDeDepart, interactive: !props.compacte, poser })
// L'époque où la conversation remonte, et ce que le curseur en laisse voir : chaque nouvelle époque se montre entière.
const ancienne = computed(() => epoqueDeLaVue(vueCarte.value))
const partEpoque = ref(1)
watch(() => ancienne.value?.id, () => { partEpoque.value = 1 })
watch(partEpoque, (part) => { if (map.value && etat.value === 'prete' && stylePose(map.value)) doserEpoque(map.value, part) })
const ac = useAccueilCarte(map, { territoire, actif: accueil, sombre: sombreCarte })
// Ce que cette carte montre, dit à l'assistant avec la prochaine question (lib/carte-affichee.js) ; une carte miniature ne compte pas.
if (!props.compacte) {
  const retirer = inscrireCarte(() => {
    const m = map.value, b = m && etat.value === 'prete' ? m.getBounds() : null
    const e = props.echange
    return descriptionDeCarte({ r: e?.r, plan: e ? planDe(e) : null, T: territoire.noms.value, emprise: b ? [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()] : null, vue: vueCarte.value })
  })
  onBeforeUnmount(retirer)
}
const traceur = useTrace(map, { mode: toRef(props, 'trace'), zone: zone.zone, finir: (z) => emit('tracee', z), annuler: () => emit('annuler-trace') })

// Ce que la carte montre, posé à chaque style (ouverture, changement de thème).
function poser(m) {
  poserVue(m, vueCarte.value, { sombre: sombreCarte.value, anime: false, part: partEpoque.value })
  if (accueil.value) ac.poser(m)
  else { preparer(m, { sombre: sombreCarte.value }); dessinerReponse() }
  poserTrace(m)
  traceur.montrer()
}
// Un réglage de la vue qui garde le fond et les encres (relief, trafic, inclinaison) se pose sans recharger la carte.
watch(vueCarte, (v) => {
  const m = map.value
  if (m && etat.value === 'prete' && stylePose(m)) poserVue(m, v, { sombre: sombreCarte.value, part: partEpoque.value })
})

// La carte se cadre sur la réponse quand elle change de réponse, à chaque nouvelle zone pendant la recherche, à la fin, puis quand le moteur l'a composée.
let cadre = ''
// La légende prend souvent sa hauteur après ce cadrage (une conversation rouverte, une légende qui s'étoffe à la fin) :
// tant que la personne n'a pas bougé la carte, la réponse se recadre au-dessus de la légende à sa vraie hauteur.
let cadreAuto = null
const suiviLegende = new ResizeObserver(() => {
  const m = map.value, e = props.echange, h = basDeCarte.value?.offsetHeight || 0
  if (!m || !e || cadreAuto?.r !== e.r || Math.abs(h - cadreAuto.bas) < 16) return
  cadreAuto.bas = h
  cadrer(m, e.r, planDe(e), { marges: marges(), territoire: territoire.contour.value?.features || [] })
})
watch(basDeCarte, (el, avant) => { if (avant) suiviLegende.unobserve(avant); if (el) suiviLegende.observe(el) })
onBeforeUnmount(() => suiviLegende.disconnect())
function dessinerReponse() {
  const m = map.value, e = props.echange
  if (!m || !e || !m.getSource('dg-ov')) return
  const r = e.r, plan = planDe(e), choisi = props.focus?.ref ?? null
  dessiner(m, r, plan, { focus: choisi })
  marquerRenvois(m, [props.survol, choisi].filter(Boolean))
  // Un trajet refait par la page (trajets.js) donne enfin son tracé : la carte se recadre dessus.
  // Une réponse terminée qui ne place rien se cadre sur le territoire, une fois son contour arrivé.
  const territoireSeul = r.termine && !r.zones.length && !r.ov.length
  const contour = territoire.contour.value?.features || []
  const cle = `${r.id}|${r.termine ? 'fin' : r.zones.length}|${r.trajetsFaits}|${r.cadrerSur || ''}|${territoireSeul ? contour.length : ''}`
  if (cle !== cadre) {
    const meme = cadre.startsWith(`${r.id}|`)
    cadre = cle
    if (r.zones.length || r.ov.length || territoireSeul) { cadrer(m, r, plan, { anime: meme, marges: marges(), territoire: contour }); cadreAuto = { r, bas: basDeCarte.value?.offsetHeight || 0 } }
  }
  traceAuDessus(m)
  jouerLeGeste(m, r)
}

// Le mouvement de caméra en cours (tour, survol), pour l'outil qui l'arrête.
const mouvement = ref(null)
function lancer(nom) {
  const m = map.value, e = props.echange
  if (!m || !e) return false
  const fin = () => { mouvement.value = null }
  cadreAuto = null
  const joue = nom === 'survol' ? survoler(m, cheminDe(e.r), { fin }) || faireLeTour(m, { fin }) : faireLeTour(m, { fin })
  mouvement.value = joue ? (nom === 'survol' && cheminDe(e.r) ? 'survol' : 'tour') : null
  return joue
}
function arreterMouvement() {
  if (map.value) arreter(map.value)
  mouvement.value = null
}
// Un geste demandé à l'assistant dans la question qu'on vient de poser (tour, survol, rapprochement) se joue une
// fois, sur la carte qui montre la réponse terminée, après son cadrage ; une conversation rouverte ne le rejoue pas.
function jouerLeGeste(m, r) {
  const g = r.geste
  if (!g?.vivant || g.joue || !r.termine || props.compacte) return
  g.joue = true
  const jouer = () => {
    if (props.echange?.r !== r || !map.value) return
    if (g.mouvement === 'arret') return arreterMouvement()
    rapprocher(m, g.rapprocher)
    if (g.mouvement) setTimeout(() => { if (props.echange?.r === r) lancer(g.mouvement) }, g.rapprocher ? 750 : 0)
  }
  if (m.isMoving()) m.once('moveend', jouer)
  else jouer()
}
watch(() => props.echange?.r.id, () => arreterMouvement())

watch(accueil, (a) => {
  const m = map.value
  fiche.value = null
  if (!m || etat.value !== 'prete') return
  if (a) { viderReponse(m); cadre = ''; ac.poser(m) }
  else { ac.retirer(m); preparer(m, { sombre: sombreCarte.value }) }
  traceur.montrer()
})
watch(() => props.echange?.r.id, () => { fiche.value = null })
watch(() => [props.echange, props.echange?.vc, territoire.noms.value, territoire.contour.value], () => { if (etat.value === 'prete') dessinerReponse() })
watch(() => props.survol, () => { if (map.value) marquerRenvois(map.value, [props.survol, props.focus?.ref].filter(Boolean)) })
// Le point survolé sur le profil en long de la réponse montrée.
watch(() => renvois.pointe?.value, (p) => { if (map.value && !props.compacte) montrerLeJalon(map.value, p && p.e === props.echange ? p.lonLat : null) })
// Le renvoi choisi dans le texte : la carte s'y rend une fois la réponse dessinée et cadrée.
watch(() => props.focus, (f) => {
  const e = props.echange
  if (!f || !e || !map.value) return
  const objet = e.r.refs.find((x) => x.ref === f.ref)
  nextTick(() => {
    if (!map.value || props.echange !== e) return
    dessinerReponse()
    allerAuRenvoi(map.value, e.r, objet)
    cadreAuto = null
    if (objet && !props.compacte) fiche.value = ficheDeRenvoi(objet)
  })
})

// Clics et pointeur : les objets de la réponse ouvrent leur fiche, les renvois se choisissent.
const touches = (ev) => {
  const m = map.value, calques = calquesInteractifs(m)
  return calques.length ? m.queryRenderedFeatures(ev.point, { layers: calques }) : []
}
function nomDeCouche(k) {
  const r = props.echange.r
  return r.labels[k] || (k === 'hotspots' ? r.hotLabel : '') || territoire.noms.value.nom(String(k).replace(/__ctx$/, ''))
}
function cliquer(ev) {
  if (props.trace || accueil.value || props.compacte) return
  const f = touches(ev)[0]
  if (!f) { fiche.value = null; return }
  if (f.layer.id === 'dg-renvois') { renvois.choisir(props.echange, f.properties.ref, 'map'); return }
  renvois.ouvrir?.(props.echange, f.properties.ref)
  const calcule = ['temps_trajet', 'trafic'].includes(f.properties.layer)
  fiche.value = calcule ? ficheDeCalcul(f.properties, nomDeCouche(f.properties.layer)) : ficheDObjet(f.properties, territoire.noms.value, nomDeCouche(f.properties.layer), planDe(props.echange).styles[f.properties.layer]?.noms)
  mesure.objetOuvert(f.properties.layer)
}
let image = 0
function pointer(ev) {
  if (props.trace || accueil.value || props.compacte || image) return
  image = requestAnimationFrame(() => {
    image = 0
    if (map.value) map.value.getCanvas().style.cursor = touches(ev).length ? 'pointer' : ''
  })
}
watch(map, (m) => {
  if (!m) return
  m.on('click', cliquer)
  m.on('mousemove', pointer)
  m.on('zoomend', () => eventail(m))
  m.on('movestart', (ev) => { if (ev.originalEvent) cadreAuto = null })
}, { immediate: true })

function basculer(k) {
  ac.basculer(k)
  mesure.coucheBasculee(k, !ac.masquees.value.has(k))
}

function geste(nom) {
  if (mouvement.value === nom) return arreterMouvement()
  if (lancer(nom)) mesure.vueReglee({ mouvement: nom }, 'panel', conversation?.conversation?.value)
}
const zoomer = (d) => map.value?.easeTo({ zoom: map.value.getZoom() + d, duration: 250 })
function recadrer() {
  const m = map.value
  if (!m) return
  if (accueil.value) ac.cadrer(m)
  else cadrer(m, props.echange.r, planDe(props.echange), { anime: true, marges: marges() })
}

const lecture = computed(() => {
  const e = props.echange
  if (!e) return null
  void e.vc
  const r = e.r, plan = planDe(e)
  // La carte se nomme comme ce qu'elle montre, sa première couche ; la zone étudiée, quand on la voit, se dit
  // au-dessus (banc B5, R10 : « Commune de Besançon » titrait la carte des quartiers où les accidents ont baissé).
  // Une zone bien plus grande que ce que la réponse montre reste hors du cadre et ne se nomme pas.
  const sujet = sujetDeLaCarte(plan)
  const zone = nomDeZoneAffiche(r.zoneLabel), zoneVue = sujetDuCadre(r, plan).zoneVue
  const rang = props.total > 1 ? `Réponse ${props.rang + 1} sur ${props.total}` : 'Réponse'
  return {
    surTitre: sujet && zone && zoneVue && !sujet.includes(zone) ? `${rang} · ${zone}` : rang,
    // Sans couche ni zone, des temps de trajet se nomment comme leur légende plutôt que par la question.
    titre: sujet || zone || r.labels.temps_trajet || r.question,
    sansCarte: r.termine && !aUneCarte(r),
    reglable: r.termine && !r.erreur && aUneCarte(r),
    // Un calcul de Mapbox que la page n'a pas pu refaire : la carte le dit plutôt que de montrer une zone vide.
    manques: r.trajetsManques > 0,
  }
})
const outils = computed(() => [
  { cle: 'zoomer', texte: 'Zoomer', icone: Add01Icon, faire: () => zoomer(1) },
  { cle: 'dezoomer', texte: 'Dézoomer', icone: MinusSignIcon, faire: () => zoomer(-1) },
  { cle: 'recadrer', texte: accueil.value ? 'Recadrer sur le territoire' : 'Recadrer sur la réponse', icone: Target02Icon, faire: recadrer },
  ...(accueil.value || !props.echange ? [] : [
    { cle: 'tour', texte: mouvement.value === 'tour' ? 'Arrêter le tour' : 'Faire le tour', icone: Rotate360Icon, actif: mouvement.value === 'tour', faire: () => geste('tour') },
    ...(lecture.value && cheminDe(props.echange.r) ? [{ cle: 'survol', texte: mouvement.value === 'survol' ? 'Arrêter le survol' : 'Survoler le trajet', icone: DroneIcon, actif: mouvement.value === 'survol', faire: () => geste('survol') }] : []),
  ]),
  { cle: 'contour', texte: 'Tracer une zone', icone: Pentagon01Icon, actif: props.trace === 'contour', faire: () => emit(props.trace === 'contour' ? 'annuler-trace' : 'tracer', 'contour'), separe: true },
  { cle: 'cercle', texte: 'Tracer un cercle', icone: CircleIcon, actif: props.trace === 'cercle', faire: () => emit(props.trace === 'cercle' ? 'annuler-trace' : 'tracer', 'cercle') },
])
</script>

<template>
  <div class="absolute inset-0 overflow-hidden bg-muted" :data-mode="accueil ? 'accueil' : 'reponse'">
    <!-- Mapbox impose position: relative à son conteneur : la taille vient du parent. -->
    <div ref="conteneur" class="size-full" data-carte />
    <p v-if="etat === 'indisponible'" class="absolute inset-0 grid place-items-center p-6 text-center text-sm text-pretty text-muted-foreground">
      La carte n'a pas pu s'afficher. Rechargez la page pour réessayer.
    </p>

    <!-- Réduite dans le fil d'un téléphone, la carte n'a pas son curseur : une image de l'IGN y garde son nom et son auteur. -->
    <Flottant v-if="compacte && ancienne" class="pointer-events-none absolute top-2.5 left-2.5 max-w-[calc(100%-4.25rem)] px-3 py-2.5" data-credit-epoque>
      <span class="block truncate text-xs text-muted-foreground">{{ creditDeLEpoque(ancienne) }}</span>
    </Flottant>
    <button v-if="compacte" type="button" class="absolute inset-0 flex items-start justify-end p-2.5 focus-visible:outline-none" aria-label="Agrandir la carte" data-action="agrandir" @click="emit('agrandir')">
      <span class="grid size-9 place-items-center rounded-full bg-background/92 shadow-md ring-1 ring-foreground/8 backdrop-blur-xl"><Icone :icone="FullScreenIcon" class="size-4" /></span>
    </button>

    <template v-else>
      <div class="pointer-events-none absolute inset-x-3 top-3 flex items-start gap-2">
        <div class="pointer-events-auto flex min-w-0 flex-1 flex-col items-start gap-2">
          <Flottant v-if="lecture && !trace" class="flex max-w-full flex-col px-4 py-2.5" data-titre-carte>
            <span class="line-clamp-1 text-xs text-muted-foreground">{{ lecture.surTitre }}</span>
            <span class="line-clamp-2 leading-snug font-medium text-balance">{{ lecture.titre }}</span>
          </Flottant>
          <CurseurEpoque v-if="ancienne && !trace" v-model:part="partEpoque" :epoque="ancienne" @quitter="conversation.reglerVue({ epoque: null })" />
          <Flottant v-if="lecture?.manques && !trace" class="max-w-full px-4 py-2.5 text-pretty text-muted-foreground" role="status" data-trajets-manques>
            Certains trajets n'ont pas pu se dessiner sur la carte. Rechargez la page pour réessayer.
          </Flottant>
          <Flottant v-if="trace" class="flex max-w-full items-center gap-2 py-1.5 pr-1.5 pl-4" role="status" data-consigne>
            <span class="text-pretty">{{ traceur.consigne.value }}</span>
            <Button size="sm" variant="ghost" class="shrink-0" @click="emit('annuler-trace')">Annuler</Button>
          </Flottant>
          <PanneauZone
            v-if="accueil && zone.zone.value && !trace" :zone="zone.zone.value" :territoire="territoire.territoire.value" class="max-h-[calc(100svh-14rem)]"
            @question="(q, extra) => emit('question', q, extra)" @reessayer="zone.reessayer" @effacer="zone.effacer"
          />
        </div>
        <Flottant class="pointer-events-auto flex shrink-0 flex-col gap-0.5 p-1" role="toolbar" aria-label="Outils de la carte" aria-orientation="vertical">
          <template v-for="o in outils" :key="o.cle">
            <span v-if="o.separe" class="mx-2 my-0.5 h-px bg-border" aria-hidden="true" />
            <Tooltip>
              <TooltipTrigger as-child>
                <Button size="icon-sm" :variant="o.actif ? 'default' : 'ghost'" class="rounded-full" :aria-label="o.texte" :aria-pressed="o.actif ?? undefined" :data-outil-carte="o.cle" @click="o.faire">
                  <Icone :icone="o.icone" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left">{{ o.texte }}</TooltipContent>
            </Tooltip>
          </template>
          <Popover v-if="lecture?.reglable">
            <Tooltip>
              <TooltipTrigger as-child>
                <PopoverTrigger as-child>
                  <Button size="icon-sm" variant="ghost" class="rounded-full" aria-label="Réglages de la carte" data-outil-carte="reglages"><Icone :icone="SlidersHorizontalIcon" /></Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent side="left">Réglages de la carte</TooltipContent>
            </Tooltip>
            <PopoverContent side="left" align="start" class="w-96 max-w-[calc(100vw-4.5rem)] p-0">
              <ReglagesCarte :echange="echange" :vue="vueCarte" />
            </PopoverContent>
          </Popover>
          <template v-if="fermable">
            <span class="mx-2 my-0.5 h-px bg-border" aria-hidden="true" />
            <Button size="icon-sm" variant="ghost" class="rounded-full" aria-label="Fermer la carte" data-action="fermer-carte" @click="emit('fermer')"><Icone :icone="Cancel01Icon" /></Button>
          </template>
        </Flottant>
      </div>

      <div class="pointer-events-none absolute inset-x-3 bottom-8 flex items-end justify-between gap-3">
        <div ref="basDeCarte" class="pointer-events-auto min-w-0">
          <CadreChargement
            v-if="accueil" :territoire="territoire" :mode="ac.mode.value" :masquees="ac.masquees.value" :replie="Boolean(zone.zone.value) || fermable"
            @basculer="basculer"
          />
          <LegendeCarte v-else :key="echange.r.id" :echange="echange" :ouverte="!fermable" :sombre="sombreCarte" :trafic-du-moment="Boolean(vueCarte.trafic)" />
        </div>
        <Transition enter-from-class="opacity-0 translate-y-2" leave-to-class="opacity-0 translate-y-2" enter-active-class="transition duration-300 ease-out" leave-active-class="transition duration-150">
          <FicheObjet v-if="fiche" :fiche="fiche" class="pointer-events-auto" @fermer="fiche = null" />
        </Transition>
      </div>

      <Flottant v-if="lecture?.sansCarte" class="absolute bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 text-muted-foreground">Cette réponse ne place rien sur la carte.</Flottant>
      <Flottant v-else-if="reprise >= 0" class="absolute bottom-8 left-1/2 -translate-x-1/2 px-4 py-2.5 text-muted-foreground">La réponse {{ reprise + 1 }} ne place rien : la carte reste celle de la réponse {{ rang + 1 }}.</Flottant>
    </template>
  </div>
</template>
