# Les adresses

Toutes les adresses ci-dessous sont en production. Celles marquées « hors moteurs » ne sont ni dans le menu du site ni dans Google : elles se donnent à la main.

## Le site d'Open Projets (openprojets.com)

| Adresse | Ce qu'on y trouve |
|---|---|
| [openprojets.com](https://openprojets.com/) | L'accueil du site, avec le formulaire de demande de démonstration en bas de chaque page |
| [/carte](https://openprojets.com/carte), [/travaux](https://openprojets.com/travaux), [/participer](https://openprojets.com/participer), [/diagnostic](https://openprojets.com/diagnostic), [/chantiers](https://openprojets.com/chantiers) | Une page par module, avec ses captures et sa démonstration en direct |
| [/tarification](https://openprojets.com/tarification) | Le simulateur de prix selon la population ; il produit une estimation budgétaire imprimable |
| [/tarification/appel-offres](https://openprojets.com/tarification/appel-offres) | Le prix d'Open Projets glissé dans la réponse d'une entreprise ou d'un bureau d'études à un appel d'offres |
| [/ressources](https://openprojets.com/ressources) | Des articles pratiques pour les collectivités (carte de mandat, travaux, SIG, QR code de panneau de chantier…) |
| [/a-propos](https://openprojets.com/a-propos) | L'éditeur, et les réponses aux questions du juriste, du délégué à la protection des données et du service informatique |
| [/aide](https://openprojets.com/aide) | Le centre d'aide de l'administration, et les guides imprimables de l'administrateur et du contributeur |
| [/alternative-panneaupocket](https://openprojets.com/alternative-panneaupocket), [/alternative-cityall-lumiplan](https://openprojets.com/alternative-cityall-lumiplan), [/alternative-neocity](https://openprojets.com/alternative-neocity) | Les comparaisons avec les outils que les collectivités connaissent déjà |
| [/confidentialite](https://openprojets.com/confidentialite) | La mesure d'audience et le refus du suivi |
| [/mentions-legales](https://openprojets.com/mentions-legales) | L'éditeur, le directeur de la publication et les hébergeurs |
| [/ville/](https://openprojets.com/ville/) | Toutes les villes qui ont une carte, rangées par région |
| [/helios](https://openprojets.com/helios) | La page des clients d'Hélios (hors moteurs) |
| [/lien](https://openprojets.com/lien) | La fabrique de liens suivis et de QR codes de l'équipe (hors moteurs) |

## Les cartes des collectivités

Chaque collectivité a son espace, désigné par un code (par exemple `metropole-lyon`). Ses trois pages publiques sont :

- `openprojets.com/ville/<code>/carte` pour la Carte ;
- `openprojets.com/ville/<code>/travaux` pour Travaux ;
- `openprojets.com/ville/<code>/participer` pour Signalement.

La page d'un projet a sa propre adresse, de la forme `openprojets.com/fiche/<code>/<catégorie>/<projet>`. Les cartes créées par le générateur de démonstration ont un code qui commence par `essai-` (par exemple `openprojets.com/ville/essai-cremieu/carte`).

## L'administration et la connexion

| Adresse | Ce qu'on y trouve |
|---|---|
| [openprojets.com/login/](https://openprojets.com/login/) | La connexion, par un lien reçu par courriel, sans mot de passe |
| [openprojets.com/admin/](https://openprojets.com/admin/) | L'administration d'un espace : Carte, Signalement, Travaux, Diagnostic terrain, Utilisateurs, Structure, Modules |
| `openprojets.com/admin/diagnostic/` | L'assistant Diagnostic terrain, dans l'administration |

## Les outils de démonstration et de salon

| Adresse | Ce qu'on y trouve |
|---|---|
| [openprojets.com/demo/](https://openprojets.com/demo/) | La carte d'une commune construite en direct, à partir de sources publiques |
| [openprojets.com/diagnostic/essai/](https://openprojets.com/diagnostic/essai/) | L'essai de Diagnostic terrain, sans compte, sur le territoire de sa commune (hors moteurs) |
| [openprojets.com/video](https://openprojets.com/video) | L'écran du salon : une vidéo en boucle, et des icônes qui ouvrent chaque outil (hors moteurs) |
| [openprojets.com/kiosk](https://openprojets.com/kiosk) | L'écran des communes du stand, qui mène à `/cartes/?kiosk=1` (hors moteurs) |
| [openprojets.com/carte-postale/](https://openprojets.com/carte-postale/) | La carte postale à imprimer : un lieu, deux époques de l'IGN, une carte de 100 × 148 mm |
| [openprojets.com/roue](https://openprojets.com/roue) | La roue des lots du stand (hors moteurs) |

Le fonctionnement du stand est détaillé dans [Le stand de salon](07-salon-et-stand.md).

## Chantiers et OpenArrêté (openprojets-chantiers.com)

| Adresse | Ce qu'on y trouve |
|---|---|
| [openprojets-chantiers.com](https://openprojets-chantiers.com/) | Le site de Chantiers |
| [openprojets-chantiers.com/app/](https://openprojets-chantiers.com/app/) | L'espace de travail de Chantiers, sur invitation |
| [openprojets-chantiers.com/app/?demo](https://openprojets-chantiers.com/app/?demo) | La démonstration de Chantiers, déjà remplie, sans compte |
| [openprojets-chantiers.com/arrete/](https://openprojets-chantiers.com/arrete/) | OpenArrêté, le générateur d'actes gratuit, sans compte (`?stand=1` sur une tablette de salon : il n'y garde rien d'un visiteur à l'autre) |
| [openprojets-chantiers.com/aide/](https://openprojets-chantiers.com/aide/) | Le centre d'aide de Chantiers, une page et une vidéo par rôle |
| [openprojets-chantiers.com/presse/](https://openprojets-chantiers.com/presse/) | Le dossier de presse d'OpenArrêté |

## Ailleurs

- Notre fiche éditeur à l'UGAP : [ugap.fr/editeurs-logiciels/vazy-f34665](https://www.ugap.fr/editeurs-logiciels/vazy-f34665).
- Le code d'Open Projets : [github.com/solal3105/grandsprojets](https://github.com/solal3105/grandsprojets).

Source : `home-src/src/router.js`, `home-src/src/data/siteUrls.js` et `home-src/src/data/modules.js`.
