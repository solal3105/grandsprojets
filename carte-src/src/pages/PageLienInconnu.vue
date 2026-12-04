<script setup>
import { Motion } from 'motion-v'
import { ArrowRight02Icon, MapsLocation01Icon } from '@hugeicons/core-free-icons'
import { onMounted, ref } from 'vue'
import CarteSurvol from '@/components/compte/CarteSurvol.vue'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import { Button } from '@/components/ui/button'
import { useSansAnimation } from '@/composables/ecran.js'

/* Une adresse courte qui ne mène nulle part (/l/{code}, servie en 404 par
 * l'edge lien-court) : la page redit l'adresse tapée, souligne ce qui cloche
 * comme une faute de frappe, et propose où aller, sur la France qui tourne
 * lentement derrière, comme les pages de compte. */
const sansAnimation = useSansAnimation()

// Le code tel qu'on l'a tapé, sans rien d'autre que des lettres, des chiffres et des tirets
const code = (() => {
  try {
    return decodeURIComponent(window.location.pathname.replace(/^\/l\/?/, '').replace(/\/$/, '')).replace(/[^a-z0-9-]/gi, '').slice(0, 40)
  } catch {
    return ''
  }
})()

// Le soulignement arrive une fois l'adresse lue
const souligne = ref(false)
onMounted(() => setTimeout(() => { souligne.value = true }, sansAnimation.value ? 0 : 900))

const suite = (rang) => (sansAnimation.value ? {} : {
  initial: { opacity: 0, y: 12, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.25 + rang * 0.08 },
})
</script>

<template>
  <div class="fixed inset-0 overflow-hidden">
    <CarteSurvol />

    <div class="absolute inset-0 grid place-items-center overflow-y-auto p-3 sm:p-6">
      <Motion
        as="main"
        class="verre relative z-10 w-full max-w-[27rem] rounded-[28px] px-6 pt-6 pb-7 sm:px-8 sm:pt-7 sm:pb-8"
        :initial="sansAnimation ? false : { opacity: 0, y: 24, scale: 0.97 }"
        :animate="{ opacity: 1, y: 0, scale: 1 }"
        :transition="{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }"
      >
        <Marque />

        <Motion v-bind="suite(0)" class="mt-10">
          <p class="inline-flex max-w-full items-center rounded-full bg-foreground/[0.06] px-3.5 py-1.5 font-mono text-[0.8125rem] text-muted-foreground">
            <span class="shrink-0">openprojets.com/l/</span>
            <span
              class="truncate text-foreground underline decoration-wavy decoration-[1.5px] underline-offset-[5px] transition-[text-decoration-color] duration-700"
              :class="souligne ? 'decoration-destructive' : 'decoration-transparent'"
            >{{ code || '…' }}</span>
          </p>
        </Motion>

        <Motion v-bind="suite(1)">
          <h1 class="mt-5 text-[1.75rem] leading-[1.15] font-semibold tracking-tight">Ce lien n'existe pas</h1>
          <p class="mt-2.5 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">
            Cette adresse ne mène nulle part. Elle a peut-être été recopiée avec une lettre en moins, ou n'a jamais été créée.
          </p>
        </Motion>

        <Motion v-bind="suite(2)" class="mt-8 flex flex-col gap-2">
          <Button as="a" href="/" size="lg" class="h-11 text-[0.9375rem]">
            Voir la page d'accueil
            <Icone :icone="ArrowRight02Icon" class="size-4" />
          </Button>
          <Button as="a" href="/ville/" variant="outline" size="lg" class="h-11 text-[0.9375rem]">
            <Icone :icone="MapsLocation01Icon" class="size-4" />
            Trouver la carte d'une ville
          </Button>
        </Motion>
      </Motion>
    </div>
  </div>
</template>
