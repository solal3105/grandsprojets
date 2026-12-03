<script setup>
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Icone from '@/components/Icone.vue'

/* Une partie d'un formulaire (projet, chantier, réglages) : une carte dont le titre porte une
 * icône, dit si la partie est facultative et ce qu'elle apporte. Le slot
 * `action` se place à droite du titre, et dessous sur
 * téléphone pour laisser au texte toute la largeur. La colonne de suivi
 * d'un formulaire y mène par son `id`. */
defineProps({
  id: { type: String, required: true },
  icone: { type: [Array, Object], required: true },
  titre: { type: String, required: true },
  description: { type: String, default: '' },
  facultatif: { type: Boolean, default: false },
})
</script>

<template>
  <section :id="id" :aria-labelledby="`${id}-titre`" class="scroll-mt-24">
    <Card>
      <CardHeader>
        <div class="flex flex-wrap items-start gap-3.5">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-foreground/70 [&_svg]:size-5"><Icone :icone="icone" /></span>
          <div class="min-w-0 flex-1 space-y-1">
            <CardTitle :id="`${id}-titre`" as="h2" class="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
              {{ titre }}
              <Badge v-if="facultatif" variant="outline" class="font-normal text-muted-foreground">Facultatif</Badge>
            </CardTitle>
            <CardDescription v-if="description" class="text-pretty">{{ description }}</CardDescription>
          </div>
          <div v-if="$slots.action" class="w-full pl-[3.375rem] sm:w-auto sm:shrink-0 sm:pl-0"><slot name="action" /></div>
        </div>
      </CardHeader>
      <CardContent><slot /></CardContent>
    </Card>
  </section>
</template>
