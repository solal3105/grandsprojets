<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { computed, ref } from 'vue'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'
import BoutonTheme from '@/components/BoutonTheme.vue'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import CarteVilles from '@/components/ville/CarteVilles.vue'
import ChampRecherche from '@/components/ville/ChampRecherche.vue'
import { useSansAnimation } from '@/composables/ecran.js'
import { useEnTeteCollant } from '@/composables/en-tete-collant.js'
import { useEntree } from '@/composables/entree.js'
import { mesurer } from '@/lib/mesure.js'
import { lienSur } from '@admin/securite.js'
import { comparable, initialesNom } from '@admin/texte.js'
import { pluriel } from '@admin/nombres.js'
import { GENERATED_SPACE_DEFINITION, isGeneratedSpace, spaceKind } from '@projet-seo'

/* Toutes les villes (/ville/) : la liste rangée par région, et à côté les
 * mêmes villes sur la carte de France. Chercher ou choisir une région filtre
 * les deux. La liste vient de l'edge function ville-hub (#vh-villes), qui la
 * range une fois pour tous les visiteurs ; elle a aussi écrit le contenu
 * pour les robots. La page ne compte ni les villes ni les projets du site. */
const entree = useEntree()
const sansAnimation = useSansAnimation()

function lireRegions() {
  try {
    const regions = JSON.parse(document.getElementById('vh-villes')?.textContent || '[]')
    return regions.map((r) => ({
      ...r,
      villes: r.villes.map((v) => ({
        ...v,
        logo: lienSur(v.logo),
        cle: comparable(`${v.label} ${v.departement}`),
        // Une carte d'essai ou l'espace de démonstration se dit dans la liste, pas seulement une fois ouvert
        precision: [v.departement, spaceKind(v.slug)].filter(Boolean).join(' · '),
      })),
    }))
  } catch {
    return []
  }
}
const regions = lireRegions()
const toutes = regions.flatMap((r) => r.villes)
const essais = toutes.some((v) => isGeneratedSpace(v.slug))

const recherche = ref('')
const region = ref('')
const correspond = (v) => v.cle.includes(comparable(recherche.value))
const regionsMontrees = computed(() => regions
  .filter((r) => !region.value || r.code === region.value)
  .map((r) => ({ ...r, villes: r.villes.filter(correspond) }))
  .filter((r) => r.villes.length))
// La région choisie peut cacher la ville cherchée : celles des autres régions
const ailleurs = computed(() => (region.value && !regionsMontrees.value.length ? toutes.filter(correspond).length : 0))
const filtre = computed(() => Boolean(recherche.value.trim() || region.value))
const montrees = computed(() => (filtre.value ? regionsMontrees.value.flatMap((r) => r.villes.map((v) => v.slug)) : null))

const enTeteListe = ref()
const collant = useEnTeteCollant(enTeteListe)
// Ce que montre la liste, dit au lecteur d'écran à chaque recherche ou région choisie (la page
// n'affiche pas ce compte) ; l'encart qui suit, visible, dit quoi faire quand rien ne correspond
const annonce = computed(() => {
  if (!filtre.value) return ''
  const n = montrees.value.length
  if (n) return `${pluriel(n, 'ville', 'villes')} dans la liste.`
  return ailleurs.value ? 'Aucune ville de la région choisie ne correspond. D\'autres régions en ont.' : 'Aucune ville ne correspond à votre recherche.'
})

const survolee = ref(null)
const liste = ref()
// Entrée dans la recherche mène à la première ville trouvée, sans repasser par les régions
const allerALaPremiere = () => liste.value?.querySelector('section a')?.focus()
function ouvrir(slug, depuis) {
  mesurer('city_index_clicked', { depuis })
  window.location.assign(`/ville/${encodeURIComponent(slug)}`)
}
const demo = computed(() => `/demo/${recherche.value.trim() ? `?q=${encodeURIComponent(recherche.value.trim())}` : ''}`)

const PUCE = 'relative h-8 shrink-0 rounded-full px-3.5 text-[0.8125rem] aria-pressed:bg-transparent data-[state=on]:bg-transparent'
// Les premières villes entrent en cascade, les suivantes sans attendre
const entreeLigne = (i) => (i < 16 ? entree(i * 0.5 + 4) : {})
</script>

<template>
  <div
    class="grid min-h-dvh grid-cols-[minmax(0,1fr)] [grid-template-areas:'tete'_'carte'_'liste'] lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:[grid-template-areas:'tete_carte'_'liste_carte'] xl:grid-cols-[minmax(0,40rem)_minmax(0,1fr)]"
  >
    <header class="px-5 pt-4 sm:px-8 lg:px-10 lg:pt-6 [grid-area:tete]">
      <div class="flex items-center justify-between">
        <Marque />
        <BoutonTheme class="size-10 hover:bg-muted" />
      </div>
      <div class="pt-10 pb-6 lg:pt-16">
        <Motion v-bind="entree(0)" as="h1" class="font-heading text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          Les projets urbains, ville par ville
        </Motion>
        <Motion v-bind="entree(1)" as="p" class="mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed text-pretty text-muted-foreground">
          Choisissez une ville pour voir ses projets, leur avancement et leur place sur la carte.
          <template v-if="essais">{{ GENERATED_SPACE_DEFINITION }}</template>
        </Motion>
      </div>
    </header>

    <div class="px-5 sm:px-8 lg:sticky lg:top-0 lg:h-dvh lg:self-start lg:p-3 lg:pl-0 [grid-area:carte]">
      <div class="relative h-60 overflow-hidden rounded-3xl bg-muted sm:h-80 lg:h-full lg:rounded-[28px]">
        <CarteVilles
          v-if="toutes.length"
          :villes="toutes"
          :montrees="montrees"
          :survolee="survolee"
          @survol="survolee = $event"
          @ouvrir="ouvrir($event, 'carte')"
        />
      </div>
    </div>

    <main ref="liste" class="px-5 pb-16 sm:px-8 lg:px-10 [grid-area:liste]">
      <div ref="enTeteListe" class="top-0 z-10 -mx-5 space-y-3 bg-background/85 px-5 pt-4 pb-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10" :class="collant && 'sticky'">
        <ChampRecherche v-model="recherche" libelle="Chercher une ville" exemple="Chercher une ville ou un département" @valider="allerALaPremiere" />
        <!-- Un seul arrêt de Tab, les flèches passent d'une région à l'autre ; avec
             une souris, la barre de défilement dit que la liste continue -->
        <ToggleGroup
          v-if="regions.length > 1"
          type="single"
          :spacing="1"
          :model-value="region"
          aria-label="Régions"
          class="-mx-5 w-auto overflow-x-auto px-5 pb-1 [scrollbar-width:thin] pointer-coarse:defilement-x sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10"
          @update:model-value="(code) => { if (code != null) region = code }"
        >
          <ToggleGroupItem
            v-for="r in [{ code: '', nom: 'Toutes les régions' }, ...regions]"
            :key="r.code"
            :value="r.code"
            :class="[PUCE, region === r.code ? 'text-background hover:bg-transparent hover:text-background forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[CanvasText]' : 'text-foreground/75 hover:bg-foreground/[0.06] hover:text-foreground']"
          >
            <Motion
              v-if="region === r.code"
              layout-id="region-choisie"
              class="absolute inset-0 rounded-full bg-foreground forced-colors:bg-[Highlight]"
              :transition="sansAnimation ? { duration: 0 } : { type: 'spring', bounce: 0.2, duration: 0.5 }"
            />
            <span class="relative">{{ r.nom }}</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <p class="sr-only" role="status">{{ annonce }}</p>

      <p v-if="!toutes.length" class="mt-6 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
        La liste des villes ne se charge pas pour le moment. Rechargez la page dans un instant.
      </p>

      <AnimatePresence>
        <Motion v-if="toutes.length && !regionsMontrees.length && ailleurs" key="ailleurs" v-bind="entree(0)" class="mt-6 rounded-3xl bg-muted/50 p-6">
          <p class="font-medium">Aucune ville de la région choisie ne s'appelle « {{ recherche.trim() }} ».</p>
          <p class="mt-1 text-sm leading-relaxed text-muted-foreground">
            {{ ailleurs > 1 ? `${ailleurs} villes d'autres régions correspondent à votre recherche.` : 'Une ville d\'une autre région correspond à votre recherche.' }}
          </p>
          <Button class="mt-4" @click="region = ''">Chercher dans toutes les régions</Button>
        </Motion>
        <Motion v-else-if="toutes.length && !regionsMontrees.length" key="vide" v-bind="entree(0)" class="mt-6 rounded-3xl bg-muted/50 p-6">
          <p class="font-medium">Aucune ville de la liste ne s'appelle « {{ recherche.trim() }} ».</p>
          <p class="mt-1 text-sm leading-relaxed text-muted-foreground">
            Nous pouvons construire sa carte à partir du site de la commune et de la presse locale. Ou corrigez l'orthographe et cherchez à nouveau.
          </p>
          <Button as="a" :href="demo" class="mt-4">Construire la carte de cette commune</Button>
        </Motion>
      </AnimatePresence>

      <section v-for="r in regionsMontrees" :key="r.code" class="mt-6" :aria-labelledby="`region-${r.code}`">
        <h2 :id="`region-${r.code}`" class="px-0.5 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">{{ r.nom }}</h2>
        <ul class="mt-2 -mx-2">
          <Motion v-for="(v, i) in r.villes" :key="v.slug" as="li" v-bind="entreeLigne(i)">
            <a
              :href="`/ville/${encodeURIComponent(v.slug)}`"
              class="group flex items-center gap-3.5 rounded-2xl p-2 transition-colors hover:bg-foreground/[0.045] focus-visible:bg-foreground/[0.045] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
              :class="survolee === v.slug && 'bg-foreground/[0.045]'"
              @mouseenter="survolee = v.slug"
              @mouseleave="survolee = null"
              @focus="survolee = v.slug"
              @blur="survolee = null"
              @click="mesurer('city_index_clicked', { depuis: 'liste' })"
            >
              <span class="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-black/[0.06]">
                <img v-if="v.logo" :src="v.logo" alt="" loading="lazy" decoding="async" class="max-h-full max-w-full object-contain" />
                <span v-else class="text-xs font-semibold text-neutral-500" aria-hidden="true">{{ initialesNom(v.label) }}</span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate font-medium">{{ v.label }}</span>
                <span v-if="v.precision" class="block truncate text-xs text-muted-foreground">{{ v.precision }}</span>
              </span>
              <span class="shrink-0 text-sm text-muted-foreground tabular-nums">{{ pluriel(v.count, 'projet', 'projets') }}</span>
              <Icone :icone="ArrowRight01Icon" class="size-4 shrink-0 text-muted-foreground opacity-0 transition-[opacity,translate] duration-300 ease-sortie group-hover:translate-x-0.5 group-hover:opacity-100" />
            </a>
          </Motion>
        </ul>
      </section>

      <footer class="mt-14 space-y-3 border-t pt-6 text-sm leading-relaxed text-pretty text-muted-foreground">
        <p>
          Votre commune n'est pas dans cette liste ? Nous construisons sa carte à partir de son site et de la presse locale.
          <a href="/demo/" class="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">Construire la carte de ma commune</a>
        </p>
        <p>
          Vous représentez une collectivité ?
          <a href="/" class="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">Découvrir Open Projets</a>
        </p>
      </footer>
    </main>
  </div>
</template>
