<script setup>
import Icone from '@/components/Icone.vue'
// Foire aux questions : l'accordéon de shadcn-vue, une question ouverte à la
// fois, navigable au clavier, annoncée aux lecteurs d'écran. Le site le pose à
// plat, sans cadre, entre deux filets.
import { Add01Icon } from '@hugeicons/core-free-icons'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

defineProps({
  questions: { type: Array, required: true }, // [{ question, reponse }]
  sombre: { type: Boolean, default: false },
})
</script>

<template>
  <Accordion type="single" collapsible class="rounded-none border-0 divide-y" :class="sombre ? 'divide-white/10' : 'divide-line'">
    <AccordionItem v-for="(q, i) in questions" :key="q.question" :value="`q${i}`" class="border-0 data-[state=open]:bg-transparent">
      <AccordionTrigger
        class="items-center px-0 py-5 font-heading text-accroche font-medium tracking-[-0.01em] hover:no-underline sm:text-lg"
        :class="sombre ? 'text-white' : 'text-ink'"
      >
        {{ q.question }}
        <template #icon>
          <Icone :icone="Add01Icon" class="size-4 shrink-0 opacity-50 transition-transform duration-300 group-aria-expanded/accordion-trigger:rotate-45" />
        </template>
      </AccordionTrigger>
      <AccordionContent class="px-0 pb-0">
        <p class="max-w-[680px] pb-6 text-corps leading-relaxed" :class="sombre ? 'text-white/60' : 'text-ink-soft'">{{ q.reponse }}</p>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
