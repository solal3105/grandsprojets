<script setup>
/* Le lien qui ouvre le détail des jeux de données (DialogueJeux), posé dans
 * une phrase de l'accueil ou du cadre de la carte. */
defineEmits(['click'])
</script>

<template>
  <button
    type="button" data-action="voir-jeux"
    class="cursor-pointer font-medium text-foreground underline decoration-foreground/30 decoration-dotted underline-offset-4 transition-colors hover:decoration-foreground focus-visible:rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    @click="$emit('click')"
  ><slot /></button>
</template>
