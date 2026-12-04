<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { useElementSize } from '@vueuse/core'
import { computed, reactive, ref } from 'vue'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import PastilleStatut from '@/components/PastilleStatut.vue'
import { useSansAnimation } from '@/composables/ecran.js'

/* L'aperçu de ce que survole le pointeur sur une carte : la photo quand il y
 * en a une, la catégorie, le nom, deux lignes de résumé, un état, et ce que
 * fera le clic. Il suit le pointeur sur un ressort et se range du côté où il
 * tient, hors du panneau posé sur la carte. D'un projet au suivant, il ne
 * clignote pas : le contenu passe en fondu et la hauteur suit en douceur.
 * Les lecteurs d'écran l'ignorent : la liste à côté dit la même chose.
 *
 * `contenu` : { cle, titre, image?, etiquette?: { nom?, couleur?, icone? },
 * texte?, precision?, avancement?: 0..1, etat?: { nom, couleur }, action? } */
const props = defineProps({
  // { x, y, contenu } : le pointeur dans la carte et ce qu'il survole
  etat: { type: Object, default: null },
  // La place prise par un panneau posé sur la carte
  marges: { type: Object, default: () => ({}) },
})

const LARGEUR = 288
const ECART = 18
const BORD = 12

const sansAnimation = useSansAnimation()
const calque = ref()
const mesure = ref()
const { width: largeurCalque, height: hauteurCalque } = useElementSize(calque)
const { height: hauteur } = useElementSize(mesure)
// Une photo n'apparaît qu'une fois chargée, sans carré blanc avant elle
const chargees = reactive(new Set())

// À droite et sous le pointeur, sinon du côté où l'aperçu tient
const place = computed(() => {
  if (!props.etat) return null
  const { x, y } = props.etat
  const { top = 0, right = 0, bottom = 0, left = 0 } = props.marges
  const h = hauteur.value || 220
  const droite = x + ECART + LARGEUR <= largeurCalque.value - right - BORD
  const dessous = y + ECART + h <= hauteurCalque.value - bottom - BORD
  const borne = (v, min, max) => Math.max(min, Math.min(v, Math.max(min, max)))
  return {
    x: borne(droite ? x + ECART : x - ECART - LARGEUR, left + BORD, largeurCalque.value - right - BORD - LARGEUR),
    y: borne(dessous ? y + ECART : y - ECART - h, top + BORD, hauteurCalque.value - bottom - BORD - h),
    origine: `${droite ? 'left' : 'right'} ${dessous ? 'top' : 'bottom'}`,
  }
})

const ressort = { type: 'spring', stiffness: 520, damping: 44, mass: 0.6 }
const transition = computed(() => (sansAnimation.value ? { duration: 0 } : {
  x: ressort,
  y: ressort,
  height: { type: 'spring', bounce: 0.1, duration: 0.38 },
  default: { type: 'spring', bounce: 0.22, duration: 0.36 },
}))
</script>

<template>
  <div ref="calque" class="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
    <AnimatePresence>
      <Motion
        v-if="place"
        key="apercu"
        data-apercu
        class="verre absolute top-0 left-0 w-72 overflow-hidden rounded-[22px] font-sans text-foreground"
        :style="{ transformOrigin: place.origine }"
        :initial="sansAnimation ? false : { x: place.x, y: place.y, opacity: 0, scale: 0.9 }"
        :animate="{ x: place.x, y: place.y, opacity: 1, scale: 1, ...(hauteur ? { height: hauteur } : {}) }"
        :exit="{ opacity: 0, scale: sansAnimation ? 1 : 0.96, transition: { duration: sansAnimation ? 0 : 0.14 } }"
        :transition="transition"
      >
        <div ref="mesure" class="relative">
          <AnimatePresence mode="popLayout" :initial="false">
            <Motion
              :key="etat.contenu.cle"
              class="w-72"
              :initial="{ opacity: 0 }"
              :animate="{ opacity: 1 }"
              :exit="{ opacity: 0, transition: { duration: sansAnimation ? 0 : 0.1 } }"
              :transition="{ duration: sansAnimation ? 0 : 0.22 }"
            >
              <div v-if="etat.contenu.image" class="relative h-36 overflow-hidden bg-muted">
                <img
                  :src="etat.contenu.image"
                  alt=""
                  decoding="async"
                  class="size-full object-cover transition-[opacity,scale] duration-700 ease-sortie"
                  :class="chargees.has(etat.contenu.image) ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'"
                  @load="chargees.add(etat.contenu.image)"
                />
                <span class="absolute inset-x-0 bottom-0 h-px bg-foreground/[0.06]" />
              </div>

              <div class="p-3.5">
                <div class="flex items-start gap-3">
                  <IconeDonnee
                    v-if="!etat.contenu.image && etat.contenu.etiquette?.icone"
                    :icone="etat.contenu.etiquette.icone"
                    :couleur="etat.contenu.etiquette.couleur"
                    class="size-10 rounded-xl text-sm"
                  />
                  <div class="min-w-0 flex-1">
                    <p v-if="etat.contenu.etiquette?.nom" class="mb-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span
                        v-if="etat.contenu.image && etat.contenu.etiquette.couleur"
                        class="size-1.5 shrink-0 rounded-full"
                        :style="{ backgroundColor: etat.contenu.etiquette.couleur }"
                      />
                      <span class="truncate">{{ etat.contenu.etiquette.nom }}</span>
                    </p>
                    <p class="line-clamp-2 text-[0.9375rem] leading-snug font-semibold text-pretty">{{ etat.contenu.titre }}</p>
                  </div>
                </div>

                <p v-if="etat.contenu.texte" class="mt-1.5 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted-foreground">{{ etat.contenu.texte }}</p>

                <div v-if="etat.contenu.avancement != null" class="mt-2.5 flex items-center gap-2">
                  <span class="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                    <span class="block h-full rounded-full bg-foreground/70" :style="{ width: `${etat.contenu.avancement * 100}%` }" />
                  </span>
                  <span v-if="etat.contenu.precision" class="shrink-0 text-[0.6875rem] text-muted-foreground tabular-nums">{{ etat.contenu.precision }}</span>
                </div>
                <p v-else-if="etat.contenu.precision" class="mt-1.5 truncate text-xs text-muted-foreground tabular-nums first-letter:uppercase">{{ etat.contenu.precision }}</p>

                <div
                  v-if="etat.contenu.etat || etat.contenu.action"
                  class="mt-3 flex items-center gap-2 border-t border-foreground/[0.07] pt-2.5"
                >
                  <PastilleStatut v-if="etat.contenu.etat" :libelle="etat.contenu.etat.nom" :couleur="etat.contenu.etat.couleur" class="h-5 px-2 text-[0.6875rem]" />
                  <span v-if="etat.contenu.action" class="ml-auto inline-flex items-center gap-1 text-xs font-medium">
                    {{ etat.contenu.action }}
                    <Icone :icone="ArrowRight02Icon" class="size-3.5" />
                  </span>
                </div>
              </div>
            </Motion>
          </AnimatePresence>
        </div>
      </Motion>
    </AnimatePresence>
  </div>
</template>
