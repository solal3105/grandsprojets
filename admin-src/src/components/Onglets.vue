<script setup>
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils.js'
import Icone from './Icone.vue'

/* Des onglets (Tabs de shadcn-vue) et le panneau de l'onglet ouvert.
 * `ligne` : les pages d'une section, soulignées sous l'en-tête (Projets,
 * Catégories). Sinon des pastilles : les états d'une liste (À valider,
 * Publiés). Chaque onglet peut porter une icône Hugeicons, un nombre
 * (`compte`, sur une pastille d'encre quand `ton` vaut `attention` : une file
 * qui attend quelqu'un, pas une alerte) et des attributs
 * (`attrs`). Le slot `outils` se place à droite des onglets (recherche, tri),
 * le slot par défaut est le panneau : sans lui, les onglets changent ce que
 * leur parent montre (le mode d'un tracé). `aLaLigne` fait passer les onglets
 * à la ligne plutôt que de cacher les derniers hors de vue. Sur téléphone, les
 * onglets d'une section perdent leur icône pour tenir sur la largeur. */
const modele = defineModel({ type: String, required: true })
const props = defineProps({
  options: { type: Array, required: true },
  etiquette: { type: String, required: true },
  ligne: { type: Boolean, default: false },
  aLaLigne: { type: Boolean, default: false },
  class: { type: null, default: undefined },
})
</script>

<template>
  <Tabs v-model="modele" :class="cn(props.ligne ? 'gap-6' : 'gap-5', props.class)">
    <div :class="props.ligne ? 'border-b' : 'flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'">
      <div :class="['max-w-full', props.aLaLigne ? '' : 'no-scrollbar -mx-1 overflow-x-auto px-1', props.ligne ? '-mb-px' : 'py-0.5']">
        <TabsList
          :variant="props.ligne ? 'line' : 'default'"
          :aria-label="etiquette"
          :class="props.ligne ? 'h-11 gap-5 p-0' : props.aLaLigne ? 'h-auto! flex-wrap justify-start gap-0.5 rounded-3xl' : 'h-10'"
        >
          <TabsTrigger
            v-for="o in options"
            :key="o.valeur"
            :value="o.valeur"
            v-bind="o.attrs"
            :class="props.ligne ? 'h-11 flex-none rounded-none px-0 after:bottom-0! max-sm:[&_svg]:hidden' : props.aLaLigne ? 'h-8 flex-none px-3.5' : 'px-2.5 sm:px-3.5'"
          >
            <Icone v-if="o.icone" :icone="o.icone" />
            {{ o.libelle }}
            <span
              v-if="o.compte != null"
              :class="['tabular-nums', o.ton === 'attention' && o.compte ? 'rounded-full bg-foreground px-1.5 text-xs leading-5 font-semibold text-background' : 'text-muted-foreground']"
            >{{ o.compte }}</span>
          </TabsTrigger>
        </TabsList>
      </div>
      <slot name="outils" />
    </div>
    <TabsContent v-if="$slots.default" :value="modele" class="min-w-0 outline-none"><slot /></TabsContent>
  </Tabs>
</template>
