<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { useElementSize } from '@vueuse/core'
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import Photo from '@/components/Photo.vue'
import PastilleStatut from '@/components/PastilleStatut.vue'
import { useSansAnimation } from '@/composables/ecran.js'

/* L'aperçu de ce que survole le pointeur sur une carte : la photo quand il y
 * en a une, la catégorie, le nom, deux lignes de résumé, un état, et ce que
 * fera le clic. Il suit le pointeur sur un ressort et se range du côté où il
 * tient, hors du panneau posé sur la carte. D'un projet au suivant, il ne
 * clignote pas : le contenu passe en fondu et la hauteur suit en douceur.
 * Les lecteurs d'écran l'ignorent : la liste à côté dit la même chose.
 *
 * `contenu` : { cle, titre, image?, format? (de Photo), etiquette?:
 * { nom?, couleur?, icone? }, texte?, precision?, avancement?: 0..1, etat?: { nom, couleur }, action? } */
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
// Le dernier contenu montré : l'aperçu qui s'efface (etat passé à null) le garde jusqu'au bout
const contenu = shallowRef(null)
watch(() => props.etat?.contenu, (c) => { if (c) contenu.value = c }, { immediate: true })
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
              :key="contenu.cle"
              class="w-72"
              :initial="{ opacity: 0 }"
              :animate="{ opacity: 1 }"
              :exit="{ opacity: 0, transition: { duration: sansAnimation ? 0 : 0.1 } }"
              :transition="{ duration: sansAnimation ? 0 : 0.22 }"
            >
              <div v-if="contenu.image" class="relative h-36 overflow-hidden bg-muted">
                <Photo
                  :src="contenu.image"
                  :format="contenu.format"
                  class="size-full object-cover transition-[opacity,scale] duration-700 ease-sortie"
                  :class="chargees.has(contenu.image) ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'"
                  @load="chargees.add(contenu.image)"
                />
                <span class="absolute inset-x-0 bottom-0 h-px bg-foreground/[0.06]" />
              </div>

              <div class="p-3.5">
                <div class="flex items-start gap-3">
                  <IconeDonnee
                    v-if="!contenu.image && contenu.etiquette?.icone"
                    :icone="contenu.etiquette.icone"
                    :couleur="contenu.etiquette.couleur"
                    class="size-10 rounded-xl text-sm"
                  />
                  <div class="min-w-0 flex-1">
                    <p v-if="contenu.etiquette?.nom" class="mb-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span
                        v-if="contenu.image && contenu.etiquette.couleur"
                        class="size-1.5 shrink-0 rounded-full"
                        :style="{ backgroundColor: contenu.etiquette.couleur }"
                      />
                      <span class="truncate">{{ contenu.etiquette.nom }}</span>
                    </p>
                    <p class="line-clamp-2 text-[0.9375rem] leading-snug font-semibold text-pretty">{{ contenu.titre }}</p>
                  </div>
                </div>

                <p v-if="contenu.texte" class="mt-1.5 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted-foreground">{{ contenu.texte }}</p>

                <div v-if="contenu.avancement != null" class="mt-2.5 flex items-center gap-2">
                  <span class="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                    <span class="block h-full rounded-full bg-foreground/70" :style="{ width: `${contenu.avancement * 100}%` }" />
                  </span>
                  <span v-if="contenu.precision" class="shrink-0 text-[0.6875rem] text-muted-foreground tabular-nums">{{ contenu.precision }}</span>
                </div>
                <p v-else-if="contenu.precision" class="mt-1.5 truncate text-xs text-muted-foreground tabular-nums first-letter:uppercase">{{ contenu.precision }}</p>

                <div
                  v-if="contenu.etat || contenu.action"
                  class="mt-3 flex items-center gap-2 border-t border-foreground/[0.07] pt-2.5"
                >
                  <PastilleStatut v-if="contenu.etat" :libelle="contenu.etat.nom" :couleur="contenu.etat.couleur" class="h-5 px-2 text-[0.6875rem]" />
                  <span v-if="contenu.action" class="ml-auto inline-flex items-center gap-1 text-xs font-medium">
                    {{ contenu.action }}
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
