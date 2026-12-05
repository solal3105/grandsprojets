<template>
  <div>
    <!-- La page des candidats aux appels d'offres : la grille de /tarification,
         avec le montant du marché à la place des habitants (data/tarification.mjs,
         estimerMarche). Hors du menu, du plan du site et des moteurs : son
         adresse est donnée par nos partenaires. -->
    <section class="relative overflow-hidden pt-28 pb-14 sm:pt-36">
      <FondTrame class="inset-x-0 top-0 h-[620px]" />
      <div class="conteneur relative">
        <div class="mx-auto max-w-[860px] text-center">
          <h1 class="titre-page">
            Chiffrez Open Projets
            <span class="titre-suite">dans votre réponse à un appel d'offres.</span>
          </h1>
          <p class="texte-intro mx-auto mt-7 max-w-[640px]">
            Le prix suit le montant du marché auquel vous répondez, avec la même grille que celle
            des collectivités. Vous ne payez que si vous remportez le marché. Les montants sont hors taxes.
          </p>
        </div>
      </div>
    </section>

    <section class="pb-20 sm:pb-28 bg-white">
      <div class="conteneur">
        <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] gap-6 lg:gap-10 items-start">

          <div class="flex flex-col gap-6">

            <EtapeTarif :numero="1" titre="Le montant du marché">
              <template #texte>
                Le montant estimé hors taxes, tel qu'il figure dans l'avis de marché ou le règlement de la consultation.
              </template>

              <div class="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <label for="marche-montant" class="sr-only">Montant estimé du marché, en euros hors taxes</label>
                <input
                  id="marche-montant"
                  v-model="montantSaisi"
                  type="text"
                  inputmode="numeric"
                  :style="{ width: largeurMontant }"
                  class="bg-transparent font-heading font-semibold text-4xl sm:text-5xl tracking-tight text-ink tabular-nums outline-hidden border-b-2 border-transparent focus:border-ink transition-colors"
                  @blur="saisirMontant()"
                  @keydown.enter.prevent="saisirMontant(); $event.target.blur()"
                />
                <span class="text-ink-soft text-lg">€ HT</span>
              </div>

              <CurseurTarif
                id="marche-curseur"
                libelle="Montant du marché, au curseur"
                :part="curseur"
                :min="euros(MARCHE.min)"
                :max="euros(MARCHE.max)"
                @deplacer="(p) => montant = curseurVersMarche(p)"
              />
            </EtapeTarif>

            <EtapeTarif :numero="2" titre="Les modules que vous proposez">
              <template #texte>
                Chaque module a son prix. Dès le deuxième, le plus cher d'entre eux baisse de 10 %
                par module ajouté.
              </template>

              <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ChoixModule
                  v-for="m in offre" :key="m.key"
                  :module="m"
                  :retenu="retenus.includes(m.key)"
                  :prix="prixModule(m.key)"
                  :remise="remiseSur(m.key)"
                  @basculer="basculer"
                />
              </div>
            </EtapeTarif>

            <EtapeTarif :numero="3" titre="La durée du marché">
              <template #texte>
                Un marché plus long baisse l'abonnement chaque année, pendant toute sa durée.
              </template>
              <ChoixDuree v-model="annees" libelle="Durée du marché" />
            </EtapeTarif>

            <EtapeTarif :numero="4" titre="La formation">
              <template #texte>
                Une journée de formation est comprise. Si le marché en demande davantage, chaque journée
                en plus est facturée {{ euros(FORMATION.prixJour) }} HT.
              </template>

              <div class="mt-6 flex flex-wrap items-center gap-4">
                <div class="inline-flex items-center rounded-full border border-line bg-paper p-1">
                  <button
                    id="marche-formation-moins"
                    type="button"
                    class="w-10 h-10 rounded-full flex items-center justify-center text-ink hover:bg-white transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                    :disabled="joursFormation <= 0"
                    aria-label="Une journée de formation en moins"
                    @click="joursFormation = bornerJours(joursFormation - 1)"
                  >
                    <Icone :icone="MinusSignIcon" class="w-4 h-4" />
                  </button>
                  <span id="marche-formation-jours" class="min-w-[3ch] text-center font-heading font-semibold text-xl text-ink tabular-nums" aria-live="polite">{{ joursFormation }}</span>
                  <button
                    id="marche-formation-plus"
                    type="button"
                    class="w-10 h-10 rounded-full flex items-center justify-center text-ink hover:bg-white transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                    :disabled="joursFormation >= FORMATION.max"
                    aria-label="Une journée de formation en plus"
                    @click="joursFormation = bornerJours(joursFormation + 1)"
                  >
                    <Icone :icone="Add01Icon" class="w-4 h-4" />
                  </button>
                </div>
                <span class="text-sm text-ink-soft">
                  {{ joursFormation === 0 ? 'Aucune journée en plus' : `${joursFormation} ${joursFormation > 1 ? 'journées' : 'journée'} en plus, ${euros(estimation.formation.montant)} HT` }}
                </span>
              </div>
            </EtapeTarif>
          </div>

          <!-- Le résultat, qui suit le défilement -->
          <aside class="lg:sticky lg:top-24">
            <div class="rounded-[22px] bg-ink text-white p-6 sm:p-8 shadow-card">
              <span class="text-xs font-semibold text-white/70">Le prix à porter dans votre offre</span>

              <p class="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span id="marche-total" class="font-heading font-semibold leading-none tracking-tight tabular-nums text-5xl sm:text-[56px]">{{ euros(totalAnime) }}</span>
                <span class="text-white/60 text-sm">HT</span>
              </p>
              <p class="mt-2 text-sm text-white/60">
                <template v-if="retenus.length">
                  Sur {{ annees }} {{ annees > 1 ? 'ans' : 'an' }}, mise en service et formation comprises, soit
                  {{ partDuMarche }} d'un marché de {{ euros(montant) }}.
                </template>
                <template v-else>Choisissez au moins un module.</template>
              </p>

              <!-- Le détail : chaque module, puis les remises, puis le prix -->
              <dl class="mt-7 border-t border-white/10 text-sm">
                <div v-for="l in estimation.lignes" :key="l.cle" class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">{{ moduleByKey[l.cle]?.name }}</dt>
                  <dd class="tabular-nums whitespace-nowrap">{{ euros(l.prix) }} / mois</dd>
                </div>
                <div v-if="estimation.remiseModules.montant > 0" class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">Plusieurs modules, -{{ pourcent(estimation.remiseModules.taux) }} sur {{ moduleByKey[estimation.remiseModules.module]?.short }}</dt>
                  <dd class="tabular-nums whitespace-nowrap text-success">-{{ euros(estimation.remiseModules.montant) }} / mois</dd>
                </div>
                <div v-if="estimation.remiseEngagement.montant > 0" class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">Marché de {{ annees }} ans, -{{ pourcent(estimation.remiseEngagement.taux) }}</dt>
                  <dd class="tabular-nums whitespace-nowrap text-success">-{{ euros(estimation.remiseEngagement.montant) }} / mois</dd>
                </div>
                <div class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10 font-semibold">
                  <dt>Abonnement mensuel</dt>
                  <dd id="marche-mensuel" class="tabular-nums whitespace-nowrap">{{ euros(estimation.mensuel) }}</dd>
                </div>
                <div class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">Mise en service, une fois</dt>
                  <dd id="marche-setup" class="tabular-nums whitespace-nowrap">{{ euros(estimation.setup) }}</dd>
                </div>
                <div class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">Une journée de formation</dt>
                  <dd class="whitespace-nowrap text-success">Comprise</dd>
                </div>
                <div v-if="estimation.formation.jours > 0" class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">{{ estimation.formation.jours }} {{ estimation.formation.jours > 1 ? 'journées' : 'journée' }} de formation en plus, à {{ euros(FORMATION.prixJour) }}</dt>
                  <dd id="marche-formation" class="tabular-nums whitespace-nowrap">{{ euros(estimation.formation.montant) }}</dd>
                </div>
              </dl>

              <p class="mt-6 flex items-start gap-2.5 rounded-2xl bg-white/5 p-3.5 text-sm leading-relaxed text-white/70">
                <Icone :icone="SecurityCheckIcon" class="w-4 h-4 mt-0.5 shrink-0" />
                Ce montant n'est dû que si vous remportez le marché. Pendant la consultation, l'espace de
                démonstration et le texte pour votre mémoire technique sont gratuits.
              </p>

              <router-link
                :to="{ hash: '#contact' }"
                class="mt-6 w-full inline-flex items-center justify-center gap-2.5 bg-white text-ink text-[15px] font-medium px-6 py-3.5 rounded-full hover:bg-white/90 transition-colors"
              >
                Préparer une offre avec nous
                <Icone :icone="ArrowRight02Icon" class="w-4 h-4" />
              </router-link>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- Ce qui se passe avant, pendant et après le marché -->
    <section class="py-20 sm:py-28 bg-paper">
      <div class="conteneur">
        <h2 class="titre-section max-w-[760px]">
          Ce que vous engagez,
          <span class="titre-suite">de la réponse à la fin du marché.</span>
        </h2>
        <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div v-for="e in ETAPES" :key="e.titre" class="rounded-[22px] bg-white border border-line p-6 sm:p-7">
            <span class="w-10 h-10 rounded-xl bg-paper flex items-center justify-center"><Icone :icone="e.icon" class="w-[18px] h-[18px] text-ink" /></span>
            <h3 class="mt-5 font-heading font-semibold text-lg text-ink leading-tight">{{ e.titre }}</h3>
            <p class="mt-3 text-sm text-ink-soft leading-relaxed">{{ e.texte }}</p>
          </div>
        </div>
      </div>
    </section>

    <ContactBlock
      referrer="appel-offres"
      titre="Nous préparons votre offre avec vous"
      texte="Dites-nous à quel marché vous répondez et quand l'offre doit partir. Nous vous rappelons pour préparer l'espace de démonstration et le texte de votre mémoire technique."
      email-placeholder="email@entreprise.fr"
      org-placeholder="Nom de votre entreprise"
    />
  </div>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Add01Icon, ArrowRight02Icon, File01Icon, HardHatIcon, Key01Icon, MinusSignIcon, SecurityCheckIcon } from '@hugeicons/core-free-icons'
import FondTrame from '@/components/FondTrame.vue'
import ContactBlock from '../components/ContactBlock.vue'
import EtapeTarif from '../components/tarif/EtapeTarif.vue'
import CurseurTarif from '../components/tarif/CurseurTarif.vue'
import ChoixModule from '../components/tarif/ChoixModule.vue'
import ChoixDuree from '../components/tarif/ChoixDuree.vue'
import { modules, moduleByKey } from '../data/modules.js'
import {
  ENGAGEMENTS, MARCHE, POIDS, FORMATION,
  estimerMarche, bornerJours, prixUnitaire, poidsDe, populationEquivalente, curseurVersMarche, marcheVersCurseur, bornerMarche,
  euros, nombre, pourcent,
} from '../data/tarification.mjs'
import { useChiffreAnime } from '../composables/useChiffreAnime.js'

const route = useRoute()
const router = useRouter()

const ETAPES = [
  {
    icon: File01Icon,
    titre: 'Pendant la consultation',
    texte: "Nous préparons gratuitement un espace de démonstration aux couleurs du maître d'ouvrage et un texte pour votre mémoire technique. Si vous ne remportez pas le marché, vous ne devez rien.",
  },
  {
    icon: HardHatIcon,
    titre: 'Pendant le marché',
    texte: "La mise en service est facturée à la notification, puis l'abonnement chaque trimestre. Vos équipes, le maître d'ouvrage et vos sous-traitants y ont accès sans limite de comptes.",
  },
  {
    icon: Key01Icon,
    titre: 'À la fin du marché',
    texte: "Le maître d'ouvrage peut garder l'espace avec l'abonnement collectivité, sans nouvelle mise en service. Sinon, ses données lui sont remises au format GeoJSON.",
  },
]

/* Les modules de la grille, sauf Chantiers : il est payé par le gestionnaire
 * des routes, et l'entreprise y dépose gratuitement */
const offre = modules.filter((m) => POIDS[m.key] != null)

/* L'état vient de l'adresse quand elle en porte un : un chiffrage se partage
 * en copiant le lien */
const q = route.query
const clesInitiales = String(q.modules || '').split(',').filter((k) => POIDS[k] != null)
const anneesInitiales = Number(q.annees)
const montant = ref(q.montant ? bornerMarche(q.montant) : MARCHE.defaut)
const retenus = ref(clesInitiales.length ? clesInitiales : ['carte', 'travaux'])
const annees = ref(ENGAGEMENTS.some((e) => e.annees === anneesInitiales) ? anneesInitiales : 2)
const joursFormation = ref(bornerJours(q.formation))

const curseur = computed(() => marcheVersCurseur(montant.value))

/* Ce que montre le champ : le montant formaté, ou ce que le visiteur tape */
const montantSaisi = ref(nombre(montant.value))
watch(montant, (m) => { montantSaisi.value = nombre(m) })

/* La largeur du champ suit le nombre tapé, pour que « € HT » le suive sans
 * vide : les espaces fines entre les milliers sont plus étroites qu'un chiffre */
const largeurMontant = computed(() => {
  const chiffres = String(montantSaisi.value).replace(/[^\d]/g, '').length
  return `${Math.max(2, chiffres) + Math.floor((chiffres - 1) / 3) * 0.3 + 0.5}ch`
})

function saisirMontant() {
  const n = Number(String(montantSaisi.value).replace(/[^\d]/g, ''))
  if (n) montant.value = bornerMarche(n)
  montantSaisi.value = nombre(montant.value)
}

function basculer(cle) {
  retenus.value = retenus.value.includes(cle)
    ? retenus.value.filter((k) => k !== cle)
    : offre.filter((m) => m.key === cle || retenus.value.includes(m.key)).map((m) => m.key)
}

const estimation = computed(() => estimerMarche({ montant: montant.value, modules: retenus.value, annees: annees.value, joursFormation: joursFormation.value }))
// Le taux de la remise multi-modules sur ce module, nul s'il ne la porte pas
const remiseSur = (cle) => (estimation.value.remiseModules.module === cle ? estimation.value.remiseModules.taux : 0)
const prixModule = (cle) => prixUnitaire(populationEquivalente(montant.value)) * poidsDe(cle)

const total = computed(() => estimation.value.total)
const totalAnime = useChiffreAnime(total)
const partDuMarche = computed(() => {
  const p = (total.value / montant.value) * 100
  return `${p.toLocaleString('fr-FR', { maximumFractionDigits: p < 1 ? 2 : 1 })} %`
})

/* L'adresse suit les réglages, sans empiler d'historique */
watch([montant, retenus, annees, joursFormation], () => {
  const query = { montant: String(montant.value), modules: retenus.value.join(','), annees: String(annees.value) }
  if (joursFormation.value) query.formation = String(joursFormation.value)
  router.replace({ query, hash: route.hash })
}, { immediate: true })

/* Le chiffrage réglé, mesuré une fois le visiteur arrêté (docs/analytics.md) */
let mesure = null
watch([montant, retenus, annees, joursFormation], () => {
  clearTimeout(mesure)
  mesure = setTimeout(() => window.OPAnalytics?.capture?.('pricing_tender_settings_changed', {
    tender_amount: montant.value,
    modules: retenus.value,
    years: annees.value,
    extra_training_days: joursFormation.value,
    total_price: Math.round(total.value),
  }), 1500)
}, { deep: true })
</script>
