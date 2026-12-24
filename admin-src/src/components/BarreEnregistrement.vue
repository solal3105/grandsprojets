<script setup>
import { nextTick, ref, watch } from 'vue'
import { AnimatePresence, Motion } from 'motion-v'
import BoutonAttente from '@/components/BoutonAttente.vue'
import { precedentAtteignable } from '@/lib/focus.js'

/* La barre qui monte au bas de l'écran dès qu'un réglage a changé : on
 * enregistre, ou on revient à ce qui est en place. Tant que rien n'a changé,
 * elle reste cachée : la page dit d'elle-même que tout est enregistré. Un
 * formulaire de création la garde visible, avec son propre `message`, une
 * `annulation` qui ramène à la liste et, sur téléphone, son `libelleCourt`.
 * Au clavier, ses boutons gardent le focus pendant l'envoi ; quand elle se
 * cache (enregistré, annulé), le focus revient au dernier champ avant elle. */
const props = defineProps({
  visible: { type: Boolean, default: false },
  envoi: { type: Boolean, default: false },
  libelle: { type: String, default: 'Enregistrer' },
  libelleCourt: { type: String, default: 'Enregistrer' },
  message: { type: String, default: 'Modifications non enregistrées' },
  annulation: { type: String, default: 'Annuler les modifications' },
})
const emit = defineEmits(['enregistrer', 'annuler'])

const place = ref(null)
// Le formulaire peut se reposer en même temps (enregistré) : on cherche le champ une fois la page à jour
watch(() => props.visible, async (v) => {
  if (v || !place.value?.contains(document.activeElement)) return
  await nextTick()
  precedentAtteignable(place.value)?.focus()
}, { flush: 'sync' })
</script>

<template>
  <div ref="place" class="sticky bottom-4 z-30 mt-8 flex justify-center" :aria-hidden="!visible">
    <AnimatePresence>
      <Motion
        v-if="visible"
        :initial="{ opacity: 0, y: 16 }"
        :animate="{ opacity: 1, y: 0 }"
        :exit="{ opacity: 0, y: 16 }"
        :transition="{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }"
        role="region"
        :aria-label="message"
        class="flex w-full items-center gap-2 rounded-full bg-popover p-2 text-popover-foreground shadow-lg ring-1 ring-foreground/10 sm:w-auto sm:pl-5"
      >
        <p class="hidden pr-2 text-sm font-medium whitespace-nowrap sm:block">{{ message }}</p>
        <BoutonAttente variant="ghost" class="flex-1 sm:flex-none" :indisponible="envoi" @click="emit('annuler')"><span class="sm:hidden">Annuler</span><span class="max-sm:hidden">{{ annulation }}</span></BoutonAttente>
        <BoutonAttente class="flex-1 sm:flex-none" :indisponible="envoi" @click="emit('enregistrer')">
          <template v-if="envoi">Enregistrement…</template>
          <template v-else><span class="sm:hidden">{{ libelleCourt }}</span><span class="max-sm:hidden">{{ libelle }}</span></template>
        </BoutonAttente>
      </Motion>
    </AnimatePresence>
  </div>
</template>
