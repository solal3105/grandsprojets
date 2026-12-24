<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { useElementSize, useWindowSize } from '@vueuse/core'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import {
  AlertCircleIcon, ArrowLeft01Icon, GithubIcon, Loading03Icon,
} from '@hugeicons/core-free-icons'
import BoutonTheme from '@/components/BoutonTheme.vue'
import CarteSurvol from '@/components/compte/CarteSurvol.vue'
import Icone from '@/components/Icone.vue'
import Marque from '@/components/Marque.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSansAnimation, useTelephone } from '@/composables/ecran.js'
import {
  adresseValide, confirmerLien, connecterAvecGithub, demanderLien, destinationApresConnexion, erreurDuRetour, lienRecu, retourDemande, suivreSession,
} from '@/lib/compte.js'
import { lireEspace } from '@/lib/donnees/espace.js'
import { mesurer } from '@/lib/mesure.js'

/* La connexion : un lien reçu par e-mail, ou GitHub. Le panneau de verre se
 * tient à la place de celui de la carte ; une fois la session ouverte, la
 * carte de fond vole jusqu'à la ville de la personne, et sa carte prend la
 * suite, ou la page qui avait demandé la connexion (`?redirect=`). Quatre
 * moments : le formulaire, le lien parti, le lien reçu (la session ne s'ouvre
 * qu'au clic, même si une autre est déjà ouverte dans ce navigateur),
 * l'arrivée. */
const telephone = useTelephone()
const sansAnimation = useSansAnimation()

const lien = lienRecu()
const retour = retourDemande()
const etat = ref(lien?.jeton ? 'lien' : 'formulaire')
const adresse = ref('')
const AVIS = {
  perime: 'Ce lien a expiré. Saisissez votre adresse pour en recevoir un nouveau.',
  refus: 'La connexion a été refusée. Saisissez votre adresse pour recevoir un lien.',
  abime: "Ce lien est incomplet : votre messagerie l'a sans doute coupé. Ouvrez-le avec le bouton du courriel, ou saisissez votre adresse pour en recevoir un nouveau.",
  session: "Votre session s'est fermée. Reconnectez-vous : vous reviendrez à la page que vous aviez ouverte.",
  appareil: "Votre session est fermée sur cet appareil. Le serveur n'a pas répondu : elle reste peut-être ouverte sur vos autres appareils.",
}
const raison = new URLSearchParams(window.location.search).get('raison')
const erreur = ref(AVIS[erreurDuRetour()] || (lien?.abime && AVIS.abime) || AVIS[raison] || '')
const nouvelEnvoi = ref('')
const occupe = ref('')
const attente = ref(0)
const arriveeTexte = ref('Un instant, nous ouvrons votre session.')
// La session déjà ouverte dans ce navigateur, quand la page ne la suit pas d'elle-même
const ouverte = shallowRef(null)

const PHRASES = {
  inconnu: "Aucun compte ne porte cette adresse. Vérifiez-la, ou demandez une invitation à l'administrateur de votre structure.",
  plafond: "Trop de liens demandés pour aujourd'hui. Utilisez le dernier reçu, ou réessayez demain.",
  invalide: 'Saisissez une adresse e-mail valide, par exemple prenom.nom@mairie.fr.',
  echec: "Le lien n'a pas pu partir. Réessayez dans quelques minutes.",
}
const RAISONS = { inconnu: 'compte_inconnu', plafond: 'trop_de_tentatives', invalide: 'erreur_technique', echec: 'erreur_technique' }

// La carte de fond garde la France dans la place que le panneau laisse libre
const carte = ref()
const panneau = ref()
const { height: hauteurPanneau } = useElementSize(panneau, undefined, { box: 'border-box' })
const { width: largeur, height: hauteur } = useWindowSize()
const marges = computed(() => (telephone.value
  ? { top: 0, right: 0, left: 0, bottom: hauteurPanneau.value + 12 }
  : { top: 0, right: 0, bottom: 0, left: 432 }))
const zoom = computed(() => {
  const libre = Math.min(largeur.value - marges.value.left, hauteur.value - marges.value.bottom)
  return Math.min(6, Math.max(3.6, 5.4 + Math.log2(Math.max(libre, 200) / 900)))
})

const TITRE = computed(() => `${telephone.value ? 'text-2xl' : 'text-[1.75rem]'} leading-[1.15] font-semibold tracking-tight outline-none`)

const arrivee = (delai, depart) => (sansAnimation.value ? {} : {
  initial: { opacity: 0, ...depart },
  animate: { opacity: 1, x: 0, y: 0 },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: delai },
})
const bascule = computed(() => (sansAnimation.value ? {} : {
  initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -10, filter: 'blur(6px)' },
  transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
}))
// Les éléments d'un moment entrent l'un après l'autre
const suite = (rang) => (sansAnimation.value ? {} : {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.08 + rang * 0.06 },
})

/* Un moment qui en remplace un autre est annoncé : son titre prend le focus
 * dès qu'il existe. L'ancien moment sort d'abord (AnimatePresence attend sa
 * sortie), si bien que le nouveau titre n'est là qu'après elle : le focus
 * suit la référence, pas une durée. « Changer d'adresse » rend le champ, sa
 * saisie choisie, plutôt que le titre. */
const titre = ref()
let viser = null
watch(etat, () => { viser ??= 'titre' })
watch(titre, (el) => {
  if (!el || !viser) return
  if (viser === 'champ') champ.value?.$el?.select?.()
  else el.focus({ preventScroll: true })
  viser = null
}, { flush: 'post' })

const champ = ref()
onMounted(() => {
  if (etat.value === 'formulaire' && !telephone.value) nextTick(() => champ.value?.$el?.focus?.())
})

let minuteur = 0
function patienter(secondes) {
  attente.value = secondes
  clearInterval(minuteur)
  minuteur = setInterval(() => {
    attente.value -= 1
    if (attente.value <= 0) clearInterval(minuteur)
  }, 1000)
}
onBeforeUnmount(() => clearInterval(minuteur))

async function envoyer() {
  erreur.value = ''
  nouvelEnvoi.value = ''
  if (!adresseValide(adresse.value)) {
    erreur.value = PHRASES.invalide
    champ.value?.$el?.focus?.()
    return
  }
  occupe.value = 'lien'
  const issue = await demanderLien(adresse.value, retour)
  occupe.value = ''
  if (issue === 'envoye') {
    mesurer('login_link_sent')
    if (etat.value === 'envoye') nouvelEnvoi.value = 'Un nouveau lien vient de partir.'
    etat.value = 'envoye'
    patienter(30)
    return
  }
  mesurer('login_link_failed', { reason: RAISONS[issue] || 'erreur_technique' })
  erreur.value = PHRASES[issue] || PHRASES.echec
}

function changerAdresse() {
  erreur.value = ''
  nouvelEnvoi.value = ''
  viser = 'champ'
  etat.value = 'formulaire'
}

async function github() {
  erreur.value = ''
  occupe.value = 'github'
  mesurer('login_github_started')
  if (await connecterAvecGithub(retour)) return
  occupe.value = ''
  erreur.value = "La connexion par GitHub n'a pas pu démarrer. Réessayez, ou recevez un lien par e-mail."
}

let confirmation = false
async function confirmer() {
  occupe.value = 'session'
  erreur.value = ''
  // Poste partagé : la session qui part ne doit pas recevoir les gestes de la suivante
  if (ouverte.value) window.OPAnalytics?.reset?.()
  confirmation = true
  const { issue, session } = await confirmerLien(lien)
  if (issue === 'ouverte') {
    mesurer('login_link_confirmed')
    arriver(session)
    return
  }
  confirmation = false
  occupe.value = ''
  if (issue === 'coupure') {
    // Le jeton n'a peut-être pas été lu : il reste dans l'adresse, le même clic pourra le resservir
    mesurer('login_link_failed', { reason: 'erreur_technique' })
    erreur.value = "La connexion n'a pas pu se faire : le serveur ne répond pas. Vérifiez votre connexion à internet, puis cliquez de nouveau sur « Me connecter »."
    return
  }
  // Le jeton a servi ou ne servira plus : il quitte l'adresse
  const sans = new URL(window.location.href)
  sans.searchParams.delete('token_hash')
  sans.searchParams.delete('type')
  history.replaceState(null, '', sans)
  mesurer('login_link_failed', { reason: 'lien_perime' })
  erreur.value = lien.type === 'invite'
    ? "Ce lien d'invitation a déjà servi ou a expiré. Votre compte existe bien : saisissez l'adresse à laquelle l'invitation vous est parvenue, un nouveau lien vous y sera envoyé."
    : 'Ce lien a déjà servi ou a expiré. Saisissez votre adresse pour en recevoir un nouveau.'
  etat.value = 'formulaire'
}

/* La session ouverte (par le lien, par GitHub, ou déjà ouverte en arrivant) :
 * la carte de fond vole jusqu'à la ville de la personne, puis sa carte
 * s'ouvre ; ou la page qui avait demandé la connexion. Un profil illisible
 * laisse la personne ici, avec de quoi réessayer ou se déconnecter :
 * l'administration le dirait aussi, et y mener ferait une boucle. */
let partie = false
async function arriver(session) {
  if (!session || partie) return
  partie = true
  etat.value = 'arrivee'
  const { adresse: destination, ville } = await destinationApresConnexion(session.user, retour)
  if (!destination) {
    partie = false
    ouverte.value = session
    erreur.value = "Votre session est ouverte, mais votre compte n'a pas pu être lu. Réessayez dans un instant, ou déconnectez-vous pour repartir de zéro."
    etat.value = 'formulaire'
    return
  }
  const espace = ville ? await lireEspace(ville).catch(() => null) : null
  arriveeTexte.value = espace ? `${espace.nom} : ouverture de la carte.` : retour ? 'Ouverture de la page demandée.' : "Ouverture de l'administration."
  if (espace) await carte.value?.voler(espace)
  window.location.replace(destination)
}

// Un lien reçu (ou abîmé) attend le geste de la personne : la session déjà
// ouverte dans ce navigateur, celle d'un collègue peut-être, ne l'avale pas.
// Seule celle que l'échange du lien rend mène plus loin (confirmer) :
// Supabase redit la session gardée à chaque retour sur l'onglet, même
// pendant l'échange, et ce qu'il annonce alors n'est pas la session du lien.
suivreSession((session) => {
  if (!lien) arriver(session)
  else if (!confirmation) ouverte.value = session
})
</script>

<template>
  <div class="fixed inset-0 overflow-hidden">
    <CarteSurvol ref="carte" :marges="marges" :zoom="zoom" />

    <Motion
      ref="panneau"
      as="main"
      v-bind="arrivee(0.12, telephone ? { y: 28 } : { x: -24 })"
      class="verre absolute z-10 flex flex-col rounded-[28px]"
      :class="telephone
        ? 'inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] max-h-[calc(100dvh-5.5rem)] overflow-y-auto'
        : 'top-3 bottom-3 left-3 w-[408px]'"
    >
      <header v-if="!telephone" class="px-7 pt-7">
        <Marque />
      </header>

      <div class="flex flex-1 flex-col justify-center" :class="telephone ? 'px-6 pt-7 pb-5' : 'px-7 py-10'">
        <AnimatePresence mode="wait" :initial="false">
          <Motion :key="etat" v-bind="bascule">
            <!-- Le formulaire -->
            <template v-if="etat === 'formulaire'">
              <Motion v-bind="suite(0)">
                <h1 ref="titre" tabindex="-1" :class="TITRE">
                  Connexion à votre espace
                </h1>
                <p class="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  Saisissez votre adresse : un lien de connexion vous arrive par e-mail, sans mot de passe.
                </p>
              </Motion>

              <form class="mt-8" novalidate @submit.prevent="envoyer">
                <Motion v-bind="suite(1)" class="space-y-2">
                  <label for="adresse" class="text-sm font-medium">Adresse e-mail</label>
                  <Input
                    id="adresse"
                    ref="champ"
                    v-model="adresse"
                    type="email"
                    inputmode="email"
                    autocomplete="email"
                    autocapitalize="off"
                    spellcheck="false"
                    placeholder="prenom.nom@collectivite.fr"
                    :aria-invalid="erreur ? 'true' : undefined"
                    :aria-describedby="erreur ? 'erreur-connexion' : undefined"
                    class="h-11 px-4"
                  />
                </Motion>
                <p
                  v-if="erreur"
                  id="erreur-connexion"
                  role="alert"
                  class="mt-2.5 flex gap-2 text-[0.8125rem] leading-snug text-destructive"
                >
                  <Icone :icone="AlertCircleIcon" class="mt-px size-4 shrink-0" />
                  {{ erreur }}
                </p>
                <Motion v-bind="suite(2)" class="mt-4">
                  <Button type="submit" size="lg" class="h-11 w-full text-[0.9375rem]" :disabled="!!occupe">
                    <Icone v-if="occupe === 'lien'" :icone="Loading03Icon" class="animate-spin" />
                    Recevoir un lien de connexion
                  </Button>
                </Motion>
              </form>

              <Motion v-bind="suite(3)">
                <div class="my-6 flex items-center gap-3 text-xs text-muted-foreground" aria-hidden="true">
                  <span class="h-px flex-1 bg-border" />ou<span class="h-px flex-1 bg-border" />
                </div>
                <Button variant="outline" size="lg" class="h-11 w-full text-[0.9375rem]" :disabled="!!occupe" @click="github">
                  <Icone :icone="occupe === 'github' ? Loading03Icon : GithubIcon" :class="{ 'animate-spin': occupe === 'github' }" />
                  Continuer avec GitHub
                </Button>
              </Motion>
            </template>

            <!-- Le lien est parti -->
            <template v-else-if="etat === 'envoye'">
              <Motion v-bind="suite(1)">
                <h1 ref="titre" tabindex="-1" :class="TITRE">
                  Vérifiez votre boîte mail
                </h1>
                <p class="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  Un lien de connexion vient de partir vers
                  <strong class="block font-medium text-foreground [overflow-wrap:anywhere]">{{ adresse.trim() }}</strong>
                  Ouvrez-le sur l'appareil où vous voulez vous connecter, puis cliquez sur « Me connecter ».
                </p>
                <p class="mt-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
                  Rien après quelques minutes ? Regardez dans les courriers indésirables.
                </p>
              </Motion>
              <Motion v-bind="suite(2)" class="mt-8 flex flex-col gap-2">
                <Button variant="outline" size="lg" class="h-11 w-full text-[0.9375rem]" :disabled="attente > 0 || !!occupe" @click="envoyer">
                  <Icone v-if="occupe === 'lien'" :icone="Loading03Icon" class="animate-spin" />
                  {{ attente > 0 ? `Renvoyer le lien dans ${attente} s` : 'Renvoyer le lien' }}
                </Button>
                <Button variant="ghost" size="lg" class="h-11 w-full text-[0.9375rem]" @click="changerAdresse">
                  Changer d'adresse
                </Button>
              </Motion>
              <p v-if="erreur" role="alert" class="mt-4 flex gap-2 text-[0.8125rem] leading-snug text-destructive">
                <Icone :icone="AlertCircleIcon" class="mt-px size-4 shrink-0" />
                {{ erreur }}
              </p>
              <p class="mt-4 text-[0.8125rem] text-muted-foreground" aria-live="polite">{{ nouvelEnvoi }}</p>
            </template>

            <!-- Le lien reçu : la session s'ouvre au clic -->
            <template v-else-if="etat === 'lien'">
              <Motion v-bind="suite(1)">
                <h1 ref="titre" tabindex="-1" :class="TITRE">
                  Votre lien est prêt
                </h1>
                <p class="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {{ ouverte ? 'Cliquez sur le bouton pour ouvrir votre session : elle remplacera celle qui est ouverte dans ce navigateur.' : 'Cliquez sur le bouton pour ouvrir votre session.' }}
                </p>
              </Motion>
              <Motion v-bind="suite(2)" class="mt-8">
                <Button size="lg" class="h-11 w-full text-[0.9375rem]" :disabled="!!occupe" @click="confirmer">
                  <Icone v-if="occupe === 'session'" :icone="Loading03Icon" class="animate-spin" />
                  Me connecter
                </Button>
              </Motion>
              <p v-if="erreur" role="alert" class="mt-4 flex gap-2 text-[0.8125rem] leading-snug text-destructive">
                <Icone :icone="AlertCircleIcon" class="mt-px size-4 shrink-0" />
                {{ erreur }}
              </p>
            </template>

            <!-- L'arrivée -->
            <template v-else>
              <h1 ref="titre" tabindex="-1" :class="TITRE">
                Bienvenue
              </h1>
              <p class="mt-2.5 flex items-center gap-2 text-[0.9375rem] leading-relaxed text-muted-foreground" role="status">
                <Icone :icone="Loading03Icon" class="size-4 shrink-0 animate-spin" />
                {{ arriveeTexte }}
              </p>
            </template>
          </Motion>
        </AnimatePresence>

        <!-- La session déjà ouverte dans ce navigateur, quand la page ne la suit pas d'elle-même -->
        <div v-if="ouverte && etat !== 'arrivee'" class="mt-6 border-t pt-5 text-[0.8125rem] leading-relaxed text-muted-foreground">
          <p>
            Une session est ouverte dans ce navigateur pour
            <strong class="font-medium text-foreground [overflow-wrap:anywhere]" data-op-mask>{{ ouverte.user.email || 'un compte sans adresse' }}</strong>.
          </p>
          <div class="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" :disabled="!!occupe" @click="arriver(ouverte)">Continuer avec ce compte</Button>
            <Button as="a" href="/logout/" variant="ghost" size="sm">Se déconnecter</Button>
          </div>
        </div>
      </div>

      <footer class="space-y-3" :class="telephone ? 'px-6 pb-6' : 'px-7 pb-7'">
        <p v-if="etat === 'formulaire'" class="text-[0.8125rem] leading-relaxed text-muted-foreground">
          L'accès se fait sur invitation : pour obtenir un compte, demandez-le à l'administrateur de votre structure.
        </p>
        <a
          href="/"
          class="inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <Icone :icone="ArrowLeft01Icon" class="size-4" />
          Retour au site
        </a>
      </footer>
    </Motion>

    <!-- Le thème ; sur téléphone, dans la barre du haut avec le nom d'Open Projets -->
    <Motion
      v-bind="telephone ? arrivee(0.1, { y: -16 }) : arrivee(0.3, { x: 16 })"
      class="absolute z-20"
      :class="telephone
        ? 'verre inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] flex items-center justify-between rounded-full py-1.5 pr-1.5 pl-4'
        : 'top-3 right-3'"
    >
      <Marque v-if="telephone" />
      <BoutonTheme :class="telephone ? 'size-10 hover:bg-muted' : 'verre size-11'" />
    </Motion>
  </div>
</template>
