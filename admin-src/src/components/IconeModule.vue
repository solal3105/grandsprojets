<script setup>
import carte from '../../../charte/modules/carte.svg'
import chantiers from '../../../charte/modules/chantiers.svg'
import diagnostic from '../../../charte/modules/diagnostic.svg'
import openProjets from '../../../charte/modules/open-projets.svg'
import participer from '../../../charte/modules/participer.svg'
import travaux from '../../../charte/modules/travaux.svg'

/* L'icône en couleur d'un module (`carte`, `travaux`, `chantiers`,
 * `participer`, `diagnostic`), ou le symbole éclairé d'Open Projets qui se
 * pose à côté d'elles (`open-projets`), partagée par l'administration, la
 * carte et le site. Elle porte sa propre couleur : on la pose telle quelle,
 * sans tuile teintée derrière. Décorative : le nom du module est toujours
 * écrit à côté. Dans une rangée d'icônes au trait, ou pour un état vide,
 * c'est une icône Hugeicons qu'il faut (Icone.vue). */
defineProps({ module: { type: String, required: true } })

const ICONES = { carte, travaux, chantiers, participer, diagnostic, 'open-projets': openProjets }
</script>

<template>
  <img :src="ICONES[module]" alt="" width="32" height="32" draggable="false" class="shrink-0 select-none">
</template>
