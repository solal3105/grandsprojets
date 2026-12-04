<template>
  <!-- La trame de carte qui sert de fond aux ouvertures de page : le seul motif
       du site, et il dit ce qu'est le produit. Elle s'efface depuis son foyer. -->
  <div
    class="trame pointer-events-none absolute"
    :class="sombre ? 'trame--sombre' : ''"
    :style="{ '--foyer': foyer, '--etendue': etendue }"
    aria-hidden="true"
  />
</template>

<script setup>
defineProps({
  // Point d'où la trame s'efface, en position CSS (« 50% 0% » : en haut au centre)
  foyer: { type: String, default: '50% 0%' },
  // Taille de l'ellipse visible, largeur puis hauteur
  etendue: { type: String, default: '70% 60%' },
  // Traits clairs, pour les sections sur fond d'encre
  sombre: { type: Boolean, default: false },
})
</script>

<style scoped>
.trame {
  --trait: rgba(0, 0, 0, 0.045);
  background-image:
    linear-gradient(to right, var(--trait) 1px, transparent 1px),
    linear-gradient(to bottom, var(--trait) 1px, transparent 1px);
  background-size: 56px 56px;
  background-position: center top;
  -webkit-mask-image: radial-gradient(ellipse var(--etendue) at var(--foyer), #000 20%, transparent 100%);
  mask-image: radial-gradient(ellipse var(--etendue) at var(--foyer), #000 20%, transparent 100%);
}
.trame--sombre { --trait: rgba(255, 255, 255, 0.05); }
</style>
