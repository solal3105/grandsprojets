# Les supports et la communication

## Les films

Tous les films se regardent et se partagent depuis notre site, sans compte.

| Film | Durée | Adresse directe |
|---|---|---|
| Une ville avant et après Open Projets (en pixels, les cinq modules à la fin) | 2 min | [openprojets.com/video/open-projets-avant-apres.mp4](https://openprojets.com/video/open-projets-avant-apres.mp4) |
| Carte des projets urbains | 1 min 53 | [openprojets.com/video/modules/carte.mp4](https://openprojets.com/video/modules/carte.mp4) |
| Travaux du quotidien | 1 min 20 | [openprojets.com/video/modules/travaux.mp4](https://openprojets.com/video/modules/travaux.mp4) |
| Signalement | 2 min 04 | [openprojets.com/video/modules/participer.mp4](https://openprojets.com/video/modules/participer.mp4) |
| Diagnostic terrain (l'assistant sur une vraie carte, voix de Solal) | 2 min 24 | [openprojets.com/video/modules/diagnostic.mp4](https://openprojets.com/video/modules/diagnostic.mp4) |
| Chantiers et arrêtés | 2 min 48 | [openprojets.com/video/modules/chantiers.mp4](https://openprojets.com/video/modules/chantiers.mp4) |

Les films des modules sont aussi dans l'icône « Films » de l'écran du salon, et celui de Diagnostic terrain sur [sa page](https://openprojets.com/diagnostic). Le centre d'aide de Chantiers a, en plus, une vidéo chapitrée par rôle.

Source : `home-src/src/data/filmsModules.js`. Le film du Diagnostic terrain tourne aussi en boucle sur l'accueil de l'écran du salon.

## Les pages du site qui servent à vendre

- **Les pages de modules** ([/carte](https://openprojets.com/carte), [/travaux](https://openprojets.com/travaux), [/participer](https://openprojets.com/participer), [/diagnostic](https://openprojets.com/diagnostic), [/chantiers](https://openprojets.com/chantiers)) : ce qu'on envoie après un premier échange, une page par besoin.
- **Les comparaisons** avec [PanneauPocket](https://openprojets.com/alternative-panneaupocket), [CityAll de Lumiplan](https://openprojets.com/alternative-cityall-lumiplan) et [Neocity](https://openprojets.com/alternative-neocity) : pour la collectivité qui a déjà une application et se demande ce que nous ajoutons.
- **Les ressources** ([/ressources](https://openprojets.com/ressources)) : des articles pratiques (la carte du plan de mandat, informer les riverains des travaux, le QR code du panneau de chantier, garder son SIG et publier…), utiles à joindre à une relance.
- **L'éditeur** ([/a-propos](https://openprojets.com/a-propos)) : pour le juriste, le délégué à la protection des données et le service informatique.
- **La tarification** ([/tarification](https://openprojets.com/tarification)) et son estimation imprimable.

## Les liens suivis et les QR codes

Tout lien que l'on partage (courriel de prospection, publication LinkedIn, signature de mail, plaquette, présentation, salon) et **tout QR code** passent par la fabrique de liens : [openprojets.com/lien](https://openprojets.com/lien). Elle ne demande pas de compte.

1. « Quelle page voulez-vous partager ? » : coller l'adresse (une page du site, la carte d'une commune, une démonstration).
2. « Où allez-vous le partager ? » : choisir le support (LinkedIn, e-mail de prospection, signature, infolettre, salon ou rendez-vous, document imprimé, présentation, Instagram…). La page remplit elle-même les marqueurs de suivi, toujours écrits de la même façon.
3. « De quelle opération s'agit-il ? » : le nom de la campagne, par exemple « Salon des maires 2026 ».
4. « Qui partage ce lien ? » : son prénom.
5. La page donne le lien, propose une adresse courte `openprojets.com/l/<code>` (le code se choisit) et son QR code à télécharger. Elle garde aussi vos derniers liens.

Les ouvertures de ces liens se lisent ensuite dans notre mesure d'audience (PostHog). Un lien par destinataire ou par support permet de savoir qui a ouvert quoi. Sous un QR code imprimé, on imprime aussi l'adresse courte.

## Plaquettes, présentations, affiches

Les fichiers source des supports imprimés et des présentations ne sont pas dans le dépôt : ils sont gardés par Solal, qui les transmet ou les fait refaire. Parmi les supports existants :

- une présentation générale d'Open Projets faite pour Odialis, qui sert de référence de mise en page ;
- l'argumentaire recto-verso « Travaux » et la présentation faits pour Hélios, sans prix ;
- les fiches de formation par module faites pour les équipes d'Hélios ;
- le flyer « Diagnostic terrain » du salon des maires de Côte-d'Or, dont le QR code mène à l'essai public ;
- l'affiche A4 « Suivez Open Projets sur LinkedIn ».

Un nouveau support suit [la charte](04-charte-graphique.md) : fond blanc, Geist, vraies captures, logo officiel, aucune forme décorative, aucun chiffre sans source. Pour en commander un, écrire à Solal ce que le support doit faire et pour qui.

## LinkedIn

La voix d'Open Projets sur LinkedIn est le profil de Solal. Les publications de l'équipe renvoient de préférence vers une démonstration concrète (« essayez sur votre commune ») plutôt que vers l'accueil du site, toujours par un lien suivi.

## La presse

- Les mentions dont le site fait état : La Gazette des communes, BFM Lyon, Lyon Demain, et le référencement UGAP.
- Le dossier de presse d'OpenArrêté : [openprojets-chantiers.com/presse/](https://openprojets-chantiers.com/presse/).

## Pour ChatGPT

Nos modules et leurs prix plancher sont publiés pour le catalogue de produits de ChatGPT, et se mettent à jour seuls quand le site change : [openprojets.com/flux-produits.csv](https://openprojets.com/flux-produits.csv).
