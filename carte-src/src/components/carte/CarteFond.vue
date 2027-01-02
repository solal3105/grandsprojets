<script>
import { chargerMoteur } from '@/lib/carte/moteur.js'

// Le moteur part avec la page, sans attendre que l'espace soit lu : la carte ne vient pas plus tard
chargerMoteur().catch(() => {})
</script>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ApercuSurvol from '@/components/carte/ApercuSurvol.vue'
import { useCarte } from '@/composables/carte.js'
import { useSansAnimation } from '@/composables/ecran.js'
import { useTheme } from '@admin/theme.js'
import { cameraDArrivee } from '@admin/carte/animer.js'
import { choisirFond } from '@admin/carte/fonds.js'
import { relief, replierAttribution } from '@admin/carte/outils.js'
import { GESTES_DANS_LA_PAGE, changerFond } from '@admin/carte/fond-pose.js'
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
const { map, prete, survol, panne } = useCarte()
const { theme } = useTheme()
const sansAnimation = useSansAnimation()

const fondVoulu = () => choisirFond(props.espace, theme.value, props.fond)

/* Les bâtiments sont en volume dès l'ouverture, sous une inclinaison à peine
 * sensible, le nord en haut. Le bouton d'inclinaison penche franchement la
 * carte et la tourne un peu pour lire les volumes. */
const INCLINAISON = 15
const PENCHEE = { pitch: 58, bearing: -18 }

/* Le plan ne se charge pas (Mapbox injoignable, réseau coupé) : son moteur
 * n'arrive pas, ou Mapbox ne le dit que par son événement `error`, et la carte resterait blanche sans un
 * mot. Une erreur venue avant le premier style est celle du plan : elle se
 * dit sur la carte, au milieu de ce qu'on en voit, et les vues la lisent
 * (`panne` de useCarte : l'étape « Où » du Signalement attend la carte).
 * Ensuite, une tuile manquée ne vide pas la carte : Mapbox la redemande. */
function surveillerPlan(m) {
  const echec = () => { panne.value = true }
  m.on('error', echec)
  m.once('style.load', () => {
    m.off('error', echec)
    panne.value = false
  })
}
const zoneVue = computed(() => Object.fromEntries(['top', 'right', 'bottom', 'left'].map((c) => [c, `${props.marges[c] || 0}px`])))

onMounted(async () => {
  const moteur = await chargerMoteur().catch(() => null)
  // La page a pu être quittée pendant que le moteur arrivait
  if (!conteneur.value) return
  if (!moteur) {
    panne.value = true
    return
  }
  const m = moteur.nouvelleCarte(conteneur.value, fondVoulu(), {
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
  surveillerPlan(m)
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
    <div v-if="panne" class="pointer-events-none absolute flex items-center justify-center p-6" :style="zoneVue">
      <p role="status" class="verre max-w-xs rounded-2xl px-4 py-3 text-center text-sm leading-snug">
        Le plan de la carte ne se charge pas, faute de réseau ou parce que le service de cartes ne répond pas. Rechargez la page quand la connexion est revenue.
      </p>
    </div>
  </div>
</template>
