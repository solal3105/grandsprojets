<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ApercuSurvol from '@/components/carte/ApercuSurvol.vue'
import { useCarte } from '@/composables/carte.js'
import { useSansAnimation } from '@/composables/ecran.js'
import { useTheme } from '@admin/theme.js'
import { cameraDArrivee } from '@admin/carte/animer.js'
import { choisirFond } from '@admin/carte/fonds.js'
import { relief, replierAttribution } from '@admin/carte/outils.js'
import { GESTES_DANS_LA_PAGE, changerFond, nouvelleCarte } from '@admin/carte/nouvelle.js'
import { integreeAUnSite } from '@/lib/phaos.js'

/* La carte, en plein écran sous le panneau. Elle arrive sur la ville d'un
 * léger survol, suit le thème (le fond change, nos couches restent), garde
 * le centre de ce qu'on regarde hors de la place prise par le panneau, et
 * montre l'aperçu de ce que survole le pointeur (useInteraction). */
const props = defineProps({
  espace: { type: Object, required: true },
  fond: { type: String, default: null },
  marges: { type: Object, default: () => ({ top: 0, right: 0, bottom: 0, left: 0 }) },
  penchee: { type: Boolean, default: false },
  // Ce qu'une page règle de plus (les gestes à deux doigts d'une carte posée dans la page)
  options: { type: Object, default: () => ({}) },
})

const conteneur = ref()
const { map, prete, survol } = useCarte()
const { theme } = useTheme()
const sansAnimation = useSansAnimation()

const fondVoulu = () => choisirFond(props.espace, theme.value, props.fond)

/* Les bâtiments sont en volume dès l'ouverture, sous une inclinaison à peine
 * sensible, le nord en haut. Le bouton d'inclinaison penche franchement la
 * carte et la tourne un peu pour lire les volumes. */
const INCLINAISON = 15
const PENCHEE = { pitch: 58, bearing: -18 }

onMounted(() => {
  const m = nouvelleCarte(conteneur.value, fondVoulu(), {
    // Les commandes sont celles de la page (CommandesCarte)
    navigation: false,
    ...(sansAnimation.value ? { center: props.espace.centre, zoom: props.espace.zoom } : cameraDArrivee(props.espace)),
    maxPitch: 70,
    // Intégrée au site d'une commune, la carte est un bloc de sa page : un doigt et la molette font défiler la page
    ...(integreeAUnSite() ? GESTES_DANS_LA_PAGE : {}),
    ...props.options,
  })
  // Un zoom changé avant la fin du chargement : une vue, ou la personne, a mené la carte ailleurs
  const zoomDeDepart = m.getZoom()
  // Pour les essais pilotés et la console : la carte se retrouve depuis son conteneur
  conteneur.value.__carte = m
  // Les vues posent leurs couches dès que le style est là, sans attendre que
  // toutes les tuiles du fond soient arrivées : on voit les projets plus tôt
  m.once('style.load', () => {
    map.value = m
    prete.value = true
  })
  m.once('load', () => {
    replierAttribution(m)
    relief(m, true)
    // La place du panneau est prise en compte dès l'arrivée : la ville se pose au centre de ce qu'on voit
    const droite = () => ({ pitch: INCLINAISON, bearing: 0, padding: props.marges })
    if (sansAnimation.value) m.jumpTo(droite())
    /* Une adresse qui ouvre un chantier, un signalement ou le formulaire a
     * déjà mené la carte vers lui pendant que le fond se chargeait : l'arrivée
     * ne la ramène pas sur la ville, elle la redresse une fois ce vol fini. */
    else if (m.isZooming() || m.getZoom() !== zoomDeDepart) {
      const redresser = () => m.easeTo({ ...droite(), duration: 800 })
      if (m.isMoving()) m.once('moveend', redresser)
      else redresser()
    } else m.easeTo({ ...droite(), zoom: props.espace.zoom, duration: 2600, easing: (t) => 1 - (1 - t) ** 4 })
  })
})

onBeforeUnmount(() => {
  prete.value = false
  map.value?.remove()
  map.value = null
})

watch([theme, () => props.fond], () => {
  const m = map.value
  if (!m) return
  changerFond(m, fondVoulu(), () => relief(m, true))
})

watch(() => props.penchee, (actif) => {
  const m = map.value
  if (!m) return
  m.easeTo({ ...(actif ? PENCHEE : { pitch: INCLINAISON, bearing: 0 }), zoom: actif ? Math.max(m.getZoom(), 15) : m.getZoom(), duration: 1400 })
})

watch(() => props.marges, (marges) => map.value?.easeTo({ padding: marges, duration: 600 }), { deep: true })
</script>

<template>
  <!-- Mapbox pose `position: relative` sur son conteneur : il vit dans un cadre plein écran -->
  <div class="absolute inset-0">
    <div ref="conteneur" class="size-full" role="region" aria-label="Carte" />
    <ApercuSurvol :etat="survol" :marges="marges" />
  </div>
</template>
