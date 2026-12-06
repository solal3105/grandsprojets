<script setup>
import Icone from '@/components/Icone.vue'
import { ref, watch } from 'vue'
import { Add01Icon, MinusSignIcon } from '@hugeicons/core-free-icons'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Field, FieldLabel, FieldTitle } from '@/components/ui/field'
import Bouton from '@/components/Bouton.vue'
import Champ from '@/components/Champ.vue'
import PastilleLot from './PastilleLot.vue'
import { PARTS_MAX } from '../../roue/stock.js'

/* Les réglages des lots de la roue, pour qui tient le stand : les cases de
 * chaque lot, son stock, ce qu'il a fait gagner, et la remise à zéro en deux
 * temps. Le panneau ne garde rien : la page applique chaque changement. */
const ouvert = defineModel('open', { type: Boolean, default: false })
defineProps({
  lots: { type: Array, required: true },
  // { reglages: { [lot]: { parts, stock } }, gagnes: { [lot]: n }, parties }
  stock: { type: Object, required: true },
})
const emit = defineEmits(['changer-parts', 'changer-stock', 'remettre'])

const confirmer = ref(false)
watch(ouvert, () => { confirmer.value = false })
function remettre() {
  if (!confirmer.value) {
    confirmer.value = true
    return
  }
  confirmer.value = false
  emit('remettre')
}

// Le bouton de fermeture prend le focus : il est au pied du panneau, hors de
// ce qui défile, et les réglages s'ouvrent sur le premier lot.
const boutonFermer = ref(null)
function focusInitial(e) {
  e.preventDefault()
  boutonFermer.value?.$el?.focus()
}

const phraseGagnes = (n) => (!n
  ? "Ce lot n'a pas encore été gagné sur cette tablette."
  : n === 1 ? 'Ce lot a été gagné une fois sur cette tablette.' : `Ce lot a été gagné ${n} fois sur cette tablette.`)
const phraseParties = (n) => (n > 1
  ? `${n} parties ont été jouées sur cette tablette.`
  : n === 1 ? 'Une partie a été jouée sur cette tablette.' : "Aucune partie n'a encore été jouée sur cette tablette.")
</script>

<template>
  <Sheet v-model:open="ouvert">
    <SheetContent class="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md" @open-auto-focus="focusInitial">
      <SheetHeader class="pr-14">
        <SheetTitle class="text-2xl font-bold tracking-tight">Réglez les lots de la roue.</SheetTitle>
        <SheetDescription class="leading-relaxed">
          Ces réglages et ces compteurs restent sur cette tablette. Un lot dont le stock tombe à zéro quitte la roue, et une case de plus augmente sa chance d'être gagné.
        </SheetDescription>
      </SheetHeader>

      <div class="min-h-0 flex-1 overflow-y-auto px-6">
        <ul class="divide-y divide-border border-y border-border">
          <li v-for="lot in lots" :key="lot.key" class="py-4">
            <div class="flex items-center gap-3">
              <PastilleLot :lot="lot" petite />
              <span class="font-semibold">{{ lot.nom }}</span>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-4">
              <Field :aria-labelledby="`cases-${lot.key}`" class="gap-1.5">
                <FieldTitle :id="`cases-${lot.key}`" class="font-normal text-muted-foreground">Cases sur la roue</FieldTitle>
                <div class="flex items-center gap-2">
                  <Bouton
                    variante="contour"
                    taille="icone"
                    :disabled="stock.reglages[lot.key].parts <= 0"
                    :aria-label="`Retirer une case à ${lot.nom.toLowerCase()}`"
                    @click="emit('changer-parts', lot.key, -1)"
                  >
                    <Icone :icone="MinusSignIcon" class="size-4" />
                  </Bouton>
                  <span class="w-6 text-center font-semibold tabular-nums">{{ stock.reglages[lot.key].parts }}</span>
                  <Bouton
                    variante="contour"
                    taille="icone"
                    :disabled="stock.reglages[lot.key].parts >= PARTS_MAX"
                    :aria-label="`Ajouter une case à ${lot.nom.toLowerCase()}`"
                    @click="emit('changer-parts', lot.key, 1)"
                  >
                    <Icone :icone="Add01Icon" class="size-4" />
                  </Bouton>
                </div>
              </Field>
              <Field class="gap-1.5">
                <FieldLabel :for="`stock-${lot.key}`" class="font-normal text-muted-foreground">Stock restant</FieldLabel>
                <Champ
                  :id="`stock-${lot.key}`"
                  type="number"
                  min="0"
                  inputmode="numeric"
                  placeholder="Sans limite"
                  class="tabular-nums"
                  :model-value="stock.reglages[lot.key].stock ?? ''"
                  @change="emit('changer-stock', lot.key, $event.target.value)"
                />
              </Field>
            </div>
            <p class="mt-2 text-muted-foreground">{{ phraseGagnes(stock.gagnes[lot.key]) }}</p>
          </li>
        </ul>
        <p class="my-4 text-muted-foreground">{{ phraseParties(stock.parties) }}</p>
      </div>

      <SheetFooter class="border-t border-border">
        <SheetClose as-child>
          <Bouton ref="boutonFermer">Fermer les réglages</Bouton>
        </SheetClose>
        <Bouton :variante="confirmer ? 'danger' : 'contour'" @click="remettre">
          {{ confirmer ? 'Oui, tout effacer' : 'Effacer les compteurs et les réglages' }}
        </Bouton>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
