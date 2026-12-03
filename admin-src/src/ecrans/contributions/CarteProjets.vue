<script setup>
import { inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { MapsOffIcon } from '@hugeicons/core-free-icons'
import EtatVide from '@/components/EtatVide.vue'
import { couleurCategorie, iconeCategorie, styleCategorie } from '@/lib/categories.js'
import { donneesEspace, vueEspace } from '@/lib/espace.js'
import { emprise, pointRepere } from '@/lib/geo.js'
import { useTheme } from '@/lib/theme.js'
import { cn } from '@/lib/utils.js'
import { lireTrace } from './traces.js'

/* Les projets de la liste sur la carte de l'espace : chaque tracé au style de
 * sa catégorie, et un repère à l'icône de la catégorie, plein quand le projet
 * est publié, évidé quand il attend sa validation. Survoler une ligne de la
 * liste éclaire son projet ici, survoler un repère éclaire sa ligne
 * (`survol`), cliquer un repère ouvre la page du projet. La carte se recadre
 * sur les projets montrés à chaque changement de page ou de filtre. */
const props = defineProps({
  // [{ id, nom, categorie, nomCategorie, publie, trace }]
  projets: { type: Array, required: true },
  class: { type: null, default: undefined },
})
const survol = defineModel('survol', { default: null })
const emit = defineEmits(['ouvrir'])
const { api, store, carte: outils } = inject('contexte')
const theme = useTheme()

const conteneur = ref(null)
const indisponible = ref(false)
const pret = ref(false)
let carte = null
let fonds = []
let fondVille = null
let fondActuel = null
let entites = { type: 'FeatureCollection', features: [] }
const reperes = new Map()
let taille = null

const FR = {
  'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl et la molette pour zoomer',
  'CooperativeGesturesHandler.MacHelpText': '⌘ et la molette pour zoomer',
  'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte',
  'NavigationControl.ZoomIn': 'Zoomer',
  'NavigationControl.ZoomOut': 'Dézoomer',
  'AttributionControl.ToggleAttribution': 'Sources de la carte',
}

function style(t) {
  fondActuel = outils.pickBasemap(fonds, { preferred: fondVille, theme: t })
  return outils.styleForBasemap(fondActuel)
}

// Les couches des tracés, reposées sur chaque nouveau fond
function poserCouches() {
  if (carte.getSource('projets')) return
  carte.addSource('projets', { type: 'geojson', data: entites, promoteId: 'id' })
  const eclaire = ['boolean', ['feature-state', 'survol'], false]
  carte.addLayer({
    id: 'projets-surface', type: 'fill', source: 'projets',
    filter: ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]],
    paint: { 'fill-color': ['get', 'couleur'], 'fill-opacity': ['case', eclaire, 0.32, 0.14] },
  })
  carte.addLayer({
    id: 'projets-ligne', type: 'line', source: 'projets',
    filter: ['in', ['geometry-type'], ['literal', ['LineString', 'MultiLineString', 'Polygon', 'MultiPolygon']]],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['get', 'couleur'],
      'line-width': ['case', eclaire, ['+', ['get', 'epaisseur'], 3], ['get', 'epaisseur']],
      'line-opacity': ['case', eclaire, 1, ['get', 'opacite']],
    },
  })
  eclairer(survol.value, null)
}

/* Un repère : un bouton rond à l'icône de la catégorie. Construit hors de Vue
 * (MapLibre le déplace lui-même), sans aucun texte interprété : le nom passe
 * par aria-label, l'icône et la couleur sont nettoyées par leurs lecteurs. */
function creerRepere(p) {
  const couleur = couleurCategorie(p.categorie, '#52525B')
  const el = document.createElement('button')
  el.type = 'button'
  el.dataset.repere = String(p.id)
  el.setAttribute('aria-label', `${p.nom}, ${p.publie ? 'publié' : 'à valider'}`)
  el.className = cn(
    'flex size-8 items-center justify-center rounded-full text-[13px] shadow-md ring-2 transition-transform duration-200 outline-none',
    'hover:scale-115 focus-visible:scale-115 data-[survol=true]:scale-125',
    p.publie ? 'ring-white dark:ring-neutral-900' : 'bg-background ring-warning',
  )
  if (p.publie) { el.style.background = couleur; el.style.color = '#fff' } else el.style.color = couleur
  const icone = document.createElement('i')
  icone.className = iconeCategorie(p.categorie)
  icone.setAttribute('aria-hidden', 'true')
  el.append(icone)
  el.addEventListener('mouseenter', () => { survol.value = p.id })
  el.addEventListener('mouseleave', () => { if (survol.value === p.id) survol.value = null })
  el.addEventListener('focus', () => { survol.value = p.id })
  el.addEventListener('blur', () => { if (survol.value === p.id) survol.value = null })
  el.addEventListener('click', (e) => { e.stopPropagation(); emit('ouvrir', p.id) })
  // MapLibre place le repère par transform : l'agrandir sur ce même élément le déplacerait
  const cadre = document.createElement('div')
  cadre.className = 'has-data-[survol=true]:z-10'
  cadre.append(el)
  return cadre
}

let jeton = 0
async function dessiner(liste) {
  const n = ++jeton
  const traces = await Promise.all(liste.map((p) => lireTrace(p.trace)))
  if (n !== jeton || !carte) return
  const features = []
  for (const r of reperes.values()) r.remove()
  reperes.clear()
  liste.forEach((p, i) => {
    const s = styleCategorie(p.categorie)
    const proprietes = {
      id: p.id,
      couleur: couleurCategorie(p.categorie, '#52525B'),
      epaisseur: Number(s.weight) || 4,
      opacite: s.opacity !== undefined ? Number(s.opacity) || 0.9 : 0.9,
    }
    traces[i].forEach((f) => features.push({ type: 'Feature', geometry: f.geometry, properties: proprietes }))
    const point = pointRepere(traces[i])
    if (point) reperes.set(p.id, new window.maplibregl.Marker({ element: creerRepere(p) }).setLngLat(point).addTo(carte))
  })
  entites = { type: 'FeatureCollection', features }
  carte.getSource('projets')?.setData(entites)
  const b = emprise(features)
  carte.resize()
  if (b) carte.fitBounds(b, { padding: { top: 80, bottom: 56, left: 56, right: 56 }, maxZoom: 15, duration: pret.value ? 600 : 0 })
  pret.value = true
}

function eclairer(id, avant) {
  if (avant != null) {
    reperes.get(avant)?.getElement().firstChild.removeAttribute('data-survol')
    if (carte?.getSource('projets')) carte.setFeatureState({ source: 'projets', id: avant }, { survol: false })
  }
  if (id != null) {
    reperes.get(id)?.getElement().firstChild.setAttribute('data-survol', 'true')
    if (carte?.getSource('projets')) carte.setFeatureState({ source: 'projets', id }, { survol: true })
  }
}

onMounted(async () => {
  if (!window.maplibregl) { indisponible.value = true; return }
  try {
    const { marque, fonds: liste } = await donneesEspace(api, store.city)
    if (!conteneur.value) return
    fonds = liste; fondVille = marque?.default_basemap || null
    const vue = vueEspace(marque)
    carte = new window.maplibregl.Map({
      container: conteneur.value,
      style: style(theme.value),
      center: vue.centre,
      zoom: vue.zoom,
      attributionControl: false,
      cooperativeGestures: true,
      locale: FR,
    })
    carte.addControl(new window.maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    carte.addControl(new window.maplibregl.AttributionControl({ compact: true }), 'bottom-left')
    carte.on('style.load', poserCouches)
    taille = new ResizeObserver(() => carte?.resize())
    taille.observe(conteneur.value)
    carte.on('error', (e) => console.debug('[administration] carte des projets', e?.error?.message))
    dessiner(props.projets)
  } catch (e) {
    console.warn('[administration] carte des projets', e)
    indisponible.value = true
  }
})
onBeforeUnmount(() => { jeton++; taille?.disconnect(); carte?.remove(); carte = null })

// Un nouvel ensemble de projets (page, filtre) : la carte se redessine et se recadre
watch(() => props.projets.map((p) => `${p.id}:${p.publie}:${p.trace}`).join(','), () => { if (carte) dessiner(props.projets) })
watch(survol, eclairer)
watch(theme, (t) => {
  const avant = fondActuel
  const s = style(t)
  if (carte && fondActuel !== avant) carte.setStyle(s)
})

</script>

<template>
  <div :class="cn('relative overflow-hidden rounded-4xl bg-muted ring-1 ring-foreground/5 dark:ring-foreground/10', props.class)">
    <EtatVide v-if="indisponible" :icone="MapsOffIcon" titre="La carte n'a pas pu s'afficher" texte="Ce navigateur ne sait pas dessiner la carte. La liste reste complète." class="h-full" />
    <template v-else>
      <!-- La carte pose position: relative sur son conteneur, hors couche : il remplit donc un cadre placé -->
      <div class="absolute inset-0"><div ref="conteneur" class="size-full" role="region" aria-label="Carte des projets de la liste" /></div>
      <!-- Ce que disent les repères -->
      <div class="pointer-events-none absolute top-4 left-4 flex items-center gap-3 rounded-full bg-background/80 px-3.5 py-2 text-xs font-medium shadow-sm ring-1 ring-foreground/5 backdrop-blur-md">
        <span class="inline-flex items-center gap-1.5"><span class="size-3 rounded-full bg-foreground/70 ring-2 ring-background" /> Publié</span>
        <span class="inline-flex items-center gap-1.5"><span class="size-3 rounded-full bg-background ring-2 ring-warning" /> À valider</span>
      </div>
    </template>
  </div>
</template>
