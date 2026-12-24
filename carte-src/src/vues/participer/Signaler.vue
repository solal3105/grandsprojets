<script setup>
import { refDebounced } from '@vueuse/core'
import { AnimatePresence, Motion } from 'motion-v'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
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
import { useSansAnimation } from '@/composables/ecran.js'
import { useChoix, useEchap, usePage } from '@/composables/page.js'
import { adresseDuPoint } from '@/lib/donnees/adresses.js'
import { encoderPhoto, envoyerSignalement, identifiantAppareil } from '@/lib/donnees/participer.js'
import { mesurer } from '@/lib/mesure.js'
import { REFUS_DU_CADRE, refusDuCadre } from '@/lib/position.js'
import { estAdresse } from '@admin/coordonnees.js'
import { garder, lire } from '@admin/stockage.js'
import { isGeneratedSpace } from '@projet-seo'
import { adresseVisee } from './visee.js'
import Viseur from './Viseur.vue'

/* Signaler, en quatre temps : où (la carte bouge sous un repère fixe, et
 * l'adresse suit), quoi (les catégories de la collectivité), les précisions
 * (mots, photo, adresse), puis l'adresse e-mail qui confirme et suit le
 * dépôt. Les mêmes contrôles et la même réponse que la carte actuelle : tout
 * passe par /api/participer/submit. L'étape est dans l'adresse (?signaler=1
 * à 4) : le retour de l'appareil revient à l'étape d'avant sans rien perdre.
 * Chacune s'ouvre en haut (VueParticiper) sur son titre, que prennent le
 * clavier et le lecteur d'écran, avec son rang (« Étape 2 sur 4 »). */
const props = defineProps({
  reglage: { type: Object, required: true },
  ville: { type: String, required: true },
})
const emit = defineEmits(['fermer'])

const { map, panne } = useCarte()
const { espace, deplier } = usePage()
const sansAnimation = useSansAnimation()
const router = useRouter()
const flux = useChoix('signaler')
// Une carte d'essai est faite sans la commune : rien n'y promet un envoi qu'elle ne reçoit pas
const essai = isGeneratedSpace(props.ville)

const ETAPES = ['Où', 'Quoi', 'Précisions', 'Suivi']
const etape = computed(() => Math.min(Math.max(Number.parseInt(flux.valeur.value, 10) || 1, 1), ETAPES.length) - 1)
const sens = ref(1)
watch(etape, (e, avant) => { sens.value = e > avant ? 1 : -1 })
const aller = (i) => flux.ouvrir(i + 1)
const rang = computed(() => `Étape ${etape.value + 1} sur ${ETAPES.length}`)
// Une étape glisse dans le sens du parcours ; rien ne bouge quand les animations sont réduites
const glisse = computed(() => (sansAnimation.value ? {} : {
  initial: { opacity: 0, x: 24 * sens.value }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 * sens.value }, transition: { duration: 0.25 },
}))

const point = ref(null)
const categorie = ref(null)
const reponse = ref(null)
// La fin s'affiche sur la première étape (voir envoyer) : en changer, c'est recommencer
watch(etape, (e) => { if (e) reponse.value = null })
const retour = () => (etape.value && !reponse.value ? flux.revenir(etape.value) : emit('fermer'))
useEchap(retour)

/* Ce qui a le focus vient à l'écran s'il n'y est pas : à 400 %, la colonne ne
 * montre que quelques lignes, et la barre collante de l'étape « Où » couvre
 * son bas. Le point au milieu de `el` dit s'il se voit ; sinon, `depuis` vient
 * en haut de la colonne. D'ordinaire rien ne bouge : l'étape s'ouvre en haut. */
const vu = (el) => {
  const r = el.getBoundingClientRect()
  return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
}
function amener(el, depuis = el) {
  if (el && !vu(el)) depuis?.scrollIntoView({ block: 'start' })
}
const titre = ref(null)
const barreCollante = ref(true)
watch(titre, async (el) => {
  if (!el) return
  el.focus({ preventScroll: true })
  amener(el)
  // Un tiroir si bas que la barre collante de l'étape « Où » couvre encore le titre : elle reprend sa place sous lui
  if (etape.value || vu(el)) return
  barreCollante.value = false
  await nextTick()
  amener(el)
}, { flush: 'post' })

// Une étape ne s'ouvre qu'avec ce qu'elle demande (une adresse rouverte, l'historique) : sinon, la première qui manque
const possible = computed(() => (!point.value ? 0 : !categorie.value ? 1 : ETAPES.length - 1))
watch([etape, possible], ([e, p]) => { if (e > p && !reponse.value) flux.revenir(p + 1) }, { immediate: true })

/* Où : le centre de la carte, et l'adresse la plus proche. Le repère ne suit
 * la carte qu'à cette étape : ensuite, regarder la carte ou agrandir le
 * panneau ne déplace plus le point posé. Le champ « Adresse ou repère » suit
 * l'adresse lue tant qu'on n'y a pas écrit autre chose. L'adresse du point
 * d'avant ne reste jamais sous le nouveau : effacée dès qu'il est posé, elle
 * reste vide si la sienne ne se lit pas (réseau coupé, aucune adresse près
 * de là), et l'étape le dit. */
const adresse = ref('')
const adresseSaisie = ref('')
const lecture = ref(false)
const leve = ref(false)
const ILLISIBLE = 'L\'adresse de ce point n\'a pas pu être lue. Vous pourrez l\'écrire avec les précisions.'
/* Ce qu'entend la personne qui ne voit pas la carte : où est le repère, une
 * fois la carte arrêtée et son adresse lue, jamais pendant le déplacement. */
const annonce = ref('')
watch(etape, () => { annonce.value = '' })
let controleur = null
function poserAdresse(lue) {
  if (adresseSaisie.value === adresse.value) adresseSaisie.value = lue
  adresse.value = lue
}
async function relirePoint() {
  leve.value = false
  const c = map.value.getCenter()
  point.value = [c.lng, c.lat]
  controleur?.abort()
  const geste = new AbortController()
  controleur = geste
  poserAdresse('')
  lecture.value = true
  try {
    poserAdresse(await adresseDuPoint(point.value, geste.signal))
  } catch { /* coupure : l'adresse reste vide, à écrire */ }
  // Un geste plus récent a pris la main : c'est sa lecture qui compte
  if (controleur !== geste) return
  lecture.value = false
  annonce.value = adresse.value ? `Adresse sous le repère : ${adresse.value}.` : ILLISIBLE
}
const lever = () => {
  leve.value = true
  annonce.value = ''
}
const ici = computed(() => etape.value === 0 && !reponse.value)
// Le formulaire peut s'ouvrir avant la carte (une adresse ?signaler=1 rouverte) : le repère attend qu'elle soit là
watch([map, ici], ([m, actif], _, nettoyer) => {
  if (!m || !actif) return
  let quitte = false
  nettoyer(() => {
    quitte = true
    m.off('movestart', lever)
    m.off('moveend', relirePoint)
  })
  // Le panneau d'abord, la carte ensuite : son mouvement n'est pas interrompu par celui des marges
  deplier('milieu').then(() => {
    if (quitte) return
    m.on('movestart', lever)
    m.on('moveend', relirePoint)
    // De retour à cette étape, la carte retrouve le point posé
    if (point.value) m.easeTo({ center: point.value, duration: 600 })
    else {
      if (m.getZoom() < 15) m.easeTo({ zoom: 16, duration: 900 })
      relirePoint()
    }
  })
}, { immediate: true })
onBeforeUnmount(() => controleur?.abort())
const localiser = ref(false)
function maPosition() {
  if (!navigator.geolocation) return
  localiser.value = true
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    localiser.value = false
    // Sans « essential » : Mapbox saute au lieu de voler quand les animations sont réduites
    map.value?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 17.5, duration: 1400 })
  }, (e) => {
    localiser.value = false
    toast.warning(refusDuCadre(e) ? REFUS_DU_CADRE : 'Votre position n\'est pas disponible', {
      description: 'Déplacez la carte jusqu\'à l\'endroit à signaler.',
    })
  }, { enableHighAccuracy: true, timeout: 9000 })
}
const assezPres = ref(true)
const verifierZoom = () => { assezPres.value = map.value.getZoom() >= 15 }
watch(point, verifierZoom)
// L'autre voie que la carte : la recherche de l'en-tête, quand l'espace l'a ouverte
const consigne = computed(() => (espace.value.reglages.has('search')
  ? 'Cherchez l\'adresse avec « Chercher » en haut de la page, utilisez « Ma position », ou déplacez la carte sous le repère.'
  : 'Utilisez « Ma position », ou déplacez la carte sous le repère.'))

/* Une adresse choisie dans la recherche (visee.js), le formulaire ouvert : à
 * l'étape « Où », la carte y vole (EcranCarte) et le repère la suit ; plus
 * loin, le point posé la prend elle-même, sans quitter l'étape ni ce qui y
 * est écrit. */
watch(adresseVisee, (a) => {
  if (!a) return
  adresseVisee.value = null
  if (ici.value || reponse.value) return
  point.value = a.position
  const lue = [a.nom, a.lieu].filter(Boolean).join(', ')
  poserAdresse(lue)
  annonce.value = `Le repère est maintenant sur : ${lue}.`
})

// Quoi : choisir une catégorie mène aux précisions, le temps de voir le choix marqué
const choisie = computed(() => props.reglage.categories.find((c) => c.cle === categorie.value))
function choisir(cle) {
  categorie.value = cle
  setTimeout(() => { if (etape.value === 1) aller(2) }, 260)
}

// Précisions
const description = ref('')
const photo = ref(null)
const apercu = ref('')
const encodage = ref(false)
const champPhoto = ref(null)
const boutonRetirer = ref(null)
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
  // Le champ choisi a laissé place à l'aperçu : le focus va à « Retirer la photo », qui dit qu'elle est jointe
  if (!apercu.value) return
  await nextTick()
  boutonRetirer.value?.$el?.focus()
}
// L'aperçu retiré, le focus revient au choix d'une photo
async function retirerPhoto() {
  photo.value = null
  apercu.value = ''
  await nextTick()
  champPhoto.value?.focus()
}

// Suivi : une adresse mal formée le dit à l'envoi, et le champ la garde pour qu'on la corrige
const CLE_EMAIL = 'op.participer.email'
const email = ref(lire(CLE_EMAIL, 'session') || '')
watch(email, (v) => garder(CLE_EMAIL, v, 'session'))
const piege = ref('')
const emailFaux = ref(false)
watch(email, () => { emailFaux.value = false })
const champEmail = ref(null)
const erreurEmail = ref(null)
const retention = computed(() => Number(props.reglage.reglages.retention_mois) || 12)
const envoi = ref(false)
const echec = ref('')
const serie = ref(false)

/* Un envoi sans photo prend une seconde, avec une photo deux à quatre sur un
 * réseau mobile correct : passé six secondes, le réseau est lent, et la
 * personne se demande si quelque chose se passe bien avant les dix secondes
 * où l'on décroche. L'envoi, lui, n'a pas de délai : une photo met près d'une
 * minute à partir en 3G, et le couper la perdrait. */
const ENVOI_LENT = 6000
const lent = ref(false)
// Quitté pendant l'envoi (un autre module de la carte, le retour jusqu'à la liste), le formulaire n'est plus là pour dire la fin
let present = true
onBeforeUnmount(() => { present = false })

async function envoyer() {
  if (envoi.value) return
  // La règle des formulaires publics du site (coordonnees.js). L'erreur est lue
  // à chaque envoi refusé (posée de nouveau), et le champ ne reprend le focus
  // qu'une fois elle liée à lui : le lecteur d'écran la dit avec lui.
  if (!estAdresse(email.value)) {
    emailFaux.value = false
    await nextTick()
    emailFaux.value = true
    await nextTick()
    // Le champ à l'écran, et l'erreur sous lui : cachée, elle y vient avec le champ en haut
    const champ = champEmail.value?.$el
    champ?.focus({ preventScroll: true })
    amener(champ)
    amener(erreurEmail.value, champ)
    return
  }
  envoi.value = true
  echec.value = ''
  const minuteur = setTimeout(() => { lent.value = true }, ENVOI_LENT)
  try {
    const appareil = identifiantAppareil()
    serie.value = Boolean(appareil)
    const r = await envoyerSignalement({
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
      ville: props.ville, category: categorie.value, photo: Boolean(photo.value), etat: r?.etat || null,
    })
    if (!present) {
      const f = fin(r, email.value.trim())
      toast.success(f.titre, { description: [f.texte, f.adresse].filter(Boolean).join(' '), duration: 20000 })
      return
    }
    /* Parti : la saisie se vide (revenir en arrière ne le renverrait pas une
     * deuxième fois), la fin s'affiche, et l'historique revient à la première
     * étape : le retour de l'appareil mène ensuite à la liste. */
    reponse.value = r
    categorie.value = null
    description.value = ''
    photo.value = null
    apercu.value = ''
    adresseSaisie.value = adresse.value
    router.go(-etape.value)
  } catch (err) {
    if (!present) toast.error('Votre signalement n\'est pas parti. Déposez-le de nouveau.', { description: err.message, duration: 20000 })
    else echec.value = err.message || 'L\'envoi n\'a pas abouti. Réessayez dans un instant.'
  } finally {
    clearTimeout(minuteur)
    envoi.value = false
    lent.value = false
  }
}

// La fin selon la réponse du serveur : à l'écran, ou en message si le formulaire a été quitté pendant l'envoi
function fin(r, a) {
  if (r?.etat === 'transmis') {
    return essai
      ? { titre: 'Signalement enregistré', texte: `Votre signalement ${r.reference || ''} est enregistré sur cette carte d'essai, sans être transmis à la commune. Vous recevez par e-mail le lien pour le retrouver.` }
      : { titre: 'Signalement transmis', texte: `Votre signalement ${r.reference || ''} est transmis à votre collectivité. Vous recevez par e-mail le lien pour suivre son traitement.` }
  }
  const verbe = essai ? 'confirmera' : 'transmettra'
  if (r?.etat === 'ajoute') {
    const n = Number(r.en_attente) || 0
    return {
      titre: 'Point enregistré',
      texte: n > 2
        ? `Il attend la même confirmation que les précédents : le lien reçu à ${a} ${verbe} vos ${n} points d'un coup.`
        : `Il attend la même confirmation que le précédent : le lien reçu à ${a} les ${verbe} tous les deux d'un coup.`,
    }
  }
  return {
    titre: 'Presque terminé',
    texte: props.reglage.reglages.success_text
      || 'Dernière étape : ouvrez l\'e-mail que nous venons de vous envoyer et confirmez votre signalement. Pensez à vérifier vos indésirables.',
    adresse: `Le message de confirmation est parti à ${a}. Si cette adresse est fausse, déposez de nouveau votre signalement avec la bonne.`,
    suite: serie.value ? `D'autres points à signaler ? Déposez-les depuis ce navigateur : le même lien les ${verbe} tous d'un coup.` : '',
  }
}
const merci = computed(() => fin(reponse.value, email.value.trim()))

const recommencer = () => { reponse.value = null }
const adresseVue = refDebounced(adresse, 120)
const ligneAdresse = computed(() => {
  if (leve.value) return 'Le repère se déplace…'
  if (adresseVue.value) return adresseVue.value
  return lecture.value || !point.value ? 'Adresse en cours de lecture' : ILLISIBLE
})
</script>

<template>
  <div class="pt-1">
    <Viseur v-if="ici && !panne" :leve="leve" />

    <template v-if="!reponse">
      <div class="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" class="-ml-2 text-muted-foreground hover:text-foreground" @click="retour">
          <Icone :icone="etape ? ArrowLeft01Icon : Cancel01Icon" data-icon="inline-start" />
          {{ etape ? 'Retour' : 'Annuler' }}
        </Button>
        <!-- Le titre de l'étape le dit au lecteur d'écran, avec lui -->
        <span class="text-xs text-muted-foreground tabular-nums" aria-hidden="true">{{ rang }}</span>
      </div>
      <div class="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
        <span v-for="(e, i) in ETAPES" :key="e" class="h-1 overflow-hidden rounded-full bg-foreground/10">
          <span class="block h-full rounded-full bg-foreground transition-[width] duration-500 ease-sortie" :style="{ width: i <= etape ? '100%' : '0%' }" />
        </span>
      </div>
    </template>
    <p role="status" class="sr-only">{{ annonce }}</p>

    <AnimatePresence mode="wait" :custom="sens">
      <!-- Fin -->
      <Motion v-if="reponse" key="merci" :initial="sansAnimation ? false : { opacity: 0, scale: 0.96 }" :animate="{ opacity: 1, scale: 1 }" :transition="{ duration: 0.35 }" class="flex flex-col items-center pt-8 text-center">
        <svg viewBox="0 0 64 64" class="size-16" aria-hidden="true">
          <Motion as="circle" cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="3" class="text-success" :initial="sansAnimation ? false : { pathLength: 0 }" :animate="{ pathLength: 1 }" :transition="{ duration: 0.6, ease: 'easeOut' }" />
          <Motion as="path" d="M20 33l8 8 16-17" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" class="text-success" :initial="sansAnimation ? false : { pathLength: 0 }" :animate="{ pathLength: 1 }" :transition="{ delay: 0.45, duration: 0.4, ease: 'easeOut' }" />
        </svg>
        <h3 ref="titre" tabindex="-1" class="mt-5 font-heading text-[1.375rem] font-semibold tracking-tight outline-none">{{ merci.titre }}</h3>
        <p class="mt-2 max-w-xs text-[0.9375rem] leading-relaxed text-muted-foreground">{{ merci.texte }}</p>
        <p v-if="merci.adresse" class="mt-2 max-w-xs text-[0.8125rem] leading-relaxed text-muted-foreground">{{ merci.adresse }}</p>
        <p v-if="merci.suite" class="mt-2 max-w-xs text-[0.8125rem] leading-relaxed text-muted-foreground">{{ merci.suite }}</p>
        <div class="mt-6 flex flex-wrap justify-center gap-2">
          <Button size="lg" @click="recommencer">
            <Icone :icone="PlusSignIcon" data-icon="inline-start" />
            Signaler un autre point
          </Button>
          <Button variant="ghost" size="lg" @click="emit('fermer')">Voir les signalements</Button>
        </div>
      </Motion>

      <!-- Où. Sur un téléphone, l'adresse lue et « Poser le repère ici » restent au bas du tiroir, quelle que
           soit sa hauteur : au besoin, le titre défile dessous (-bottom-6 annule la marge basse de la colonne),
           sauf quand elles couvriraient le titre qui prend le focus (barreCollante) -->
      <Motion v-else-if="etape === 0" key="ou" v-bind="glisse" class="mt-4">
        <h3 ref="titre" tabindex="-1" aria-describedby="sig-consigne" class="font-heading text-[1.375rem] leading-tight font-semibold tracking-tight outline-none"><span class="sr-only">{{ rang }} : </span>Où est-ce ?</h3>
        <p id="sig-consigne" class="mt-1 text-[0.9375rem] text-muted-foreground">{{ consigne }}</p>
        <p v-if="!assezPres" class="mt-2 text-[0.8125rem] text-muted-foreground">Zoomez davantage pour viser l'endroit exact.</p>
        <div class="-mx-5 mt-3 px-5 pt-2 pb-3" :class="barreCollante && 'max-md:sticky max-md:-bottom-6 max-md:bg-card max-md:before:pointer-events-none max-md:before:absolute max-md:before:inset-x-0 max-md:before:bottom-full max-md:before:h-4 max-md:before:bg-linear-to-t max-md:before:from-card'">
          <p v-if="panne" role="alert" class="flex items-start gap-2 text-sm">
            <Icone :icone="Alert02Icon" class="mt-0.5 size-4 shrink-0 text-warning" />
            Le plan de la carte ne se charge pas : le repère ne peut pas être posé. Vérifiez votre connexion, puis rechargez la page.
          </p>
          <!-- Lue par la région d'état (annonce), une fois la carte arrêtée -->
          <p v-else class="flex items-center gap-2 text-sm font-medium" aria-hidden="true">
            <Icone :icone="Location01Icon" class="size-4 shrink-0 text-muted-foreground" />
            <span :class="leve || !adresseVue ? 'text-muted-foreground' : 'truncate'">{{ ligneAdresse }}</span>
          </p>
          <div class="mt-2.5 flex gap-2">
            <Button size="lg" class="flex-1" :disabled="!point || leve" @click="aller(1)">
              Poser le repère ici
              <Icone :icone="ArrowRight01Icon" data-icon="inline-end" />
            </Button>
            <Button variant="outline" size="icon-lg" aria-label="Ma position" :disabled="localiser" @click="maPosition">
              <Spinner v-if="localiser" />
              <Icone v-else :icone="Location01Icon" />
            </Button>
          </div>
        </div>
      </Motion>

      <!-- Quoi : chaque catégorie est un bouton qui la choisit et passe aux précisions -->
      <Motion v-else-if="etape === 1" key="quoi" v-bind="glisse" class="mt-5">
        <h3 ref="titre" tabindex="-1" class="font-heading text-[1.375rem] leading-tight font-semibold tracking-tight outline-none"><span class="sr-only">{{ rang }} : </span>Que se passe-t-il ?</h3>
        <div class="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Catégorie du signalement">
          <button
            v-for="c in reglage.categories"
            :key="c.cle"
            type="button"
            :aria-pressed="categorie === c.cle"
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
      <Motion v-else-if="etape === 2" key="precisions" v-bind="glisse" class="mt-5">
        <div class="flex items-center gap-2.5">
          <IconeDonnee :icone="choisie?.icone" :couleur="choisie?.couleur" class="size-8 rounded-lg text-xs" />
          <p class="text-sm font-medium">{{ choisie?.nom }}</p>
        </div>
        <h3 ref="titre" tabindex="-1" class="mt-3 font-heading text-[1.375rem] leading-tight font-semibold tracking-tight outline-none"><span class="sr-only">{{ rang }} : </span>Quelques précisions</h3>
        <p class="mt-1 text-[0.9375rem] text-muted-foreground">
          {{ essai ? 'Facultatif, mais une photo et quelques mots rendent le signalement plus clair.' : 'Facultatif, mais une photo et quelques mots aident la collectivité à agir.' }}
        </p>
        <label for="sig-description" class="mt-4 block text-sm font-medium">Ce que vous constatez</label>
        <Textarea id="sig-description" v-model="description" maxlength="1000" rows="3" class="mt-1.5 rounded-2xl" placeholder="Par exemple : le feu reste au rouge pour les piétons depuis lundi." />
        <p class="mt-1 text-right text-[0.6875rem] text-muted-foreground tabular-nums">{{ description.length }} / 1000</p>

        <div class="mt-2">
          <div v-if="apercu" class="relative overflow-hidden rounded-2xl">
            <img :src="apercu" alt="Photo jointe au signalement" class="max-h-56 w-full object-cover" />
            <Button ref="boutonRetirer" variant="secondary" size="icon-sm" class="absolute top-2 right-2 bg-background/85 backdrop-blur" aria-label="Retirer la photo" @click="retirerPhoto">
              <Icone :icone="Cancel01Icon" />
            </Button>
          </div>
          <label v-else class="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-foreground/20 p-4 transition-colors hover:border-foreground/40 hover:bg-foreground/[0.03] has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30">
            <input ref="champPhoto" type="file" accept="image/*" class="sr-only" @change="prendrePhoto" />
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
      <Motion v-else key="suivi" v-bind="glisse" class="mt-5">
        <h3 ref="titre" tabindex="-1" class="font-heading text-[1.375rem] leading-tight font-semibold tracking-tight outline-none"><span class="sr-only">{{ rang }} : </span>Pour vous tenir informé</h3>
        <p class="mt-1 text-[0.9375rem] text-muted-foreground">
          {{ essai
            ? 'Vous confirmez le signalement par e-mail. Cette carte d\'essai a été faite sans la commune : il ne lui est pas transmis. Pour qu\'elle intervienne, contactez votre mairie.'
            : 'Vous confirmez le signalement par e-mail, puis vous suivez son traitement. Aucun compte à créer.' }}
        </p>
        <form class="mt-4" novalidate @submit.prevent="envoyer">
          <label for="sig-email" class="block text-sm font-medium">Votre adresse e-mail</label>
          <Input
            id="sig-email"
            ref="champEmail"
            v-model="email"
            type="email"
            maxlength="180"
            autocomplete="email"
            required
            class="mt-1.5"
            placeholder="prenom.nom@exemple.fr"
            :aria-invalid="emailFaux || undefined"
            :aria-describedby="emailFaux ? 'sig-email-erreur' : undefined"
          />
          <p v-if="emailFaux" id="sig-email-erreur" ref="erreurEmail" role="alert" class="mt-1.5 text-[0.8125rem] text-destructive">
            Cette adresse e-mail est incomplète ou mal écrite. Vérifiez-la : elle doit avoir la forme prenom.nom@exemple.fr, sans espace.
          </p>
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
          <Button type="submit" size="lg" class="mt-5 w-full" :disabled="envoi">
            <Spinner v-if="envoi" data-icon="inline-start" />
            <Icone v-else :icone="SentIcon" data-icon="inline-start" />
            {{ envoi ? 'Envoi en cours' : 'Envoyer mon signalement' }}
          </Button>
          <p v-if="lent" role="status" class="mt-2 text-center text-[0.8125rem] leading-snug text-muted-foreground">
            L'envoi prend plus de temps que d'habitude, sans doute à cause du réseau. Il continue : gardez cette page ouverte jusqu'à la fin.
          </p>
        </form>
      </Motion>
    </AnimatePresence>
  </div>
</template>
