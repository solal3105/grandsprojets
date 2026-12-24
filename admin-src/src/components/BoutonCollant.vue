<!-- Le bouton d'enregistrement d'un formulaire sur un téléphone ou une
     tablette (sur ordinateur, la colonne de droite le porte) : il reste au bas
     de l'écran pendant la saisie, et ce qui prend le focus s'arrête au-dessus
     de lui au lieu de passer dessous. Quand l'écran est aussi bas que la
     hauteur où le contenu doit encore se lire (256 px CSS, WCAG 1.4.10 : un
     portable zoomé à 400 %), il reste à sa place en fin de page : collé, il
     prendrait le tiers de l'écran. -->
<template>
  <div data-bouton-collant class="sticky bottom-4 z-30 mt-8 lg:hidden [@media(max-height:256px)]:static">
    <slot />
  </div>
</template>

<style>
/* La marge du bas : l'écart du bouton au bord (bottom-4), sa hauteur (Button
   size="lg", h-10) et autant d'air que l'écart */
@media (width < 64rem) and (height > 256px) {
  html:has([data-bouton-collant]) { scroll-padding-bottom: 4.5rem; }
}
</style>
