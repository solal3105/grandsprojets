<script setup>
import { AnimatePresence, Motion, useAnimate, useMotionTemplate, useSpring, useTransform } from 'motion-v'
import { useMediaQuery } from '@vueuse/core'
import { computed, ref } from 'vue'
import { CONTACT, FORMAT, LOGOS, MENTION_IGN, PAPIER } from '@/lib/carte-postale/composer.js'

/* La carte postale à l'écran, au format du papier (100 x 148 mm) : ce n'est
 * pas un aperçu posé à côté d'un éditeur, c'est l'éditeur. On glisse sur sa
 * photo pour cadrer, la molette zoome. Toutes ses mesures sont des fractions
 * de sa largeur (`--cp-l`), les mêmes que celles de l'image imprimée
 * (FORMAT de composer.js) : l'écran et le papier cadrent et s'écrivent pareil.
 *
 * Au survol, elle s'incline autour de son centre (6 degrés au plus), portée
 * par des ressorts, et un reflet glisse sur elle. Ce n'est pas qu'un décor :
 * une carte inclinée fausse les coordonnées que MapLibre lit du pointeur, le
 * glissé dériverait. Dès un appui ou un coup de molette sur la photo, elle
 * revient donc à plat d'un coup, avant que MapLibre lise le geste, et le reste
 * jusqu'à la sortie du pointeur. Rien de cela sur écran tactile, ni pour qui a
 * demandé moins d'animations. */
const props = defineProps({
  largeur: { type: Number, required: true },
  attente: { type: Boolean, default: true },
  bandeau: { type: Boolean, default: true },
  inscription: { type: String, default: '' },
  accroche: { type: String, default: '' },
  // Change à chaque époque posée : la lumière balaie la photo
  balayage: { type: String, default: '' },
  sansAnimation: { type: Boolean, default: false },
})

const pointeurFin = useMediaQuery('(hover: hover) and (pointer: fine)')
const inclinable = computed(() => pointeurFin.value && !props.sansAnimation)

const RESSORT = { stiffness: 170, damping: 20, mass: 0.7 }
const rx = useSpring(0, RESSORT)
const ry = useSpring(0, RESSORT)
// Le reflet suit l'inclinaison : c'est lui qui fait lire « objet » plutôt que « rectangle »
const angleReflet = useTransform(ry, (y) => 115 + y * 3.5)
const forceReflet = useTransform([rx, ry], ([x, y]) => 0.18 + Math.hypot(x, y) * 0.03)
const reflet = useMotionTemplate`linear-gradient(${angleReflet}deg, transparent 30%, oklch(1 0 0 / 0.16) 46%, oklch(1 0 0 / 0.03) 58%, transparent 70%)`

let aPlat = false
const objet = ref()

function suivre(e) {
  if (!inclinable.value || aPlat || e.pointerType !== 'mouse' || e.buttons) return
  const r = objet.value.getBoundingClientRect()
  const borne = (v) => Math.max(-1, Math.min(1, v))
  ry.set(borne((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 6)
  rx.set(-borne((e.clientY - r.top - r.height / 2) / (r.height / 2)) * 5)
}
function relacher() {
  aPlat = false
  rx.set(0)
  ry.set(0)
}
// Avant que MapLibre lise le geste, la carte revient à plat, sans ressort
function mettreAPlat() {
  aPlat = true
  rx.jump(0)
  ry.jump(0)
}

/* Le déclic : la carte s'enfonce un instant sous un éclair, comme sous
 * l'obturateur. Pendant la capture, elle reste à plat. */
const [, animer] = useAnimate()
const eclair = ref(0)
function declencher() {
  mettreAPlat()
  if (props.sansAnimation) return
  eclair.value++
  animer(objet.value, { scale: [1, 0.972, 1] }, { duration: 0.55, ease: [0.16, 1, 0.3, 1] })
}

const carte = ref()
defineExpose({ carte, declencher, mettreAPlat, relacher })

const papier = computed(() => ({
  '--cp-l': `${props.largeur}px`,
  '--papier': PAPIER.fond,
  '--encre': PAPIER.encre,
  '--gris': PAPIER.gris,
  '--nuit': PAPIER.nuit,
  height: `${props.largeur * FORMAT.rapport}px`,
}))
// La part de la photo : 70 % avec le bandeau, toute la carte sans
const hauteurImage = computed(() => (props.bandeau ? `${FORMAT.image * 100}%` : '100%'))

const ENTREE = { type: 'spring', bounce: 0.28, duration: 1.5, delay: 0.15 }
const LIGNES = (texte) => String(texte || '').split('\n')
</script>

<template>
  <div class="relative [perspective:1400px]" :style="{ width: `${largeur}px` }">
    <!-- L'entrée en chute douce, puis l'inclinaison au pointeur sur un second plan -->
    <Motion
      :initial="sansAnimation ? false : { opacity: 0, y: -70, rotateX: 22, scale: 0.94 }"
      :animate="{ opacity: 1, y: 0, rotateX: 0, scale: 1 }"
      :transition="ENTREE"
      class="[transform-style:preserve-3d]"
    >
      <Motion
        :style="{ rotateX: rx, rotateY: ry }"
        class="[transform-style:preserve-3d]"
        @pointermove="suivre"
        @pointerleave="relacher"
      >
        <div
          ref="objet"
          data-carte-postale
          :data-bandeau="bandeau ? 'oui' : 'non'"
          class="relative overflow-hidden rounded-[9px] bg-(--papier) shadow-[0_1px_0_rgb(255_255_255/0.5)_inset,0_70px_120px_-40px_rgb(0_0_0/0.95),0_20px_46px_-18px_rgb(0_0_0/0.75)]"
          :style="papier"
        >
          <!-- La photo : la carte de l'époque, et ce qu'on écrit dessus -->
          <div
            class="relative overflow-hidden bg-(--nuit)"
            :style="{ height: hauteurImage }"
            @pointerdown.capture="mettreAPlat"
            @wheel.capture.passive="mettreAPlat"
          >
            <div class="absolute inset-0">
              <div ref="carte" class="size-full" aria-label="Carte à cadrer : glissez pour déplacer, molette pour zoomer" role="application" />
            </div>
            <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-linear-to-t from-[rgb(6_10_18/0.86)] to-transparent" />

            <!-- La lumière balaie la photo à chaque époque posée -->
            <AnimatePresence>
              <Motion
                v-if="balayage && !sansAnimation"
                :key="balayage"
                class="pointer-events-none absolute inset-y-0 -left-1/2 w-[200%] bg-linear-[105deg] from-transparent from-35% via-white/30 via-50% to-transparent to-65% mix-blend-soft-light"
                :initial="{ x: '-60%', opacity: 1 }"
                :animate="{ x: '60%', opacity: 0.2 }"
                :exit="{ opacity: 0 }"
                :transition="{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }"
              />
            </AnimatePresence>

            <!-- Avant le choix d'un lieu : Paris dessiné par Cassini tourne sous ce titre -->
            <AnimatePresence>
              <Motion
                v-if="attente"
                key="attente"
                class="absolute inset-0 flex items-end bg-linear-to-t from-[rgb(6_10_18/0.7)] via-transparent to-transparent p-[calc(var(--cp-l)*0.066)] pb-[calc(var(--cp-l)*0.08)]"
                :exit="{ opacity: 0 }"
                :transition="{ duration: 0.9 }"
              >
                <Motion
                  as="p"
                  class="text-[calc(var(--cp-l)*0.062)] leading-[1.15] font-semibold tracking-tight text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.7)]"
                  :initial="sansAnimation ? false : { opacity: 0, y: 16, filter: 'blur(10px)' }"
                  :animate="{ opacity: 1, y: 0, filter: 'blur(0px)' }"
                  :transition="{ duration: 1, delay: 0.9, ease: [0.16, 1, 0.3, 1] }"
                >
                  Votre commune,<br>vue d'une autre époque
                </Motion>
              </Motion>
            </AnimatePresence>

            <p
              v-if="!attente && inscription"
              data-inscription
              class="pointer-events-none absolute left-[calc(var(--cp-l)*0.066)] text-[calc(var(--cp-l)*0.0457)] leading-[1.24] font-semibold text-white [overflow-wrap:anywhere] [text-shadow:0_2px_14px_rgb(0_0_0/0.8)]"
              :class="bandeau
                ? 'right-[calc(var(--cp-l)*0.066)] bottom-[calc(var(--cp-l)*0.05)]'
                : 'right-[calc(var(--cp-l)*0.256)] bottom-[calc(var(--cp-l)*0.108)]'"
            >
              {{ inscription }}
            </p>
          </div>

          <!-- Le bandeau, toujours le même : c'est la signature de l'objet. Le logo
               y est en couleur, seule note vive sur le papier. -->
          <div
            v-if="bandeau"
            class="grid grid-cols-[1fr_auto] items-start gap-[calc(var(--cp-l)*0.034)] bg-(--papier) px-[calc(var(--cp-l)*0.066)] pt-[calc(var(--cp-l)*0.03)] text-(--encre)"
            :style="{ height: `${(1 - FORMAT.image) * 100}%` }"
          >
            <div>
              <img :src="LOGOS.couleur" alt="Open Projets" class="mb-[calc(var(--cp-l)*0.015)] block h-auto w-[calc(var(--cp-l)*0.22)]">
              <p class="text-[calc(var(--cp-l)*0.0406)] leading-[1.3] font-bold tracking-[-0.01em]">
                <template v-for="(ligne, i) in LIGNES(accroche)" :key="i">
                  <br v-if="i">{{ ligne }}
                </template>
              </p>
              <p class="mt-[calc(var(--cp-l)*0.045)] text-[max(11px,calc(var(--cp-l)*0.032))] leading-[1.26] font-semibold">
                {{ CONTACT.email }}<br>{{ CONTACT.telephone }}
              </p>
            </div>
            <div class="flex w-[calc(var(--cp-l)*0.24)] flex-col items-center gap-[calc(var(--cp-l)*0.008)] self-center">
              <img :src="CONTACT.qr" alt="QR code vers le site Open Projets" width="222" height="222" class="block h-auto w-full">
              <span class="text-center text-[max(11px,calc(var(--cp-l)*0.0237))] leading-[1.24] text-(--gris)">{{ CONTACT.site }}</span>
            </div>
          </div>

          <!-- La mention de l'IGN, obligatoire, à 5 mm du bord comme sur le papier -->
          <p
            class="pointer-events-none absolute bottom-[calc(var(--cp-l)*0.05)] left-[calc(var(--cp-l)*0.066)] text-[max(11px,calc(var(--cp-l)*0.0203))] leading-none"
            :class="bandeau ? 'text-(--gris)' : 'text-white/85 [text-shadow:0_1px_6px_rgb(0_0_0/0.6)]'"
          >
            {{ MENTION_IGN }}
          </p>
          <!-- Sans le bandeau, la carte reste signée en bas à droite -->
          <div
            v-if="!bandeau"
            class="pointer-events-none absolute right-[calc(var(--cp-l)*0.066)] bottom-[calc(var(--cp-l)*0.05)] flex w-[calc(var(--cp-l)*0.16)] flex-col items-center gap-[calc(var(--cp-l)*0.008)]"
          >
            <img :src="LOGOS.blanc" alt="Open Projets" class="block h-auto w-[calc(var(--cp-l)*0.14)]">
            <span class="text-[max(11px,calc(var(--cp-l)*0.0203))] leading-none whitespace-nowrap text-white/85 [text-shadow:0_1px_6px_rgb(0_0_0/0.6)]">{{ CONTACT.site }}</span>
          </div>

          <!-- Le reflet, et l'éclair du déclic -->
          <Motion as="span" class="pointer-events-none absolute inset-0 mix-blend-screen" :style="{ backgroundImage: reflet, opacity: forceReflet }" aria-hidden="true" />
          <Motion
            v-if="eclair"
            :key="eclair"
            as="span"
            class="pointer-events-none absolute inset-0 bg-white"
            :initial="{ opacity: 0.92 }"
            :animate="{ opacity: 0 }"
            :transition="{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }"
            aria-hidden="true"
          />
        </div>
      </Motion>
    </Motion>
    <!-- L'ombre portée sur la table -->
    <span class="pointer-events-none absolute inset-x-[8%] -bottom-6 -z-10 h-10 rounded-[50%] bg-black/70 blur-xl" aria-hidden="true" />
  </div>
</template>
