# Les modules

Chaque module a sa page sur le site, avec ses captures et une démonstration à ouvrir en direct. Pour un rendez-vous, c'est le plus simple à montrer : la page du module, puis la démonstration.

Les noms ont été arrêtés le 10 septembre 2026. Le nom complet sert dans les titres, les menus et les devis ; le nom court dans les boutons et à l'oral.

| Module | Nom complet | Couleur | Page du site | Démonstration |
|---|---|---|---|---|
| Carte | Carte des projets urbains | rouge `#C4002A` | [openprojets.com/carte](https://openprojets.com/carte) | [Métropole de Lyon, Carte](https://openprojets.com/ville/metropole-lyon/carte) |
| Travaux | Travaux du quotidien | orange `#B45309` | [openprojets.com/travaux](https://openprojets.com/travaux) | [Métropole de Lyon, Travaux](https://openprojets.com/ville/metropole-lyon/travaux) |
| Signalement | Signalement | bleu `#1B5FA8` | [openprojets.com/participer](https://openprojets.com/participer) | [Métropole de Lyon, Signalement](https://openprojets.com/ville/metropole-lyon/participer) |
| Diagnostic | Diagnostic terrain | violet `#7546CC` | [openprojets.com/diagnostic](https://openprojets.com/diagnostic) | [L'essai sur votre commune](https://openprojets.com/diagnostic/essai/) |
| Chantiers | Chantiers et arrêtés | vert `#0B7A4A` | [openprojets.com/chantiers](https://openprojets.com/chantiers) | [La démonstration de Chantiers](https://openprojets-chantiers.com/app/?demo) |

Source : `home-src/src/data/modules.js`, d'où le site tire tous ses textes de modules. Quand ce fichier change, ce tableau doit suivre.

## Carte (Carte des projets urbains)

**Le problème qu'il règle.** Les projets d'une collectivité existent dans des délibérations et des PDF, et les habitants ne les trouvent pas.

**Ce qu'il fait.** La collectivité place chaque projet sur une carte publique, avec sa description, ses photos et ses documents. L'habitant la consulte sur son téléphone, sans compte ni application.

**Ce qu'on montre en rendez-vous :**

- les projets rangés par catégorie, chacun avec sa photo, dessinés en point, en ligne ou en zone ;
- la comparaison du quartier en 1960, en 1980 et aujourd'hui, grâce aux photographies aériennes de l'IGN ;
- la page de chaque projet, avec sa propre adresse, que les habitants partagent et que Google référence ; les documents de concertation en PDF s'y lisent sans téléchargement ;
- les bâtiments en volume, et la carte qu'on penche pour comprendre un projet de tour ou de nouvelle rue ;
- le mode sombre, qui suit le téléphone du visiteur ;
- une seule recherche qui trouve un projet, un chantier, un signalement ou une adresse ;
- côté agents : tous les projets dans une seule liste, un projet créé avec trois informations (nom, catégorie, tracé), et un assistant qui rédige la fiche à partir du lien officiel du projet, que l'agent relit avant de publier ;
- la carte au nom, aux logos et à la couleur de la collectivité, à l'adresse `openprojets.com/ville/<code>/carte`.

## Travaux (Travaux du quotidien)

**Le problème qu'il règle.** Les services savent quand la rue rouvre, mais les riverains l'ignorent, alors ils appellent l'accueil.

**Ce qu'il fait.** La collectivité publie ses chantiers sur une carte à part, avec leurs dates. Le riverain choisit un jour et voit les chantiers ouverts ce jour-là.

**Ce qu'on montre en rendez-vous :**

- chaque chantier dessiné comme il occupe la rue, avec une liste qui suit la carte ;
- le curseur du calendrier, qui ne garde que les chantiers d'une date, et le graphique des périodes chargées ;
- les filtres par type de travaux ;
- la fiche d'un chantier : nature, adresse, état, dates, ce qu'il reste à attendre, qui le mène ;
- deux façons d'alimenter la carte : les agents saisissent les chantiers un par un, ou la carte relit à chaque visite un fichier GeoJSON ou un flux WFS publié par le SIG ou le portail de données ouvertes de la collectivité (c'est ainsi que l'espace de démonstration lit les données ouvertes de la Métropole de Lyon).

C'est ce module que les clients d'Hélios ouvrent depuis leur logiciel Phaos, sous le nom « SuperVision des chantiers » (voir [Partenaires](09-partenaires.md)).

## Signalement

**Le problème qu'il règle.** Les demandes des habitants arrivent par courriel, par téléphone ou en réunion. Personne n'en a la liste, et l'habitant ne sait jamais ce qu'est devenue la sienne.

**Ce qu'il fait.** L'habitant place son signalement sur la carte, sans créer de compte, et le suit grâce à un lien reçu par courriel. Les agents traitent tous les signalements dans une seule liste, et choisissent ce qui devient public.

**Ce qu'on montre en rendez-vous :**

- le formulaire : un point sur la carte (ou la position du téléphone), une catégorie, une description, une adresse e-mail ;
- les signalements publiés, avec leur état (reçu, pris en compte, en cours, résolu, hors compétence), états que la collectivité renomme à son goût ;
- la page de chaque signalement, avec la frise datée de son traitement et les réponses de la mairie ;
- côté agents : quatre files (à traiter, en cours, clos, tout), la recherche, l'export en CSV, et les textes que la collectivité écrit elle-même.

Le fonctionnement détaillé, y compris les engagements RGPD tenus par le code, est dans [`docs/participer.md`](../participer.md).

## Diagnostic terrain

**Le problème qu'il règle.** Sur une même rue, les remarques des habitants, les accidents et les comptages sont dans des fichiers différents, et personne n'a le temps de tout relire avant de décider.

**Ce qu'il fait.** C'est un assistant d'intelligence artificielle. L'agent pose sa question avec ses mots, sur un lieu de son territoire ; l'assistant cherche dans les données, montre la zone sur une carte et répond en citant ses sources, le plus souvent en moins d'une minute. Il ne recommande pas d'aménagement à la place de la collectivité : il établit les faits.

**Ce qu'on montre en rendez-vous :**

- une question posée comme à un collègue, et une question de suite qui garde le même lieu ;
- la réponse en texte, en tableaux, en graphiques et sur la carte, chaque lieu cité portant le même numéro dans le tableau et sur la carte ;
- les chiffres comptés dans les données par l'assistant lui-même, pas inventés, avec la liste des données lues sous la réponse ;
- la réponse emportée en note PDF, en document Word, en présentation PowerPoint ou en classeur Excel, ou en rapport de la zone.

Il vit dans l'administration de l'espace, à `/admin/diagnostic/`, réservé aux administrateurs. Pour le montrer à un prospect qui n'a pas d'espace, on ouvre l'**essai public** : [openprojets.com/diagnostic/essai/](https://openprojets.com/diagnostic/essai/), sans compte, sur le territoire de sa commune (voir [Les démonstrations](06-demonstrations.md)).

Diagnostic terrain, c'est cet assistant et lui seul. L'ancien outil de diagnostic (les dossiers de zone) a été retiré et ne se présente plus.

Le fonctionnement détaillé est dans [`docs/diagnostic-terrain.md`](../diagnostic-terrain.md).

## Chantiers (Chantiers et arrêtés)

**Le problème qu'il règle.** Une demande de travaux sur la voirie circule en pièces jointes entre le gestionnaire des routes, la commune et l'entreprise. Personne ne sait où en est le dossier, et l'arrêté se retape à chaque fois.

**Ce qu'il fait.** Chaque demande devient un dossier en ligne, partagé par l'entreprise, le gestionnaire de voirie et la commune. La permission de voirie et l'arrêté de circulation en sortent rédigés, avec le plan des travaux.

Chantiers est un module de la suite, mais il a son propre site et son propre code :

- le site : [openprojets-chantiers.com](https://openprojets-chantiers.com/), avec son centre d'aide par rôle ([openprojets-chantiers.com/aide/](https://openprojets-chantiers.com/aide/)) et son dossier de presse ([openprojets-chantiers.com/presse/](https://openprojets-chantiers.com/presse/)) ;
- l'espace de travail : [openprojets-chantiers.com/app/](https://openprojets-chantiers.com/app/), et sa démonstration déjà remplie, sans compte, dont les essais restent sur l'appareil : [openprojets-chantiers.com/app/?demo](https://openprojets-chantiers.com/app/?demo) ;
- **OpenArrêté**, le générateur d'actes gratuit et ouvert à tous, sans compte : [openprojets-chantiers.com/arrete/](https://openprojets-chantiers.com/arrete/). On choisit la situation et l'adresse, et l'acte sort rédigé en PDF, Word et OpenDocument, avec l'avis d'affichage et les notes qui l'accompagnent. Il rédige quatre actes : la permission de voirie, l'arrêté de circulation, le permis de stationnement et, depuis le 26 décembre 2026, l'arrêté d'alignement (la limite de la voie publique devant une propriété).

Les rôles dans Chantiers sont le demandeur (l'entreprise), l'intervenant, le gestionnaire de voirie, la commune et l'administrateur de l'espace. Le centre d'aide de Chantiers a une page et une vidéo par rôle.

La source de vérité de Chantiers est le dépôt [solal3105/ozon](https://github.com/solal3105/ozon).

## Les modules se complètent

- Les signalements ont leur onglet sur la même carte publique que les projets.
- Les chantiers en cours ont leur propre carte, avec leurs dates, pour ne pas se mélanger aux projets à long terme.
- Les demandes de travaux des entreprises s'instruisent dans Chantiers, pas sur la carte publique.
- Prendre plusieurs modules fait baisser le prix (voir [Les prix](05-tarification.md)).
