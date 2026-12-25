# La charte graphique

Le site, l'administration, la carte publique et Chantiers partagent une seule charte, écrite dans le fichier [`charte/charte.css`](../../charte/charte.css) du dépôt. Chantiers en garde une copie exacte, et un test l'empêche de s'en écarter. Une couleur ou une police se change donc à un seul endroit, puis se recopie. Les documents que l'on fabrique à la main (présentations, plaquettes, affiches, publications) suivent les mêmes règles.

## Le logo

Les fichiers du logo horizontal (symbole en couleur et « open projets » en noir) sont dans [`fichiers/`](fichiers/) :

- [`open-projets-logo.svg`](fichiers/open-projets-logo.svg) : le logo vectoriel, à prendre en priorité pour l'impression et les présentations ;
- [`open-projets-logo-transparent.png`](fichiers/open-projets-logo-transparent.png) : le même en image de 4 000 pixels de large, fond transparent ;
- [`open-projets-logo-fond-blanc.png`](fichiers/open-projets-logo-fond-blanc.png) : le même sur fond blanc.

Le site utilise aussi des versions plus petites, dans `home-src/public/img/logos/` : `classic_color.png` (le logo horizontal), `square_color.png` et `square_white.png` (le symbole seul, en couleur ou en blanc pour un fond sombre). Le fichier `img/logo-min-new.svg` est le symbole officiel en vectoriel.

Les logos de nos partenaires et de la presse sont dans `home-src/public/img/partners/` (Hélios, UGAP) et `home-src/public/img/press/`.

## La police

Une seule police partout : **Geist**, dans toutes ses graisses. Elle est servie par notre site (`openprojets.com/charte/polices.css`) et se télécharge librement pour les documents bureautiques. Les anciennes polices (Space Grotesk, Inter) ne s'utilisent plus.

## Les couleurs

**L'encre et le papier**, pour tout ce qui n'est pas un module :

| Nom | Code | Usage |
|---|---|---|
| Encre | `#0B0B0C` | Le texte, les titres, et tous les boutons d'action |
| Encre douce | `#4B4B50` | Le texte courant secondaire |
| Encre pâle | `#6B6B70` | Les légendes, les mentions |
| Papier | `#FAFAF8` | Le fond des pages |
| Blanc | `#FFFFFF` | Le fond des cartes et des diapositives |

**Une couleur par module**, qui dit où l'on est :

| Module | Code |
|---|---|
| Carte | `#C4002A` |
| Travaux | `#B45309` |
| Signalement | `#1B5FA8` |
| Diagnostic terrain | `#7546CC` |
| Chantiers | `#0B7A4A` |

En mode sombre, chaque couleur a une version plus claire, calculée dans la charte.

**La règle des couleurs**, choisie par Solal le 3 décembre 2026 :

- on agit à l'encre : un bouton est noir (ou blanc sur fond sombre), jamais de la couleur d'un module ;
- la couleur d'un module sert à s'orienter : son nom, son icône, un bandeau qui annonce une partie consacrée à ce module ;
- le rouge, l'orange et le vert sont réservés aux vrais états (une erreur, une alerte, une réussite) ;
- le vert est la couleur de Chantiers, pas celle d'Open Projets.

## Les composants et les icônes

Les écrans sont construits avec la bibliothèque shadcn (shadcn-vue pour Open Projets, shadcn/ui pour Chantiers), réglée sur le style « Luma » : gris neutres, coins arrondis, police Geist. Chaque module a son icône en couleur, dans `charte/modules/` (SVG, et PNG dans `png/`) : une épingle pour Carte, un cône pour Travaux, un casque pour Chantiers, un porte-voix pour Signalement, un relief pour Diagnostic. Elle se pose telle quelle, sans tuile teintée derrière, sauf sur un aplat de couleur où elle prend un carré blanc. Le symbole éclairé (`open-projets.svg`) se place seulement à côté d'elles : il ne remplace jamais le logo. Les autres icônes, au trait, sont celles de la famille Hugeicons. Les animations du site viennent d'Inspira UI (pour Chantiers, de Motion et Magic UI). Cela compte pour les maquettes : une maquette d'écran se fait dans l'écran réel, pas dans un outil de dessin.

## Présentations, plaquettes et affiches

- Fond blanc, titres en Geist à l'encre, texte courant en encre douce.
- Le nom d'un module en titre, dans sa couleur, et ses captures posées sur un aplat de sa couleur.
- De vraies captures de l'outil, jamais d'illustration inventée ni de maquette qui montre une fonction qui n'existe pas.
- Le logo officiel, en bas à gauche des diapositives, et sur chaque carton de titre d'un film.
- Pas de thème sombre inventé, pas de formes décoratives (étoiles, demi-cercles, barres, anneaux), pas de pastilles gadget.
- À l'impression, pas d'ombres portées.
- Tout QR code et tout lien imprimé passent par un lien suivi (voir [Les supports](08-supports-et-communication.md)).

La référence de mise en page est la présentation faite pour Odialis à l'automne 2026, que Solal peut transmettre.

## Les règles d'écriture

Elles valent pour le site, les courriels, les présentations et les messages aux clients.

- Des phrases entières, simples et courtes. Pas de fragments, pas de slogans.
- On suppose que le lecteur lit un tiers du texte : l'essentiel d'abord, le détail sur une page à part.
- Chaque phrase dit ce que voit l'habitant ou ce que fait l'agent, jamais une formule abstraite.
- Les titres d'un document client sont de vraies phrases qui portent leur contexte, et une légende se comprend sans le reste de la page.
- Aucun chiffre sans source, aucun texte de remplissage.
- Pas de tirets longs (ni cadratin ni demi-cadratin) : un tiret simple, ou mieux, deux phrases.
- Dans Chantiers et OpenArrêté, l'apostrophe est typographique (’).

Source : [`charte/charte.css`](../../charte/charte.css), les règles en tête de `admin-src/src/style.css` et de `carte-src/src/style.css`, et les consignes de Solal.
