# Les prix

Le prix se calcule sur [openprojets.com/tarification](https://openprojets.com/tarification). On y choisit la population, les modules et la durée d'engagement, et la page produit une estimation budgétaire imprimable, avec les seuils de la commande publique. En rendez-vous, c'est cette page qu'on ouvre : elle fait foi, et ce qui suit n'en est que l'explication.

Tous les montants sont **hors taxes**. Les règles et les chiffres ont été validés par l'équipe commerciale le 9 septembre 2026, et le poids du module Signalement a été divisé par deux le 10 novembre 2026.

## Le modèle, pour les modules Carte, Travaux, Signalement et Diagnostic terrain

1. **Le prix suit la population, en racine carrée.** Une commune dix fois plus peuplée paie un peu plus de trois fois plus. Le point de repère : 200 € par mois pour une unité de module à 12 000 habitants.
2. **Chaque module a un poids** : Carte 1, Signalement 1, Diagnostic terrain 0,8, Travaux 0,6. Son prix est l'unité multipliée par son poids.
3. **Plusieurs modules font baisser le plus cher d'entre eux** de 10 % par module ajouté : 2 modules, -10 % sur le plus cher ; 3 modules, -20 % ; 4 modules, -30 % ; 5 modules, -40 %.
4. **L'engagement fait baisser tout l'abonnement**, chaque année : 2 ans -10 %, 3 ans -15 %, 4 ans -20 %. La page s'arrête à quatre ans, la durée maximale d'un accord-cadre.
5. **La mise en service coûte six mois d'abonnement**, après remises, payée une seule fois. Elle n'est offerte à aucune commune.

## Des exemples

Prix mensuels d'un module seul, arrondis à l'euro, pour les communes types que propose la page :

| Commune type | Habitants | Carte | Signalement | Diagnostic terrain | Travaux |
|---|---|---|---|---|---|
| Village | 800 | 52 € | 52 € | 41 € | 31 € |
| Bourg | 3 000 | 100 € | 100 € | 80 € | 60 € |
| Petite ville | 12 000 | 200 € | 200 € | 160 € | 120 € |
| Ville moyenne | 50 000 | 408 € | 408 € | 327 € | 245 € |
| Grande ville | 150 000 | 707 € | 707 € | 566 € | 424 € |
| Métropole | 500 000 | 1 291 € | 1 291 € | 1 033 € | 775 € |

Deux exemples complets, engagement d'un an :

- **Une petite ville de 12 000 habitants qui prend la Carte seule** : 200 € par mois, soit 2 400 € par an, plus 1 200 € de mise en service.
- **La même avec les quatre modules** : 620 € par mois après la remise de 30 % sur le module le plus cher, soit 7 440 € par an, plus 3 720 € de mise en service, donc 11 160 € la première année.

Ces chiffres sont calculés par la grille du site le 10 décembre 2026. Si la grille change, ce tableau est à refaire.

## Chantiers

Chantiers a sa propre grille, parce qu'il ne se paie pas à la population de l'acheteur mais par **espace de travail** : un espace réunit un gestionnaire des routes (commune, intercommunalité ou département) et les communes qui y prennent leurs arrêtés. Les montants sont annuels.

- **Le gestionnaire paie ses routes au kilomètre**, chaque kilomètre au prix de sa tranche : 30 € jusqu'à 25 km, 20 € de 25 à 100 km, 12 € de 100 à 500 km, 8 € de 500 à 2 500 km, 5 € au-delà.
- **Ce montant suit la densité du territoire** : les habitants par kilomètre de route, comparés à la moyenne nationale, en racine carrée. Une route peu habitée donne moins de chantiers, donc coûte moins.
- **Chaque commune de l'espace paie ses arrêtés selon sa population** : 100 € par an sous 500 habitants, 200 € sous 2 000, 400 € sous 5 000, 800 € sous 10 000, 1 500 € sous 20 000, 3 000 € sous 50 000, 5 000 € sous 100 000, 8 000 € sous 200 000, 11 000 € sous 350 000, 14 000 € sous 600 000, 18 000 € sous un million, 24 000 € au-delà.

La page de tarification divise ce total par douze et lui applique les mêmes remises et la même mise en service qu'aux autres modules. L'entreprise qui dépose une demande dans Chantiers ne paie rien. OpenArrêté, le générateur d'actes, est gratuit pour tous.

## Les appels d'offres

Une entreprise de travaux, un maître d'œuvre ou un bureau d'études peut proposer Open Projets dans sa réponse à un appel d'offres. La page [openprojets.com/tarification/appel-offres](https://openprojets.com/tarification/appel-offres) calcule ce prix à partir du **montant du marché** au lieu de la population : un marché d'un million d'euros coûte ce que coûte une ville de 12 000 habitants, et tout le reste de la grille s'applique. Chantiers n'y figure pas.

## La formation

Une journée de formation est comprise dans une offre. Chaque journée en plus coûte **800 € HT**. Elle s'ajoute au total, hors des remises.

## Les seuils de la commande publique

La page de tarification les rappelle à côté du total, calculé sur toute la durée, mise en service comprise :

- sous 60 000 € HT, la collectivité peut commander sans publicité ni mise en concurrence préalables ;
- de 60 000 à 90 000 € HT, procédure adaptée, avec une publicité qu'elle choisit ;
- à partir de 90 000 € HT, l'avis paraît au BOAMP ou dans un journal d'annonces légales ;
- à partir de 216 000 € HT, procédure formalisée, publiée au Journal officiel de l'Union européenne.

Une collectivité peut aussi commander par l'**UGAP**, qui nous a référencés : elle demande son devis sur notre [fiche éditeur](https://www.ugap.fr/editeurs-logiciels/vazy-f34665), et la commande passe par la centrale.

## Quand ne pas donner de prix

Aux clients d'Hélios, on ne donne pas de prix : Hélios fixe les siens, souvent dans ses propres réponses aux marchés. On renvoie à la page publique de tarification.

## Pour aller plus loin

- Le classeur commercial et le simulateur de l'équipe sont dans [`docs/tarification/`](../tarification/).
- La grille elle-même : `home-src/src/data/tarification.mjs` et `home-src/src/data/tarification-chantiers.mjs`.
