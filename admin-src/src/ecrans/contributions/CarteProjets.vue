<script setup>
import { inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { MapsOffIcon } from '@hugeicons/core-free-icons'
import EtatVide from '@/components/EtatVide.vue'
import { couleurCategorie, iconeCategorie, styleCategorie } from '@/lib/categories.js'
import { couleurDonnee } from '@/lib/presentation.js'
import { pickBasemap, styleForBasemap } from '@/lib/carte.js'
import { donneesEspace, vueEspace } from '@/lib/espace.js'
import { emprise } from '@/lib/geo.js'
import { useTheme } from '@/lib/theme.js'
import { cn } from '@/lib/utils.js'
import { lireTrace } from './traces.js'

/* Les projets de la liste sur la carte de l'espace, dessinés comme sur la
 * carte publique : chaque tracé au style de sa catégorie (couleur, épaisseur,
 * opacité, pointillés), chaque point sous le même repère en goutte (feuille
 * partagée styles/gp-custom-markers.css). Un projet qui attend sa validation
 * garde ce dessin, son tracé pâli et son repère marqué d'un point orange.
 * Survoler une ligne de la liste éclaire son projet ici et estompe les autres,
 * comme la carte publique ; survoler un tracé ou un repère éclaire sa ligne
 * (`survol`), cliquer dessus ouvre la page du projet. La carte se recadre sur
 * les projets montrés à chaque changement de page ou de filtre. */
const props = defineProps({
  // [{ id, nom, categorie, nomCategorie, publie, trace }]
  projets: { type: Array, required: true },
  class: { type: null, default: undefined },
})
const survol = defineModel('survol', { default: null })
const emit = defineEmits(['ouvrir'])
const { api, store } = inject('contexte')
const theme = useTheme()

const conteneur = ref(null)
const indisponible = ref(false)
const pret = ref(false)
let carte = null
let fonds = []
let fondVille = null
let fondActuel = null
let entites = { type: 'FeatureCollection', features: [] }
// Les motifs de pointillés présents : une couche de lignes par motif, MapLibre
// ne sachant pas lire un motif dans la donnée
let motifs = []
let couchesLignes = []
let ids = []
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
  fondActuel = pickBasemap(fonds, { preferred: fondVille, theme: t })
  return styleForBasemap(fondActuel)
}

// Les valeurs de la carte publique (maplibre-compat.js, _createDirectSource)
const eclaire = ['boolean', ['feature-state', 'survol'], false]
const estompe = ['boolean', ['feature-state', 'estompe'], false]

function motifDe(s) {
  const brut = typeof s.dashArray === 'string' ? s.dashArray.split(/[, ]+/).map(Number) : s.dashArray
  return Array.isArray(brut) && brut.length && brut.every((n) => Number.isFinite(n) && n >= 0) ? brut.join(' ') : ''
}

// Les couches des tracés, reposées sur chaque nouveau fond et à chaque nouveau motif
function poserCouches() {
  if (!carte.getSource('projets')) {
    carte.addSource('projets', { type: 'geojson', data: entites, promoteId: 'id' })
    carte.addLayer({
      id: 'projets-surface', type: 'fill', source: 'projets',
      filter: ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]],
      paint: {
        'fill-color': ['get', 'remplissage'],
        'fill-opacity': ['case', eclaire, ['min', ['+', ['get', 'opaciteSurface'], 0.2], 0.6], estompe, 0.05, ['get', 'opaciteSurface']],
      },
    })
  }
  for (const id of couchesLignes) if (carte.getLayer(id)) carte.removeLayer(id)
  couchesLignes = motifs.map((m, i) => {
    const id = `projets-ligne-${i}`
    carte.addLayer({
      id, type: 'line', source: 'projets',
      filter: ['all', ['in', ['geometry-type'], ['literal', ['LineString', 'MultiLineString', 'Polygon', 'MultiPolygon']]], ['==', ['get', 'motif'], m]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['get', 'couleur'],
        'line-width': ['case', eclaire, ['+', ['get', 'epaisseur'], 2], ['get', 'epaisseur']],
        'line-opacity': ['case', eclaire, 1, estompe, 0.15, ['get', 'opacite']],
        ...(m ? { 'line-dasharray': m.split(' ').map(Number) } : {}),
      },
    })
    return id
  })
  eclairer(survol.value, null)
}

/* Un repère : le même que sur la carte publique (goutte blanche bordée de la
 * couleur de la catégorie, son icône au centre), dans un bouton pour le
 * clavier. Construit hors de Vue (MapLibre le déplace lui-même), sans aucun
 * texte interprété : le nom passe par aria-label, l'icône et la couleur sont
 * nettoyées par leurs lecteurs. MapLibre place le bouton par transform :
 * l'éclairage agrandit le cadre intérieur, jamais le bouton. */
function creerRepere(p) {
  const el = document.createElement('button')
  el.type = 'button'
  el.dataset.repere = String(p.id)
  el.setAttribute('aria-label', `${p.nom}, ${p.publie ? 'publié' : 'à valider'}`)
  el.className = 'relative block cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 has-[.is-highlighted]:z-10'
  const cadre = document.createElement('div')
  cadre.className = 'gp-marker-container'
  const goutte = document.createElement('div')
  goutte.className = 'gp-custom-marker'
  goutte.style.setProperty('--marker-color', couleurCategorie(p.categorie, '#52525B'))
  const icone = document.createElement('i')
  icone.className = iconeCategorie(p.categorie)
  icone.setAttribute('aria-hidden', 'true')
  goutte.append(icone)
  cadre.append(goutte)
  el.append(cadre)
  if (!p.publie) {
    const marque = document.createElement('span')
    marque.className = 'absolute -top-1 -right-1 z-10 size-3 rounded-full bg-foreground ring-2 ring-background'
    marque.setAttribute('aria-hidden', 'true')
    el.append(marque)
  }
  el.addEventListener('mouseenter', () => { survol.value = p.id })
  el.addEventListener('mouseleave', () => { if (survol.value === p.id) survol.value = null })
  el.addEventListener('focus', () => { survol.value = p.id })
  el.addEventListener('blur', () => { if (survol.value === p.id) survol.value = null })
  el.addEventListener('click', (e) => { e.stopPropagation(); emit('ouvrir', p.id) })
  return el
}

// Les points d'un tracé, un repère chacun comme sur la carte publique
function points(features) {
  const liste = []
  for (const f of features) {
    const g = f.geometry
    if (g?.type === 'Point') liste.push(g.coordinates)
    else if (g?.type === 'MultiPoint') liste.push(...g.coordinates)
  }
  return liste
}

let jeton = 0
async function dessiner(liste) {
  const n = ++jeton
  const traces = await Promise.all(liste.map((p) => lireTrace(p.trace)))
  if (n !== jeton || !carte) return
  const features = []
  for (const marqueurs of reperes.values()) marqueurs.forEach((m) => m.remove())
  reperes.clear()
  const vus = new Set()
  liste.forEach((p, i) => {
    const s = styleCategorie(p.categorie)
    const couleur = couleurCategorie(p.categorie, '#52525B')
    const opacite = s.opacity !== undefined && Number.isFinite(Number(s.opacity)) ? Number(s.opacity) : 0.8
    const proprietes = {
      id: p.id,
      couleur,
      remplissage: couleurDonnee(s.fillColor, couleur),
      epaisseur: Number(s.weight) || 3,
      // Un projet à valider n'est pas encore sur la carte publique : son tracé est pâli
      opacite: p.publie ? opacite : opacite * 0.5,
      opaciteSurface: s.fillOpacity !== undefined && Number.isFinite(Number(s.fillOpacity)) ? Number(s.fillOpacity) : 0.2,
      motif: motifDe(s),
    }
    vus.add(proprietes.motif)
    traces[i].forEach((f) => { if (f.geometry) features.push({ type: 'Feature', geometry: f.geometry, properties: proprietes }) })
    const marqueurs = points(traces[i]).map((c) => new window.maplibregl.Marker({ element: creerRepere(p), anchor: 'bottom' }).setLngLat(c).addTo(carte))
    if (marqueurs.length) reperes.set(p.id, marqueurs)
  })
  ids = liste.map((p) => p.id)
  entites = { type: 'FeatureCollection', features }
  const nouveaux = [...vus].sort()
  if (nouveaux.join('|') !== motifs.join('|')) { motifs = nouveaux; if (carte.getSource('projets')) poserCouches() }
  carte.getSource('projets')?.setData(entites)
  eclairer(survol.value, null)
  const b = emprise(features)
  carte.resize()
  if (b) carte.fitBounds(b, { padding: { top: 80, bottom: 56, left: 56, right: 56 }, maxZoom: 15, duration: pret.value ? 600 : 0 })
  pret.value = true
}

/* Un projet éclairé, les autres estompés, comme quand on survole un projet
 * de la carte publique ; personne d'éclairé, tout revient. */
function eclairer(id) {
  const avecSource = !!carte?.getSource('projets')
  for (const autre of ids) {
    const etat = { survol: autre === id, estompe: id != null && autre !== id }
    if (avecSource) carte.setFeatureState({ source: 'projets', id: autre }, etat)
    for (const m of reperes.get(autre) || []) {
      const cadre = m.getElement().firstChild
      cadre.classList.toggle('is-highlighted', etat.survol)
      cadre.classList.toggle('is-dimmed', etat.estompe)
    }
  }
}

// Les tracés répondent au survol et au clic comme les repères
function projetSous(e) {
  if (!couchesLignes.length) return null
  const couches = ['projets-surface', ...couchesLignes].filter((c) => carte.getLayer(c))
  return carte.queryRenderedFeatures(e.point, { layers: couches })[0]?.properties?.id ?? null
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
    carte.on('mousemove', (e) => {
      const id = projetSous(e)
      carte.getCanvas().style.cursor = id != null ? 'pointer' : ''
      if (id != null) survol.value = id
      else if (survol.value != null && e.originalEvent?.target === carte.getCanvas()) survol.value = null
    })
    carte.on('mouseout', () => { carte.getCanvas().style.cursor = ''; survol.value = null })
    carte.on('click', (e) => { const id = projetSous(e); if (id != null) emit('ouvrir', id) })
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
      <!-- Combien de projets la carte montre ; seuls ceux à valider sont marqués, le reste est dessiné comme sur la carte publique -->
      <div class="pointer-events-none absolute top-4 left-4 flex items-center gap-3 rounded-full bg-background/80 px-3.5 py-2 text-xs font-medium shadow-sm ring-1 ring-foreground/5 backdrop-blur-md">
        <span id="contrib-carte-nombre" class="tabular-nums">{{ projets.length }} {{ projets.length > 1 ? 'projets' : 'projet' }}</span>
        <span v-if="projets.some((p) => !p.publie)" class="inline-flex items-center gap-1.5 text-muted-foreground"><span class="size-3 rounded-full bg-foreground ring-2 ring-background" /> À valider</span>
      </div>
    </template>
  </div>
</template>
