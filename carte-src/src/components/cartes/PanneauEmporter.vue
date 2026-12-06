<script setup>
import { Cancel01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Motion } from 'motion-v'
import { computed, nextTick, onMounted, ref } from 'vue'
import { PREFIXE_ESSAI, urlCarte } from '@catalogue'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { useSansAnimation } from '@/composables/ecran.js'
import { useAdresse } from '@/composables/demo/adresse.js'
import { mesurer } from '@/lib/mesure.js'
import { deLaCommune } from '@admin/texte.js'

/* Emporter la carte ouverte sur le stand : un code à scanner, ou le lien par
 * e-mail (`/api/demo-lead`, qui n'accepte que les cartes d'essai : la
 * Métropole de Lyon n'a que le code). */
const props = defineProps({
  ville: { type: Object, required: true },
  // Dans le salon, sa barre referme le panneau : pas de croix ici
  salon: { type: Boolean, default: false },
})
const emit = defineEmits(['fermer'])
const sansAnimation = useSansAnimation()

const mesure = (evenement, p) => mesurer(evenement, { ...p, ville: props.ville.slug })
mesure.kiosque = true
const adresse = useAdresse({ mesure, evenement: 'cartes_adresse_laissee', vide: 'Tapez votre adresse e-mail pour recevoir le lien.' })

const lien = computed(() => new URL(urlCarte(props.ville.slug), 'https://openprojets.com').toString())
const qr = computed(() => `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=6&data=${encodeURIComponent(lien.value)}`)
const avecMail = computed(() => props.ville.slug.startsWith(PREFIXE_ESSAI))

const champ = ref()
// Le focus est donné dans le geste qui ouvre le panneau : Android n'ouvre son clavier qu'ainsi
onMounted(() => { if (avecMail.value) nextTick(() => champ.value?.$el?.focus?.()) })

const envoyer = () => adresse.envoyer({ ville: props.ville.slug, communeNom: props.ville.nom, projectsCount: props.ville.total ?? null })
</script>

<template>
  <div class="absolute inset-0 z-20 flex items-center justify-center bg-black/45 p-4" @click.self="emit('fermer')">
    <Motion
      as="div"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emporter-titre"
      class="verre relative w-full max-w-3xl rounded-[2rem] p-6 sm:p-9"
      :initial="sansAnimation ? false : { opacity: 0, y: 24, scale: 0.97 }"
      :animate="{ opacity: 1, y: 0, scale: 1 }"
      :transition="{ type: 'spring', stiffness: 260, damping: 26 }"
    >
      <button
        v-if="!salon"
        type="button"
        class="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full outline-none hover:bg-foreground/8 focus-visible:ring-3 focus-visible:ring-ring/40"
        aria-label="Fermer"
        @click="emit('fermer')"
      >
        <Icone :icone="Cancel01Icon" class="size-5" />
      </button>
      <h2 id="emporter-titre" class="pr-12 text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
        Emportez la carte {{ deLaCommune(ville.nom).join('') }}
      </h2>
      <div class="mt-6 grid items-center gap-8 sm:grid-cols-[auto_1fr]">
        <figure class="flex items-center gap-4 sm:flex-col sm:items-start">
          <img :src="qr" alt="Code à scanner pour ouvrir la carte sur votre téléphone" width="200" height="200" class="size-36 rounded-2xl bg-white p-2 sm:size-52">
          <figcaption class="max-w-[16rem] text-sm leading-snug text-muted-foreground">Scannez ce code pour ouvrir la carte sur votre téléphone.</figcaption>
        </figure>
        <form v-if="avecMail" novalidate @submit.prevent="envoyer">
          <label for="emporter-email" class="text-base font-semibold">Ou recevez le lien par e-mail</label>
          <template v-if="!adresse.etat.ouverte">
            <div class="mt-3 flex flex-col gap-2">
              <Input
                id="emporter-email"
                ref="champ"
                v-model="adresse.etat.valeur"
                type="email"
                autocomplete="email"
                inputmode="email"
                placeholder="prenom.nom@ville.fr"
                class="h-14 rounded-full px-5 text-lg"
                :disabled="adresse.etat.envoi"
                :aria-invalid="Boolean(adresse.etat.erreur) || undefined"
                :aria-describedby="adresse.etat.erreur ? 'emporter-erreur' : 'emporter-mention'"
              />
              <Button type="submit" size="lg" class="h-14 rounded-full text-lg" :disabled="adresse.etat.envoi">
                <Spinner v-if="adresse.etat.envoi" class="size-5" />
                Recevoir le lien
              </Button>
            </div>
            <p v-if="adresse.etat.erreur" id="emporter-erreur" class="mt-2 text-sm text-destructive" role="alert">{{ adresse.etat.erreur }}</p>
          </template>
          <p v-else-if="adresse.etat.merci" class="mt-3 flex items-center gap-2 text-base font-medium" role="status">
            <Icone :icone="Tick02Icon" class="size-5 text-success" />
            {{ adresse.etat.merci }}
          </p>
          <p id="emporter-mention" class="mt-4 text-sm leading-snug text-muted-foreground">
            Votre adresse sert à vous envoyer ce lien, puis à vous recontacter une fois. Répondez au message pour ne plus l’être.
          </p>
        </form>
      </div>
    </Motion>
  </div>
</template>
