<script setup>
import { AnimatePresence, Motion, useAnimate } from 'motion-v'
import { computed, ref } from 'vue'
import { CONTACT, LOGOS, MENTION_IGN } from '@/lib/carte-postale/composer.js'
import { FORMAT, PAPIER } from '@/lib/carte-postale/format.js'

/* La carte postale à l'écran, au format du papier (100 x 148 mm) : ce n'est
 * pas un aperçu posé à côté d'un éditeur, c'est l'éditeur. On glisse sur sa
 * photo pour cadrer, la molette zoome. Toutes ses mesures sont des fractions
 * de sa largeur (`--cp-l`), les mêmes que celles de l'image imprimée
 * (FORMAT de composer.js) : l'écran et le papier cadrent et s'écrivent pareil.
 *
 * Elle ne bouge pas sous le pointeur, et rien ne se pose sur sa photo qui
 * prenne les gestes : la molette et le glissé vont à la carte à tout moment,
 * même pendant la plongée ou le changement d'époque. Une inclinaison au survol
 * a été essayée puis retirée (04/12/2026) : dans un plan 3D (`preserve-3d`),
 * Chromium donnait le pointeur au cadre et non à la carte, et la molette ne
 * zoomait plus pendant plusieurs secondes.
 *
 * Deux époques comparées se posent dans la fente `comparaison`, entre la
 * carte et le voile : seules leurs poignées prennent le pointeur. */
const props = defineProps({
  largeur: { type: Number, required: true },
  attente: { type: Boolean, default: true },
  bandeau: { type: Boolean, default: true },
  inscription: { type: String, default: '' },
  accroche: { type: String, default: '' },
  // Change à chaque époque posée : la lumière balaie la photo
  balayage: { type: String, default: '' },
  // La forme de la comparaison montrée (curseur ou cercle), `null` sans comparaison
  comparaison: { type: String, default: null },
  sansAnimation: { type: Boolean, default: false },
})

const objet = ref()

/* Le déclic : la carte s'enfonce un instant sous un éclair, comme sous
 * l'obturateur. */
const [, animer] = useAnimate()
const eclair = ref(0)
function declencher() {
  if (props.sansAnimation) return
  eclair.value++
  animer(objet.value, { scale: [1, 0.972, 1] }, { duration: 0.55, ease: [0.16, 1, 0.3, 1] })
}

const carte = ref()
defineExpose({ carte, declencher })

const papier = computed(() => ({
  '--cp-l': `${props.largeur}px`,
  '--papier': PAPIER.fond,
  '--encre': PAPIER.encre,
  '--gris': PAPIER.gris,
  '--nuit': PAPIER.nuit,
  '--etiquette': PAPIER.etiquette,
  '--filet': PAPIER.filet,
  // Deux époques comparées : le trait et l'anneau, le corps des étiquettes et leur marge, ceux du papier
  // (lisibles à l'écran : jamais sous 1,5 et 11 px)
  '--cp-trait': `${Math.max(1.5, props.largeur * FORMAT.trait)}px`,
  '--cp-corps-etiquette': `${Math.max(11, props.largeur * FORMAT.etiquette)}px`,
  '--cp-marge': `${props.largeur * FORMAT.marge}px`,
  height: `${props.largeur * FORMAT.rapport}px`,
}))
// La part de la photo : 70 % avec le bandeau, toute la carte sans
const hauteurImage = computed(() => (props.bandeau ? `${FORMAT.image * 100}%` : '100%'))

const ENTREE = { type: 'spring', bounce: 0.28, duration: 1.5, delay: 0.15 }
const LIGNES = (texte) => String(texte || '').split('\n')
</script>

<template>
  <div class="relative" :style="{ width: `${largeur}px` }">
    <!-- L'entrée en chute douce, en perspective sur la carte seule : aucun plan 3D partagé -->
    <Motion
      :initial="sansAnimation ? false : { opacity: 0, y: -70, rotateX: 22, scale: 0.94, transformPerspective: 1400 }"
      :animate="{ opacity: 1, y: 0, rotateX: 0, scale: 1, transformPerspective: 1400 }"
      :transition="ENTREE"
    >
      <div
        ref="objet"
        data-carte-postale
        :data-bandeau="bandeau ? 'oui' : 'non'"
        class="relative overflow-hidden rounded-[9px] bg-(--papier) shadow-[0_1px_0_rgb(255_255_255/0.5)_inset,0_70px_120px_-40px_rgb(0_0_0/0.95),0_20px_46px_-18px_rgb(0_0_0/0.75)]"
        :style="papier"
      >
        <!-- La photo : la carte de l'époque, et ce qu'on écrit dessus -->
        <div class="photo relative overflow-hidden bg-(--nuit)" :data-comparaison="comparaison || undefined" :style="{ height: hauteurImage }">
          <div class="absolute inset-0">
            <div ref="carte" class="size-full" aria-label="Carte à cadrer : glissez pour déplacer, molette pour zoomer" role="application" />
          </div>
          <slot name="comparaison" />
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
              class="pointer-events-none absolute inset-0 flex items-end bg-linear-to-t from-[rgb(6_10_18/0.7)] via-transparent to-transparent p-[calc(var(--cp-l)*0.066)] pb-[calc(var(--cp-l)*0.08)]"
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

        <!-- L'éclair du déclic -->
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
    <!-- L'ombre portée sur la table -->
    <span class="pointer-events-none absolute inset-x-[8%] -bottom-6 -z-10 h-10 rounded-[50%] bg-black/70 blur-xl" aria-hidden="true" />
  </div>
</template>

<style scoped>
/* Au curseur, l'étiquette de la seconde époque prend le coin en haut à droite,
 * comme sur le papier : le logo de Mapbox, que ses conditions veulent visible,
 * descend juste sous elle, dans le même coin et sur la même marge. */
.photo :deep(.mapboxgl-ctrl-top-right) {
  transition: top 400ms cubic-bezier(0.16, 1, 0.3, 1), right 400ms cubic-bezier(0.16, 1, 0.3, 1);
}
.photo[data-comparaison='curseur'] :deep(.mapboxgl-ctrl-top-right) {
  top: calc(var(--cp-marge) + var(--cp-corps-etiquette) * 1.9 - 4px);
  right: calc(var(--cp-marge) - 10px);
}
/* Le message des gestes à deux doigts passe au-dessus de la seconde époque */
.photo :deep(:is(.mapboxgl-touch-pan-blocker, .mapboxgl-scroll-zoom-blocker)) {
  z-index: 3;
}
@media (prefers-reduced-motion: reduce) {
  .photo :deep(.mapboxgl-ctrl-top-right) { transition: none; }
}
</style>
