<script setup>
import { useIntersectionObserver, useScroll } from '@vueuse/core'
import { Motion } from 'motion-v'
import { computed, defineAsyncComponent, nextTick, ref, shallowRef, useTemplateRef, watch, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import {
  ArrowLeft01Icon, ArrowRight01Icon, ArrowUpRight01Icon, Calendar03Icon, File02Icon, Link01Icon, MapsLocation01Icon, Moon02Icon, RefreshIcon, Route01Icon, Sun03Icon,
  WifiDisconnected01Icon,
} from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import Photo from '@/components/Photo.vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { useSansAnimation } from '@/composables/ecran.js'
import { useTheme } from '@admin/theme.js'
import { couleurDuTheme } from '@/lib/couleur.js'
import { lireEspace } from '@/lib/donnees/espace.js'
import { adresseFiche, lireArticle, lireDossiers, lireProjet, lireProjets, lireTraces } from '@/lib/donnees/projets.js'
import { mesurer } from '@/lib/mesure.js'
import { partager } from '@/lib/partage.js'
import { dateLongue } from '@admin/dates.js'
import { resumeTrace } from '@admin/geo.js'
import { FICHE } from '@mise-en-page-fiche'
import { projectLinkLabel, provenance } from '@projet-seo'
import { titreFiche } from '@titres'

/* La fiche d'un projet, à son adresse publique : une page qui se lit comme un
 * article. Son titre et son résumé, sa grande image, son texte, et à côté, le
 * tracé sur la carte, les repères (catégorie, date, lien vers une autre page)
 * et les documents de concertation. Puis les autres projets de la même
 * catégorie. */

// Le moteur de carte pèse plus que tout le reste de la page : il ne vient qu'avec la carte
const MiniCarte = defineAsyncComponent(() => import('@/components/fiche/MiniCarte.vue'))

const route = useRoute()
const { theme, basculer } = useTheme()
const sansAnimation = useSansAnimation()

const espace = shallowRef(null)
const projet = shallowRef(undefined) // undefined : en lecture ; null : introuvable, ou pas lu
// La base ne répond pas : ce n'est pas un projet retiré, la page le dit autrement et relit
const panne = ref(false)
const article = ref(null)
const dossiers = ref([])
const entites = ref([])
const voisins = ref([])

/* La fiche ouverte à son adresse est déjà à l'écran, servie par fiche-ssr dans
 * cette même mise en page. L'application, masquée derrière elle (fiche.html),
 * prend sa place quand le projet et son article sont prêts : le visiteur lit
 * sans attendre, et rien ne bouge. Si la base ne répond pas, la fiche servie
 * reste : elle est complète. */
let servie = document.getElementById('fv2-ssr-content')
async function prendreLaPlace() {
  await nextTick()
  servie?.remove()
}

// La carte se prépare un écran avant d'arriver sous les yeux : qui ne descend pas jusqu'à elle ne la charge pas
const cadreCarte = useTemplateRef('cadreCarte')
const carteProche = ref(false)
useIntersectionObserver(cadreCarte, ([e]) => { if (e?.isIntersecting) carteProche.value = true }, { rootMargin: '100% 0px' })

async function lireFiche() {
  const demande = route.params
  const { ville, categorie, projet: slug } = demande
  // Une autre fiche, ouverte depuis celle-ci : la page servie n'est pas la sienne
  if (servie && !servie.isConnected) servie = null
  projet.value = undefined
  carteProche.value = false
  panne.value = false
  article.value = null
  if (!ville || !slug) {
    projet.value = null
    return
  }
  const lu = await Promise.all([lireEspace(ville), lireProjet(ville, categorie, slug)]).catch(() => null)
  // Une autre fiche a été ouverte pendant la lecture
  if (route.params !== demande) return
  panne.value = !lu
  const [e, p] = lu || []
  espace.value = e ?? null
  projet.value = e ? p : null
  if (!p) {
    if (lu) prendreLaPlace()
    return
  }
  mesurer('project_page_viewed', { project_name: p.nom, category: p.categorie })
  lireArticle(p.article).then((html) => { article.value = html }).catch(() => { article.value = '' }).finally(prendreLaPlace)
  lireDossiers(p).then((d) => { dossiers.value = d }).catch(() => {})
  lireTraces(ville).then((t) => { entites.value = t.features.filter((f) => f.properties.id === p.id) }).catch(() => {})
  lireProjets(ville).then((liste) => {
    voisins.value = liste.filter((x) => x.categorie === p.categorie && x.id !== p.id).slice(0, 3)
  }).catch(() => {})
}
watch(() => route.params, lireFiche, { immediate: true })

const categorie = computed(() => espace.value?.categories.find((c) => c.cle === projet.value?.categorie))
const couleur = computed(() => categorie.value?.couleur || couleurDuTheme('--mod-carte'))
const logo = computed(() => (theme.value === 'dark' ? espace.value?.logoSombre : espace.value?.logo))
// Une carte d'essai ou l'espace de démonstration : la fiche dit qui la publie, comme celle que lit Google
const origine = computed(() => provenance(route.params.ville)?.fiche)
const misEnLigne = computed(() => dateLongue(projet.value?.creeLe))
const COPIEE = { titre: 'Adresse de la fiche copiée' }
// Un lien qui ouvre un autre onglet le dit aussi au lecteur d'écran
const NOUVEL_ONGLET = 's\'ouvre dans un nouvel onglet'
const retourCarte = computed(() => ({ name: 'carte', params: { ville: route.params.ville, module: 'carte' }, query: projet.value ? { projet: projet.value.id } : {} }))
// Sans espace, la carte des collectivités (une page du site, hors de l'application)
const retourSansEspace = computed(() => (espace.value ? `/ville/${espace.value.ville}/carte` : '/ville/'))
// Ouverte depuis la page des projets d'une ville (hors de l'application), la
// fiche y ramène. L'adresse d'où l'on vient n'en garde pas le filtre de
// catégorie (#c=) : quand cette page est juste derrière dans l'historique de
// l'onglet, y revenir la rend telle qu'on l'a laissée, filtre et défilement
const depuisHub = (() => {
  try {
    const r = new URL(document.referrer)
    return r.origin === location.origin && /^\/ville\/[a-z0-9-]+\/?$/i.test(r.pathname) ? r.pathname : null
  } catch {
    return null
  }
})()
function revenirAuxProjets(e) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  // Première page de la fiche dans cet onglet (vue-router n'y note rien derrière)
  if (window.history.length < 2 || window.history.state?.back) return
  e.preventDefault()
  window.history.back()
}

// Le titre que fiche-ssr a posé pour les robots, et le même en naviguant
watchEffect(() => {
  if (projet.value && espace.value) document.title = titreFiche(projet.value.nom, espace.value.nom)
})

// La lecture avance : un trait fin en haut de la page
const { y } = useScroll(window)
const lecture = computed(() => {
  const h = document.documentElement.scrollHeight - window.innerHeight
  return h > 0 ? Math.min(1, y.value / h) : 0
})

const SORTIE = [0.16, 1, 0.3, 1]
// Ce que la fiche servie montrait déjà est là : il n'entre pas une seconde fois
const dejaLa = () => sansAnimation.value || Boolean(servie)
const entree = (i) => (dejaLa() ? {} : { initial: { opacity: 0, y: 16, filter: 'blur(8px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { delay: 0.05 + i * 0.08, duration: 0.6, ease: SORTIE } })
// Ce qui est plus bas paraît en arrivant à l'écran, une fois ; sur le papier, il
// est là même si on n'y est jamais arrivé (data-apparition, style.css)
const aVoir = (i = 0) => (sansAnimation.value ? {} : {
  'data-apparition': '',
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  inViewOptions: { once: true, margin: '0px 0px -60px 0px' },
  transition: { delay: i * 0.08, duration: 0.7, ease: SORTIE },
})
// La grande image glisse un peu moins vite que la page : elle prend de la profondeur
const profondeur = computed(() => (sansAnimation.value ? null : { translate: `0 ${Math.min(y.value / 40, 6)}%` }))
</script>

<template>
  <div :class="FICHE.page">
    <div class="fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-foreground print:hidden" :style="{ transform: `scaleX(${lecture})` }" aria-hidden="true" />

    <header :class="FICHE.barre">
      <div :class="FICHE.barreLigne">
        <Button v-if="!route.params.ville" as="a" href="/ville/" variant="ghost" size="sm" class="-ml-2 print:hidden">
          <Icone :icone="ArrowLeft01Icon" data-icon="inline-start" />
          Les cartes
        </Button>
        <Button v-else-if="depuisHub" as="a" :href="depuisHub" variant="ghost" size="sm" class="-ml-2 print:hidden" @click="revenirAuxProjets">
          <Icone :icone="ArrowLeft01Icon" data-icon="inline-start" />
          <span class="hidden sm:inline">Retour aux projets</span>
          <span class="sm:hidden">Projets</span>
        </Button>
        <Button v-else as-child variant="ghost" size="sm" class="-ml-2 print:hidden">
          <RouterLink :to="retourCarte">
            <Icone :icone="ArrowLeft01Icon" data-icon="inline-start" />
            <span class="hidden sm:inline">Retour à la carte</span>
            <span class="sm:hidden">Carte</span>
          </RouterLink>
        </Button>
        <div :class="FICHE.marque">
          <img v-if="logo" :src="logo" :alt="espace?.nom" :class="FICHE.logo" />
          <span v-else-if="espace" :class="FICHE.nomEspace">{{ espace.nom }}</span>
        </div>
        <Button variant="ghost" size="icon-sm" class="print:hidden" :aria-label="theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'" @click="basculer">
          <Icone :icone="theme === 'dark' ? Sun03Icon : Moon02Icon" />
        </Button>
        <Button variant="ghost" size="icon-sm" class="print:hidden" aria-label="Partager la fiche" @click="partager({ copiee: COPIEE })">
          <Icone :icone="Link01Icon" />
        </Button>
      </div>
    </header>

    <main v-if="projet === undefined" class="mx-auto max-w-6xl px-4 pt-14 sm:px-6" aria-busy="true">
      <Skeleton class="h-4 w-32" />
      <Skeleton class="mt-5 h-14 w-3/4" />
      <Skeleton class="mt-4 h-6 w-1/2" />
      <Skeleton class="mt-10 aspect-[21/9] w-full rounded-[32px]" />
    </main>

    <main v-else-if="panne" class="flex min-h-[70dvh] items-center justify-center p-6">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon"><Icone :icone="WifiDisconnected01Icon" /></EmptyMedia>
          <EmptyTitle>La fiche ne se charge pas</EmptyTitle>
          <EmptyDescription>Le service ne répond pas pour le moment, ou la connexion est coupée. Réessayez dans un instant.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button @click="lireFiche"><Icone :icone="RefreshIcon" data-icon="inline-start" />Réessayer</Button>
        </EmptyContent>
      </Empty>
    </main>

    <main v-else-if="projet === null" class="flex min-h-[70dvh] items-center justify-center p-6">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon"><Icone :icone="MapsLocation01Icon" /></EmptyMedia>
          <EmptyTitle>Ce projet n'est pas en ligne</EmptyTitle>
          <EmptyDescription>Il a peut-être été retiré, ou son adresse a changé. Les autres projets vous attendent sur la carte.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent><Button as="a" :href="retourSansEspace">Voir la carte des projets</Button></EmptyContent>
      </Empty>
    </main>

    <main v-else>
      <section :class="FICHE.tete">
        <Motion v-bind="entree(0)" :class="FICHE.categorie">
          <i v-if="categorie" :class="[categorie.icone, FICHE.iconeCategorie]" :style="{ color: couleur }" aria-hidden="true" />
          {{ categorie?.nom || projet.categorie }}
        </Motion>
        <Motion v-bind="entree(1)" as="h1" :class="FICHE.titre">
          {{ projet.nom }}
        </Motion>
        <Motion v-if="projet.resume" v-bind="entree(2)" as="p" :class="FICHE.resume">
          {{ projet.resume }}
        </Motion>
        <Motion v-if="origine" v-bind="entree(3)" as="p" :class="FICHE.origine" data-provenance>
          {{ origine }}
        </Motion>
      </section>

      <Motion
        v-if="projet.couverture"
        :class="FICHE.couverture"
        :initial="dejaLa() ? false : { opacity: 0, y: 24 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ delay: 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1] }"
      >
        <div :class="FICHE.cadre">
          <div :class="FICHE.glisse" :style="profondeur">
            <Motion
              as="img"
              :src="projet.couverture"
              alt=""
              :decoding="servie ? 'sync' : 'async'"
              :class="FICHE.image"
              :initial="dejaLa() ? false : { scale: 1.08, filter: 'blur(12px)' }"
              :animate="{ scale: 1, filter: 'blur(0px)' }"
              :transition="{ delay: 0.25, duration: 1.6, ease: SORTIE }"
            />
          </div>
        </div>
      </Motion>

      <div :class="FICHE.corps">
        <Motion as="article" v-bind="servie ? {} : aVoir(0)" :class="FICHE.article">
          <div v-if="article === null && projet.article" class="space-y-3"><Skeleton v-for="i in 6" :key="i" class="h-5" :class="i % 3 ? 'w-full' : 'w-2/3'" /></div>
          <div v-else-if="article" :class="FICHE.texte" v-html="article" />
          <p v-else-if="projet.description" :class="[FICHE.texte, 'whitespace-pre-line']">{{ projet.description }}</p>
          <p v-else class="text-muted-foreground">Ce projet n'a pas encore de présentation détaillée.</p>
        </Motion>

        <aside :class="FICHE.reperes">
          <!-- Le plan de Mapbox ne va pas sur le papier (style.css) : son cadre et son lien non plus -->
          <Motion v-if="entites.length" v-bind="aVoir(1)" class="overflow-hidden rounded-3xl border print:hidden">
            <div ref="cadreCarte" class="aspect-[4/3] bg-muted"><MiniCarte v-if="carteProche" :espace="espace" :entites="entites" :couleur="couleur" /></div>
            <RouterLink :to="retourCarte" class="flex items-center justify-between gap-2 border-t px-4 py-3 text-sm font-medium transition-colors hover:bg-foreground/[0.03]">
              Voir sur la carte des projets
              <Icone :icone="ArrowRight01Icon" class="size-4" />
            </RouterLink>
          </Motion>

          <Motion as="dl" v-bind="aVoir(2)" class="divide-y rounded-3xl border text-sm">
            <div class="flex items-center justify-between gap-3 px-4 py-3">
              <dt class="text-muted-foreground">Catégorie</dt>
              <dd class="flex items-center gap-2 font-medium"><span class="size-2 rounded-full" :style="{ backgroundColor: couleur }" aria-hidden="true" />{{ categorie?.nom || projet.categorie }}</dd>
            </div>
            <div v-if="misEnLigne" class="flex items-center justify-between gap-3 px-4 py-3">
              <dt class="flex items-center gap-1.5 text-muted-foreground"><Icone :icone="Calendar03Icon" class="size-3.5" />En ligne depuis</dt>
              <dd class="font-medium">{{ misEnLigne }}</dd>
            </div>
            <div v-if="resumeTrace(entites)" class="flex items-center justify-between gap-3 px-4 py-3">
              <dt class="flex items-center gap-1.5 text-muted-foreground"><Icone :icone="Route01Icon" class="size-3.5" />Sur la carte</dt>
              <dd class="font-medium">{{ resumeTrace(entites) }}</dd>
            </div>
          </Motion>

          <div v-if="projet.siteOfficiel">
            <Button as="a" :href="projet.siteOfficiel" target="_blank" rel="noopener noreferrer" variant="outline" size="lg" class="w-full">
              {{ projectLinkLabel(projet.siteOfficiel) }}<span class="sr-only"> ({{ NOUVEL_ONGLET }})</span>
              <Icone :icone="ArrowUpRight01Icon" data-icon="inline-end" />
            </Button>
            <!-- Sur le papier, on ne clique pas : l'adresse du lien s'imprime -->
            <p class="hidden pt-2 text-sm break-all print:block">{{ projet.siteOfficiel }}</p>
          </div>

          <section v-if="dossiers.length" class="rounded-3xl border p-2" aria-labelledby="titre-dossiers">
            <h2 id="titre-dossiers" class="px-2 pt-2 text-sm font-medium">Documents de concertation</h2>
            <p class="px-2 pb-1 text-xs text-muted-foreground print:hidden">Chaque document est un fichier PDF et s'ouvre dans un nouvel onglet.</p>
            <a
              v-for="d in dossiers"
              :key="d.id"
              :href="d.adresse"
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-3 rounded-2xl p-2 text-sm transition-colors hover:bg-foreground/[0.04]"
            >
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-foreground/[0.06]"><Icone :icone="File02Icon" class="size-4" /></span>
              <span class="min-w-0 flex-1">
                <span class="block truncate print:whitespace-normal">{{ d.titre }}<span class="sr-only"> (PDF, {{ NOUVEL_ONGLET }})</span></span>
                <span class="hidden text-xs break-all text-muted-foreground print:block">{{ d.adresse }}</span>
              </span>
              <Icone :icone="ArrowUpRight01Icon" class="size-4 shrink-0 text-muted-foreground print:hidden" />
            </a>
          </section>
        </aside>
      </div>

      <section v-if="voisins.length" class="border-t bg-foreground/[0.02]">
        <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Motion as="h2" v-bind="aVoir(0)" class="font-heading text-2xl font-semibold tracking-tight">Dans la même catégorie</Motion>
          <div class="mt-8 grid gap-6 sm:grid-cols-3">
            <Motion v-for="(v, i) in voisins" :key="v.id" v-bind="aVoir(i + 1)">
              <RouterLink :to="adresseFiche(route.params.ville, v)" class="group block">
              <div class="aspect-[4/3] overflow-hidden rounded-3xl bg-muted">
                <Photo v-if="v.couverture" :src="v.couverture" format="grande" loading="lazy" class="size-full object-cover transition-transform duration-700 ease-sortie group-hover:scale-[1.04]" />
                <IconeDonnee v-else :icone="categorie?.icone" :couleur="couleur" class="size-full rounded-none text-3xl" />
              </div>
              <p class="mt-3 text-[1.0625rem] leading-snug font-medium text-balance group-hover:underline group-hover:decoration-foreground/30 group-hover:underline-offset-4">{{ v.nom }}</p>
              </RouterLink>
            </Motion>
          </div>
        </div>
      </section>

      <footer class="border-t">
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:px-6">
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
            <RouterLink :to="retourCarte" class="font-medium text-foreground hover:underline hover:underline-offset-4">{{ espace.nom }} : la carte des projets</RouterLink>
            <a :href="`/ville/${espace.ville}`" class="hover:text-foreground hover:underline hover:underline-offset-4">Tous les projets en liste</a>
          </div>
          <a href="https://openprojets.com/?ref=fiche" target="_blank" rel="noopener" class="hover:text-foreground">Propulsé par Open Projets<span class="sr-only"> ({{ NOUVEL_ONGLET }})</span></a>
        </div>
      </footer>
    </main>
  </div>
</template>
