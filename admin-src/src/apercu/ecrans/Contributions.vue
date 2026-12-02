<script setup>
import { computed, ref } from 'vue'
import { CheckCheck, Clock, Eye, FilePlus2, ListChecks, Plus } from 'lucide-vue-next'
import CardSpotlight from '@/components/inspira/CardSpotlight.vue'
import Bouton from '@console/ui/Bouton.vue'
import Chiffre from '@console/ui/Chiffre.vue'
import EnTete from '@console/ui/EnTete.vue'
import Pastille from '@console/ui/Pastille.vue'
import Recherche from '@console/ui/Recherche.vue'
import Segments from '@console/ui/Segments.vue'
import { categories, projets } from '../donnees.js'

const filtre = ref('tous')
const recherche = ref('')
const couleur = (nom) => categories.find((c) => c.nom === nom)?.couleur
const attente = projets.filter((p) => p.statut === 'attente')
const visibles = computed(() => projets.filter((p) =>
  (filtre.value === 'tous' || p.statut === filtre.value) &&
  p.nom.toLowerCase().includes(recherche.value.trim().toLowerCase())))
const filtres = [
  { valeur: 'tous', libelle: 'Tous' },
  { valeur: 'attente', libelle: 'À valider', icone: Clock },
  { valeur: 'publie', libelle: 'Publiés', icone: CheckCheck },
]
</script>

<template>
  <div class="mx-auto max-w-[1080px]">
    <EnTete chapeau="Carte des projets urbains" titre="Contributions." suite="Ce que la carte montre aux habitants." texte="Les projets proposés par l'équipe. Un admin les relit et les publie sur la carte.">
      <Bouton :to="'/contributions/nouveau'"><Plus class="h-4 w-4" aria-hidden="true" /> Nouveau projet</Bouton>
    </EnTete>

    <div class="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
      <Chiffre :valeur="3" libelle="projets à valider" :icone="Clock" ton="text-mod-carte" halo="rgba(196,0,42,0.10)" />
      <Chiffre :valeur="24" libelle="projets publiés" :icone="ListChecks" />
      <Chiffre :valeur="5" libelle="proposés ce mois-ci" :icone="FilePlus2" />
    </div>

    <!-- À valider : ce qui attend une décision passe en premier -->
    <section class="mt-10">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 class="flex items-center gap-2.5 font-heading text-[20px] font-semibold tracking-titre"><span class="h-2 w-2 rounded-full bg-mod-carte" aria-hidden="true" />À valider avant publication</h2>
          <p class="mt-1 text-pretty text-[14px] text-ink-soft dark:text-white/65">Trois projets attendent votre relecture. Ils ne sont pas encore visibles sur la carte.</p>
        </div>
        <Bouton variante="contour" taille="xs" class="hidden sm:inline-flex"><CheckCheck class="h-3.5 w-3.5" aria-hidden="true" /> Tout relire</Bouton>
      </div>
      <div class="mt-5 grid gap-3 sm:grid-cols-3">
        <CardSpotlight v-for="p in attente" :key="p.id" gradient-color="rgba(196,0,42,0.08)" slot-class="flex flex-col" class="rounded-2xl border border-line bg-white dark:border-white/10 dark:bg-nuit-carte">
          <img :src="p.photo" alt="" class="h-28 w-full rounded-t-2xl object-cover" loading="lazy">
          <div class="flex flex-1 flex-col p-3.5">
            <p class="line-clamp-2 text-pretty text-[14px] font-medium leading-snug">{{ p.nom }}</p>
            <p class="mt-1.5 text-[12px] text-ink-muted dark:text-white/60">{{ p.auteur }}, {{ p.quand }}</p>
            <div class="mt-auto flex gap-2 pt-3">
              <Bouton taille="xs">Publier</Bouton>
              <Bouton variante="fantome" taille="xs"><Eye class="h-3.5 w-3.5" aria-hidden="true" /> Relire</Bouton>
            </div>
          </div>
        </CardSpotlight>
      </div>
    </section>

    <div class="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Segments v-model="filtre" :options="filtres" etiquette="Filtrer par état" />
      <Recherche v-model="recherche" etiquette="Rechercher un projet par son nom" indication="Rechercher un projet" />
    </div>

    <CardSpotlight gradient-color="rgba(0,0,0,0.035)" :gradient-size="420" class="mt-4 rounded-[20px] border border-line bg-white dark:border-white/10 dark:bg-nuit-carte">
      <ul class="divide-y divide-line dark:divide-white/[0.06]">
        <li v-for="p in visibles" :key="p.id" class="flex items-center gap-4 px-4 py-3.5 sm:px-5">
          <img :src="p.photo" alt="" class="h-14 w-20 shrink-0 rounded-xl object-cover" loading="lazy">
          <div class="min-w-0 flex-1">
            <p class="truncate text-[15px] font-medium">{{ p.nom }}</p>
            <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Pastille><span class="h-2 w-2 rounded-full" :style="{ background: couleur(p.categorie) }" />{{ p.categorie }}</Pastille>
              <Pastille v-if="p.statut === 'attente'" ton="alerte"><Clock class="h-3 w-3" aria-hidden="true" /> À valider</Pastille>
              <Pastille v-else ton="encre"><CheckCheck class="h-3 w-3" aria-hidden="true" /> Publié</Pastille>
              <span class="text-[12px] text-ink-muted dark:text-white/60">{{ p.auteur }}, {{ p.quand }}</span>
            </div>
          </div>
          <Bouton variante="contour" taille="xs" class="hidden sm:inline-flex" :to="'/contributions/nouveau'">Ouvrir</Bouton>
        </li>
      </ul>
    </CardSpotlight>
  </div>
</template>
