<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden pt-28 pb-8 sm:pt-36">
      <FondTrame class="inset-x-0 top-0 h-[560px]" foyer="30% 0%" etendue="70% 70%" />

      <div class="conteneur relative">
        <div class="max-w-[820px]">
          <h1 class="titre-page">
            Nous mesurons l'usage,
            <span class="titre-suite">vous gardez la main.</span>
          </h1>
          <p class="texte-intro mt-7 max-w-[640px]">
            Open Projets mesure la fréquentation de ses espaces pour savoir ce qui
            sert et ce qui gêne. Cette page dit exactement ce qui est collecté, et
            vous permet de refuser cette mesure en un clic, sans créer de compte.
          </p>
        </div>
      </div>
    </section>

    <!-- Le refus, en haut de page : ce que le visiteur vient chercher -->
    <section class="py-20 bg-white">
      <div class="conteneur">
        <div class="max-w-[768px] rounded-2xl border border-line p-8 sm:p-10">
          <h2 class="font-heading font-semibold text-2xl sm:text-3xl text-ink">
            Vous pouvez refuser la mesure d'audience
          </h2>
          <p class="mt-4 text-ink-soft leading-relaxed max-w-[65ch]">
            Le refus s'applique immédiatement aux deux outils que nous utilisons,
            PostHog et Google Analytics, sur tous les espaces Open Projets ouverts
            depuis ce navigateur : le site vitrine, les cartes publiques, les
            fiches projet et l'espace d'administration. Il est conservé sur votre
            appareil, donc à renouveler si vous changez de navigateur ou effacez
            vos données de navigation.
          </p>

          <div class="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              type="button"
              class="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 py-3.5 font-medium text-sm transition-colors duration-200"
              :class="optedOut
                ? 'bg-paper text-ink border border-line hover:bg-white'
                : 'bg-ink text-white hover:bg-ink/85'"
              @click="toggle"
            >
              <component :is="optedOut ? Check : Ban" class="w-4 h-4" />
              {{ optedOut ? 'Réactiver la mesure d\'audience' : 'Refuser la mesure d\'audience' }}
            </button>

            <p class="text-sm font-medium" :class="optedOut ? 'text-ink font-semibold' : 'text-ink-soft'">
              {{ etat }}
            </p>
          </div>

          <p class="mt-6 text-xs text-ink-soft leading-relaxed max-w-[65ch]">
            Si votre navigateur envoie le signal « Do Not Track » ou « Global
            Privacy Control », la mesure est déjà désactivée sans aucune action de
            votre part. Vous pouvez aussi ajouter <code class="font-mono">?tracking=off</code>
            à n'importe quelle adresse du site pour obtenir le même résultat, et
            <code class="font-mono">?tracking=on</code> pour revenir en arrière.
          </p>
        </div>
      </div>
    </section>

    <!-- Ce qui est mesuré, ce qui ne l'est pas -->
    <section class="py-24 bg-paper">
      <div class="conteneur">
        <h2 class="font-heading font-semibold text-3xl sm:text-4xl lg:text-[48px] leading-tight sm:leading-10 tracking-tight text-ink max-w-[768px]">
          Voici ce que nous regardons
        </h2>

        <div class="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div
            v-for="block in blocks"
            :key="block.title"
            class="rounded-2xl border border-line bg-white p-8"
          >
            <div class="w-12 h-12 rounded-xl flex items-center justify-center mb-6" :class="block.bgClass">
              <component :is="block.icon" class="w-6 h-6" :class="block.iconClass" />
            </div>
            <h3 class="font-heading font-semibold text-xl text-ink mb-3">{{ block.title }}</h3>
            <ul class="space-y-2">
              <li
                v-for="line in block.lines"
                :key="line"
                class="text-sm text-ink-soft leading-relaxed max-w-[65ch]"
              >
                {{ line }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Cadre technique et juridique -->
    <section class="py-24 bg-white">
      <div class="conteneur">
        <div class="max-w-[768px]">
        <h2 class="font-heading font-semibold text-3xl sm:text-4xl leading-tight sm:leading-10 tracking-tight text-ink">
          Le cadre technique tient en cinq points
        </h2>

        <dl class="mt-10 space-y-8">
          <div v-for="item in details" :key="item.term">
            <dt class="font-heading font-semibold text-lg text-ink">{{ item.term }}</dt>
            <dd class="mt-2 text-ink-soft leading-relaxed max-w-[65ch]">{{ item.desc }}</dd>
          </div>
        </dl>

        <p class="mt-12 text-ink-soft leading-relaxed max-w-[65ch]">
          Pour exercer vos droits d'accès, de rectification ou d'effacement, ou
          pour toute question sur ce traitement, écrivez-nous depuis la
          <router-link to="/contact" class="font-medium text-ink underline decoration-black/20 underline-offset-4 hover:decoration-ink">page contact</router-link>.
        </p>
        </div>
      </div>
    </section>

    <!-- Signalements citoyens (module Signalement, clé participer) -->
    <section class="py-24 bg-paper">
      <div class="conteneur">
        <div class="max-w-[768px]">
          <h2 class="font-heading font-semibold text-3xl sm:text-4xl leading-tight sm:leading-10 tracking-tight text-ink">
            Si vous déposez un signalement sur une carte
          </h2>
          <p class="mt-6 text-ink-soft leading-relaxed max-w-[65ch]">
            Certaines collectivités activent un module de signalement sur leur
            carte : vous pouvez y décrire un problème ou une idée, avec un point
            sur la carte, une photo et votre adresse email. Voici ce que devient
            chacune de ces informations.
          </p>

          <dl class="mt-10 space-y-8">
            <div v-for="item in participer" :key="item.term">
              <dt class="font-heading font-semibold text-lg text-ink">{{ item.term }}</dt>
              <dd class="mt-2 text-ink-soft leading-relaxed max-w-[65ch]">{{ item.desc }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Ban, Check, BarChart3, ShieldOff } from 'lucide-vue-next'
import FondTrame from '@/components/FondTrame.vue'

const optedOut = ref(false)
const actif = ref(false)

// Le module de mesure est chargé en `defer` : au montage du composant il peut
// ne pas encore avoir été évalué. La valeur de repli lit directement le même
// stockage que lui, pour que la page n'affiche jamais un état faux.
function readOptOut() {
  if (window.OPAnalytics) return window.OPAnalytics.isOptedOut()
  try { return window.localStorage.getItem('op_analytics_optout') === '1' } catch { return false }
}

function relire() {
  optedOut.value = readOptOut()
  actif.value = !!window.OPAnalytics?.isEnabled()
}

onMounted(relire)

// La mesure peut être à l'arrêt sans que le visiteur ait rien demandé : signal
// Do Not Track du navigateur, bloqueur de traceurs. Annoncer « active » dans ce
// cas serait faux, et c'est précisément ce que cette page ne doit pas faire.
const etat = computed(() => {
  if (optedOut.value) return 'La mesure est désactivée sur ce navigateur.'
  if (actif.value) return 'La mesure est active sur ce navigateur.'
  return 'La mesure est déjà inactive sur ce navigateur, sans action de votre part.'
})

function toggle() {
  if (optedOut.value) window.OPAnalytics?.optIn()
  else window.OPAnalytics?.optOut()

  // Repli si le module n'a pas pu se charger (bloqueur, coupure réseau) :
  // le choix doit être enregistré quand même.
  if (!window.OPAnalytics) {
    try {
      if (optedOut.value) window.localStorage.removeItem('op_analytics_optout')
      else window.localStorage.setItem('op_analytics_optout', '1')
    } catch { /* stockage indisponible */ }
  }
  // relire() repart du stockage, qui vient d'être écrit dans les deux branches :
  // inutile, et faux, de basculer le drapeau une seconde fois à la main.
  relire()
}

const blocks = [
  {
    icon: BarChart3,
    bgClass: 'bg-paper',
    iconClass: 'text-ink',
    title: 'Ce que nous mesurons',
    lines: [
      'Les pages consultées et l\'espace d\'où elles viennent.',
      'Les projets et catégories ouverts sur une carte publique.',
      'Les demandes de démonstration envoyées depuis le site.',
      'Le navigateur, le type d\'appareil et le pays de connexion.',
      'Un enregistrement de la navigation, saisies masquées, pour comprendre les blocages d\'interface.',
    ],
  },
  {
    icon: ShieldOff,
    bgClass: 'bg-paper',
    iconClass: 'text-ink',
    title: 'Ce que nous ne faisons pas',
    lines: [
      'Aucune publicité, aucun reciblage, aucune revente de données.',
      'Aucun suivi de votre navigation sur d\'autres sites.',
      'Aucun enregistrement de ce que vous tapez dans un champ de formulaire : les saisies sont masquées avant l\'envoi.',
      'Aucun profil personnel tant que vous ne vous connectez pas à un espace d\'administration.',
    ],
  },
]

const details = [
  {
    term: 'L\'outil principal est PostHog, hébergé dans l\'Union européenne',
    desc: 'Les données collectées par PostHog ne quittent pas l\'Union européenne et ne sont accessibles qu\'à l\'équipe Open Projets. Nous utilisons par ailleurs Google Analytics pour le suivi de notre référencement.',
  },
  {
    term: 'Les requêtes de mesure passent par notre propre domaine',
    desc: 'PostHog est appelé via openprojets.com et non via un domaine tiers. Google Analytics, lui, reste un service de Google et communique avec ses propres serveurs : c\'est le seul outil externe de mesure d\'audience sur nos pages, et le refus ci-dessus le coupe également.',
  },
  {
    term: 'Les cartes sont dessinées par Mapbox',
    desc: 'Les fonds de carte viennent de Mapbox, une entreprise américaine. Pour afficher une carte, votre navigateur lui demande les images de la zone regardée, et Mapbox compte chaque ouverture de carte pour nous la facturer, et garde pour cela un identifiant anonyme dans votre navigateur : il voit donc votre adresse IP et la zone affichée, comme tout service qui sert des cartes. Il ne reçoit ni votre nom, ni votre adresse e-mail, ni ce que vous saisissez. Mapbox adhère au cadre de protection des données entre l\'Union européenne et les États-Unis (Data Privacy Framework).',
  },
  {
    term: 'Les identifiants sont limités à ce domaine',
    desc: 'Un identifiant de visite est conservé sur votre appareil pour ne pas compter deux fois la même personne. Il n\'est partagé avec aucun autre site et ne permet pas de vous identifier.',
  },
  {
    term: 'Les comptes connectés sont identifiés, les visiteurs ne le sont pas',
    desc: 'Tant que vous ne vous connectez pas, aucune fiche personne n\'est créée : votre visite est comptée sans être rattachée à une identité. Si vous vous connectez à un espace d\'administration, vos actions sont rattachées à votre compte afin que nous puissions vous assister, et le restent jusqu\'à votre déconnexion.',
  },
  {
    term: 'Les enregistrements de navigation ont des limites que nous assumons',
    desc: 'Ils reproduisent ce qui s\'affiche à l\'écran : le texte des pages en fait partie, seules vos saisies sont masquées. Ils sont désactivés lorsque la carte est intégrée dans le site d\'une collectivité, où vous ne pourriez pas exprimer votre refus depuis cette page.',
  },
]

const participer = [
  {
    term: 'Votre adresse email n\'est jamais publiée',
    desc: 'Elle sert uniquement à confirmer votre dépôt puis à vous informer de son traitement. Elle n\'apparaît ni sur la carte, ni dans les exports, et elle est effacée automatiquement au plus tard 12 mois après la clôture du signalement, comme l\'empreinte technique de connexion qui borne les abus.',
  },
  {
    term: 'Votre navigateur est reconnu après une première confirmation',
    desc: 'À votre premier dépôt, votre navigateur garde un identifiant tiré au hasard, qui ne dit rien de vous. Il permet de transmettre en un seul clic tous les points que vous signalez à la suite, puis d\'envoyer les suivants avec la même adresse sans nouvelle confirmation. Nous n\'en conservons qu\'une empreinte, rattachée à vos signalements et effacée en même temps que votre adresse email. Pour que votre navigateur ne soit plus reconnu, effacez les données de ce site dans ses réglages.',
  },
  {
    term: 'Rien n\'est public avant validation par la collectivité',
    desc: 'Votre description et votre photo ne deviennent visibles sur la carte qu\'après vérification par un agent : c\'est la collectivité qui est responsable de ce qu\'elle publie. Les métadonnées de vos photos, dont la position exacte de la prise de vue, sont supprimées dès l\'envoi.',
  },
  {
    term: 'La collectivité est responsable de ce traitement',
    desc: 'Le signalement citoyen relève de la mission d\'intérêt public de la collectivité qui a activé le module. Open Projets traite ces données pour son compte et les héberge dans l\'Union européenne. Pour exercer vos droits, adressez-vous à la collectivité concernée ou écrivez-nous depuis la page contact.',
  },
  {
    term: 'Le texte d\'un signalement peut être transmis à OpenAI, aux États-Unis',
    desc: 'Quand la collectivité étudie un secteur avec le module Diagnostic terrain, nous transmettons le texte des signalements publiés de ce secteur à OpenAI, aux États-Unis, pour qu\'un modèle d\'IA les lise et les regroupe en constats. Ce texte part avec d\'autres informations du signalement, comme sa catégorie et l\'adresse du lieu signalé, mais jamais avec votre adresse email. Les adresses email et les numéros de téléphone français écrits dans le texte sont masqués avant cet envoi.',
  },
  {
    term: 'Chacun peut demander le retrait d\'un contenu publié',
    desc: 'Chaque signalement publié porte un bouton « demander le retrait de ce contenu » : si un contenu vous concerne, la demande est transmise directement à la collectivité, qui doit répondre sous un mois.',
  },
]
</script>
