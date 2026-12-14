<script setup>
import { computed, inject, ref } from 'vue'
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import Icone from '@/components/Icone.vue'
import { creditsDesPhotos, legendeDeLaPhoto, texteDeLaVignette } from '../lib/photos.js'

/* Les photos d'une rue sous une réponse : une bande de vignettes prises au
 * niveau de la rue et partagées dans Panoramax, chacune avec sa date, et une
 * ligne de crédit (auteur et licence, que la licence oblige à citer). Les
 * images restent chez Panoramax : la page les lie, sans les recopier. Une
 * vignette survolée ou choisie montre son point sur la carte de la réponse ;
 * un clic l'agrandit. Une photo qui ne se charge pas s'efface sans bruit.
 * Personne n'a regardé ces photos pour la réponse : elles ne disent rien de
 * plus que ce qu'on y voit soi-même. */
const props = defineProps({
  jeu: { type: Object, required: true }, // { ref, titre, source, images } de photosDeLaReponse
  echange: { type: Object, default: null },
})
const renvois = inject('renvois', {})

// La photo agrandie : son image standard, sa légende, son lien dans Panoramax. Son point reste sur la carte.
const ouverte = ref(null)
// Une photo qui ne se charge pas (retirée de Panoramax, réseau coupé) quitte la bande, et son auteur le crédit.
const perdues = ref(new Set())
const images = computed(() => props.jeu.images.filter((x) => !perdues.value.has(x.id)))
const credits = computed(() => creditsDesPhotos(images.value))
function perdre(x) { perdues.value = new Set([...perdues.value, x.id]); if (ouverte.value?.id === x.id) fermer(false) }

// La photo survolée ou qui a le focus : son point sur la carte de la réponse.
function montrer(x) { if (props.echange) renvois.pointer?.(props.echange, [x.lon, x.lat]) }
function quitter() { if (!ouverte.value) renvois.pointer?.(props.echange, null) }
function agrandir(x) { ouverte.value = x; montrer(x) }
function fermer(ouvert) { if (!ouvert) { ouverte.value = null; renvois.pointer?.(props.echange, null) } }
</script>

<template>
  <figure v-if="images.length" class="@container flex flex-col gap-2" data-photos>
    <figcaption class="text-sm font-medium">Photos : {{ jeu.titre }}</figcaption>
    <ul class="grid grid-cols-3 gap-x-2 gap-y-2.5 @xl:grid-cols-6">
      <li v-for="x in images" :key="x.id" class="min-w-0">
        <button type="button" class="vignette group flex w-full flex-col gap-1 rounded-xl text-left outline-none" :data-photo="x.id" :aria-label="`Agrandir la photo du ${x.jour}`" @click="agrandir(x)" @pointerenter="montrer(x)" @pointerleave="quitter" @focus="montrer(x)" @blur="quitter">
          <span class="block aspect-4/3 w-full overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/8 group-focus-visible:ring-2 group-focus-visible:ring-ring">
            <img :src="x.vignette" :alt="texteDeLaVignette(x, jeu.titre)" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="size-full object-cover" @error="perdre(x)">
          </span>
          <span class="truncate text-xs text-muted-foreground tabular-nums">{{ x.jourCourt }}</span>
        </button>
      </li>
    </ul>
    <p class="text-xs leading-relaxed text-pretty text-muted-foreground" data-credit>
      Photos partagées dans {{ jeu.source }} par
      <template v-for="(c, i) in credits" :key="`${c.nom}|${c.licence}`">{{ c.nom }} (<a v-if="c.licenceUrl" :href="c.licenceUrl" target="_blank" rel="noopener noreferrer" class="underline decoration-foreground/25 underline-offset-2 hover:decoration-foreground/60">{{ c.licence }}</a><template v-else>{{ c.licence }}</template>){{ i < credits.length - 2 ? ', ' : i === credits.length - 2 ? ' et ' : '' }}</template>.
      Chacune montre l'endroit tel qu'il était le jour de sa prise de vue.
    </p>

    <Dialog :open="Boolean(ouverte)" @update:open="fermer">
      <DialogContent class="gap-4 p-4 sm:max-w-3xl sm:p-5" data-photo-agrandie>
        <DialogHeader class="gap-1 pr-10">
          <DialogTitle class="text-base font-medium">{{ jeu.titre }}</DialogTitle>
          <DialogDescription v-if="ouverte" class="text-pretty">{{ legendeDeLaPhoto(ouverte) }}<template v-if="ouverte.tourComplet"> C'est une photo à 360 degrés, montrée ici à plat.</template></DialogDescription>
        </DialogHeader>
        <div v-if="ouverte" class="overflow-hidden rounded-2xl bg-muted">
          <img :key="ouverte.id" :src="ouverte.image" :alt="texteDeLaVignette(ouverte, jeu.titre)" referrerpolicy="no-referrer" class="mx-auto block max-h-[65dvh] w-full object-contain" @error="perdre(ouverte)">
        </div>
        <div v-if="ouverte?.lien" class="flex justify-end">
          <Button as-child variant="outline" size="sm">
            <a :href="ouverte.lien" target="_blank" rel="noopener noreferrer" data-action="voir-dans-panoramax">Voir dans Panoramax<Icone :icone="ArrowUpRight01Icon" data-icon="inline-end" /></a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  </figure>
</template>

<style scoped>
.vignette img { transition: opacity 150ms ease; }
.vignette:hover img { opacity: 0.88; }
@media (prefers-reduced-motion: reduce) { .vignette img { transition: none; } }
</style>
