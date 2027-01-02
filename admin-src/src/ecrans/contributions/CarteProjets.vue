<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { MapsOffIcon } from '@hugeicons/core-free-icons'
import EtatVide from '@/components/EtatVide.vue'
import { couleurCategorie, iconeCategorie, nomCategorie, styleCategorie } from '@/lib/categories.js'
import { pluriel } from '@/lib/nombres.js'
import { useCarteEspace } from '@/lib/carte-espace.js'
import { dessinerLigne, faireEntrer } from '@/lib/carte/animer.js'
import { retirerCouches, sansAnimation } from '@/lib/carte/fond-pose.js'
import { mapboxgl } from '@/lib/carte/nouvelle.js'
import { cadrer } from '@/lib/carte/outils.js'
import { attendrePoliceIcones } from '@/lib/carte/pictos.js'
import { CHOISI, SOURCE, coucheInteractives, mettreEnAvant, ouvrirGroupeProjets, poserProjets, projetDe, teinterReperes } from '@/lib/carte/projets.js'
import { cn } from '@/lib/utils.js'
import { lireTrace } from './traces.js'

/* Les projets de la liste sur la carte de l'espace, dessinés par le même code
 * que la carte publique (lib/carte/projets.js) : chaque tracé au style de sa
 * catégorie, chaque projet a son repère. Un projet qui attend sa validation a
 * son tracé et son repère pâlis. Survoler une ligne de la liste met son
 * projet en avant, comme le choisir sur la carte publique : son tracé se
 * dessine à sa couleur, les autres restent visibles ; survoler un tracé éclaire sa ligne
 * (`survol`) et dit son nom, cliquer dessus ouvre la page du projet. La carte
 * se recadre sur les projets montrés à chaque changement de page ou de filtre. */
const props = defineProps({
  // [{ id, nom, categorie (ligne de category_icons ou null), publie, trace }]
  projets: { type: Array, required: true },
  // Faux tant que les projets ne sont pas lus, ou si leur lecture a échoué : la carte ne dit alors aucun nombre
  lus: { type: Boolean, default: true },
  class: { type: null, default: undefined },
})
const survol = defineModel('survol', { default: null })
const emit = defineEmits(['ouvrir'])

const REPLI = '#52525B'
const conteneur = ref(null)
const { carte, indisponible, theme } = useCarteEspace(conteneur, {
  reglages: () => ({ cooperativeGestures: true, dragRotate: false, pitchWithRotate: false }),
  surTheme: (m, t) => teinterReperes(m, t),
})

let categories = []
let entites = []
// Ce que poserProjets a posé (couches puis sources), retiré pour reposer
let retirables = []
let bulle = null
let arreterDessin = () => {}
const posees = new Set()

// Les catégories des projets montrés, telles que la carte publique les lit
function categoriesDe(liste) {
  const vues = new Map()
  for (const p of liste) {
    if (p.categorie && !vues.has(p.categorie.category)) {
      vues.set(p.categorie.category, { cle: p.categorie.category, couleur: couleurCategorie(p.categorie, REPLI), icone: iconeCategorie(p.categorie), style: styleCategorie(p.categorie), nom: nomCategorie(p.categorie) })
    }
  }
  return [...vues.values()]
}
const couleurDe = (p) => (p?.categorie ? couleurCategorie(p.categorie, REPLI) : REPLI)

let jeton = 0
async function dessiner(m, liste, { anime = true } = {}) {
  const n = ++jeton
  // Les repères attendent la police de leurs icônes : dessinés avant, ils resteraient vides
  const [traces] = await Promise.all([Promise.all(liste.map((p) => lireTrace(p.trace))), attendrePoliceIcones()])
  if (n !== jeton || carte.value !== m) return
  entites = liste.flatMap((p, i) => traces[i].filter((f) => f.geometry).map((f) => ({
    type: 'Feature',
    geometry: f.geometry,
    properties: { id: p.id, category: p.categorie?.category ?? '', project_name: p.nom, aValider: !p.publie },
  })))
  const collection = { type: 'FeatureCollection', features: entites }
  const nouvelles = categoriesDe(liste)
  // Une catégorie nouvelle demande ses couches : on les repose toutes
  if (nouvelles.some((c) => !posees.has(c.cle)) || !m.getSource(SOURCE)) {
    retirerCouches(m, retirables)
    categories = nouvelles
    categories.forEach((c) => posees.add(c.cle))
    retirables = poserProjets(m, collection, categories, REPLI, { avecAValider: true, theme: theme.value })
    if (!sansAnimation()) faireEntrer(m, retirables)
  } else {
    m.getSource(SOURCE).setData(collection)
  }
  eclairer(survol.value)
  cadrer(m, entites, { maxZoom: 15, duree: anime && !sansAnimation() ? 700 : 0, marge: 56 })
}

/* Un projet en avant (sa ligne de la liste est survolée) : son tracé se
 * dessine ; personne, tout revient. */
function eclairer(id) {
  const m = carte.value
  if (!m?.getSource(CHOISI)) return
  arreterDessin()
  const p = props.projets.find((x) => x.id === id) || null
  const siennes = p ? entites.filter((f) => f.properties.id === p.id) : []
  const trace = mettreEnAvant(m, categories, p ? p.id : null, siennes, couleurDe(p))
  if (p && siennes.length) arreterDessin = dessinerLigne(m, trace, couleurDe(p), { duree: 700, sansAnimation: sansAnimation() })
}

// Le texte de la bulle est fait de nœuds texte : un nom saisi n'y devient jamais du HTML
function contenuBulle(p) {
  const racine = document.createElement('div')
  const titre = document.createElement('strong')
  titre.textContent = p.nom
  const detail = document.createElement('span')
  detail.textContent = [p.categorie ? nomCategorie(p.categorie) : null, p.publie ? null : 'À valider'].filter(Boolean).join(' · ')
  racine.append(titre, detail)
  return racine
}

watch(carte, (m) => {
  if (!m) return
  bulle = new mapboxgl.Popup({ closeButton: false, closeOnClick: false, offset: 14, className: 'op-bulle' })
  let survole = null
  const projetSous = (e) => {
    const couches = coucheInteractives(categories).filter((c) => m.getLayer(c))
    return couches.length ? m.queryRenderedFeatures(e.point, { layers: couches })[0] ?? null : null
  }
  m.on('mousemove', (e) => {
    const f = projetSous(e)
    const id = f ? projetDe(f) : null
    m.getCanvas().style.cursor = f ? 'pointer' : ''
    if (survole != null && survole !== id) m.setFeatureState({ source: SOURCE, id: survole }, { survol: false })
    if (id != null) {
      m.setFeatureState({ source: SOURCE, id }, { survol: true })
      const p = props.projets.find((x) => x.id === id)
      if (p) bulle.setLngLat(e.lngLat).setDOMContent(contenuBulle(p)).addTo(m)
    } else bulle.remove()
    survole = id
    survol.value = id
  })
  m.on('mouseout', () => {
    if (survole != null) m.setFeatureState({ source: SOURCE, id: survole }, { survol: false })
    survole = null
    m.getCanvas().style.cursor = ''
    bulle.remove()
    survol.value = null
  })
  m.on('click', (e) => {
    const f = projetSous(e)
    if (f?.properties.cluster) ouvrirGroupeProjets(m, f)
    else if (f) emit('ouvrir', f.properties.id)
  })
  dessiner(m, props.projets, { anime: false })
})

// Un nouvel ensemble de projets (page, filtre), ou leurs catégories lues après eux : la carte se redessine et se recadre
watch(() => props.projets.map((p) => `${p.id}:${p.publie}:${p.trace}:${p.categorie?.category ?? ''}`).join(','), () => { if (carte.value) dessiner(carte.value, props.projets) })
// La ligne survolée dans la liste ; sur la carte, la bulle suffit
watch(survol, (id) => { if (!bulle?.isOpen()) eclairer(id) })
onBeforeUnmount(() => { jeton++; arreterDessin(); bulle?.remove() })
</script>

<template>
  <div :class="cn('relative overflow-hidden rounded-4xl bg-muted ring-1 ring-foreground/5 dark:ring-foreground/10', props.class)">
    <EtatVide v-if="indisponible" :icone="MapsOffIcon" titre="La carte n'a pas pu s'afficher" texte="Ce navigateur ne sait pas dessiner la carte. La liste reste complète." class="h-full" />
    <template v-else>
      <!-- Mapbox pose position: relative sur son conteneur : il remplit donc un cadre placé -->
      <div class="absolute inset-0"><div ref="conteneur" class="size-full" role="region" aria-label="Carte des projets de la liste" /></div>
      <!-- Combien de projets la carte montre, et comment se reconnaissent ceux qui attendent leur validation -->
      <div v-if="lus" class="pointer-events-none absolute top-4 left-4 flex items-center gap-3 rounded-full bg-background/85 px-3.5 py-2 text-xs font-medium shadow-sm ring-1 ring-foreground/5 backdrop-blur-md">
        <span id="contrib-carte-nombre" class="tabular-nums">{{ pluriel(projets.length, 'projet', 'projets') }}</span>
        <span v-if="projets.some((p) => !p.publie)" class="inline-flex items-center gap-1.5 text-muted-foreground"><span class="size-3 rounded-full bg-background ring-[2.5px] ring-foreground/60 ring-inset" /> À valider</span>
      </div>
    </template>
  </div>
</template>
