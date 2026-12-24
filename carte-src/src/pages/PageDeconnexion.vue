<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { onMounted, ref } from 'vue'
import { AlertCircleIcon, Loading03Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import { Button } from '@/components/ui/button'
import { useSansAnimation } from '@/composables/ecran.js'
import { fermerSession } from '@admin/session.js'

/* La déconnexion, à l'adresse /logout/ : la session se ferme, puis la
 * personne revient sur le site. Elle quitte cet appareil même si le serveur
 * ne répond pas ; la page dit alors qu'elle reste peut-être ouverte sur les
 * autres appareils du compte, que le serveur n'a pas pu fermer. */
const sansAnimation = useSansAnimation()
const etat = ref('encours')

const ICONES = { encours: Loading03Icon, faite: Tick02Icon, appareil: AlertCircleIcon }
const TEXTES = {
  encours: { titre: 'Déconnexion', texte: 'Nous fermons votre session.' },
  faite: { titre: 'Session fermée', texte: 'Retour au site dans un instant.' },
  appareil: {
    titre: 'Session fermée sur cet appareil',
    texte: "Le serveur n'a pas répondu : votre session reste peut-être ouverte sur vos autres appareils. Pour la fermer là-bas, déconnectez-vous depuis chacun d'eux.",
  },
}
const bascule = () => (sansAnimation.value ? {} : {
  initial: { opacity: 0, y: 12, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -8, filter: 'blur(6px)' },
  transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
})

onMounted(async () => {
  if (!(await fermerSession())) {
    etat.value = 'appareil'
    return
  }
  etat.value = 'faite'
  setTimeout(() => window.location.replace('/'), sansAnimation.value ? 300 : 1100)
})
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
              <Icone :icone="ICONES[etat]" class="mt-[3px] size-4 shrink-0" :class="{ 'animate-spin': etat === 'encours', 'text-warning': etat === 'appareil' }" />
              {{ TEXTES[etat].texte }}
            </p>
            <Button v-if="etat === 'appareil'" as="a" href="/" size="lg" class="mt-8 h-11 w-full text-[0.9375rem]">Retour au site</Button>
          </Motion>
        </AnimatePresence>
      </div>
    </main>
  </div>
</template>
