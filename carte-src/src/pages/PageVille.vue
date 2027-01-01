<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref, shallowRef, watch } from 'vue'
import { ArrowRight01Icon, MapsLocation01Icon } from '@hugeicons/core-free-icons'
import BoutonTheme from '@/components/BoutonTheme.vue'
import CarteFond from '@/components/carte/CarteFond.vue'
import EspaceIntrouvable from '@/components/coque/EspaceIntrouvable.vue'
import Icone from '@/components/Icone.vue'
import IconeModule from '@/components/IconeModule.vue'
import LigneProjet from '@/components/LigneProjet.vue'
import Marque from '@/components/Marque.vue'
import { Button } from '@/components/ui/button'
import NumberTicker from '@/components/ui/number-ticker/NumberTicker.vue'
import { Skeleton } from '@/components/ui/skeleton'
import ChampRecherche from '@/components/ville/ChampRecherche.vue'
import TracesProjets from '@/components/ville/TracesProjets.vue'
import Puces from '@/components/vue/Puces.vue'
import { fournirCarte } from '@/composables/carte.js'
import { useTelephone } from '@/composables/ecran.js'
import { useEnTeteCollant } from '@/composables/en-tete-collant.js'
import { useEntree } from '@/composables/entree.js'
import { useTheme } from '@admin/theme.js'
import { GESTES_DANS_LA_PAGE } from '@admin/carte/fond-pose.js'
import { couleurDuTheme } from '@/lib/couleur.js'
import { lireEspace } from '@/lib/donnees/espace.js'
import { adresseFiche, lireProjets, lireTraces } from '@/lib/donnees/projets.js'
import { mesurer } from '@/lib/mesure.js'
import { comparable } from '@admin/texte.js'
import { accord, pluriel } from '@admin/nombres.js'
import { provenance } from '@projet-seo'
import { titreVille } from '@titres'

/* La page d'une ville (/ville/{ville}) : ses projets en liste, et à côté la
 * même chose sur la carte. Chercher ou choisir une catégorie filtre les deux ;
 * survoler une ligne allume son tracé ; une ligne ou un tracé mène à la fiche.
 * Les modules de l'espace s'ouvrent d'ici. Sur téléphone, la carte se pose
 * entre l'en-tête et la liste. L'edge function ville-hub sert le même contenu
 * aux robots : mêmes titres (la ville en h1, chaque projet en h2), mêmes
 * résumés. */
const props = defineProps({ ville: { type: String, required: true } })

const telephone = useTelephone()
const entree = useEntree()
const { theme } = useTheme()
const { prete } = fournirCarte()

const espace = shallowRef(undefined) // undefined : en lecture ; null : inconnue
const panne = ref(false)
const projets = shallowRef(null)
const traces = shallowRef(null)
const projetsEnPanne = ref(false)

lireEspace(props.ville).then((e) => {
  espace.value = e
  if (!e) return
  document.title = document.title || e.nom
  lireProjets(e.ville).then((p) => { projets.value = p }).catch(() => { projetsEnPanne.value = true })
  // Sans tracés, la page garde sa liste : la carte reste sur la ville
  lireTraces(e.ville).then((t) => { traces.value = t }).catch(() => {})
}).catch(() => { panne.value = true })

const repli = couleurDuTheme('--mod-carte')
const categories = computed(() => espace.value?.categories || [])
const categorie = (cle) => categories.value.find((c) => c.cle === cle)
const logo = computed(() => (theme.value === 'dark' ? espace.value?.logoSombre : espace.value?.logo))
const autresModules = computed(() => (espace.value?.modules || []).filter((m) => m.cle !== 'carte'))
const TEINTES = { travaux: 'text-mod-travaux', participer: 'text-mod-participer' }

// Les catégories qui ont des projets, avec leur nombre
const actives = ref([])
const options = computed(() => {
  const n = new Map()
  for (const p of projets.value || []) n.set(p.categorie, (n.get(p.categorie) || 0) + 1)
  return categories.value
    .filter((c) => n.has(c.cle))
    .map((c) => ({ cle: c.cle, nom: c.nom, icone: c.icone, couleur: c.couleur, nombre: n.get(c.cle) }))
})

const recherche = ref('')
const visibles = computed(() => {
  const q = comparable(recherche.value)
  return (projets.value || []).filter((p) => (!actives.value.length || actives.value.includes(p.categorie))
    && (!q || comparable(`${p.nom} ${p.resume} ${categorie(p.categorie)?.nom || ''}`).includes(q)))
})
// La carte ne garde que les projets de la liste quand une recherche la réduit
const idsVisibles = computed(() => (recherche.value.trim() ? visibles.value.map((p) => p.id) : null))

/* L'adresse garde la catégorie choisie (#c={catégorie}) : les fiches y
 * renvoient depuis leur fil d'Ariane, et un lien partagé rouvre le filtre. */
const slugDe = (cle) => projets.value?.find((p) => p.categorie === cle)?.slugCategorie
watch(projets, (liste) => {
  const slug = new URLSearchParams(window.location.hash.slice(1)).get('c')
  const cle = slug && liste?.find((p) => p.slugCategorie === slug)?.categorie
  if (cle) actives.value = [cle]
}, { once: true })
watch(actives, (cles) => {
  const slug = cles.length === 1 ? slugDe(cles[0]) : null
  history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}${slug ? `#c=${encodeURIComponent(slug)}` : ''}`)
  for (const cle of cles) mesurer('category_opened', { module: 'ville', category: cle })
})

const enTeteListe = ref()
const collant = useEnTeteCollant(enTeteListe)

const survole = ref(null)
const ficheDe = (p) => adresseFiche(espace.value.ville, p)
function ouvrirDepuisLaCarte(id) {
  const p = projets.value?.find((x) => x.id === id)
  if (!p) return
  mesurer('city_project_clicked', { category: p.categorie || null, depuis: 'carte' })
  window.location.assign(ficheDe(p))
}

// Les premières lignes entrent en cascade, les suivantes sans attendre
const entreeLigne = (i) => (i < 12 ? entree(i + 4) : {})
</script>

<template>
  <EspaceIntrouvable v-if="panne || espace === null" :panne="panne" />

  <div
    v-else
    class="grid min-h-dvh grid-cols-[minmax(0,1fr)] [grid-template-areas:'tete'_'carte'_'liste'] lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:[grid-template-areas:'tete_carte'_'liste_carte'] xl:grid-cols-[minmax(0,40rem)_minmax(0,1fr)]"
  >
    <!-- L'en-tête : la ville, ses projets, ses modules -->
    <header class="px-5 pt-4 sm:px-8 lg:px-10 lg:pt-6 [grid-area:tete]">
      <div class="flex items-center justify-between">
        <Marque />
        <BoutonTheme class="size-10 hover:bg-muted" />
      </div>

      <div v-if="espace" class="pt-10 pb-6 lg:pt-16">
        <Motion v-bind="entree(0)" as="nav" aria-label="Fil d'Ariane" class="flex items-center gap-1.5 text-sm text-muted-foreground">
          <a href="/ville/" class="rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground">Villes</a>
          <Icone :icone="ArrowRight01Icon" class="size-3.5" />
          <span aria-current="page" class="truncate">{{ espace.nom }}</span>
        </Motion>
        <Motion v-bind="entree(1)" class="mt-6 flex items-center gap-4">
          <img v-if="logo" :src="logo" alt="" class="h-12 w-auto max-w-36 shrink-0 object-contain object-left" />
        </Motion>
        <!-- L'espace devant les deux-points est insécable : une ligne ne commence jamais par eux -->
        <Motion v-bind="entree(2)" as="h1" class="mt-5 font-heading text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          {{ titreVille(espace.nom).replace(' : ', '\u00a0: ') }}
        </Motion>
        <Motion v-bind="entree(3)" as="p" class="mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed text-pretty text-muted-foreground">
          <template v-if="projets?.length">
            <strong class="font-semibold text-foreground"><NumberTicker :value="projets.length" :decimal-places="0" :duration="900" class="tabular-nums" /> {{ accord(projets.length, 'projet', 'projets') }}</strong>
            sur le territoire, chacun avec sa description, son avancement et sa place sur la carte.
          </template>
          <template v-else-if="projets">Aucun projet n'est encore publié ici.</template>
          <Skeleton v-else class="h-5 w-4/5" />
        </Motion>
        <Motion v-if="provenance(espace.ville)" v-bind="entree(3)" as="p" class="mt-3 max-w-[34rem] text-sm leading-relaxed text-pretty text-muted-foreground" data-provenance>
          {{ provenance(espace.ville).hub }}
        </Motion>
        <Motion v-bind="entree(4)" class="mt-7 flex flex-wrap gap-2">
          <Button as="a" :href="`/ville/${espace.ville}/carte`" size="lg" class="h-11 px-5 text-[0.9375rem]">
            <Icone :icone="MapsLocation01Icon" data-icon="inline-start" />
            Ouvrir la carte
          </Button>
          <Button
            v-for="m in autresModules"
            :key="m.cle"
            as="a"
            :href="`/ville/${espace.ville}/${m.cle}`"
            variant="outline"
            size="lg"
            class="h-11 px-5 text-[0.9375rem]"
          >
            <IconeModule v-if="m.gamme" :module="m.cle" class="size-5" />
            <i v-else :class="[m.icone, TEINTES[m.cle], 'text-[0.8rem]']" aria-hidden="true" />
            {{ m.nom }}
          </Button>
        </Motion>
      </div>
      <div v-else class="space-y-5 pt-10 pb-6 lg:pt-16" aria-busy="true">
        <Skeleton class="h-4 w-40" />
        <Skeleton class="h-12 w-3/4" />
        <Skeleton class="h-5 w-full max-w-md" />
        <Skeleton class="h-11 w-48 rounded-full" />
      </div>
    </header>

    <!-- La carte : à côté de la liste sur un grand écran, entre l'en-tête et la liste sur un téléphone -->
    <div class="px-5 sm:px-8 lg:sticky lg:top-0 lg:h-dvh lg:self-start lg:p-3 lg:pl-0 [grid-area:carte]">
      <div
        class="relative h-64 overflow-hidden rounded-3xl bg-muted transition-opacity duration-1000 ease-sortie sm:h-80 lg:h-full lg:rounded-[28px]"
        :class="prete ? 'opacity-100' : 'opacity-0'"
      >
        <template v-if="espace">
          <CarteFond :espace="espace" :options="telephone ? GESTES_DANS_LA_PAGE : {}" />
          <TracesProjets
            v-if="traces && projets"
            :traces="traces"
            :projets="projets"
            :categories="categories"
            :repli="repli"
            :actives="actives"
            :visibles="idsVisibles"
            :survole="survole"
            @ouvrir="ouvrirDepuisLaCarte"
          />
        </template>
      </div>
    </div>

    <!-- La liste : recherche et catégories, puis les projets -->
    <main class="px-5 pb-16 sm:px-8 lg:px-10 [grid-area:liste]">
      <div ref="enTeteListe" class="top-0 z-10 -mx-5 space-y-3 bg-background/85 px-5 pt-4 pb-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10" :class="collant && 'sticky'">
        <ChampRecherche v-model="recherche" libelle="Chercher un projet" exemple="Chercher un projet, un quartier" />
        <Puces v-if="options.length > 1" v-model="actives" :options="options" libelle="Catégories de projets" />
      </div>

      <p v-if="projetsEnPanne" class="mt-6 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
        Les projets ne se chargent pas pour le moment. Rechargez la page dans un instant.
      </p>
      <div v-else-if="!projets" class="mt-4 space-y-2" aria-busy="true">
        <div v-for="i in 6" :key="i" class="flex gap-4 p-2.5"><Skeleton class="h-[4.5rem] w-24 rounded-2xl" /><div class="flex-1 space-y-2 pt-1"><Skeleton class="h-4 w-4/5" /><Skeleton class="h-3 w-1/3" /><Skeleton class="h-3 w-full" /></div></div>
      </div>
      <template v-else>
        <p class="mt-3 text-sm text-muted-foreground" role="status">
          {{ pluriel(visibles.length, 'projet', 'projets') }}{{ visibles.length < projets.length ? ` sur ${projets.length}` : '' }}
        </p>
        <AnimatePresence mode="wait">
          <Motion
            v-if="!visibles.length && projets.length"
            key="vide"
            v-bind="entree(0)"
            class="mt-6 rounded-3xl bg-muted/50 p-6"
          >
            <p class="font-medium">Aucun projet ne correspond{{ recherche.trim() ? ` à « ${recherche.trim()} »` : '' }}.</p>
            <p class="mt-1 text-sm text-muted-foreground">Essayez un autre mot, ou revenez à tous les projets.</p>
            <Button variant="outline" class="mt-4" @click="recherche = ''; actives = []">Voir tous les projets</Button>
          </Motion>
        </AnimatePresence>
        <ul class="mt-2 -mx-2 space-y-0.5">
          <Motion v-for="(p, i) in visibles" :key="p.id" as="li" v-bind="entreeLigne(i)">
            <LigneProjet
              :projet="p"
              :categorie="categorie(p.categorie)"
              :repli="repli"
              :href="ficheDe(p)"
              @mouseenter="survole = p.id"
              @mouseleave="survole = null"
              @focus="survole = p.id"
              @blur="survole = null"
              @click="mesurer('city_project_clicked', { category: p.categorie || null, depuis: 'liste' })"
            />
          </Motion>
        </ul>
      </template>

      <footer class="mt-14 border-t pt-6 text-sm leading-relaxed text-pretty text-muted-foreground">
        <p>
          Vous représentez une collectivité ?
          <a href="/" class="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">Découvrir Open Projets</a>
        </p>
      </footer>
    </main>
  </div>
</template>
