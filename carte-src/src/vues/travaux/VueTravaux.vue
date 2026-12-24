<script setup>
import { mapboxgl } from '@admin/carte/nouvelle.js'
import { useEventListener, useIntersectionObserver } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { RefreshIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import EnTeteVue from '@/components/vue/EnTeteVue.vue'
import Puces from '@/components/vue/Puces.vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCarte, useCouches } from '@/composables/carte.js'
import { useSansAnimation } from '@/composables/ecran.js'
import { useInteraction } from '@/composables/interaction.js'
import { useChoix, usePage } from '@/composables/page.js'
import { dessinerLigne } from '@admin/carte/animer.js'
import { approcher, cadrer } from '@admin/carte/outils.js'
import { attendrePoliceIcones } from '@admin/carte/pictos.js'
import { accord } from '@admin/nombres.js'
import { couleurDuTheme } from '@/lib/couleur.js'
import { jourDAujourdhui, lireChantiers, ouvertLe } from '@/lib/donnees/travaux.js'
import DetailChantier from './DetailChantier.vue'
import Frise from './Frise.vue'
import { CHOISI, INTERACTIVES, SOURCE, filtrerParJour, mettreEnAvant, poserChantiers } from './couches.js'
import { avancement, etatChantier, lieuChantier, periodeCourte, periodeLongue } from './etat.js'

/* Le module Travaux : les chantiers ouverts le jour que montre la frise, sur
 * la carte et dans la liste. La liste suit la zone affichée : déplacer la
 * carte, c'est chercher dans la liste. Les familles de travaux filtrent les
 * deux à la fois. */
const props = defineProps({ module: { type: Object, required: true } })

const { espace, deplier } = usePage()
const { map } = useCarte()
const sansAnimation = useSansAnimation()
const choix = useChoix('chantier')

const donnees = shallowRef(null)
const erreur = ref(false)
// Une lecture en échec est oubliée (memoire.js) : « Réessayer », ou le réseau revenu, relit la source
function lireDonnees() {
  erreur.value = false
  Promise.all([lireChantiers(espace.value.ville, props.module.config), attendrePoliceIcones()])
    .then(([d]) => { donnees.value = d })
    .catch(() => { erreur.value = true })
}
lireDonnees()
useEventListener(window, 'online', () => { if (erreur.value) lireDonnees() })

const couleur = props.module.couleur || couleurDuTheme('--mod-travaux')
const jour = ref(jourDAujourdhui()) // en jours depuis 1970
const ouvertCeJour = (c) => ouvertLe(c, jour.value)

// Les familles de travaux les plus fréquentes deviennent des filtres. Leur
// rang ne bouge pas avec la frise ; leur nombre compte celles du jour montré.
const familles = ref([])
const frequentes = computed(() => {
  const n = new Map()
  for (const c of donnees.value?.chantiers || []) if (c.famille) n.set(c.famille, (n.get(c.famille) || 0) + 1)
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([nom]) => nom)
})
const options = computed(() => {
  const n = new Map()
  for (const c of donnees.value?.chantiers || []) if (ouvertCeJour(c)) n.set(c.famille, (n.get(c.famille) || 0) + 1)
  return frequentes.value.map((nom) => ({ cle: nom, nom, nombre: n.get(nom) || 0 }))
})

// La zone affichée, relue quand la carte s'arrête
const zone = shallowRef(null)
const suivreCarte = ref(true)
const relireZone = () => { zone.value = map.value?.getBounds() }
watch(map, (m, _, nettoyer) => {
  if (!m) return
  relireZone()
  m.on('moveend', relireZone)
  nettoyer(() => m.off('moveend', relireZone))
}, { immediate: true })
const dansZone = (c) => {
  if (!suivreCarte.value || !zone.value || !c.emprise) return true
  const [[o, s], [e, n]] = c.emprise
  return e >= zone.value.getWest() && o <= zone.value.getEast() && n >= zone.value.getSouth() && s <= zone.value.getNorth()
}

const ouverts = computed(() => (donnees.value?.chantiers || [])
  .filter((c) => ouvertCeJour(c) && (!familles.value.length || familles.value.includes(c.famille))))
const visibles = computed(() => ouverts.value.filter(dansZone).sort((a, b) => (a.fin ?? Infinity) - (b.fin ?? Infinity)))

// Une liste longue s'affiche par pages, la suite vient en défilant
const PAGE = 40
const montres = ref(PAGE)
watch([visibles, jour], () => { montres.value = PAGE })
const suite = ref()
useIntersectionObserver(suite, ([e]) => { if (e?.isIntersecting) montres.value += PAGE })

const choisi = computed(() => donnees.value?.chantiers.find((c) => c.cle === choix.valeur.value) || null)

// Un chantier choisi hors du jour montré : la frise va à ses dates, et revient
// au jour qu'elle montrait quand on le referme
let jourAvantChoix = null
watch(choisi, (c) => {
  if (!c) {
    if (jourAvantChoix != null) jour.value = jourAvantChoix
    jourAvantChoix = null
  } else if (!ouvertCeJour(c)) {
    jourAvantChoix ??= jour.value
    jour.value = c.debut > jour.value ? c.debut : c.fin
  }
})

useCouches((m) => poserChantiers(m, donnees.value.geojson, couleur, jour.value), () => donnees.value)
const { montrer } = useInteraction({
  couches: () => INTERACTIVES,
  source: SOURCE,
  apercu: (f) => {
    const c = donnees.value.chantiers[f.id]
    if (!c) return null
    const etat = etatChantier(c)
    return {
      cle: `chantier:${c.cle}`,
      titre: c.nom,
      etiquette: { nom: c.nature !== c.nom ? c.nature : '', icone: c.icone, couleur },
      texte: lieuChantier(c),
      avancement: avancement(c),
      precision: periodeCourte(c),
      etat: { nom: etat.nom, couleur: etat.teinte },
      action: 'Voir le chantier',
    }
  },
  cliquer: (f) => choix.ouvrir(donnees.value.chantiers[f.id].cle),
})

watch(jour, (j) => { if (map.value?.getSource(SOURCE)) filtrerParJour(map.value, j) })
watch(familles, (f) => {
  const m = map.value
  if (!m?.getSource(SOURCE)) return
  // Les familles filtrent par la donnée : la source ne garde que les chantiers voulus
  const garder = new Set(donnees.value.chantiers.filter((c) => !f.length || f.includes(c.famille)).map((c) => c.id))
  m.getSource(SOURCE).setData({ ...donnees.value.geojson, features: donnees.value.geojson.features.filter((x) => garder.has(x.id)) })
})

// Choisir : les autres s'effacent, l'emprise se dessine, la carte s'en approche
let arreterDessin = () => {}
let repere = null
watch([choisi, () => map.value, donnees], ([c, m, d]) => {
  if (!m || !d || !m.getSource(CHOISI)) return
  arreterDessin()
  repere?.remove()
  const entite = c ? d.geojson.features[c.id] : null
  const trace = mettreEnAvant(m, c ? c.id : null, entite, couleur)
  if (!c) return
  deplier('milieu').then(() => {
    if (choisi.value !== c) return
    approcher(m, [entite], { duree: sansAnimation.value ? 0 : 1200 })
    if (/Point/.test(entite.geometry.type)) {
      const el = document.createElement('span')
      el.className = 'repere-choisi'
      el.style.setProperty('--teinte', couleur)
      repere = new mapboxgl.Marker({ element: el }).setLngLat(c.emprise[0]).addTo(m)
    } else {
      arreterDessin = dessinerLigne(m, trace, couleur, { duree: 1200, sansAnimation: sansAnimation.value })
    }
  })
}, { flush: 'post' })
onBeforeUnmount(() => { arreterDessin(); repere?.remove() })

const delai = (i) => (sansAnimation.value || i > 12 ? 0 : 0.04 + i * 0.03)
const toutVoir = () => { if (map.value && ouverts.value.length) cadrer(map.value, ouverts.value.map((c) => donnees.value.geojson.features[c.id]), { maxZoom: 14 }) }
</script>

<template>
  <div class="pile h-full">
    <div
      class="defilement overflow-y-auto px-5 pb-6 transition-[opacity,translate] duration-300 ease-sortie"
      :class="choisi && 'pointer-events-none absolute inset-0 -translate-x-6 opacity-0'"
      :inert="Boolean(choisi)"
    >
      <div class="space-y-4 pt-2">
        <EnTeteVue titre="Chantiers" :nombre="donnees ? ouverts.length : null" :unite="accord(ouverts.length, 'ouvert ce jour-là', 'ouverts ce jour-là')" />
        <Frise v-if="donnees" v-model="jour" :chantiers="donnees.chantiers" :ouverts="ouverts.length" />
        <Skeleton v-else-if="!erreur" class="h-36 rounded-3xl" />
        <Puces v-if="options.length > 1" v-model="familles" :options="options" libelle="Familles de travaux" />
      </div>

      <div v-if="erreur" class="mt-8 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
        <p>La source des chantiers ne répond pas pour le moment, ou la connexion est coupée. Réessayez dans un instant.</p>
        <Button variant="outline" size="sm" class="mt-3" @click="lireDonnees"><Icone :icone="RefreshIcon" data-icon="inline-start" />Réessayer</Button>
      </div>
      <template v-else-if="donnees">
        <div class="mt-5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span v-if="suivreCarte">{{ visibles.length }} dans la zone affichée</span>
          <span v-else>{{ visibles.length }} sur tout le territoire</span>
          <button
            type="button"
            class="font-medium text-foreground/80 underline-offset-4 hover:text-foreground hover:underline"
            @click="suivreCarte ? (suivreCarte = false, toutVoir()) : (suivreCarte = true)"
          >
            {{ suivreCarte ? 'Voir tout le territoire' : 'Suivre la carte' }}
          </button>
        </div>
        <p v-if="!visibles.length" class="mt-6 text-sm text-muted-foreground">
          <template v-if="suivreCarte">Aucun chantier ouvert ce jour-là dans la zone affichée. Déplacez la carte, ou choisissez un autre jour sur la frise.</template>
          <template v-else>Aucun chantier ouvert ce jour-là sur tout le territoire. Choisissez un autre jour sur la frise.</template>
        </p>
        <ul class="mt-2 -mx-2 space-y-0.5">
          <Motion
            v-for="(c, i) in visibles.slice(0, montres)"
            :key="c.cle"
            as="li"
            :initial="delai(i) ? { opacity: 0, y: 8 } : false"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ delay: delai(i), duration: 0.35, ease: [0.16, 1, 0.3, 1] }"
          >
            <button
              type="button"
              class="group flex w-full items-start gap-3 rounded-2xl p-2.5 text-left transition-colors hover:bg-foreground/[0.045] focus-visible:bg-foreground/[0.045] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
              @click="choix.ouvrir(c.cle)"
              @mouseenter="montrer(c.id)"
              @mouseleave="montrer(null)"
            >
              <IconeDonnee :icone="c.icone" :couleur="couleur" class="size-10 rounded-xl text-sm" />
              <span class="min-w-0 flex-1">
                <span class="block text-[0.9375rem] leading-snug font-medium break-words">{{ c.nom }}</span>
                <span class="mt-0.5 block text-xs break-words text-muted-foreground">{{ lieuChantier(c) || c.nature }}</span>
                <!-- La période se lit en entier (« Du 22 octobre au 24 janvier ») : la flèche n'est qu'à l'œil -->
                <span class="flex items-center gap-2 text-[0.6875rem] text-muted-foreground" :class="avancement(c) != null ? 'mt-2' : 'mt-1'">
                  <span v-if="avancement(c) != null" class="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                    <span class="block h-full rounded-full bg-foreground/70" :style="{ width: `${avancement(c) * 100}%` }" />
                  </span>
                  <span :class="avancement(c) != null && 'shrink-0 tabular-nums'" aria-hidden="true">{{ periodeCourte(c) }}</span>
                  <span class="sr-only">{{ periodeLongue(c) }}</span>
                </span>
              </span>
            </button>
          </Motion>
        </ul>
        <div v-if="montres < visibles.length" ref="suite" class="h-10" />
      </template>
    </div>

    <AnimatePresence>
      <Motion
        v-if="choisi"
        :key="choisi.cle"
        class="defilement overflow-y-auto px-5 pb-6"
        :initial="{ opacity: 0, x: 28 }"
        :animate="{ opacity: 1, x: 0 }"
        :exit="{ opacity: 0, x: 28 }"
        :transition="{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }"
      >
        <DetailChantier :chantier="choisi" :couleur="couleur" @fermer="choix.fermer()" />
      </Motion>
    </AnimatePresence>
  </div>
</template>
