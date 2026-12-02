<template>
  <!-- Le formulaire ferme chaque page : on y arrive par « Demander une démo ». -->
  <section id="contact" class="border-t border-line bg-paper py-24 sm:py-32">
    <div class="conteneur grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,560px)] lg:gap-20">
      <div class="lg:sticky lg:top-28">
        <p class="chapeau">Démonstration</p>
        <h2 class="titre-section mt-4">{{ titre }}</h2>
        <p class="texte-intro mt-6 max-w-[480px]">{{ texte }}</p>

        <ol class="mt-10 space-y-4">
          <li v-for="(e, i) in etapes" :key="e" class="flex gap-4">
            <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-white text-[12px] font-medium tabular-nums text-ink">{{ i + 1 }}</span>
            <p class="text-[15px] leading-relaxed text-ink-soft">{{ e }}</p>
          </li>
        </ol>

        <ul class="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[13px] text-ink-muted">
          <li v-for="r in reassurance" :key="r.label" class="flex items-center gap-2">
            <component :is="r.icon" class="h-4 w-4" />
            {{ r.label }}
          </li>
        </ul>
      </div>

      <DemoRequestForm :referrer="referrer" :id-prefix="`${referrer}-contact`" :email-placeholder="emailPlaceholder" :org-placeholder="orgPlaceholder" />
    </div>
  </section>
</template>

<script setup>
import { Receipt, ShieldCheck, Unlock } from 'lucide-vue-next'
import DemoRequestForm from '@/components/DemoRequestForm.vue'

/* D'où vient la demande : `home` pour le site, `helios` sur la page des
 * clients Hélios, `appel-offres` sur celle des candidats aux appels d'offres.
 * La valeur part avec la demande et dans la mesure. */
defineProps({
  referrer: { type: String, default: 'home' },
  titre: { type: String, default: 'Nous montons votre espace avec vous' },
  texte: { type: String, default: 'Dites-nous quel territoire vous représentez. Nous vous rappelons et préparons la démonstration sur vos vraies données.' },
  emailPlaceholder: { type: String, default: 'email@collectivite.fr' },
  orgPlaceholder: { type: String, default: 'Nom de la collectivité' },
})

const etapes = [
  'Vous nous dites ce que vous cherchez à montrer ou à instruire.',
  'Nous vous rappelons et préparons une démonstration sur votre territoire.',
  'Vous activez les modules qui vous servent, quand vous êtes prêts.',
]

const reassurance = [
  { icon: ShieldCheck, label: "Hébergé dans l'Union européenne" },
  { icon: Unlock, label: 'Sans prestataire imposé' },
  { icon: Receipt, label: 'Sans frais caché' },
]
</script>
