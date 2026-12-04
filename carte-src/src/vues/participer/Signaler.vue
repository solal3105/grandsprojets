<script setup>
import { refDebounced, useStorage } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import {
  Alert02Icon, ArrowLeft01Icon, ArrowRight01Icon, Camera01Icon, Cancel01Icon, Location01Icon, PlusSignIcon, SentIcon,
} from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { useCarte } from '@/composables/carte.js'
import { usePage } from '@/composables/page.js'
import { adresseDuPoint } from '@/lib/donnees/adresses.js'
import { encoderPhoto, envoyerSignalement, identifiantAppareil } from '@/lib/donnees/participer.js'
import { mesurer } from '@/lib/mesure.js'
import Viseur from './Viseur.vue'

/* Signaler, en quatre temps : où (la carte bouge sous un repère fixe, et
 * l'adresse suit), quoi (les catégories de la collectivité), les précisions
 * (mots, photo, adresse), puis l'adresse e-mail qui confirme et suit le
 * dépôt. Les mêmes contrôles et la même réponse que la carte actuelle : tout
 * passe par /api/participer/submit. */
const props = defineProps({
  reglage: { type: Object, required: true },
  ville: { type: String, required: true },
})
const emit = defineEmits(['fermer'])

const { map } = useCarte()
const { deplier } = usePage()

const ETAPES = ['Où', 'Quoi', 'Précisions', 'Suivi']
const etape = ref(0)
const sens = ref(1)
const aller = (i) => { sens.value = i > etape.value ? 1 : -1; etape.value = i }

// Où : le centre de la carte, et l'adresse la plus proche
const point = ref(null)
const adresse = ref('')
const adresseSaisie = ref('')
const leve = ref(false)
let controleur = null
async function relirePoint() {
  leve.value = false
  const c = map.value.getCenter()
  point.value = [c.lng, c.lat]
  controleur?.abort()
  controleur = new AbortController()
  try {
    adresse.value = await adresseDuPoint(point.value, controleur.signal)
    adresseSaisie.value = adresse.value
  } catch { /* le geste suivant a pris la main */ }
}
const lever = () => { leve.value = true }
onMounted(() => deplier('milieu'))
// Le formulaire peut s'ouvrir avant la carte (une adresse ?signaler=1 rouverte) : le repère attend qu'elle soit là
watch(map, (m, _, nettoyer) => {
  if (!m) return
  if (m.getZoom() < 15) m.easeTo({ zoom: 16, duration: 900 })
  m.on('movestart', lever)
  m.on('moveend', relirePoint)
  relirePoint()
  nettoyer(() => {
    m.off('movestart', lever)
    m.off('moveend', relirePoint)
  })
}, { immediate: true })
onBeforeUnmount(() => controleur?.abort())
const localiser = ref(false)
function maPosition() {
  if (!navigator.geolocation) return
  localiser.value = true
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    localiser.value = false
    map.value?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 17.5, duration: 1400, essential: true })
  }, () => {
    localiser.value = false
    toast.warning('Votre position n\'est pas disponible', { description: 'Déplacez la carte jusqu\'à l\'endroit à signaler.' })
  }, { enableHighAccuracy: true, timeout: 9000 })
}
const assezPres = ref(true)
const verifierZoom = () => { assezPres.value = map.value.getZoom() >= 15 }
watch(point, verifierZoom)

// Quoi
const categorie = ref(null)
const choisie = computed(() => props.reglage.categories.find((c) => c.cle === categorie.value))
function choisir(cle) {
  categorie.value = cle
  setTimeout(() => aller(2), 260)
}

// Précisions
const description = ref('')
const photo = ref(null)
const apercu = ref('')
const encodage = ref(false)
async function prendrePhoto(e) {
  const fichier = e.target.files?.[0]
  e.target.value = ''
  if (!fichier) return
  encodage.value = true
  try {
    const donnees = await encoderPhoto(fichier)
    if (!donnees) toast.error('Cette photo ne peut pas être jointe', { description: 'Choisissez une image (JPEG, PNG, HEIC…) de taille raisonnable.' })
    photo.value = donnees
    apercu.value = donnees || ''
  } finally {
    encodage.value = false
  }
}

// Suivi
const email = useStorage('op.participer.email', '', sessionStorage)
const piege = ref('')
const emailValide = computed(() => /^[^\s@]+@[^\s@,;]+\.[a-z]{2,}$/i.test(email.value.trim()))
const retention = computed(() => Number(props.reglage.reglages.retention_mois) || 12)
const envoi = ref(false)
const echec = ref('')
const reponse = ref(null)
const serie = ref(false)

async function envoyer() {
  if (!emailValide.value || envoi.value) return
  envoi.value = true
  echec.value = ''
  try {
    const appareil = identifiantAppareil()
    serie.value = Boolean(appareil)
    reponse.value = await envoyerSignalement({
      ville: props.ville,
      category_key: categorie.value,
      lat: point.value[1],
      lng: point.value[0],
      adresse: adresseSaisie.value.trim() || null,
      description: description.value.trim() || null,
      email: email.value.trim(),
      photo: photo.value,
      website: piege.value,
      ...(appareil ? { appareil } : {}),
    })
    mesurer('participer_submitted', {
      ville: props.ville, category: categorie.value, photo: Boolean(photo.value), etat: reponse.value?.etat || null,
    })
    aller(4)
  } catch (err) {
    echec.value = err.message || 'L\'envoi n\'a pas abouti. Réessayez dans un instant.'
  } finally {
    envoi.value = false
  }
}

const merci = computed(() => {
  const r = reponse.value
  if (r?.etat === 'transmis') {
    return { titre: 'Signalement transmis', texte: `Votre signalement ${r.reference || ''} est transmis à votre collectivité. Vous recevez par e-mail le lien pour suivre son traitement.` }
  }
  if (r?.etat === 'ajoute') {
    const n = Number(r.en_attente) || 0
    return {
      titre: 'Point enregistré',
      texte: n > 2
        ? `Il attend la même confirmation que les précédents : le lien reçu par e-mail transmettra vos ${n} points d'un coup.`
        : 'Il attend la même confirmation que le précédent : le lien reçu par e-mail les transmettra tous les deux d\'un coup.',
    }
  }
  return {
    titre: 'Presque terminé',
    texte: props.reglage.reglages.success_text
      || 'Dernière étape : ouvrez l\'e-mail que nous venons de vous envoyer et confirmez votre signalement. Pensez à vérifier vos indésirables.',
    suite: serie.value ? 'D\'autres points à signaler ? Déposez-les depuis ce navigateur : le même lien les transmettra tous d\'un coup.' : '',
  }
})

function recommencer() {
  categorie.value = null
  description.value = ''
  photo.value = null
  apercu.value = ''
  reponse.value = null
  aller(0)
}
const adresseVue = refDebounced(adresse, 120)
</script>

<template>
  <div class="pt-1">
    <Viseur v-if="etape === 0" :leve="leve" />

    <div v-if="etape < 4" class="flex items-center justify-between gap-2">
      <Button variant="ghost" size="sm" class="-ml-2 text-muted-foreground hover:text-foreground" @click="etape ? aller(etape - 1) : emit('fermer')">
        <Icone :icone="etape ? ArrowLeft01Icon : Cancel01Icon" data-icon="inline-start" />
        {{ etape ? 'Retour' : 'Annuler' }}
      </Button>
      <span class="text-xs text-muted-foreground tabular-nums">Étape {{ etape + 1 }} sur 4</span>
    </div>
    <div v-if="etape < 4" class="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
      <span v-for="(e, i) in ETAPES" :key="e" class="h-1 overflow-hidden rounded-full bg-foreground/10">
        <span class="block h-full rounded-full bg-foreground transition-[width] duration-500 ease-sortie" :style="{ width: i <= etape ? '100%' : '0%' }" />
      </span>
    </div>

    <AnimatePresence mode="wait" :custom="sens">
      <!-- Où -->
      <Motion v-if="etape === 0" key="ou" :initial="{ opacity: 0, x: 24 * sens }" :animate="{ opacity: 1, x: 0 }" :exit="{ opacity: 0, x: -24 * sens }" :transition="{ duration: 0.25 }" class="mt-5">
        <h3 class="font-heading text-[1.375rem] leading-tight font-semibold tracking-tight">Où est-ce ?</h3>
        <p class="mt-1 text-[0.9375rem] text-muted-foreground">Déplacez la carte pour poser le repère sur l'endroit exact.</p>
        <div class="mt-4 flex items-start gap-3 rounded-2xl bg-foreground/[0.04] p-3.5">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background shadow-sm dark:bg-white/10"><Icone :icone="Location01Icon" class="size-4" /></span>
          <div class="min-w-0 flex-1">
            <p class="text-xs text-muted-foreground">{{ leve ? 'Le repère se déplace…' : 'Le repère est posé' }}</p>
            <p class="truncate text-sm font-medium transition-opacity" :class="leve && 'opacity-40'">{{ adresseVue || 'Adresse en cours de lecture' }}</p>
          </div>
        </div>
        <p v-if="!assezPres" class="mt-3 text-[0.8125rem] text-muted-foreground">Zoomez davantage pour viser l'endroit exact.</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <Button size="lg" :disabled="!point || leve" @click="aller(1)">
            Poser le repère ici
            <Icone :icone="ArrowRight01Icon" data-icon="inline-end" />
          </Button>
          <Button variant="outline" size="lg" :disabled="localiser" @click="maPosition">
            <Spinner v-if="localiser" data-icon="inline-start" />
            <Icone v-else :icone="Location01Icon" data-icon="inline-start" />
            Ma position
          </Button>
        </div>
      </Motion>

      <!-- Quoi -->
      <Motion v-else-if="etape === 1" key="quoi" :initial="{ opacity: 0, x: 24 * sens }" :animate="{ opacity: 1, x: 0 }" :exit="{ opacity: 0, x: -24 * sens }" :transition="{ duration: 0.25 }" class="mt-5">
        <h3 class="font-heading text-[1.375rem] leading-tight font-semibold tracking-tight">Que se passe-t-il ?</h3>
        <div class="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Catégorie du signalement">
          <button
            v-for="c in reglage.categories"
            :key="c.cle"
            type="button"
            role="radio"
            :aria-checked="categorie === c.cle"
            class="flex flex-col items-start gap-2.5 rounded-2xl border bg-background/50 p-3 text-left transition-all outline-none hover:border-foreground/25 focus-visible:ring-3 focus-visible:ring-ring/30 active:scale-[0.98] dark:bg-white/[0.03]"
            :class="categorie === c.cle ? 'border-foreground ring-1 ring-foreground' : 'border-foreground/10'"
            @click="choisir(c.cle)"
          >
            <IconeDonnee :icone="c.icone" :couleur="c.couleur" class="size-9 rounded-xl text-sm" />
            <span>
              <span class="block text-sm leading-snug font-medium">{{ c.nom }}</span>
              <span v-if="c.aide" class="mt-0.5 line-clamp-2 block text-xs leading-snug text-muted-foreground">{{ c.aide }}</span>
            </span>
          </button>
        </div>
      </Motion>

      <!-- Précisions -->
      <Motion v-else-if="etape === 2" key="precisions" :initial="{ opacity: 0, x: 24 * sens }" :animate="{ opacity: 1, x: 0 }" :exit="{ opacity: 0, x: -24 * sens }" :transition="{ duration: 0.25 }" class="mt-5">
        <div class="flex items-center gap-2.5">
          <IconeDonnee :icone="choisie?.icone" :couleur="choisie?.couleur" class="size-8 rounded-lg text-xs" />
          <p class="text-sm font-medium">{{ choisie?.nom }}</p>
        </div>
        <h3 class="mt-3 font-heading text-[1.375rem] leading-tight font-semibold tracking-tight">Quelques précisions</h3>
        <p class="mt-1 text-[0.9375rem] text-muted-foreground">Facultatif, mais une photo et quelques mots aident la collectivité à agir.</p>
        <label for="sig-description" class="mt-4 block text-sm font-medium">Ce que vous constatez</label>
        <Textarea id="sig-description" v-model="description" maxlength="1000" rows="3" class="mt-1.5 rounded-2xl" placeholder="Par exemple : le feu reste au rouge pour les piétons depuis lundi." />
        <p class="mt-1 text-right text-[0.6875rem] text-muted-foreground tabular-nums">{{ description.length }} / 1000</p>

        <div class="mt-2">
          <div v-if="apercu" class="relative overflow-hidden rounded-2xl">
            <img :src="apercu" alt="Photo jointe au signalement" class="max-h-56 w-full object-cover" />
            <Button variant="secondary" size="icon-sm" class="absolute top-2 right-2 bg-background/85 backdrop-blur" aria-label="Retirer la photo" @click="photo = null; apercu = ''">
              <Icone :icone="Cancel01Icon" />
            </Button>
          </div>
          <label v-else class="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-foreground/20 p-4 transition-colors hover:border-foreground/40 hover:bg-foreground/[0.03]">
            <input type="file" accept="image/*" class="sr-only" @change="prendrePhoto" />
            <span class="flex size-10 items-center justify-center rounded-xl bg-foreground/[0.06]">
              <Spinner v-if="encodage" />
              <Icone v-else :icone="Camera01Icon" class="size-5" />
            </span>
            <span>
              <span class="block text-sm font-medium">Ajouter une photo</span>
              <span class="block text-xs text-muted-foreground">Sa position et ses autres métadonnées sont retirées avant l'envoi.</span>
            </span>
          </label>
        </div>

        <label for="sig-adresse" class="mt-4 block text-sm font-medium">Adresse ou repère</label>
        <Input id="sig-adresse" v-model="adresseSaisie" maxlength="300" class="mt-1.5" autocomplete="off" />

        <Button size="lg" class="mt-5" @click="aller(3)">
          Continuer
          <Icone :icone="ArrowRight01Icon" data-icon="inline-end" />
        </Button>
      </Motion>

      <!-- Suivi -->
      <Motion v-else-if="etape === 3" key="suivi" :initial="{ opacity: 0, x: 24 * sens }" :animate="{ opacity: 1, x: 0 }" :exit="{ opacity: 0, x: -24 * sens }" :transition="{ duration: 0.25 }" class="mt-5">
        <h3 class="font-heading text-[1.375rem] leading-tight font-semibold tracking-tight">Pour vous tenir informé</h3>
        <p class="mt-1 text-[0.9375rem] text-muted-foreground">Vous confirmez le signalement par e-mail, puis vous suivez son traitement. Aucun compte à créer.</p>
        <form class="mt-4" novalidate @submit.prevent="envoyer">
          <label for="sig-email" class="block text-sm font-medium">Votre adresse e-mail</label>
          <Input id="sig-email" v-model="email" type="email" maxlength="180" autocomplete="email" required class="mt-1.5" placeholder="prenom.nom@exemple.fr" />
          <input v-model="piege" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="sr-only" />
          <p class="mt-2 text-xs leading-relaxed text-muted-foreground">
            Elle sert uniquement à confirmer puis suivre ce signalement. Elle n'est jamais publiée et sera supprimée au plus tard {{ retention }} mois après la clôture.
            <a href="/confidentialite" target="_blank" rel="noopener" class="font-medium text-foreground/80 underline underline-offset-2">En savoir plus</a>
          </p>
          <p class="mt-4 flex items-start gap-2.5 rounded-2xl bg-warning/10 p-3 text-[0.8125rem] leading-snug">
            <Icone :icone="Alert02Icon" class="mt-px size-4 shrink-0 text-warning" />
            En cas de danger immédiat, n'utilisez pas ce formulaire : appelez le 112.
          </p>
          <p v-if="echec" role="alert" class="mt-3 rounded-2xl bg-destructive/10 p-3 text-[0.8125rem] text-destructive">{{ echec }}</p>
          <Button type="submit" size="lg" class="mt-5 w-full" :disabled="!emailValide || envoi">
            <Spinner v-if="envoi" data-icon="inline-start" />
            <Icone v-else :icone="SentIcon" data-icon="inline-start" />
            {{ envoi ? 'Envoi en cours' : 'Envoyer mon signalement' }}
          </Button>
        </form>
      </Motion>

      <!-- Merci -->
      <Motion v-else key="merci" :initial="{ opacity: 0, scale: 0.96 }" :animate="{ opacity: 1, scale: 1 }" :transition="{ duration: 0.35 }" class="flex flex-col items-center pt-8 text-center">
        <svg viewBox="0 0 64 64" class="size-16" aria-hidden="true">
          <Motion as="circle" cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="3" class="text-success" :initial="{ pathLength: 0 }" :animate="{ pathLength: 1 }" :transition="{ duration: 0.6, ease: 'easeOut' }" />
          <Motion as="path" d="M20 33l8 8 16-17" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" class="text-success" :initial="{ pathLength: 0 }" :animate="{ pathLength: 1 }" :transition="{ delay: 0.45, duration: 0.4, ease: 'easeOut' }" />
        </svg>
        <h3 class="mt-5 font-heading text-[1.375rem] font-semibold tracking-tight">{{ merci.titre }}</h3>
        <p class="mt-2 max-w-xs text-[0.9375rem] leading-relaxed text-muted-foreground">{{ merci.texte }}</p>
        <p v-if="merci.suite" class="mt-2 max-w-xs text-[0.8125rem] leading-relaxed text-muted-foreground">{{ merci.suite }}</p>
        <div class="mt-6 flex flex-wrap justify-center gap-2">
          <Button size="lg" @click="recommencer">
            <Icone :icone="PlusSignIcon" data-icon="inline-start" />
            Signaler un autre point
          </Button>
          <Button variant="ghost" size="lg" @click="emit('fermer')">Voir les signalements</Button>
        </div>
      </Motion>
    </AnimatePresence>
  </div>
</template>
