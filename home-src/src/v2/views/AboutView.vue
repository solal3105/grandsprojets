<template>
  <div>
    <section class="relative overflow-hidden pt-28 sm:pt-36">
      <FondTrame class="inset-x-0 top-0 h-[640px]" foyer="30% 0%" etendue="70% 70%" />
      <div class="conteneur relative">
        <BlurReveal ouverture class="max-w-[900px]" :delay="0.08">
          <p class="chapeau">À propos</p>
          <h1 class="titre-page mt-6">
            Open Projets est développé à Villeurbanne
            <span class="titre-suite">par une société à mission.</span>
          </h1>
          <p class="texte-intro mt-7 max-w-[660px]">
            Nous sommes une petite équipe française. Vos données restent dans l'Union européenne,
            ce que vous publiez ressort dans des formats que n'importe quel logiciel relit, et le
            code du produit est public pour que vous n'ayez pas à nous croire sur parole.
          </p>
          <div class="mt-9 flex flex-col gap-3 sm:flex-row">
            <Bouton :to="{ hash: '#contact' }" taille="lg" fleche>Demander une démo</Bouton>
            <Bouton :href="DEPOT_URL" variante="contour" taille="lg">Voir le dépôt de code</Bouton>
          </div>
        </BlurReveal>
      </div>
    </section>

    <!-- L'entreprise : la prose d'un côté, l'état civil de l'autre. Une
         collectivité qui monte un dossier a besoin des deux. -->
    <section class="py-24 sm:py-32">
      <div class="conteneur grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 class="titre-section">Qui édite Open Projets</h2>
          <p class="texte-intro mt-6 max-w-[520px]">
            Open Projets est édité par VAZY, une SASU inscrite au registre du commerce de Lyon et
            établie à Villeurbanne. VAZY est une société à mission au sens de la loi PACTE : ses
            engagements sociaux et environnementaux figurent dans ses statuts, que n'importe qui
            peut aller lire au registre.
          </p>
          <p class="texte-intro mt-5 max-w-[520px]">
            Sa raison d'être tient en une ligne : rendre l'action des collectivités lisible par
            les habitants qui la financent et qui la subissent. Le produit est développé en
            France, et une demande d'une commune est traitée par les gens qui écrivent le
            logiciel.
          </p>
        </div>

        <div class="rounded-[22px] border border-line bg-paper p-8 sm:p-10">
          <div class="flex items-center gap-4">
            <img :src="`${base}img/logo-vazy.png`" alt="VAZY" class="h-12 w-auto" />
            <span>
              <span class="block font-heading text-xl font-medium text-ink">VAZY</span>
              <span class="mt-0.5 block text-[13px] text-ink-muted">Société à mission</span>
            </span>
          </div>
          <dl class="mt-8 divide-y divide-line border-y border-line">
            <div v-for="ligne in fiche" :key="ligne.intitule" class="flex items-baseline justify-between gap-6 py-3.5">
              <dt class="text-[14px] text-ink-muted">{{ ligne.intitule }}</dt>
              <dd class="text-right text-[14px] font-medium text-ink">{{ ligne.valeur }}</dd>
            </div>
          </dl>
          <!-- Le référencement UGAP fait partie de l'état civil d'un
               fournisseur public : il se range dans la fiche, pas à côté. -->
          <div id="apropos-ugap" class="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
            <img
              :src="`${base}img/partners/ugap-editeur-reference.png`"
              alt="Éditeur référencé UGAP-SCC"
              width="720" height="265" loading="lazy"
              class="h-12 w-auto shrink-0 self-start sm:self-center"
            />
            <p class="text-[14px] leading-relaxed text-ink-soft">
              VAZY est référencée dans le catalogue <span class="whitespace-nowrap">multi-éditeurs</span> de
              l'UGAP. Votre collectivité peut y commander Open Projets sans mise en concurrence.
              <router-link to="/tarification#ugap" class="font-medium text-ink underline decoration-black/20 underline-offset-4 hover:decoration-ink">Ce que l'UGAP change pour votre achat</router-link>
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Ce qui se vérifie : quatre points, chacun répondant à une question que
         la collectivité posera de toute façon en commission ou au DPO. -->
    <section class="border-t border-line bg-paper py-24 sm:py-32">
      <div class="conteneur">
        <div class="max-w-[760px]">
          <p class="chapeau">Avant de signer</p>
          <h2 class="titre-section mt-4">
            Ce que vous pouvez vérifier.
            <span class="titre-suite">Quatre questions que votre juriste, votre DPO et votre DSI poseront.</span>
          </h2>
        </div>
        <ul class="mt-14 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line md:grid-cols-2">
          <li v-for="e in verifications" :key="e.titre" class="bg-white p-8 sm:p-10">
            <component :is="e.icon" class="h-5 w-5 text-ink" />
            <h3 class="mt-6 font-heading text-[20px] font-medium tracking-[-0.015em] text-ink">{{ e.titre }}</h3>
            <p class="texte mt-3">{{ e.texte }}</p>
          </li>
        </ul>
      </div>
    </section>

    <DemoChoice />
    <ContactBlock />
  </div>
</template>

<script setup>
import { ShieldCheck, Database, FileCode, Share2 } from 'lucide-vue-next'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import Bouton from '@/components/ui/Bouton.vue'
import FondTrame from '@/components/ui/FondTrame.vue'
import DemoChoice from '../components/DemoChoice.vue'
import ContactBlock from '../components/ContactBlock.vue'

const base = import.meta.env.BASE_URL

const DEPOT_URL = 'https://github.com/solal3105/grandsprojets'

const fiche = [
  { intitule: 'Éditeur', valeur: 'VAZY, SASU' },
  { intitule: 'Immatriculation', valeur: 'RCS de Lyon' },
  { intitule: 'Statut', valeur: 'Société à mission (loi PACTE)' },
  { intitule: 'Établissement', valeur: 'Villeurbanne, métropole de Lyon' },
  { intitule: 'Hébergement des données', valeur: 'Union européenne' },
]

/* Les quatre points repondent chacun a une exigence reelle de la commande
 * publique, pas a un argument de vitrine :
 *  - la circulaire du 5 fevrier 2026 sur la commande publique numerique place
 *    la souverainete et la securite en tete des criteres d'achat ;
 *  - la reversibilite est la clause que tout marche doit prevoir ;
 *  - la loi pour une Republique numerique impose l'ouverture des donnees aux
 *    collectivites de plus de 3 500 habitants employant plus de 50 agents ;
 *  - l'audit du code avant signature est ce que demande une DSI.
 *
 * Chaque phrase doit rester verifiable. La licence du depot autorise la
 * lecture, l'etude et la contribution, pas le redeploiement du service par un
 * tiers : la page dit donc « depot public », jamais « open source ». */
const verifications = [
  {
    icon: ShieldCheck,
    forme: 'triangle',
    tone: { text: 'text-mod-chantiers', bg: 'bg-mod-chantiers-soft', socle: 'bg-mod-chantiers' },
    titre: 'Où vivent les données',
    texte: "La base et la mesure d'audience sont hébergées dans l'Union européenne. Nous signons le contrat de sous-traitance prévu par l'article 28 du RGPD, vous restez responsable de traitement, et rien n'est revendu ni utilisé pour de la publicité.",
  },
  {
    icon: Database,
    forme: 'barre',
    tone: { text: 'text-mod-travaux', bg: 'bg-mod-travaux-soft', socle: 'bg-mod-travaux' },
    titre: 'Ce que vous emportez en partant',
    texte: "Les couches que vous publiez sont servies en GeoJSON, les signalements de vos habitants s'exportent en CSV. Ce sont des formats standards, que votre SIG et vos successeurs relisent sans nous. La réversibilité est ce qu'un marché public doit vous garantir : ici elle est dans le produit.",
  },
  {
    icon: Share2,
    forme: 'cercle',
    tone: { text: 'text-mod-carte', bg: 'bg-mod-carte-soft', socle: 'bg-mod-carte' },
    titre: 'Ce que ça donne à votre open data',
    texte: "Depuis la loi pour une République numérique, une collectivité de plus de 3 500 habitants employant plus de 50 agents publie ses données dans un format ouvert. Vos projets et vos chantiers sortent en GeoJSON à une adresse stable, réutilisable telle quelle par votre portail.",
  },
  {
    icon: FileCode,
    forme: 'arche',
    tone: { text: 'text-mod-participer', bg: 'bg-mod-participer-soft', socle: 'bg-mod-participer' },
    titre: 'Ce que fait le logiciel, ligne à ligne',
    texte: "Le dépôt est public : votre direction des systèmes d'information peut lire comment les données sont traitées avant que vous signiez. La licence couvre la lecture, l'étude et la contribution, pas le redéploiement du service par un tiers.",
  },
]
</script>

