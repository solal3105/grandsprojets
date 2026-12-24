<template>
  <div class="min-h-screen bg-white">
    <!-- Une page « document » (estimation budgétaire à imprimer) se passe de
         l'en-tête et du pied de page du site : elle porte les siens. Une page
         « écran » (la vidéo des salons) occupe tout l'écran. -->
    <template v-if="chrome">
      <!-- Le premier arrêt du clavier saute l'en-tête et son menu (RGAA 12.7) -->
      <a
        href="#contenu"
        class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-petit focus:font-medium focus:text-white"
      >Aller au contenu</a>
      <SiteHeader />
    </template>
    <main id="contenu" tabindex="-1" class="outline-none">
      <RouterView />
    </main>
    <SiteFooter v-if="chrome" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'

const route = useRoute()

/* Dans l'écran du salon (/video), une page du site s'ouvre dans son cadre avec
   ?salon=1 : la barre du salon porte le titre et le seul bouton de retour, le
   site n'y affiche ni son en-tête ni son pied. Lu une fois au chargement, pour
   que la navigation dans la page (ancres, réglages) ne les fasse pas revenir.
   Ouverte seule, la page les garde. */
const dansLeSalon = new URLSearchParams(window.location.search).get('salon') === '1' && window.self !== window.top
const chrome = computed(() => !route.meta.document && !route.meta.ecran && !dansLeSalon)
</script>
