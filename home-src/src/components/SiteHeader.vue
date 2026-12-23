<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300"
    :class="defile || ouvert || mobile ? 'border-b border-line bg-white/80 backdrop-blur-xl backdrop-saturate-150' : 'border-b border-transparent bg-transparent'"
  >
    <div class="conteneur flex h-16 items-center justify-between gap-6">
      <router-link to="/" class="shrink-0" aria-label="Open Projets, accueil">
        <LogoSvg :width="108" :height="42" />
      </router-link>

      <!-- Navigation : les modules d'abord, parce que c'est ce qu'on vend, puis
           ce qu'un acheteur public vient vérifier. -->
      <nav class="hidden items-center gap-1 lg:flex" aria-label="Principale">
        <div class="relative" @mouseenter="ouvrir" @mouseleave="fermerBientot">
          <button
            type="button"
            class="lien-nav inline-flex items-center gap-1"
            :class="{ 'lien-nav--actif': surModule }"
            :aria-expanded="ouvert"
            aria-controls="menu-modules"
            @click="ouvert = !ouvert"
          >
            Modules
            <Icone :icone="ArrowDown01Icon" class="h-3.5 w-3.5 opacity-50 transition-transform duration-200" :class="{ 'rotate-180': ouvert }" />
          </button>

          <div class="absolute left-1/2 top-full w-[760px] -translate-x-1/2 pt-3" :class="{ 'pointer-events-none': !ouvert }">
          <Transition name="menu">
              <div v-show="ouvert" id="menu-modules" class="grid grid-cols-[1fr_300px] overflow-hidden rounded-2xl border border-line bg-white shadow-flottant">
                <ul class="p-2">
                  <li v-for="m in modules" :key="m.key">
                    <router-link
                      :to="`/${m.key}`"
                      class="flex items-start gap-3.5 rounded-xl p-3 transition-colors hover:bg-paper"
                      @mouseenter="apercu = m.key"
                      @focus="apercu = m.key"
                    >
                      <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" :class="m.tone.bg">
                        <Icone :icone="m.icon" class="h-4 w-4" :class="m.tone.text" />
                      </span>
                      <span class="min-w-0">
                        <span class="block font-heading text-corps font-medium tracking-[-0.01em] text-ink">{{ m.name }}</span>
                        <span class="mt-0.5 block text-legende leading-snug text-ink-muted">{{ m.tagline }}</span>
                      </span>
                    </router-link>
                  </li>
                </ul>
                <!-- L'aperçu montre le module survolé tel qu'il est, sur sa vraie
                     capture : on sait ce qu'on va trouver avant de cliquer. -->
                <div class="relative flex flex-col justify-end overflow-hidden border-l border-line bg-paper p-5">
                  <img
                    v-for="m in modules" :key="m.key"
                    :src="`${base}${m.capture.src}`" alt="" loading="lazy"
                    class="absolute inset-0 h-full w-full object-cover object-top-left transition-opacity duration-300"
                    :class="apercu === m.key ? 'opacity-100' : 'opacity-0'"
                  />
                  <span class="absolute inset-0 bg-linear-to-t from-white via-white/70 to-transparent" />
                  <p class="relative text-legende leading-snug text-ink-soft">
                    Chaque module s'active séparément et rejoint la même carte que les autres.
                  </p>
                </div>
              </div>
          </Transition>
          </div>
        </div>

        <router-link
          v-for="l in flatLinks.filter((l) => !l.exact)" :key="l.label"
          :to="l.to" class="lien-nav" active-class="lien-nav--actif"
        >{{ l.label }}</router-link>
      </nav>

      <div class="hidden items-center gap-2 lg:flex">
        <Bouton :href="DEMO_KIOSK_URL" variante="fantome" taille="sm">La carte de ma commune</Bouton>
        <Bouton :to="CONTACT_URL" taille="sm">Demander une démo</Bouton>
      </div>

      <Button
        variant="ghost" size="icon-lg"
        class="-mr-2 lg:hidden"
        :aria-expanded="mobile"
        aria-controls="menu-mobile"
        :aria-label="mobile ? 'Fermer le menu' : 'Ouvrir le menu'"
        @click="mobile = !mobile"
      >
        <Icone v-if="mobile" :icone="Cancel01Icon" class="size-5" />
        <Icone v-else :icone="Menu01Icon" class="size-5" />
      </Button>
    </div>

    <Transition name="menu">
      <div v-if="mobile" id="menu-mobile" class="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-white lg:hidden" @click="suivreLien">
        <div class="conteneur py-6">
          <p class="chapeau">Les modules</p>
          <ul class="mt-3 divide-y divide-line">
            <li v-for="m in modules" :key="m.key">
              <router-link :to="`/${m.key}`" class="flex items-center gap-3.5 py-3.5">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" :class="m.tone.bg">
                  <Icone :icone="m.icon" class="h-4 w-4" :class="m.tone.text" />
                </span>
                <span class="font-heading text-accroche font-medium text-ink">{{ m.name }}</span>
              </router-link>
            </li>
          </ul>
          <ul class="mt-6 border-t border-line pt-4">
            <li v-for="l in flatLinks" :key="l.label">
              <router-link :to="l.to" class="block py-2.5 text-accroche text-ink">{{ l.label }}</router-link>
            </li>
          </ul>
          <div class="mt-8 flex flex-col gap-2.5">
            <Bouton :to="CONTACT_URL" taille="lg">Demander une démo</Bouton>
            <Bouton :href="DEMO_KIOSK_URL" variante="contour" taille="lg">La carte de ma commune</Bouton>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup>
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowDown01Icon, Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons'
import LogoSvg from '@/components/LogoSvg.vue'
import Bouton from '@/components/Bouton.vue'
import { modules } from '../data/modules.js'
import { flatLinks, CONTACT_URL } from '../data/nav.js'
import { DEMO_KIOSK_URL } from '@/data/siteUrls.js'

const base = import.meta.env.BASE_URL
const route = useRoute()
const ouvert = ref(false)
const mobile = ref(false)
const defile = ref(false)
const apercu = ref(modules[0].key)
const surModule = computed(() => !!route.meta.moduleKey)

let minuteur
function ouvrir() { clearTimeout(minuteur); ouvert.value = true }
// Un court délai : le pointeur qui traverse l'espace entre le bouton et le
// panneau ne le referme pas.
function fermerBientot() { minuteur = setTimeout(() => { ouvert.value = false }, 120) }

watch(() => route.fullPath, () => { ouvert.value = false; mobile.value = false })

/* Chaque lien du menu le referme, y compris vers la page où l'on est déjà :
 * le routeur ne navigue pas alors (l'adresse ne change pas), il vise
 * seulement l'ancre. Un lien sans ancre remonte en haut de la page, comme le
 * ferait un lien ordinaire du navigateur. */
function suivreLien(e) {
  const lien = e.target.closest('a[href]')
  if (!lien) return
  mobile.value = false
  if (lien.href === location.href && !lien.hash) nextTick(() => window.scrollTo({ top: 0 }))
}
watch(mobile, (v) => { document.documentElement.style.overflow = v ? 'hidden' : '' })

const surDefilement = () => { defile.value = window.scrollY > 8 }
const surTouche = (e) => { if (e.key === 'Escape') { ouvert.value = false; mobile.value = false } }
onMounted(() => {
  surDefilement()
  window.addEventListener('scroll', surDefilement, { passive: true })
  document.addEventListener('keydown', surTouche)
})
onUnmounted(() => {
  window.removeEventListener('scroll', surDefilement)
  document.removeEventListener('keydown', surTouche)
  document.documentElement.style.overflow = ''
})
</script>

<style scoped>
@reference "@/style.css";
.lien-nav {
  @apply rounded-full px-3.5 py-2 text-petit text-ink-soft transition-colors duration-200;
}
.lien-nav:hover { @apply bg-black/4 text-ink; }
.lien-nav--actif { @apply text-ink; }

.menu-enter-active, .menu-leave-active { transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
.menu-enter-from, .menu-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
