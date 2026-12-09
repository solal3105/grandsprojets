<script setup>
import { computed, ref, watch } from 'vue'
import { useCouches } from '@/composables/carte.js'
import { useSansAnimation, useTelephone } from '@/composables/ecran.js'
import { useInteraction } from '@/composables/interaction.js'
import { cadrer } from '@admin/carte/outils.js'
import { attendrePoliceIcones } from '@admin/carte/pictos.js'
import { useTheme } from '@admin/theme.js'
import { SOURCE, coucheInteractives, filtrerProjets, ouvrirGroupeProjets, poserProjets, projetDe, teinterReperes } from '@admin/carte/projets.js'
import { apercuProjet } from '@/vues/projets/apercu.js'

/* Les tracés des projets sur la carte de la page d'une ville, ceux de la
 * carte elle-même (vues/projets/couches.js). La carte suit la liste : elle ne
 * garde que les projets qu'elle montre et se cadre sur eux ; la ligne survolée
 * allume son tracé. Survoler un tracé montre l'aperçu du projet, le cliquer
 * ouvre sa fiche. */
const props = defineProps({
  traces: { type: Object, required: true },
  projets: { type: Array, required: true },
  categories: { type: Array, required: true },
  repli: { type: String, required: true },
  actives: { type: Array, required: true },
  // Les projets de la liste (une recherche en cours), ou tous
  visibles: { type: Array, default: null },
  survole: { type: String, default: null },
})
const emit = defineEmits(['ouvrir'])

const sansAnimation = useSansAnimation()
const telephone = useTelephone()
const categorie = (cle) => props.categories.find((c) => c.cle === cle)
const parId = computed(() => new Map(props.projets.map((p) => [p.id, p])))

const { theme } = useTheme()
// Les repères attendent la police de leurs icônes : dessinés avant, ils resteraient vides
const police = ref(false)
attendrePoliceIcones().then(() => { police.value = true })
const { map, prete } = useCouches((m) => poserProjets(m, props.traces, props.categories, props.repli, { theme: theme.value }), () => police.value)
watch(theme, (t) => map.value?.once('idle', () => teinterReperes(map.value, t)))
const { montrer } = useInteraction({
  couches: () => coucheInteractives(props.categories),
  source: SOURCE,
  cle: projetDe,
  apercu: (f) => apercuProjet(f, parId.value.get(f.properties.id), categorie(f.properties.category), props.repli, 'Ouvrir la fiche'),
  cliquer: (f) => (f.properties.cluster ? ouvrirGroupeProjets(map.value, f) : emit('ouvrir', f.properties.id)),
})

watch(() => props.survole, (id) => montrer(id))

// La première fois, la carte arrive sur les projets ; ensuite, elle suit le filtre
let arrivee = true
watch([prete, () => props.actives, () => props.visibles], ([ok]) => {
  const m = map.value
  if (!ok || !m?.getSource(SOURCE)) return
  filtrerProjets(m, props.categories, props.actives, props.visibles)
  const gardes = props.traces.features.filter((f) => (!props.actives.length || props.actives.includes(f.properties.category))
    && (!props.visibles || props.visibles.includes(f.properties.id)))
  if (!gardes.length) return
  cadrer(m, gardes, { maxZoom: 15, marge: telephone.value ? 28 : 72, duree: sansAnimation.value ? 0 : arrivee ? 2200 : 900 })
  arrivee = false
}, { immediate: true, flush: 'post' })
</script>

<template>
  <span hidden />
</template>
