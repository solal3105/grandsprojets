<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { onMounted, ref } from 'vue'
import { AlertCircleIcon, Loading03Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import { Button } from '@/components/ui/button'
import { useSansAnimation } from '@/composables/ecran.js'
import { deconnecter } from '@/lib/compte.js'

/* La déconnexion, à l'adresse /logout/ : la session se ferme, puis la
 * personne revient sur le site. Si la base ne répond pas, la session reste
 * ouverte : la page le dit et propose de réessayer. */
const sansAnimation = useSansAnimation()
const etat = ref('encours')

const ICONES = { encours: Loading03Icon, faite: Tick02Icon, echec: AlertCircleIcon }
const TEXTES = {
  encours: { titre: 'Déconnexion', texte: 'Nous fermons votre session.' },
  faite: { titre: 'Session fermée', texte: 'Retour au site dans un instant.' },
  echec: { titre: "La déconnexion n'a pas abouti", texte: 'Votre session est toujours ouverte. Vérifiez votre connexion à internet, puis réessayez.' },
}
const bascule = () => (sansAnimation.value ? {} : {
  initial: { opacity: 0, y: 12, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -8, filter: 'blur(6px)' },
  transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
})

async function fermer() {
  etat.value = 'encours'
  if (!(await deconnecter())) {
    etat.value = 'echec'
    return
  }
  etat.value = 'faite'
  setTimeout(() => window.location.replace('/'), sansAnimation.value ? 300 : 1100)
}
onMounted(fermer)
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-background px-6 py-6 sm:px-10">
    <header>
      <Marque />
    </header>

    <main class="flex flex-1 items-center justify-center py-12">
      <div class="w-full max-w-sm">
        <AnimatePresence mode="wait">
          <Motion :key="etat" v-bind="bascule()" role="status">
            <h1 class="text-[1.75rem] leading-[1.15] font-semibold tracking-tight">{{ TEXTES[etat].titre }}</h1>
            <p class="mt-2.5 flex gap-2 text-[0.9375rem] leading-relaxed text-muted-foreground">
              <Icone :icone="ICONES[etat]" class="mt-[3px] size-4 shrink-0" :class="{ 'animate-spin': etat === 'encours', 'text-destructive': etat === 'echec' }" />
              {{ TEXTES[etat].texte }}
            </p>
            <div v-if="etat === 'echec'" class="mt-8 flex flex-col gap-2 sm:flex-row">
              <Button size="lg" class="h-11 flex-1 text-[0.9375rem]" @click="fermer">Réessayer</Button>
              <Button as="a" href="/" variant="outline" size="lg" class="h-11 flex-1 text-[0.9375rem]">Retour au site</Button>
            </div>
          </Motion>
        </AnimatePresence>
      </div>
    </main>
  </div>
</template>
