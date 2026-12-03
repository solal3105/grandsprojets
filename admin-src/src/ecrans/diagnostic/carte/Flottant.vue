<script setup>
/* Un panneau posé sur la carte : fond du thème un peu transparent et flouté,
 * pour que la carte se devine dessous sans gêner la lecture. */
</script>

<template>
  <div class="rounded-3xl bg-background/92 text-sm shadow-md ring-1 ring-foreground/8 backdrop-blur-xl">
    <slot />
  </div>
</template>
