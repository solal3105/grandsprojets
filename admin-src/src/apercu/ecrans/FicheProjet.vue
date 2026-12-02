<script setup>
import { ref } from 'vue'
import { ArrowLeft, Globe, ImagePlus, MapPin, PenLine, Sparkles } from 'lucide-vue-next'
import BorderBeam from '@/components/inspira/BorderBeam.vue'
import Bouton from '@console/ui/Bouton.vue'
import Segments from '@console/ui/Segments.vue'
import { categories, photos } from '../donnees.js'

const categorie = ref('Urbanisme')
const publication = ref('relire')
const champ = 'mt-2 w-full rounded-xl border border-black/10 bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/55'
const bloc = 'rounded-[20px] border border-line bg-white p-5 dark:border-white/10 dark:bg-nuit-carte sm:p-6'
</script>

<template>
  <div class="mx-auto max-w-[1080px]">
    <Bouton variante="fantome" taille="xs" class="-ml-3" :to="'/contributions'"><ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" /> Contributions</Bouton>
    <h1 class="mt-3 font-heading text-[32px] font-semibold leading-[1.05] tracking-display sm:text-[40px]">Réaménagement de la place de la Mairie</h1>
    <p class="mt-2 text-[15px] text-ink-soft dark:text-white/65">Proposé par le service urbanisme il y a 2 heures. Pas encore visible sur la carte.</p>

    <div class="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
      <div class="space-y-4">
        <section :class="bloc">
          <h2 class="font-heading text-[18px] font-semibold tracking-titre">Le projet</h2>
          <label class="mt-5 block text-[13px] font-medium" for="nom">Nom du projet</label>
          <input id="nom" :class="[champ, 'h-11']" value="Réaménagement de la place de la Mairie">
          <p class="mt-5 text-[13px] font-medium">Catégorie</p>
          <div class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="c in categories" :key="c.nom" type="button"
              class="inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-colors"
              :class="categorie === c.nom ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-black/10 bg-white text-ink-soft hover:border-black/20 dark:border-white/15 dark:bg-white/[0.04] dark:text-white/75'"
              @click="categorie = c.nom"
            >
              <span class="h-2 w-2 rounded-full" :style="{ background: c.couleur }" />{{ c.nom }}
            </button>
          </div>
          <div class="mt-5 flex items-center justify-between">
            <label class="text-[13px] font-medium" for="desc">Description</label>
            <Bouton variante="fantome" taille="xs"><Sparkles class="h-3.5 w-3.5" aria-hidden="true" /> Rédiger avec l'assistant</Bouton>
          </div>
          <textarea id="desc" rows="6" :class="[champ, 'py-3 leading-relaxed']">La place devient piétonne en semaine. Les places de stationnement rejoignent le parking de la halle, et douze arbres sont plantés côté école. Les travaux commencent au printemps et durent huit mois.</textarea>
        </section>

        <section :class="bloc">
          <h2 class="font-heading text-[18px] font-semibold tracking-titre">Image de couverture</h2>
          <div class="mt-4 grid gap-3 sm:grid-cols-[1.4fr_1fr]">
            <img :src="photos.mairie" alt="Couverture actuelle : la mairie et l'arrêt de bus" class="h-44 w-full rounded-2xl object-cover">
            <button type="button" class="flex h-44 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-black/15 bg-paper text-[13px] text-ink-soft transition-colors hover:border-black/30 dark:border-white/15 dark:bg-white/[0.03] dark:text-white/70">
              <ImagePlus class="h-5 w-5" aria-hidden="true" />
              Déposez une autre image, ou cliquez pour choisir
            </button>
          </div>
        </section>

        <section :class="bloc">
          <div class="flex items-center justify-between">
            <h2 class="font-heading text-[18px] font-semibold tracking-titre">Emplacement sur la carte</h2>
            <Bouton variante="contour" taille="xs"><PenLine class="h-3.5 w-3.5" aria-hidden="true" /> Redessiner</Bouton>
          </div>
          <!-- Le plan est un dessin : la maquette ne charge aucun fond de carte -->
          <svg viewBox="0 0 640 260" class="mt-4 h-56 w-full rounded-2xl bg-[#F3F1EC] dark:bg-white/[0.04]" role="img" aria-label="Plan du quartier avec le périmètre du projet">
            <g stroke="#FFFFFF" stroke-linecap="round" class="dark:opacity-20">
              <path d="M0 70 L640 40" stroke-width="22" /><path d="M0 190 L640 210" stroke-width="16" />
              <path d="M180 0 L230 260" stroke-width="18" /><path d="M430 0 L400 260" stroke-width="14" />
              <path d="M0 130 L180 120" stroke-width="8" /><path d="M520 0 L560 260" stroke-width="8" />
            </g>
            <rect x="268" y="80" width="112" height="90" rx="10" fill="#E6EFE3" class="dark:opacity-30" />
            <path d="M246 74 L392 64 L402 178 L252 186 Z" fill="rgba(196,0,42,0.14)" stroke="#C4002A" stroke-width="2.5" stroke-linejoin="round" />
            <circle cx="324" cy="124" r="7" fill="#C4002A" stroke="#fff" stroke-width="3" />
          </svg>
          <p class="mt-3 flex items-center gap-1.5 text-[13px] text-ink-muted dark:text-white/60"><MapPin class="h-3.5 w-3.5" aria-hidden="true" /> Place de la Mairie, 1,4 ha</p>
        </section>
      </div>

      <aside class="space-y-4 lg:sticky lg:top-8 lg:self-start">
        <section class="relative" :class="bloc">
          <BorderBeam :size="200" :duration="11" color-from="#C4002A" color-to="#7546CC" />
          <h2 class="font-heading text-[18px] font-semibold tracking-titre">Publication</h2>
          <div class="mt-4">
            <Segments v-model="publication" etiquette="État du projet" :options="[{ valeur: 'relire', libelle: 'À relire' }, { valeur: 'publie', libelle: 'Publié' }]" />
          </div>
          <p class="mt-3 text-[13px] leading-relaxed text-ink-soft dark:text-white/65">Une fois publié, le projet apparaît sur la carte et dans les résultats de recherche.</p>
          <Bouton class="mt-5 w-full">Enregistrer et publier</Bouton>
          <Bouton variante="fantome" class="mt-1 w-full">Enregistrer sans publier</Bouton>
        </section>
        <!-- L'aperçu tel que l'habitant le verra : une carte posée seule, pas dans un bloc. -->
        <section class="px-1">
          <h2 class="font-heading text-[16px] font-semibold tracking-titre">Sur la carte</h2>
          <div class="mt-3 overflow-hidden rounded-2xl border border-line bg-white shadow-pill dark:border-white/10 dark:bg-nuit-carte">
            <img :src="photos.mairie" alt="" class="h-28 w-full object-cover">
            <div class="p-3.5">
              <p class="flex items-center gap-1.5 text-[12px] text-ink-muted dark:text-white/60"><span class="h-2 w-2 rounded-full bg-mod-diagnostic" /> Urbanisme</p>
              <p class="mt-1 text-pretty text-[14px] font-medium leading-snug">Réaménagement de la place de la Mairie</p>
            </div>
          </div>
          <a href="#" class="mt-3 inline-flex items-center gap-1.5 text-[13px] text-ink-soft underline decoration-black/20 underline-offset-4 hover:text-ink dark:text-white/70"><Globe class="h-3.5 w-3.5" aria-hidden="true" /> Voir la fiche publique</a>
        </section>
      </aside>
    </div>
  </div>
</template>
