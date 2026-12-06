<script setup>
import { computed, inject, ref } from 'vue'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import Icone from '@/components/Icone.vue'
import { couleurRenvoi } from '../lib/carte.js'
import { nombre, pluriel } from '@/lib/nombres.js'
import { renvoisDe } from '../lib/texte.js'

/* D'où vient la réponse : les jeux de données que l'assistant a lus, et la
 * liste des objets qu'elle cite, chacun avec son repère. Un objet de la
 * liste se montre sur la carte. */
const props = defineProps({ echange: { type: Object, required: true } })
const planDe = inject('planDe')
const { survoler, choisir } = inject('renvois')

const lecture = computed(() => {
  void props.echange.v
  const r = props.echange.r, plan = planDe(props.echange)
  return { plan, sources: r.sources || [], cites: renvoisDe(r.answer, r.refs, plan.classement).filter((x) => x.objet) }
})
const ouvert = ref(false)
const titre = computed(() => {
  const n = lecture.value.cites.length
  return n ? pluriel(n, 'objet cité', 'objets cités') : 'Sources'
})
const libelle = (o) => (o.group ? `${o.label || o.layer} : ${nombre(o.count ?? (o.members || []).length)}` : o.text)
</script>

<template>
  <Collapsible v-if="lecture.cites.length || lecture.sources.length" v-model:open="ouvert" data-sources>
    <CollapsibleTrigger
      :disabled="!lecture.cites.length"
      class="group/sources flex w-full items-start gap-2 text-left text-xs leading-5 text-muted-foreground enabled:hover:text-foreground focus-visible:outline-none"
    >
      <Icone v-if="lecture.cites.length" :icone="ArrowDown01Icon" class="mt-0.5 size-3.5 shrink-0 transition-transform group-data-[state=open]/sources:rotate-180" />
      <span class="text-pretty"><span class="font-medium text-foreground/75">{{ titre }}</span><template v-if="lecture.sources.length"> · {{ lecture.sources.join(', ') }}</template></span>
    </CollapsibleTrigger>
    <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
      <ol class="mt-2 flex flex-col">
        <li v-for="c in lecture.cites" :key="c.ref">
          <button
            type="button" class="flex w-full items-start gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
            @mouseenter="survoler(c.ref)" @mouseleave="survoler(null)" @click="choisir(echange, c.ref, 'sources')"
          >
            <span class="mt-0.5 inline-grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1 text-[11px] font-semibold text-white tabular-nums" :style="{ background: couleurRenvoi(lecture.plan, c.ref) }">{{ c.repere }}</span>
            <span class="min-w-0">
              <span class="block text-xs text-muted-foreground">{{ c.objet.layer }}</span>
              <span class="block leading-snug">{{ libelle(c.objet) }}</span>
            </span>
          </button>
        </li>
      </ol>
    </CollapsibleContent>
  </Collapsible>
</template>
