# Composants Inspira UI

Composants repris d'[Inspira UI](https://inspira-ui.com) (licence MIT), la
bibliothèque de composants animés pour Vue. Inspira UI se copie dans le projet
plutôt que de s'installer : chaque fichier ici est une adaptation, réécrite en
JavaScript (le site n'utilise pas TypeScript) et pour Tailwind 3 (Inspira UI
cible Tailwind 4).

| Fichier | Composant d'origine | Ce qui change |
|---|---|---|
| `BlurReveal.vue` | Blur Reveal | transition CSS au lieu de `motion-v`, une seule apparition, rien au prérendu, en haut de la première page ni pour qui a coupé les animations (`useApparition`) |
| `ContainerScroll.vue` | Container Scroll Animation | hauteur réduite, cadre clair au lieu du boîtier gris |
| `SafariMockup.vue` | Safari Mockup | cadre en HTML, pour une vraie image avec texte alternatif et chargement différé, version claire seule |
| `IphoneMockup.vue` | iPhone 15 Pro Mockup | texte alternatif |
| `BorderBeam.vue` | Border Beam | styles écrits en CSS (les classes Tailwind 4 n'existent pas en 3) |
| `Marquee.vue` | Marquee | inchangé hors classes |
| `AnimatedBeam.vue` | Animated Beam | inchangé hors typage |
| `CardSpotlight.vue` | Card Spotlight | couleur du halo réglable par module |
| `Compare.vue` | Compare | un seul aller-retour d'invitation quand l'image est à l'écran au lieu d'une boucle, déplacement au doigt sans bloquer le défilement vertical, curseur au clavier (`role="slider"`), poignée qui nomme les deux images |
| `Lens.vue` | Lens | souris seule (rien au doigt), second rendu créé au premier survol, disque découpé par un masque CSS |
| `TextScrollReveal.vue` | Text Scroll Reveal | la phrase n'est écrite qu'une fois et chaque mot change d'opacité ; au prérendu et pour qui a coupé les animations, la phrase est écrite sans la hauteur de défilement |

Les dépendances sont celles d'Inspira UI, sans `motion-v` : `@vueuse/core`, `clsx`,
`tailwind-merge`. L'accordéon de la foire aux questions et les onglets des modules
sur l'accueil viennent de `reka-ui`, la base des composants shadcn-vue.
