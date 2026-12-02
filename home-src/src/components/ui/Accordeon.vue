<script setup>
// Foire aux questions, sur le modèle de l'accordéon de shadcn-vue (reka-ui) :
// une question ouverte à la fois, navigable au clavier, annoncée aux lecteurs
// d'écran.
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger } from 'reka-ui'
import { Plus } from 'lucide-vue-next'

defineProps({
  questions: { type: Array, required: true }, // [{ question, reponse }]
  sombre: { type: Boolean, default: false },
})
</script>

<template>
  <AccordionRoot type="single" collapsible class="divide-y" :class="sombre ? 'divide-white/10' : 'divide-black/[0.07]'">
    <AccordionItem v-for="(q, i) in questions" :key="q.question" :value="`q${i}`">
      <AccordionHeader as="h3">
        <AccordionTrigger
          class="group flex w-full items-center justify-between gap-6 py-5 text-left font-heading text-[17px] font-medium tracking-[-0.01em] sm:text-lg"
          :class="sombre ? 'text-white' : 'text-ink'"
        >
          {{ q.question }}
          <Plus class="h-4 w-4 shrink-0 opacity-50 transition-transform duration-300 group-data-[state=open]:rotate-45" />
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionContent class="accordeon-contenu overflow-hidden">
        <p class="max-w-[680px] pb-6 text-[15px] leading-relaxed" :class="sombre ? 'text-white/60' : 'text-ink-soft'">{{ q.reponse }}</p>
      </AccordionContent>
    </AccordionItem>
  </AccordionRoot>
</template>

<style scoped>
.accordeon-contenu[data-state='open'] { animation: ouvrir 300ms cubic-bezier(0.16, 1, 0.3, 1); }
.accordeon-contenu[data-state='closed'] { animation: fermer 200ms ease-out; }
@keyframes ouvrir { from { height: 0; } to { height: var(--reka-accordion-content-height); } }
@keyframes fermer { from { height: var(--reka-accordion-content-height); } to { height: 0; } }
</style>
