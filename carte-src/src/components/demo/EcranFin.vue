<script setup>
import { ArrowRight01Icon, CheckmarkCircle02Icon, Clock01Icon, RefreshIcon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, nextTick, onMounted, ref } from 'vue'
import Icone from '@/components/Icone.vue'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NumberTicker } from '@/components/ui/number-ticker'
import { Spinner } from '@/components/ui/spinner'
import { useSansAnimation } from '@/composables/ecran.js'
import { useEntree } from '@/composables/entree.js'
import { constatDe, detailDeFin, STATISTIQUES } from '@/lib/demo/recit.js'
import { deLaCommune } from '@admin/texte.js'

/* La fin du parcours. Une carte publiée : ses chiffres, puis l'adresse, qui
 * en est le péage ; l'accès et le QR code ne se découvrent qu'après. Sans
 * carte à ouvrir (rien de documenté, quota du jour, panne), le même écran
 * dit ce qui s'est passé et ce qu'on propose, sans rien emprunter à
 * l'erreur : l'adresse y est demandée, la sortie offerte d'emblée. */
const props = defineProps({
  fin: { type: Object, required: true },
  commune: { type: Object, default: null },
  adresse: { type: Object, required: true },
  // Où mène le bouton (la page des cartes sur le stand), et l'adresse de la carte elle-même, pour le QR code
  lienCarte: { type: String, default: '' },
  urlCarte: { type: String, default: '' },
  compteARebours: { type: String, default: '' },
})
const emit = defineEmits(['envoyer', 'ouvrir', 'autre', 'refaire', 'saisie'])

const sansAnimation = useSansAnimation()
const entree = useEntree({ pas: 0.08, depart: 0.1 })
const champ = ref()

const carte = computed(() => Boolean(props.fin.carte))
const constat = computed(() => (carte.value ? null : constatDe(props.fin.motif)))
const nom = computed(() => props.fin.communeNom || props.commune?.nom || '')
const titre = computed(() => {
  if (!carte.value) return constat.value.titre(nom.value)
  const [de, commune] = deLaCommune(nom.value)
  return [`La carte ${de}`, commune, ' est prête']
})
const detail = computed(() => (carte.value ? detailDeFin(props.fin, props.fin.secondes) : (constat.value.detail || props.fin.message)))
const EMBLEMES = { loupe: Search01Icon, demain: Clock01Icon, reprise: RefreshIcon }
const suiteVisible = computed(() => !carte.value || props.adresse.etat.ouverte)
const qr = computed(() => (props.urlCarte ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=8&data=${encodeURIComponent(props.urlCarte)}` : ''))

// Le champ prend le focus : sur un écran de salon avec clavier, c'est ce qui fait d'une case une question
onMounted(() => nextTick(() => champ.value?.$el?.focus?.()))
</script>

<template>
  <section
    class="verre relative w-full overflow-hidden rounded-[2rem] p-6 sm:p-8"
    aria-labelledby="demo-fin-titre"
  >
    <BorderBeam v-if="carte && !sansAnimation" :size="320" :duration="10" :border-width="1.5" color-from="var(--foreground)" color-to="transparent" />

    <Motion as="div" v-bind="entree(0)">
      <span
        class="flex size-14 items-center justify-center rounded-2xl"
        :class="carte ? 'bg-success/12 text-success' : 'bg-foreground/6 text-foreground'"
        aria-hidden="true"
      >
        <Icone :icone="carte ? CheckmarkCircle02Icon : EMBLEMES[constat.embleme]" class="size-8" />
      </span>
    </Motion>

    <Motion id="demo-fin-titre" as="h2" v-bind="entree(1)" class="mt-6 text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
      {{ titre[0] }}<span class="text-mod-carte">{{ titre[1] }}</span>{{ titre[2] }}
    </Motion>
    <Motion as="p" v-bind="entree(2)" class="mt-3 text-base leading-relaxed text-pretty text-muted-foreground">
      {{ detail }}
    </Motion>

    <Motion v-if="carte && fin.stats" as="dl" v-bind="entree(3)" class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div v-for="s in STATISTIQUES" :key="s.cle" class="flex flex-col-reverse justify-end rounded-2xl bg-foreground/4 p-3">
        <dt class="mt-1 text-xs leading-snug text-muted-foreground">{{ s.libelle }}</dt>
        <dd class="text-2xl leading-none font-semibold tracking-tight tabular-nums">
          <NumberTicker :value="Number(fin.stats[s.cle]) || 0" :decimal-places="0" :duration="1400" class="tracking-wider" />
        </dd>
      </div>
    </Motion>

    <!-- L'adresse -->
    <AnimatePresence mode="wait">
      <Motion
        v-if="!adresse.etat.ouverte"
        key="adresse"
        as="form"
        v-bind="entree(4)"
        :exit="sansAnimation ? undefined : { opacity: 0, y: -8, transition: { duration: 0.2 } }"
        class="mt-7"
        novalidate
        @submit.prevent="emit('envoyer')"
      >
        <label for="demo-adresse" class="text-sm font-semibold">
          {{ carte ? 'Votre adresse e-mail pour ouvrir cette carte' : constat.adresse }}
        </label>
        <!-- Sur téléphone, le champ prend toute la largeur : l'adresse se relit entière -->
        <div class="mt-2 flex flex-col gap-2 sm:flex-row">
          <Input
            id="demo-adresse"
            ref="champ"
            v-model="adresse.etat.valeur"
            type="email"
            autocomplete="email"
            inputmode="email"
            placeholder="prenom.nom@ville.fr"
            class="h-12 min-w-0 rounded-full px-5 text-base sm:flex-1"
            :disabled="adresse.etat.envoi"
            :aria-invalid="Boolean(adresse.etat.erreur) || undefined"
            :aria-describedby="adresse.etat.erreur ? 'demo-adresse-erreur' : undefined"
            @input="emit('saisie')"
          />
          <Button type="submit" size="lg" class="h-12 rounded-full px-6 text-base" :disabled="adresse.etat.envoi">
            <Spinner v-if="adresse.etat.envoi" class="size-4" />
            {{ carte ? 'Ouvrir la carte' : 'Envoyer' }}
          </Button>
        </div>
        <p v-if="adresse.etat.erreur" id="demo-adresse-erreur" class="mt-2 text-sm text-destructive" role="alert">{{ adresse.etat.erreur }}</p>
      </Motion>
      <Motion
        v-else-if="adresse.etat.merci"
        key="merci"
        as="p"
        class="mt-7 flex items-center gap-2 text-sm font-medium"
        role="status"
        :initial="sansAnimation ? false : { opacity: 0, y: 8 }"
        :animate="{ opacity: 1, y: 0 }"
      >
        <Icone :icone="Tick02Icon" class="size-4 text-success" />
        {{ adresse.etat.merci }}
      </Motion>
    </AnimatePresence>

    <!-- La suite, découverte une fois l'adresse donnée -->
    <AnimatePresence>
      <Motion
        v-if="suiteVisible"
        as="div"
        class="mt-6"
        :initial="sansAnimation ? false : { opacity: 0, y: 16, filter: 'blur(8px)' }"
        :animate="{ opacity: 1, y: 0, filter: 'blur(0px)' }"
        :transition="{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }"
      >
        <div class="flex flex-wrap items-center gap-3">
          <Button v-if="carte" as="a" :href="lienCarte" size="lg" class="h-12 rounded-full px-6 text-base" @click="emit('ouvrir', $event)">
            Découvrir la carte
            <Icone :icone="ArrowRight01Icon" class="size-5" />
          </Button>
          <Button variant="outline" size="lg" class="h-12 rounded-full px-5 text-base" @click="emit('autre')">
            Essayer une autre commune
          </Button>
        </div>
        <div v-if="carte && qr" class="mt-6 flex items-center gap-4">
          <img :src="qr" alt="QR code vers la carte de la commune" width="112" height="112" class="size-28 rounded-xl bg-white p-1.5">
          <p class="text-sm leading-snug text-muted-foreground">Scannez ce code pour repartir avec la carte sur votre téléphone.</p>
        </div>
        <p v-if="compteARebours" class="mt-4 text-sm text-muted-foreground" aria-live="polite">{{ compteARebours }}</p>
      </Motion>
    </AnimatePresence>

    <!-- La commande de celui qui tient le stand, discrète -->
    <button
      v-if="commune"
      type="button"
      class="mt-6 text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:underline"
      @click="emit('refaire')"
    >
      {{ carte ? 'Refaire le recensement' : constat.relance }}
    </button>
  </section>
</template>
