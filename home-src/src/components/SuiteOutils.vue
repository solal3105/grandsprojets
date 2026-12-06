<template>
  <!-- Fin de guide : ce que le texte vient de decrire, puis ce qu'est
       reellement l'outil. Une carte embarquee a cet endroit ne disait rien du
       reste de la suite, et le visiteur repartait en croyant qu'Open Projets
       se limitait a une carte. -->
  <section class="border-t border-line bg-paper py-24 sm:py-28">
    <div class="conteneur">
      <div class="max-w-[760px]">
        <h2 class="titre-section">
          {{ heading }}
        </h2>
        <p class="texte-intro mt-6">
          {{ intro }}
        </p>

        <ul class="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3.5">
          <li v-for="(point, i) in points" :key="i" class="flex items-start gap-3">
            <Icone :icone="Tick02Icon" class="w-4 h-4 shrink-0 mt-1 text-ink" />
            <span class="text-corps text-ink-soft leading-relaxed">{{ point }}</span>
          </li>
        </ul>
      </div>

      <!-- La suite elle-meme : les cinq modules, lus dans la meme source que
           l'accueil et le menu, jamais recopies. -->
      <div class="mt-14 sm:mt-16 pt-12 border-t border-line">
        <div class="max-w-[760px]">
          <h3 class="titre-bloc">
            Open Projets, {{ compteEnLettres.toLowerCase() }} modules sur une seule carte
          </h3>
          <p class="texte mt-4">
            Vous n'activez que ceux qui vous servent, et vous en ajoutez un plus tard sans rien
            refaire. Vos habitants consultent sans compte ni application.
          </p>
        </div>

        <div class="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <router-link
            v-for="m in modules" :key="m.key"
            :to="`/${m.key}`"
            class="group flex flex-col rounded-[20px] border border-line bg-white p-6 transition-colors hover:border-black/15"
          >
            <span class="w-10 h-10 rounded-xl flex items-center justify-center mb-5" :class="m.tone.bg">
              <Icone :icone="m.icon" class="w-4 h-4" :class="m.tone.text" />
            </span>
            <span class="font-heading font-semibold text-accroche tracking-tight text-ink">
              {{ m.name }}
            </span>
            <span class="mt-2.5 flex-1 text-sm text-ink-soft leading-relaxed">{{ m.tagline }}</span>
            <span class="mt-5 inline-flex items-center gap-1.5 text-legende font-medium" :class="m.tone.text">
              Voir le module
              <Icone :icone="ArrowRight02Icon" class="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </router-link>

          <!-- La sixieme tuile ferme la grille et ramene a l'essai. -->
          <router-link
            to="/#essayer"
            class="group flex flex-col justify-between rounded-[20px] bg-ink p-6 transition-colors hover:bg-ink/90"
          >
            <span class="font-heading font-semibold text-accroche leading-snug tracking-tight text-white">
              Voyez ce que ça donne sur votre commune
            </span>
            <span class="mt-5 inline-flex items-center gap-1.5 text-legende font-medium text-white">
              Générer ma carte
              <Icone :icone="ArrowRight02Icon" class="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </router-link>
        </div>

        <p class="mt-10 text-xs text-ink-muted leading-relaxed max-w-[760px]">
          Transparence : ce guide est édité par l'équipe d'Open Projets (VAZY, Lyon).
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ArrowRight02Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { modules, compteEnLettres } from '../data/modules.js'

defineProps({
  heading: { type: String, default: 'À quoi ça ressemble, une fois en place' },
  intro: {
    type: String,
    default: "Open Projets est la carte des projets et des travaux d'une collectivité : chaque projet a sa fiche publique, aux couleurs de la commune, consultable sans rien installer.",
  },
  points: {
    type: Array,
    default: () => [
      'Une fiche par projet : photos, calendrier, statut mis à jour en deux clics',
      'Carte à vos couleurs, intégrable dans le site de la commune',
      'Accessible par lien ou par QR code, sans application',
      'Administration tenue par un agent, sans compétence technique',
    ],
  },
})
</script>
