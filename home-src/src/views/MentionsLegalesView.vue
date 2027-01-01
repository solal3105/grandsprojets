<template>
  <!-- Ce que la loi demande à tout site : qui l'édite, qui en répond, qui l'héberge.
       L'état civil de VAZY et les hébergeurs sont les mêmes que sur le site de Chantiers
       (vitrine du dépôt ozon) : un changement se reporte sur les deux. -->
  <div class="relative overflow-hidden">
    <FondTrame class="inset-x-0 top-0 h-[560px]" foyer="30% 0%" etendue="70% 70%" />

    <div class="conteneur relative pb-24 pt-28 sm:pb-32 sm:pt-36">
      <h1 class="titre-page">Mentions légales</h1>
      <p class="texte-intro mt-7 max-w-[640px]">
        Cette page dit qui édite et qui héberge openprojets.com : le site, les cartes publiques
        des collectivités et leur administration.
      </p>

      <div class="mt-14 max-w-[720px] space-y-12 border-t border-line pt-12">
        <section>
          <h2 class="titre-bloc">L'éditeur</h2>
          <p class="paragraphe">
            Le site est édité par VAZY, société par actions simplifiée au capital de
            50&nbsp;000&nbsp;euros, immatriculée au registre du commerce et des sociétés de Lyon sous
            le numéro 899&nbsp;830&nbsp;913. Son siège est situé 40 rue Decomberousse, 69100
            Villeurbanne, et son numéro de TVA intracommunautaire est FR17899830913.
          </p>
          <p class="paragraphe">
            Vous pouvez nous écrire à <a :href="`mailto:${CONTACT_EMAIL}`" class="lien">{{ CONTACT_EMAIL }}</a>.
          </p>
        </section>

        <section>
          <h2 class="titre-bloc">La publication</h2>
          <p class="paragraphe">Le directeur de la publication est Loïc Robbiani, président de VAZY.</p>
          <p class="paragraphe">
            Sur la carte d'une collectivité, les projets, les travaux et les signalements sont publiés
            par ses équipes. Les cartes d'essai et de démonstration sont faites par Open Projets à
            partir de sources publiques, et le disent.
          </p>
        </section>

        <section>
          <h2 class="titre-bloc">L'hébergement</h2>
          <p class="paragraphe">
            Le site est hébergé par Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis.
          </p>
          <p class="paragraphe">
            La base de données, les fichiers déposés et les comptes des utilisateurs sont stockés par
            Supabase Pte. Ltd., 65 Chulia Street #38-02/03, OCBC Centre, Singapour 049513, sur des
            serveurs d'Amazon Web Services situés dans la région de Paris. Une copie de sauvegarde des
            fichiers déposés est gardée par Netlify, à Francfort.
          </p>
          <p class="paragraphe">
            Ce que nous mesurons, et comment le refuser, est expliqué sur la page
            <router-link to="/confidentialite" class="lien">Confidentialité</router-link>.
          </p>
        </section>

        <section>
          <h2 class="titre-bloc">La propriété intellectuelle</h2>
          <p class="paragraphe">
            Le logiciel, les textes et les images d'Open Projets sont protégés par le droit d'auteur.
            Le code peut être lu par tous, mais ni copié ni réutilisé sans autorisation : sa
            <a :href="LICENCE_URL" target="_blank" rel="noopener" class="lien">licence</a> précise ce qui est permis.
          </p>
          <p class="paragraphe">
            Les cartes reposent sur les services de Mapbox et de l'IGN et sur les données
            d'OpenStreetMap, et chacune cite ses sources.
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import FondTrame from '@/components/FondTrame.vue'
import { CONTACT_EMAIL } from '@admin/contact.js'

const LICENCE_URL = 'https://github.com/solal3105/grandsprojets/blob/main/Licence.md'
</script>

<style scoped>
@reference "@/style.css";
.paragraphe { @apply mt-4 max-w-[65ch] leading-relaxed text-ink-soft; }
.lien { @apply font-medium text-ink underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-ink; }
</style>
