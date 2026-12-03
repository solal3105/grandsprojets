<script setup>
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import Icone from '@/components/Icone.vue'
import CarteDossier from './CarteDossier.vue'

/* Un constat d'un ancien dossier : son titre numéroté, sa lecture, ses
 * chiffres, ses citations, ses réserves, sa carte, puis tous les textes
 * d'origine qui le fondent. */
defineProps({
  constat: { type: Object, required: true },
  src: { type: String, default: null },
})
</script>

<template>
  <article class="flex flex-col gap-4 border-t pt-6" data-constat>
    <header class="flex items-start gap-3">
      <span class="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold tabular-nums">{{ constat.numero }}</span>
      <div class="min-w-0">
        <h4 class="text-base leading-snug font-semibold text-balance">{{ constat.titre }}</h4>
        <p v-if="constat.meta" class="mt-0.5 text-xs text-muted-foreground">{{ constat.meta }}</p>
      </div>
    </header>

    <div :class="['grid gap-5', constat.carte && 'md:grid-cols-[minmax(0,1fr)_16rem]']">
      <div class="flex min-w-0 flex-col gap-3 text-[15px] leading-7">
        <p v-if="constat.lecture" class="text-pretty">{{ constat.lecture }}</p>
        <dl v-if="constat.mesures.length" class="grid gap-2 sm:grid-cols-2">
          <div v-for="m in constat.mesures" :key="m.libelle + m.valeur" class="rounded-2xl bg-muted/70 px-3.5 py-2.5">
            <dt class="text-xs leading-4 text-muted-foreground">{{ m.libelle }}</dt>
            <dd class="mt-0.5 text-lg leading-tight font-semibold tabular-nums">{{ m.valeur }}</dd>
            <dd v-if="m.note" class="mt-1 text-xs leading-4 text-pretty text-muted-foreground">{{ m.note }}</dd>
          </div>
        </dl>
        <ul v-if="constat.cas.length" class="flex flex-col gap-2 text-sm">
          <li v-for="c in constat.cas" :key="c.titre + c.detail"><span class="font-medium">{{ c.titre }}.</span> {{ c.detail }}</li>
        </ul>
        <blockquote v-for="q in constat.citations" :key="q.texte" class="border-l-2 pl-4 text-pretty">
          <p>« {{ q.texte }} »</p>
          <footer v-if="q.source || q.id" class="text-xs text-muted-foreground">{{ [q.source, q.id].filter(Boolean).join(' · ') }}</footer>
        </blockquote>
        <p v-if="constat.piste" class="text-sm text-pretty"><span class="font-medium">Piste proposée :</span> {{ constat.piste }}</p>
        <p v-if="constat.question" class="text-sm text-pretty"><span class="font-medium">À vérifier sur le terrain :</span> {{ constat.question }}</p>
        <p v-if="constat.limite" class="text-sm text-pretty text-muted-foreground"><span class="font-medium">Limite de lecture :</span> {{ constat.limite }}</p>
      </div>
      <CarteDossier v-if="constat.carte" :carte="constat.carte" :src="src" :titre="`Carte : ${constat.titre}`" />
    </div>

    <Collapsible v-if="constat.observations.length">
      <CollapsibleTrigger class="group/obs flex items-center gap-1.5 rounded-full text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none" data-observations>
        {{ constat.observations.length > 1 ? `Les ${constat.observations.length} observations de ce constat` : 'L\'observation de ce constat' }}
        <Icone :icone="ArrowDown01Icon" class="size-4 transition-transform group-data-[state=open]/obs:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
        <ul class="mt-3 flex flex-col divide-y rounded-2xl bg-muted/50 px-4 text-sm">
          <li v-for="o in constat.observations" :key="o.id" class="py-2.5">
            <p class="text-xs text-muted-foreground">{{ [o.id, o.source].filter(Boolean).join(' · ') }}</p>
            <p class="text-pretty">{{ o.texte || 'Cette observation ne comporte pas de texte.' }}</p>
          </li>
        </ul>
      </CollapsibleContent>
    </Collapsible>
  </article>
</template>
