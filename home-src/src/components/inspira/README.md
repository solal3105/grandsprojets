# Composants Inspira UI

Composants repris d'[Inspira UI](https://inspira-ui.com) (licence MIT), la
bibliothèque de composants animés pour Vue. Inspira UI se copie dans le projet
plutôt que de s'installer : chaque fichier ici est une adaptation, réécrite en
JavaScript (le site n'utilise pas TypeScript).

| Fichier | Composant d'origine | Ce qui change |
|---|---|---|
| `BlurReveal.vue` | Blur Reveal | transition CSS au lieu de `motion-v`, une seule apparition, rien au prérendu, en haut de la première page ni pour qui a coupé les animations (`useApparition`) |
| `ContainerScroll.vue` | Container Scroll Animation | hauteur réduite, cadre clair au lieu du boîtier gris |
| `SafariMockup.vue` | Safari Mockup | cadre en HTML, pour une vraie image avec texte alternatif et chargement différé, version claire seule |
| `IphoneMockup.vue` | iPhone 15 Pro Mockup | texte alternatif |
| `BorderBeam.vue` | Border Beam | styles écrits en CSS |
| `CardSpotlight.vue` | Card Spotlight | couleur du halo réglable par module |
| `Compare.vue` | Compare | un seul aller-retour d'invitation quand l'image est à l'écran au lieu d'une boucle, déplacement au doigt sans bloquer le défilement vertical, curseur au clavier (`role="slider"`), poignée qui nomme les deux images |
| `Lens.vue` | Lens | souris seule (rien au doigt), second rendu créé au premier survol, disque découpé par un masque CSS |

Les dépendances sont celles d'Inspira UI, sans `motion-v` : `@vueuse/core` et `cn`
(la fusion de classes de shadcn-vue, `src/lib/utils.js`). L'accordéon de la foire
aux questions et le bouton viennent de shadcn-vue (`src/components/ui/`), les
onglets des modules sur l'accueil de `reka-ui`, sa base.
