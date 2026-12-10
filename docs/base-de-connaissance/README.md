# Base de connaissance Open Projets

Ce dossier réunit ce qu'il faut savoir pour travailler au quotidien sur Open Projets : ce que fait chaque module, les adresses à connaître, la charte graphique, les prix, les démonstrations, le stand de salon, les supports et les partenaires. Il est écrit pour l'équipe de VAZY qui vend, présente et accompagne Open Projets, pas pour les développeurs.

Dernière relecture complète : 10 décembre 2026.

## Les pages

| Page | Ce qu'on y trouve |
|---|---|
| [Open Projets en bref](01-open-projets-en-bref.md) | Qui édite le produit, à qui il s'adresse, nos arguments, les mots à employer et ceux à éviter |
| [Les modules](02-modules.md) | Carte, Travaux, Signalement, Diagnostic terrain, et Chantiers : ce que chacun fait, pour qui, et où le montrer |
| [Les adresses](03-adresses.md) | Tous les sites et toutes les pages utiles, publiques ou réservées à l'équipe |
| [La charte graphique](04-charte-graphique.md) | Logo, police, couleurs, règles de mise en page, règles d'écriture |
| [Les prix](05-tarification.md) | Le modèle de prix, des exemples chiffrés, Chantiers, les appels d'offres, la formation, l'UGAP |
| [Les démonstrations](06-demonstrations.md) | L'espace de démonstration de Lyon, la carte générée en direct, les essais sans compte, préparer la démo d'une commune |
| [Le stand de salon](07-salon-et-stand.md) | L'écran du salon, la tablette, les outils du stand et les réflexes à avoir |
| [Les supports et la communication](08-supports-et-communication.md) | Films, articles, pages de comparaison, liens suivis et QR codes, plaquettes et présentations |
| [Partenaires et achat public](09-partenaires.md) | Hélios, l'UGAP, les réponses aux appels d'offres |
| [Comptes, accès et aide](10-comptes-acces-et-aide.md) | Se connecter, les rôles, inviter un client, le centre d'aide, à qui demander |

Les fichiers du logo sont dans [`fichiers/`](fichiers/).

## D'où viennent ces informations, et comment les tenir à jour

Ce dossier vit dans le dépôt GitHub du produit, [solal3105/grandsprojets](https://github.com/solal3105/grandsprojets), à côté du code. C'est voulu : quand le produit change, la page qui le décrit change dans la même modification, et l'historique de GitHub dit qui a changé quoi et quand.

Chaque page dit d'où viennent ses informations. Quand une page et le produit ne disent pas la même chose, c'est le produit qui a raison, et la page qu'il faut corriger. Les sources de vérité sont :

- pour Open Projets (carte, modules, site, administration, stand) : le dépôt [solal3105/grandsprojets](https://github.com/solal3105/grandsprojets), et en particulier son dossier [`docs/`](..) pour le fonctionnement détaillé (démonstration, stand, Diagnostic terrain, signalements, référencement, mesure d'audience) ;
- pour Chantiers et OpenArrêté : le dépôt [solal3105/ozon](https://github.com/solal3105/ozon), privé, que Solal ouvre à qui en a besoin ;
- pour les textes du site et les prix : les fichiers `home-src/src/data/modules.js` (les modules), `home-src/src/data/tarification.mjs` et `tarification-chantiers.mjs` (les prix), `charte/charte.css` (les couleurs et la police).

Pour proposer une correction, le plus simple est de l'écrire à Solal, ou de modifier la page directement sur GitHub (le crayon en haut à droite d'un fichier) : GitHub propose alors d'ouvrir une demande de modification, que Solal relit.

Le dépôt grandsprojets est public. Rien de ce qui est écrit ici ne doit donc être confidentiel : pas de mot de passe, pas de clé, pas d'adresse personnelle, pas de chiffre sur nos clients ni sur nos contrats. Ces informations restent dans nos outils internes.
