<template>
  <section id="achat-public" class="py-24 sm:py-32">
    <div class="conteneur">
      <BlurReveal class="max-w-[820px]" :delay="0.08">
        <p class="chapeau">Achat public et garanties</p>
        <h2 class="titre-section mt-4">
          Ce que vous vérifiez avant de signer.
          <span class="titre-suite">Votre service des marchés, votre DPO et votre DSI ont leur réponse.</span>
        </h2>
      </BlurReveal>

      <div class="mt-14 grid gap-4 sm:mt-16 lg:grid-cols-[1.1fr_1fr]">
        <!-- L'UGAP d'abord : c'est la question qui décide du calendrier -->
        <div class="relative overflow-hidden rounded-[22px] bg-ink p-8 text-white sm:p-10">
          <img :src="`${base}img/partners/ugap-editeur-reference-blanc.png`" alt="Éditeur référencé UGAP-SCC" width="720" height="265" class="h-14 w-auto" loading="lazy" />
          <h3 class="mt-10 font-heading text-[26px] font-medium leading-[1.15] tracking-[-0.02em] sm:text-[30px]">
            Commandez Open Projets à l'UGAP, sans appel d'offres
          </h3>
          <p class="mt-4 max-w-[480px] text-[15px] leading-relaxed text-white/60">
            L'UGAP est la centrale d'achat public de l'État. Son catalogue a déjà été attribué par
            appel d'offres : en passant par elle, votre collectivité achète sans organiser sa propre
            consultation, quel que soit le montant.
          </p>
          <ul class="mt-8 space-y-3">
            <li v-for="a in avantagesUgap" :key="a" class="flex items-start gap-3 text-[15px] text-white/85">
              <Check class="mt-1 h-4 w-4 shrink-0 text-white/50" />
              {{ a }}
            </li>
          </ul>
          <div class="mt-10 flex flex-col gap-3 sm:flex-row">
            <Bouton :href="UGAP_FICHE_URL" variante="clair">Demander un devis à l'UGAP</Bouton>
            <Bouton to="/tarification" variante="sombre" fleche>Estimer le prix</Bouton>
          </div>
        </div>

        <ul class="grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-2">
          <li v-for="(g, i) in garanties" :key="g.titre" class="flex flex-col bg-white p-7">
            <component :is="icones[i]" class="h-5 w-5 text-ink" />
            <h3 class="mt-6 font-heading text-[16px] font-medium leading-snug tracking-[-0.01em] text-ink">{{ g.titre }}</h3>
            <p class="mt-2 text-[14px] leading-relaxed text-ink-muted">{{ g.texte }}</p>
          </li>
        </ul>
      </div>

      <div class="mt-20 grid gap-10 lg:grid-cols-[320px_1fr] lg:gap-20">
        <div>
          <h3 class="titre-bloc">Les questions qu'on nous pose</h3>
          <p class="texte mt-4">
            Une autre question ?
            <router-link :to="CONTACT_ANCRE" class="font-medium text-ink underline decoration-black/20 underline-offset-4 hover:decoration-ink">Écrivez-nous</router-link>,
            ceux qui vous répondent écrivent le logiciel.
          </p>
        </div>
        <Accordeon :questions="questions" />
      </div>
    </div>
  </section>
</template>

<script setup>
import { Check, Code2, Database, Landmark, ShieldCheck } from 'lucide-vue-next'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import Accordeon from '@/components/ui/Accordeon.vue'
import Bouton from '@/components/ui/Bouton.vue'
import { garanties, questions } from '../data/vitrine.js'
import { CONTACT_ANCRE } from '../data/nav.js'
import { UGAP_FICHE_URL } from '@/data/siteUrls.js'

const base = import.meta.env.BASE_URL
const icones = [ShieldCheck, Database, Code2, Landmark]

// Ce que le droit garantit à l'acheteur qui passe par l'UGAP (voir la page
// Tarification, qui le détaille)
const avantagesUgap = [
  "Pas d'appel d'offres à lancer ni d'offres à comparer.",
  "L'UGAP a mené la procédure et en assume la responsabilité.",
  'Votre service des marchés passe directement commande.',
]
</script>
