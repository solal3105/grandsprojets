<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Location01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import Icone from '@/components/Icone.vue'
import { pickBasemap } from '@/lib/carte/fonds.js'
import { changerFond } from '@/lib/carte/fond-pose.js'
import { nouvelleCarte } from '@/lib/carte/nouvelle.js'
import { useTheme } from '@/lib/theme.js'

/* La vue sur laquelle s'ouvre la carte publique d'un espace : on déplace la
 * carte, ou on cherche une commune, et son centre devient celui de l'espace.
 * Le zoom se pose sur un cran entier, celui que la base garde. Le modèle vaut
 * { centre: [lng, lat], zoom }, ou null tant que la vue n'est pas réglée ; la
 * carte s'ouvre alors sur `repli`. Elle montre le fond `fond` pris parmi
 * `fonds`, ou celui du thème. `id` va au champ de recherche, qui porte aussi
 * l'erreur du champ (`invalide`). */
const vue = defineModel({ type: Object, default: null })
const props = defineProps({
  id: { type: String, required: true },
  fonds: { type: Array, default: () => [] },
  fond: { type: String, default: null },
  repli: { type: Object, required: true }, // { centre, zoom }
  invalide: { type: Boolean, default: false },
})
const { theme } = useTheme()

const conteneur = ref(null)
const indisponible = ref(false)
let carte = null

const fond = () => pickBasemap(props.fonds, { preferred: props.fond, theme: theme.value })
const arrondi = (x) => Math.round(x * 1e6) / 1e6
const memeVue = (a, b) => !!a && !!b && a.zoom === b.zoom && Math.abs(a.centre[0] - b.centre[0]) < 1e-5 && Math.abs(a.centre[1] - b.centre[1]) < 1e-5

// Un geste (glisser, zoomer, une commune choisie) change la vue ; le cadrage d'ouverture, non
let geste = false
function suivre() {
  if (!geste) return
  const z = carte.getZoom()
  if (Math.abs(z - Math.round(z)) > 0.01) { carte.easeTo({ zoom: Math.round(z), duration: 200 }); return }
  geste = false
  const c = carte.getCenter()
  vue.value = { centre: [arrondi(c.lng), arrondi(c.lat)], zoom: Math.round(z) }
}
function montrer(v, animer) {
  if (!carte) return
  const actuelle = { centre: [carte.getCenter().lng, carte.getCenter().lat], zoom: Math.round(carte.getZoom()) }
  if (memeVue(v, actuelle)) return
  carte[animer ? 'easeTo' : 'jumpTo']({ center: v.centre, zoom: v.zoom })
}

onMounted(() => {
  const depart = vue.value || props.repli
  try {
    const m = nouvelleCarte(conteneur.value, fond(), {
      center: depart.centre,
      zoom: depart.zoom,
      cooperativeGestures: true,
      pitchWithRotate: false,
      dragRotate: false,
    })
    if (!conteneur.value) { m.remove(); return }
    carte = m
  } catch (e) {
    console.warn('[administration] carte de la vue', e)
    indisponible.value = true
    return
  }
  carte.on('movestart', (e) => { if (e.originalEvent) geste = true })
  carte.on('moveend', suivre)
})
onBeforeUnmount(() => { carte?.remove(); carte = null })
// Annuler ramène la vue enregistrée : la carte y retourne
watch(vue, (v) => montrer(v || props.repli, true))
watch(() => [props.fond, theme.value, props.fonds], () => { if (carte) changerFond(carte, fond()) })

/* ── Chercher une commune ou une adresse (Nominatim, OpenStreetMap) ── */
const AUCUN_LIEU = 'Aucun lieu ne porte ce nom.'
const SANS_REPONSE = 'La recherche de lieux ne répond pas. Déplacez la carte à la main, ou réessayez dans un instant.'
const recherche = ref('')
const resultats = ref([])
const ouverte = ref(false)
// Ce que dit la liste quand elle ne propose rien : aucun lieu trouvé, ou le service muet
const avis = ref('')
let minuterie = null
let demande = 0
watch(recherche, (q) => {
  clearTimeout(minuterie)
  avis.value = ''
  if (q.trim().length < 3) { resultats.value = []; ouverte.value = false; return }
  minuterie = setTimeout(() => chercher(q.trim()), 350)
})
const lieu = (x) => {
  const parties = String(x.display_name || '').split(',').map((s) => s.trim())
  return { nom: parties[0], detail: parties.slice(1, 3).join(', '), lng: Number(x.lon), lat: Number(x.lat), emprise: x.boundingbox?.map(Number) }
}
async function chercher(q) {
  const numero = ++demande
  let lus = null
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=fr&q=${encodeURIComponent(q)}`)
    if (r.ok) lus = await r.json()
  } catch (e) {
    console.warn('[administration] recherche d\'un lieu', e)
  }
  if (numero !== demande) return
  // Deux lieux qui s'affichent pareil ne font qu'un choix : le premier, le service les rangeant du plus pertinent au moins pertinent
  resultats.value = (lus || []).map(lieu).filter((r, i, tous) => tous.findIndex((x) => x.nom === r.nom && x.detail === r.detail) === i)
  avis.value = !lus ? SANS_REPONSE : resultats.value.length ? '' : AUCUN_LIEU
  ouverte.value = true
}
function aller(r) {
  if (!carte) return
  recherche.value = r.nom
  clearTimeout(minuterie)
  ouverte.value = false
  geste = true
  if (r.emprise?.length === 4) {
    const [sud, nord, ouest, est] = r.emprise
    carte.fitBounds([[ouest, sud], [est, nord]], { padding: 40, maxZoom: 15, duration: 900 })
  } else {
    carte.flyTo({ center: [r.lng, r.lat], zoom: 13, duration: 900 })
  }
}
function premier() { if (resultats.value.length) aller(resultats.value[0]) }
// La liste qui paraît sous le champ se dit au lecteur d'écran : ce qu'elle propose, et comment y aller
const annonce = computed(() => {
  if (!ouverte.value) return ''
  if (avis.value) return avis.value
  const n = resultats.value.length
  return `${n === 1 ? 'Un lieu trouvé' : `${n} lieux trouvés`} : choisissez dans la liste qui suit le champ, ou appuyez sur Entrée pour aller au premier.`
})
</script>

<template>
  <div class="space-y-3">
    <div class="relative" @focusout="(e) => { if (!e.currentTarget.contains(e.relatedTarget)) ouverte = false }">
      <InputGroup class="h-10">
        <InputGroupAddon><Icone :icone="Search01Icon" /></InputGroupAddon>
        <InputGroupInput
          :id="id"
          v-model="recherche"
          type="search"
          autocomplete="off"
          placeholder="Une commune, une adresse"
          :aria-invalid="invalide || undefined"
          @keydown.enter.prevent="premier"
          @keydown.esc="ouverte = false"
          @focus="ouverte = resultats.length > 0 || !!avis"
        />
      </InputGroup>
      <p class="sr-only" aria-live="polite">{{ annonce }}</p>
      <div v-if="ouverte" :id="`${id}-resultats`" class="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-2xl bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
        <!-- Dit au lecteur d'écran par la région au-dessus -->
        <p v-if="avis" class="px-3 py-2.5 text-sm text-pretty text-muted-foreground" aria-hidden="true">{{ avis }}</p>
        <button
          v-for="(r, i) in resultats"
          :key="i"
          type="button"
          class="flex w-full items-start gap-3 rounded-xl px-3 py-2 text-left outline-none hover:bg-muted focus-visible:bg-muted"
          @click="aller(r)"
        >
          <Icone :icone="Location01Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <span class="min-w-0">
            <span class="block truncate text-sm font-medium">{{ r.nom }}</span>
            <span v-if="r.detail" class="block truncate text-xs text-muted-foreground">{{ r.detail }}</span>
          </span>
        </button>
      </div>
    </div>

    <div v-if="!indisponible" class="relative overflow-hidden rounded-3xl ring-1 ring-foreground/10">
      <div ref="conteneur" role="region" aria-label="Carte : déplacez-la pour choisir la vue d'ouverture" class="h-72 w-full bg-muted sm:h-80" />
      <span class="pointer-events-none absolute top-1/2 left-1/2 size-4 -translate-1/2 rounded-full border-[3px] border-white bg-primary shadow-md" aria-hidden="true" />
    </div>
    <p v-else class="text-sm text-pretty text-muted-foreground">La carte ne s'est pas chargée. Rechargez la page pour régler la vue.</p>
  </div>
</template>
