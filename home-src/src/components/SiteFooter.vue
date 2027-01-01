<template>
  <!-- Pied de page partagé par toutes les vues : il n'existe qu'ici. Les
       colonnes lisent les mêmes sources que le reste du site (data/modules.js,
       data/nav.js, data/siteUrls.js) : aucun lien n'est recopié à la main. -->
  <footer class="border-t border-line bg-white">
    <div class="conteneur pb-10 pt-16 sm:pt-20">
      <div class="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-12">
        <div class="col-span-2 lg:col-span-4">
          <LogoSvg :width="108" :height="42" />
          <p class="mt-6 max-w-[340px] text-pretty text-petit leading-relaxed text-ink-muted">
            La plateforme cartographique des collectivités. Vous activez les modules dont vous avez
            besoin, vos habitants consultent sans compte ni application.
          </p>
          <div class="mt-7 flex items-center gap-2">
            <a
              v-for="r in reseaux" :key="r.label"
              :href="r.url" target="_blank" rel="noopener"
              :aria-label="r.label" :title="r.label"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-muted transition-colors hover:border-black/20 hover:text-ink"
            >
              <Icone :icone="r.icon" class="h-4 w-4" />
            </a>
          </div>
          <!-- Le Trophée idealCO de Chantiers, sous la marque, sur toutes les pages -->
          <a :href="trophee.lien" target="_blank" rel="noopener" class="group mt-8 inline-flex items-center gap-4 rounded-2xl bg-ink py-4 pl-5 pr-6 transition-colors hover:bg-ink-hover">
            <img :src="`${base}${trophee.statuette}`" alt="" width="243" height="467" class="h-16 w-auto shrink-0" loading="lazy" />
            <span class="flex flex-col gap-0.5 leading-snug">
              <span class="flex items-center gap-1.5 text-petit font-medium text-white">
                {{ trophee.titre }}
                <Icone :icone="ArrowUpRight01Icon" class="h-3.5 w-3.5 text-white/50 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
              </span>
              <span class="text-legende text-white/60">{{ trophee.produit }}, {{ trophee.porteurCourt }}</span>
            </span>
          </a>
        </div>

        <div class="lg:col-span-3">
          <h2 class="titre-colonne">Les modules</h2>
          <ul class="space-y-2.5">
            <li v-for="m in modules" :key="m.key">
              <router-link :to="`/${m.key}`" class="lien-pied inline-flex items-center gap-2">
                <span class="h-1.5 w-1.5 rounded-full" :class="m.tone.socle" />
                {{ m.name }}
              </router-link>
            </li>
          </ul>
        </div>

        <div class="lg:col-span-2">
          <h2 class="titre-colonne">Open Projets</h2>
          <ul class="space-y-2.5">
            <li v-for="link in flatLinks" :key="link.label">
              <router-link :to="link.to" class="lien-pied">{{ link.label }}</router-link>
            </li>
            <li><router-link :to="CONTACT_URL" class="lien-pied">Nous écrire</router-link></li>
            <li><router-link to="/aide" class="lien-pied">Centre d'aide</router-link></li>
            <li><router-link to="/confidentialite" class="lien-pied">Confidentialité</router-link></li>
            <li><router-link to="/mentions-legales" class="lien-pied">Mentions légales</router-link></li>
          </ul>
        </div>

        <div class="col-span-2 lg:col-span-3">
          <h2 class="titre-colonne">Voir le produit</h2>
          <ul class="space-y-2.5">
            <li v-for="v in vitrines" :key="v.url">
              <a :href="v.url" target="_blank" rel="noopener" class="lien-pied group">
                <!-- La flèche reste collée au dernier mot : seule à la ligne, elle ne se lit plus -->
                {{ debut(v.label) }}<span class="whitespace-nowrap">{{ dernierMot(v.label) }}<Icone :icone="ArrowUpRight01Icon" class="ml-1 inline h-3.5 w-3.5 -translate-y-px opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-px" /></span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Les pages de comparaison n'ont pas d'autre porte d'entrée : une
           phrase, elles s'adressent à qui a déjà un outil. -->
      <p class="mt-14 text-petit text-ink-muted">
        Vous utilisez déjà
        <template v-for="(alt, i) in comparaisons" :key="alt.slug">
          <router-link
            :to="`/${alt.slug}`"
            :aria-label="`Ce qu'Open Projets ajoute à ${alt.nom}`"
            class="text-ink underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-ink"
          >{{ alt.nom }}</router-link>{{ i < comparaisons.length - 2 ? ', ' : i === comparaisons.length - 2 ? ' ou ' : '' }}
        </template>
        ? Lisez ce qu'Open Projets y ajoute.
      </p>

      <div class="mt-8 flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
          <!-- Les marques de confiance, côte à côte : le référencement UGAP, puis le soutien de Bpifrance -->
          <div class="flex shrink-0 items-center gap-5">
            <img :src="`${base}img/partners/ugap-editeur-reference.png`" alt="Éditeur référencé UGAP-SCC" width="720" height="265" class="h-8 w-auto" loading="lazy" />
            <img :src="`${base}img/partners/bpifrance.svg`" alt="Avec le soutien de Bpifrance" title="Avec le soutien de Bpifrance" width="77" height="22" class="h-5 w-auto" loading="lazy" />
          </div>
          <p class="text-legende leading-snug text-ink-muted">
            © {{ year }} Open Projets, édité par VAZY,<br class="sm:hidden" />
            société à mission inscrite au RCS de Lyon.
          </p>
        </div>
        <p class="text-legende text-ink-muted">Conçu et développé à Villeurbanne.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ArrowUpRight01Icon, GithubIcon, Linkedin01Icon } from '@hugeicons/core-free-icons'
import LogoSvg from '@/components/LogoSvg.vue'
import { modules, CHANTIERS_URL, ARRETE_URL } from '../data/modules.js'
import { flatLinks, CONTACT_URL } from '../data/nav.js'
import { DEMO_KIOSK_URL, MAP_LYON_URL } from '@/data/siteUrls.js'
import { alternatives } from '@/data/alternatives.js'
import { TROPHEE_IDEALCO as trophee } from '@/data/distinctions.js'

const base = import.meta.env.BASE_URL
const year = new Date().getFullYear()

/* Les deux comptes qui existent réellement. On n'affiche pas une icône vers un
 * réseau où nous ne publions rien : un lien mort dans un pied de page se voit. */
const reseaux = [
  { label: 'Open Projets sur LinkedIn', icon: Linkedin01Icon, url: 'https://www.linkedin.com/company/vazyapp/posts/?feedView=all' },
  { label: 'Le code source sur GitHub', icon: GithubIcon, url: 'https://github.com/solal3105/grandsprojets' },
]

/* Les outils auxquels une page du site compare Open Projets, dans l'ordre du
 * catalogue data/alternatives.js. */
const comparaisons = Object.values(alternatives).map((alt) => ({ slug: alt.slug, nom: alt.nom }))

const vitrines = [
  { label: 'La démonstration Métropole de Lyon', url: MAP_LYON_URL },
  { label: 'La carte de ma commune', url: DEMO_KIOSK_URL },
  { label: 'Open Projets Chantiers', url: CHANTIERS_URL },
  { label: 'Générer un arrêté de voirie, sans compte', url: ARRETE_URL },
]

const debut = (texte) => texte.slice(0, texte.lastIndexOf(' ') + 1)
const dernierMot = (texte) => texte.slice(texte.lastIndexOf(' ') + 1)
</script>

<style scoped>
@reference "@/style.css";
.titre-colonne { @apply mb-4 text-legende font-medium text-ink; }
.lien-pied { @apply text-petit text-ink-muted transition-colors duration-200 hover:text-ink; }
</style>
