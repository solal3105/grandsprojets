<script setup>
import { computed, ref, watch } from 'vue'
import { Armchair, Check, Construction, Inbox, Leaf, Lightbulb, Loader, MapPin, Send, Timer, Trash2 } from 'lucide-vue-next'
import BorderBeam from '@/components/inspira/BorderBeam.vue'
import Bouton from '@console/ui/Bouton.vue'
import Chiffre from '@console/ui/Chiffre.vue'
import EnTete from '@console/ui/EnTete.vue'
import Pastille from '@console/ui/Pastille.vue'
import Segments from '@console/ui/Segments.vue'
import { signalements } from '../donnees.js'

const choisi = ref(1)
const statut = ref('nouveau')
const courant = computed(() => signalements.find((s) => s.id === choisi.value))
const libelles = { nouveau: 'Nouveau', cours: 'En cours', resolu: 'Résolu' }
// Sans photo jointe, la liste montre la famille du signalement.
const icones = { 'Espaces verts': Leaf, Éclairage: Lightbulb, Propreté: Trash2, Mobilier: Armchair, Voirie: Construction }
watch(courant, (s) => { statut.value = s.statut }, { immediate: true })
</script>

<template>
  <div class="mx-auto max-w-[1180px]">
    <EnTete chapeau="Retours des habitants" titre="Signalements." suite="Ce que les habitants vous disent." texte="Chaque signalement déposé sur la carte arrive ici. Répondez, changez son état : l'habitant suit l'avancement." />

    <div class="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
      <Chiffre :valeur="2" libelle="nouveaux aujourd'hui" :icone="Inbox" ton="text-mod-participer" halo="rgba(27,95,168,0.12)" />
      <Chiffre :valeur="2" libelle="en cours de traitement" :icone="Loader" />
      <Chiffre :valeur="3" libelle="jours pour résoudre, en moyenne" :icone="Timer" />
    </div>

    <div class="mt-8 grid gap-4 lg:grid-cols-[380px_1fr]">
      <ul class="min-w-0 space-y-1.5">
        <li v-for="s in signalements" :key="s.id">
          <button
            type="button"
            class="flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-colors"
            :class="choisi === s.id ? 'border-mod-participer/30 bg-white shadow-pill dark:border-white/20 dark:bg-nuit-carte' : 'border-transparent hover:bg-white dark:hover:bg-white/[0.04]'"
            @click="choisi = s.id"
          >
            <img v-if="s.photo" :src="s.photo" alt="" class="h-12 w-12 shrink-0 rounded-xl object-cover">
            <span v-else class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mod-participer/[0.08] text-mod-participer dark:bg-white/[0.06] dark:text-white/70">
              <component :is="icones[s.categorie]" class="h-5 w-5" aria-hidden="true" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="flex items-center gap-2">
                <span v-if="s.statut === 'nouveau'" class="h-2 w-2 shrink-0 rounded-full bg-mod-participer" aria-label="Nouveau" />
                <span class="truncate text-[14px] font-medium">{{ s.titre }}</span>
              </span>
              <span class="mt-0.5 block truncate text-[12px] text-ink-muted dark:text-white/60">{{ s.categorie }} · {{ s.lieu }}</span>
            </span>
            <span class="shrink-0 text-[12px] text-ink-muted dark:text-white/55">{{ s.quand }}</span>
          </button>
        </li>
      </ul>

      <article class="relative min-w-0 overflow-hidden rounded-[20px] border border-line bg-white dark:border-white/10 dark:bg-nuit-carte">
        <BorderBeam v-if="courant.statut === 'nouveau'" :size="220" :duration="10" color-from="#1B5FA8" color-to="#7546CC" />
        <img v-if="courant.photo" :src="courant.photo" :alt="`Photo jointe : ${courant.titre}`" class="h-56 w-full object-cover sm:h-64">
        <div class="p-5 sm:p-6">
          <div class="flex flex-wrap items-center gap-1.5">
            <Pastille>{{ courant.categorie }}</Pastille>
            <Pastille :ton="courant.statut === 'nouveau' ? 'encre' : 'neutre'">{{ libelles[courant.statut] }}</Pastille>
            <span class="flex items-center gap-1 text-[12px] text-ink-muted dark:text-white/60"><MapPin class="h-3.5 w-3.5" aria-hidden="true" />{{ courant.lieu }}</span>
          </div>
          <h2 class="mt-3 font-heading text-[24px] font-semibold leading-tight tracking-titre">{{ courant.titre }}</h2>
          <p class="mt-2 text-[15px] leading-relaxed text-ink-soft dark:text-white/70">{{ courant.texte }}</p>
          <p class="mt-2 text-[13px] text-ink-muted dark:text-white/55">{{ courant.auteur }}, {{ courant.quand }}</p>

          <div class="mt-6 border-t border-line pt-5 dark:border-white/[0.08]">
            <p class="text-[13px] font-medium">État</p>
            <div class="mt-2">
              <Segments v-model="statut" etiquette="État du signalement" :options="[{ valeur: 'nouveau', libelle: 'Nouveau' }, { valeur: 'cours', libelle: 'En cours' }, { valeur: 'resolu', libelle: 'Résolu', icone: Check }]" />
            </div>
            <label class="mt-5 block text-[13px] font-medium" for="reponse">Réponse à l'habitant</label>
            <textarea id="reponse" rows="3" placeholder="Merci pour votre signalement. Une équipe passe cette semaine." class="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-[15px] leading-relaxed outline-none placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:placeholder:text-white/55" />
            <div class="mt-3 flex justify-end">
              <Bouton><Send class="h-4 w-4" aria-hidden="true" /> Envoyer la réponse</Bouton>
            </div>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>
