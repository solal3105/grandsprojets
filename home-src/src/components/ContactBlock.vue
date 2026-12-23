<template>
  <!-- Le formulaire ferme chaque page : on y arrive par « Demander une démo ». -->
  <section id="contact" class="border-t border-line bg-paper py-24 sm:py-32">
    <div class="conteneur grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,560px)] lg:gap-20">
      <div class="lg:sticky lg:top-28">
        <h2 class="titre-section">{{ titre }}</h2>
        <p class="texte-intro mt-6 max-w-[480px]">{{ texte }}</p>


        <ul class="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-legende text-ink-muted">
          <li v-for="r in reassurance" :key="r.label" class="flex items-center gap-2">
            <Icone :icone="r.icon" class="h-4 w-4" />
            {{ r.label }}
          </li>
        </ul>
      </div>

      <DemoRequestForm :referrer="referrer" :contexte="contexte" :id-prefix="`${referrer}-contact`" :email-placeholder="emailPlaceholder" :org-placeholder="orgPlaceholder" />
    </div>
  </section>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { Invoice01Icon, SecurityCheckIcon, SquareUnlock02Icon } from '@hugeicons/core-free-icons'
import DemoRequestForm from '@/components/DemoRequestForm.vue'

/* D'où vient la demande : `home` pour le site, `helios` sur la page des
 * clients Hélios, `appel-offres` sur celle des candidats aux appels d'offres,
 * `tarification` sur l'estimateur. La valeur part avec la demande et dans la
 * mesure ; `contexte`, ce que la page joint au message (voir DemoRequestForm). */
defineProps({
  referrer: { type: String, default: 'home' },
  contexte: { type: String, default: '' },
  titre: { type: String, default: 'Nous montons votre espace avec vous' },
  texte: { type: String, default: 'Dites-nous quel territoire vous représentez. Nous vous rappelons et préparons la démonstration sur vos vraies données.' },
  emailPlaceholder: { type: String, default: 'email@collectivite.fr' },
  orgPlaceholder: { type: String, default: 'Nom de la collectivité' },
})


const reassurance = [
  { icon: SecurityCheckIcon, label: "Hébergé dans l'Union européenne" },
  { icon: SquareUnlock02Icon, label: 'Sans prestataire imposé' },
  { icon: Invoice01Icon, label: 'Sans frais caché' },
]
</script>
