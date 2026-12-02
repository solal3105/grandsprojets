<script setup>
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-vue-next'
import { etat, retirer } from './affichage.js'

/* Les messages de l'administration, en haut de la page (au-dessus du contenu,
 * à côté du menu) : en bas, ils couvraient les boutons des panneaux latéraux.
 * Les classes adm-toast--* sont les repères des essais automatiques. */
const ICONES = { success: CheckCircle2, error: XCircle, warning: AlertTriangle, info: Info }
const TEINTES = { success: 'text-success', error: 'text-destructive', warning: 'text-warning', info: 'text-muted-foreground' }
</script>

<template>
  <section
    aria-label="Messages"
    class="pointer-events-none fixed inset-x-0 top-0 z-[300] flex flex-col items-center gap-2 p-4 min-[769px]:pl-[calc(16rem+1rem)]"
  >
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-2 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-for="m in etat.messages"
        :key="m.id"
        :data-message="m.id"
        :role="m.type === 'error' ? 'alert' : 'status'"
        :class="['adm-toast', `adm-toast--${m.type}`, 'pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-lg border bg-background p-4 text-sm shadow-lg']"
      >
        <component :is="ICONES[m.type] || Info" :class="['mt-0.5 size-4 shrink-0', TEINTES[m.type]]" aria-hidden="true" />
        <p class="flex-1 text-pretty">{{ m.texte }}</p>
        <button
          type="button"
          class="-m-1 rounded-sm p-1 text-muted-foreground opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Fermer le message"
          @click="retirer(m.id)"
        >
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </section>
</template>
