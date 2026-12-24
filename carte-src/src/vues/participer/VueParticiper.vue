<script setup>
import { mapboxgl } from '@admin/carte/nouvelle.js'
import { useIntersectionObserver } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import PastilleStatut from '@/components/PastilleStatut.vue'
import EnTeteVue from '@/components/vue/EnTeteVue.vue'
import Puces from '@/components/vue/Puces.vue'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useCarte, useCouches } from '@/composables/carte.js'
import { useSansAnimation } from '@/composables/ecran.js'
import { useInteraction } from '@/composables/interaction.js'
import { useChoix, usePage } from '@/composables/page.js'
import { useTheme } from '@admin/theme.js'
import { attendrePoliceIcones } from '@admin/carte/pictos.js'
import { estUnePanne, lireReglage, lireSignalements, lireSuiviPersonnel } from '@/lib/donnees/participer.js'
import { mesurer } from '@/lib/mesure.js'
import { dateLongue, ilYA } from '@admin/dates.js'
import { accord } from '@admin/nombres.js'
import { isGeneratedSpace } from '@projet-seo'
import DetailSignalement from './DetailSignalement.vue'
import Signaler from './Signaler.vue'
import { INTERACTIVES, SOURCE, mettreEnAvant, ouvrirGroupe, poserSignalements, teinterGroupes } from '@admin/carte/signalements.js'

/* Le module Signalement : ce que les habitants ont signalé et où en est son
 * traitement, et le bouton pour signaler à son tour. La liste suit la zone
 * affichée ; les catégories et le statut filtrent la carte et la liste. Le
 * lien de suivi reçu par e-mail (?participer_suivi=) ouvre le signalement de
 * son auteur, même avant sa publication. L'avis d'un lien de confirmation qui
 * n'a pas abouti (?participer=) est lu par EcranCarte, sur tout module. */
defineProps({ module: { type: Object, required: true } })

const { espace, deplier } = usePage()
const { map } = useCarte()
const { theme } = useTheme()
const sansAnimation = useSansAnimation()
const choix = useChoix('signalement')
const flux = useChoix('signaler')

const route = useRoute()
const router = useRouter()

/* Le jeton de suivi est lu puis retiré de l'adresse au plus tôt : ni
 * l'historique, ni la mesure d'audience (analytics.js le masque aussi), ni
 * l'adresse que copie « Partager » ne le gardent. Une coupure n'en dit rien :
 * la page le garde en mémoire, et « Réessayer » le relit. Seul un refus du
 * serveur dit que le lien ne mène à aucun signalement. */
const { participer_suivi: jeton } = route.query
if (jeton) {
  const requete = { ...route.query }
  delete requete.participer_suivi
  router.replace({ query: requete })
}

const perso = shallowRef(null)
function lirePerso() {
  lireSuiviPersonnel(String(jeton))
    .then((suivi) => { perso.value = suivi })
    .catch((e) => {
      if (estUnePanne(e)) {
        toast.error('Votre suivi n\'a pas pu être lu', { description: e.message, duration: 30000, action: { label: 'Réessayer', onClick: lirePerso } })
        return
      }
      toast.error('Ce lien de suivi ne mène à aucun signalement', { description: e.message })
    })
}
if (jeton) lirePerso()

const reglage = shallowRef(null)
const donnees = shallowRef(null)
const erreur = ref(false)
Promise.all([lireReglage(espace.value.ville), lireSignalements(espace.value.ville), attendrePoliceIcones()])
  .then(([r, d]) => { reglage.value = r; donnees.value = d })
  .catch(() => { erreur.value = true })

const categorie = (cle) => reglage.value?.categories.find((c) => c.cle === cle)
const statut = (cle) => reglage.value?.statuts.find((s) => s.cle === cle)
const enPause = computed(() => Boolean(reglage.value?.reglages.paused))

const categories = ref([])
const statutChoisi = ref('tous')
const options = computed(() => {
  const n = new Map()
  for (const s of donnees.value?.liste || []) n.set(s.categorie, (n.get(s.categorie) || 0) + 1)
  return (reglage.value?.categories || []).filter((c) => n.has(c.cle)).map((c) => ({ ...c, nombre: n.get(c.cle) }))
})
const retenus = computed(() => (donnees.value?.liste || []).filter((s) => (!categories.value.length || categories.value.includes(s.categorie))
  && (statutChoisi.value === 'tous' || s.statut === statutChoisi.value)))

// La zone affichée, comme dans Travaux
const zone = shallowRef(null)
const suivreCarte = ref(true)
const relireZone = () => { zone.value = map.value?.getBounds() }
watch(map, (m, _, nettoyer) => {
  if (!m) return
  relireZone()
  m.on('moveend', relireZone)
  nettoyer(() => m.off('moveend', relireZone))
}, { immediate: true })
const visibles = computed(() => (suivreCarte.value && zone.value ? retenus.value.filter((s) => zone.value.contains(s.position)) : retenus.value))

const PAGE = 40
const montres = ref(PAGE)
watch(visibles, () => { montres.value = PAGE })
const suite = ref()
useIntersectionObserver(suite, ([e]) => { if (e?.isIntersecting) montres.value += PAGE })

const choisi = computed(() => perso.value?.signalement || donnees.value?.liste.find((s) => s.id === choix.valeur.value) || null)
watch(() => choisi.value?.id, (id) => { if (id) mesurer('participer_detail_opened', { ville: espace.value.ville }) })
const fermerDetail = () => {
  if (perso.value) perso.value = null
  else choix.fermer()
}
// Le formulaire est ouvert à l'une de ses étapes (?signaler=1 à 4), chacune en haut de la colonne
const signaler = computed(() => flux.valeur.value != null && reglage.value && !enPause.value)
const formulaire = ref(null)
watch(() => flux.valeur.value, () => formulaire.value?.$el?.scrollTo?.({ top: 0 }), { flush: 'post' })
// Une carte d'essai est faite sans la commune : elle ne promet pas d'envoi à la collectivité
const essai = isGeneratedSpace(espace.value.ville)

useCouches((m) => poserSignalements(m, donnees.value.geojson, reglage.value.categories, theme.value), () => donnees.value && reglage.value)
const { montrer } = useInteraction({
  couches: () => INTERACTIVES,
  source: SOURCE,
  apercu: (f) => {
    if (f.properties.point_count) {
      return { cle: `groupe:${f.id}`, titre: `${f.properties.point_count} signalements`, texte: 'Regroupés à cette échelle.', action: 'Zoomer pour les voir' }
    }
    const s = donnees.value.liste[f.id]
    if (!s) return null
    const c = categorie(s.categorie)
    const e = statut(s.statut)
    return {
      cle: `signalement:${s.id}`,
      titre: c?.nom || 'Signalement',
      image: s.photo,
      etiquette: { icone: c?.icone, couleur: c?.couleur },
      texte: s.description || s.adresse,
      precision: ilYA(s.creeLe, dateLongue),
      etat: e && { nom: e.nom, couleur: e.couleur },
      action: 'Voir le signalement',
    }
  },
  cliquer: (f) => (f.properties.point_count ? ouvrirGroupe(map.value, f) : choix.ouvrir(donnees.value.liste[f.id].id)),
})

watch(theme, (t) => {
  const m = map.value
  if (!m) return
  m.once('idle', () => teinterGroupes(m, t))
})

// Les filtres agissent sur la source : les groupes recomptent ce qu'on garde
watch(retenus, (liste) => {
  const source = map.value?.getSource(SOURCE)
  if (!source) return
  const garder = new Set(liste.map((s) => s.n))
  source.setData({ ...donnees.value.geojson, features: donnees.value.geojson.features.filter((f) => garder.has(f.id)) })
})

let repere = null
watch([choisi, () => map.value, donnees], ([s, m]) => {
  if (!m?.getSource(SOURCE)) return
  repere?.remove()
  mettreEnAvant(m, s?.n ?? null)
  if (!s?.position) return
  const el = document.createElement('span')
  el.className = 'repere-choisi'
  el.style.setProperty('--teinte', categorie(s.categorie)?.couleur || '#64748b')
  repere = new mapboxgl.Marker({ element: el }).setLngLat(s.position).addTo(m)
  deplier('milieu').then(() => {
    if (choisi.value === s) m.flyTo({ center: s.position, zoom: Math.max(m.getZoom(), 16.5), duration: sansAnimation.value ? 0 : 1300, essential: true })
  })
}, { flush: 'post' })
onBeforeUnmount(() => repere?.remove())

const delai = (i) => (sansAnimation.value || i > 12 ? 0 : 0.04 + i * 0.03)
// Le formulaire monte, un détail glisse de côté ; rien ne bouge quand les animations sont réduites
const arrivee = (depart) => (sansAnimation.value ? {} : {
  initial: { opacity: 0, ...depart }, animate: { opacity: 1, x: 0, y: 0 }, exit: { opacity: 0, ...depart }, transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
})
</script>

<template>
  <div class="pile h-full">
    <div
      class="defilement overflow-y-auto px-5 pb-6 transition-[opacity,translate] duration-300 ease-sortie motion-reduce:transition-none"
      :class="(choisi || signaler) && 'pointer-events-none absolute inset-0 -translate-x-6 opacity-0'"
      :inert="Boolean(choisi || signaler)"
    >
      <div class="space-y-4 pt-2">
        <EnTeteVue titre="Signalements" :nombre="donnees ? retenus.length : null" :unite="accord(retenus.length, 'publié', 'publiés')" />
        <template v-if="reglage">
          <Button v-if="!enPause" size="lg" class="h-12 w-full text-[0.9375rem]" @click="flux.ouvrir(1)">
            <Icone :icone="PlusSignIcon" data-icon="inline-start" />
            Signaler un problème
          </Button>
          <p v-else class="rounded-2xl bg-foreground/[0.04] p-4 text-sm">{{ reglage.reglages.pause_message || 'Les dépôts sont momentanément suspendus.' }}</p>
          <p class="text-[0.8125rem] leading-relaxed text-muted-foreground">
            {{ essai
              ? 'Cette carte d\'essai a été faite sans la commune : les signalements déposés ici ne lui sont pas transmis. Pour qu\'elle intervienne, contactez directement votre mairie.'
              : reglage.reglages.intro_text || 'Signalez un problème ou une idée à votre collectivité, sans créer de compte.' }}
          </p>
        </template>
        <Skeleton v-else-if="!erreur" class="h-12 rounded-full" />
        <Puces v-if="options.length > 1" v-model="categories" :options="options" libelle="Catégories de signalements" />
      </div>

      <p v-if="erreur" class="mt-8 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
        Les signalements ne se chargent pas pour le moment. Rechargez la page dans un instant.
      </p>
      <template v-else-if="donnees && reglage">
        <div class="mt-5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <Select v-model="statutChoisi">
            <SelectTrigger size="sm" class="h-8 bg-foreground/[0.05] text-xs" aria-label="Statut">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous les statuts</SelectItem>
              <SelectItem v-for="s in reglage.statuts" :key="s.cle" :value="s.cle">
                <span class="size-1.5 rounded-full" :style="{ backgroundColor: s.couleur }" aria-hidden="true" />
                {{ s.nom }}
              </SelectItem>
            </SelectContent>
          </Select>
          <button
            type="button"
            class="font-medium text-foreground/80 underline-offset-4 hover:text-foreground hover:underline"
            @click="suivreCarte = !suivreCarte"
          >
            {{ suivreCarte ? `${visibles.length} dans la zone · tout voir` : 'Suivre la carte' }}
          </button>
        </div>
        <p v-if="!visibles.length" class="mt-6 text-sm text-muted-foreground">
          Aucun signalement ici avec ces filtres. Déplacez la carte, ou choisissez « Tout ».
        </p>
        <ul class="mt-2 -mx-2 space-y-0.5">
          <Motion
            v-for="(s, i) in visibles.slice(0, montres)"
            :key="s.id"
            as="li"
            :initial="delai(i) ? { opacity: 0, y: 8 } : false"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ delay: delai(i), duration: 0.35, ease: [0.16, 1, 0.3, 1] }"
          >
            <button
              type="button"
              class="group flex w-full items-start gap-3 rounded-2xl p-2.5 text-left transition-colors outline-none hover:bg-foreground/[0.045] focus-visible:bg-foreground/[0.045] focus-visible:ring-3 focus-visible:ring-ring/30"
              @click="choix.ouvrir(s.id)"
              @mouseenter="montrer(s.n)"
              @mouseleave="montrer(null)"
            >
              <span class="relative size-12 shrink-0">
                <img v-if="s.photo" :src="s.photo" alt="" loading="lazy" class="size-full rounded-xl object-cover" />
                <IconeDonnee v-else :icone="categorie(s.categorie)?.icone" :couleur="categorie(s.categorie)?.couleur" class="size-full rounded-xl" />
                <span
                  v-if="s.photo"
                  class="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full text-[0.55rem] text-white ring-2 ring-background"
                  :style="{ backgroundColor: categorie(s.categorie)?.couleur }"
                  aria-hidden="true"
                ><i :class="categorie(s.categorie)?.icone" /></span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="flex items-start justify-between gap-2">
                  <span class="truncate text-[0.9375rem] leading-snug font-medium">{{ categorie(s.categorie)?.nom || 'Signalement' }}</span>
                  <PastilleStatut v-if="statut(s.statut)" :libelle="statut(s.statut).nom" :couleur="statut(s.statut).couleur" class="h-5 px-2 text-[0.6875rem]" />
                </span>
                <span class="mt-0.5 block truncate text-xs text-muted-foreground">{{ s.adresse || s.description || s.reference }}</span>
                <span class="mt-1 block text-[0.6875rem] text-muted-foreground first-letter:uppercase">{{ ilYA(s.creeLe, dateLongue) }}</span>
              </span>
            </button>
          </Motion>
        </ul>
        <div v-if="montres < visibles.length" ref="suite" class="h-10" />
      </template>
    </div>

    <AnimatePresence>
      <Motion
        v-if="signaler"
        key="signaler"
        ref="formulaire"
        class="defilement overflow-y-auto px-5 pb-6"
        v-bind="arrivee({ y: 24 })"
      >
        <Signaler :reglage="reglage" :ville="espace.ville" @fermer="flux.fermer()" />
      </Motion>
      <Motion
        v-else-if="choisi && reglage"
        :key="choisi.id"
        class="defilement overflow-y-auto px-5 pb-6"
        v-bind="arrivee({ x: 28 })"
      >
        <DetailSignalement :signalement="choisi" :reglage="reglage" :ville="espace.ville" :perso="perso" @fermer="fermerDetail" />
      </Motion>
    </AnimatePresence>
  </div>
</template>
