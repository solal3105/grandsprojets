<script setup>
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { MapsLocation01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { useCarteEspace } from '@/lib/carte-espace.js'
import { faireEntrer } from '@/lib/carte/animer.js'
import { sansAnimation } from '@/lib/carte/fond-pose.js'
import { mapboxgl } from '@/lib/carte/nouvelle.js'
import { cadrer } from '@/lib/carte/outils.js'
import { attendrePoliceIcones } from '@/lib/carte/pictos.js'
import { INTERACTIVES, SOURCE, mettreEnAvant, ouvrirGroupe, poserSignalements, teinterGroupes } from '@/lib/carte/signalements.js'
import { iconeDonnee } from '@/lib/presentation.js'
import { cn } from '@/lib/utils.js'
import { ICONE_CATEGORIE, couleurCategorieSignalement, libelleCategorie, libelleStatut } from './referentiel.js'

/* Les signalements sur le fond de carte de l'espace, dessinés par le même
 * code que la carte publique (lib/carte/signalements.js) : une goutte à la
 * couleur et à l'icône de sa catégorie, des pastilles qui disent combien ils
 * sont quand ils se serrent. Un clic sur une goutte ouvre le signalement, un
 * clic sur une pastille s'en approche. La ligne survolée ou ouverte dans la
 * liste fait grandir sa goutte et pâlir les autres (`actif`). La carte se
 * recadre quand la sélection change. Sans WebGL, elle laisse place à une
 * phrase et la page reste utilisable. */
const props = defineProps({
  signalements: { type: Array, required: true },
  actif: { type: String, default: null },
  class: { type: null, default: undefined },
})
const emit = defineEmits(['ouvrir'])
const referentiel = inject('referentiel')

const conteneur = ref(null)
const places = computed(() => props.signalements.filter((s) => s.lat != null && s.lng != null))
const sansLieu = computed(() => props.signalements.length - places.value.length)
const { carte, indisponible, theme } = useCarteEspace(conteneur, {
  reglages: () => ({ navigation: 'top-right', dragRotate: false, pitchWithRotate: false }),
  surTheme: (m, t) => teinterGroupes(m, t),
})

// Les catégories telles que la carte publique les lit
const categories = () => referentiel.categories.map((c) => ({
  cle: c.category_key,
  couleur: couleurCategorieSignalement(referentiel, c.category_key),
  icone: iconeDonnee(c.icon_class, ICONE_CATEGORIE),
}))
// Chaque signalement est repéré sur la carte par sa place dans la liste
const donnees = () => ({
  type: 'FeatureCollection',
  features: places.value.map((s, n) => ({ type: 'Feature', id: n, geometry: { type: 'Point', coordinates: [Number(s.lng), Number(s.lat)] }, properties: { c: s.category_key } })),
})
const rang = (id) => { const n = places.value.findIndex((s) => s.id === id); return n < 0 ? null : n }

// Le texte de la bulle est fait de nœuds texte : un libellé saisi par l'espace n'y devient jamais du HTML
function contenuBulle(titre, ...details) {
  const racine = document.createElement('div')
  const fort = document.createElement('strong')
  fort.textContent = titre
  racine.append(fort)
  for (const d of details.filter(Boolean)) {
    const ligne = document.createElement('span')
    ligne.textContent = d
    racine.append(ligne)
  }
  return racine
}
function bulleDe(f) {
  if (f.properties.point_count) return contenuBulle(`${f.properties.point_count} signalements`, 'Cliquez pour vous en approcher')
  const s = places.value[f.id]
  return s && contenuBulle(libelleCategorie(referentiel, s.category_key), `${s.reference} · ${libelleStatut(referentiel, s.statut_key)}`, s.adresse)
}

let bulle = null
watch(carte, async (m) => {
  if (!m) return
  // Une goutte dessinée avant la police de ses icônes resterait vide
  await attendrePoliceIcones()
  if (carte.value !== m) return
  const couches = poserSignalements(m, donnees(), categories(), theme.value)
  if (!sansAnimation()) faireEntrer(m, couches)
  mettreEnAvant(m, rang(props.actif))
  cadrer(m, donnees().features, { maxZoom: 15.5, duree: 0, marge: 56 })

  bulle = new mapboxgl.Popup({ closeButton: false, closeOnClick: false, className: 'op-bulle' })
  for (const couche of INTERACTIVES) {
    m.on('mousemove', couche, (e) => {
      const f = e.features?.[0]
      const contenu = f && bulleDe(f)
      m.getCanvas().style.cursor = 'pointer'
      if (contenu) bulle.setOffset(f.properties.point_count ? 18 : [0, -36]).setLngLat(f.geometry.coordinates).setDOMContent(contenu).addTo(m)
    })
    m.on('mouseleave', couche, () => { m.getCanvas().style.cursor = ''; bulle.remove() })
  }
  m.on('click', (e) => {
    const f = m.queryRenderedFeatures(e.point, { layers: INTERACTIVES.filter((c) => m.getLayer(c)) })[0]
    if (!f) return
    if (f.properties.point_count) ouvrirGroupe(m, f)
    else if (places.value[f.id]) emit('ouvrir', places.value[f.id].id)
  })
})

// Une autre sélection : les gouttes changent et la carte se recadre sur elles
watch(places, () => {
  const m = carte.value
  const source = m?.getSource(SOURCE)
  if (!source) return
  bulle?.remove()
  source.setData(donnees())
  mettreEnAvant(m, rang(props.actif))
  cadrer(m, donnees().features, { maxZoom: 15.5, duree: sansAnimation() ? 0 : 700, marge: 56 })
})
watch(() => props.actif, (id) => { if (carte.value?.getSource(SOURCE)) mettreEnAvant(carte.value, rang(id)) })
onBeforeUnmount(() => bulle?.remove())
</script>

<template>
  <div :class="cn('relative overflow-hidden rounded-4xl bg-muted shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10', props.class)">
    <div v-if="!indisponible" class="absolute inset-0"><div ref="conteneur" class="size-full" role="region" aria-label="Carte des signalements" /></div>
    <div v-else class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center text-sm text-muted-foreground">
      <Icone :icone="MapsLocation01Icon" class="size-6" />
      La carte ne peut pas s'afficher sur cet appareil. La liste reste complète.
    </div>
    <p v-if="sansLieu > 0 && !indisponible" class="absolute bottom-3 left-3 rounded-full bg-background/85 px-3 py-1 text-xs text-muted-foreground shadow-sm ring-1 ring-foreground/5 backdrop-blur-md">
      {{ sansLieu === 1 ? 'Un signalement n\'a pas de lieu et n\'est pas sur la carte.' : `${sansLieu} signalements n'ont pas de lieu et ne sont pas sur la carte.` }}
    </p>
  </div>
</template>
