# Open Projets en bref

## Ce que c'est

Open Projets est une suite d'outils en ligne pour les collectivités (communes, intercommunalités, métropoles, départements) qui veulent montrer à leurs habitants ce qui se passe sur leur territoire, et mieux le gérer en interne. Tout part d'une carte publique, à l'adresse et aux couleurs de la collectivité, que l'habitant ouvre sur son téléphone sans compte ni application.

La suite compte cinq modules, que la collectivité prend séparément ou ensemble :

- **Carte** (« Carte des projets urbains ») : les projets d'aménagement sur une carte publique, chacun avec sa page ;
- **Travaux** (« Travaux du quotidien ») : les chantiers en cours, avec leurs dates, sur une carte à part ;
- **Signalement** : les habitants signalent un problème sur la carte et suivent la réponse ;
- **Diagnostic terrain** : un assistant à qui les agents posent leurs questions sur le territoire, et qui répond avec la carte et ses sources ;
- **Chantiers** (« Chantiers et arrêtés ») : l'instruction en ligne des permissions de voirie et des arrêtés de circulation, avec son générateur d'arrêtés gratuit, OpenArrêté.

Le détail de chacun est dans [Les modules](02-modules.md).

## Qui l'édite

Open Projets est édité par **VAZY**, une société par actions simplifiée installée à Villeurbanne, société à mission, référencée à l'UGAP. L'équipe :

- Loïc Robbiani, président ;
- Solal Gendrin, directeur produit et technique, à l'origine d'Open Projets et qui écrit le logiciel ;
- Arnaud Dessolin, directeur des opérations.

Le site [openprojets.com/a-propos](https://openprojets.com/a-propos) présente l'éditeur aux acheteurs publics.

## Nos arguments, tels que le site les écrit

Ces quatre points répondent aux questions que posent le juriste, le délégué à la protection des données et le service informatique d'une collectivité. Ils sont vérifiables, et on les dit avec ces mots-là :

- **Les données sont hébergées dans l'Union européenne.** Nous signons le contrat de sous-traitance prévu par l'article 28 du RGPD, la collectivité reste responsable de traitement, et rien n'est revendu ni utilisé pour de la publicité.
- **Les données repartent avec la collectivité.** Les projets et les couches sortent en GeoJSON, les signalements en CSV : des formats que tout logiciel de cartographie relit sans nous.
- **Le code est public.** Le service informatique peut le lire avant de signer, sur GitHub. Il reste notre propriété : la licence n'en permet que la lecture.
- **Un éditeur français, société à mission.** Ceux qui répondent aux collectivités écrivent le logiciel.

Le site cite aussi nos références de visibilité : le référencement à l'UGAP, un article de La Gazette des communes, un reportage de BFM Lyon et une émission de Lyon Demain.

Source : `home-src/src/data/vitrine.js` et `home-src/src/views/AboutView.vue`.

## Les mots à employer, et ceux à éviter

| On dit | On ne dit pas | Pourquoi |
|---|---|---|
| l'administration | la console, le back-office | C'est le nom de l'écran des agents, partout dans le produit et dans l'aide |
| Signalement | Participer | Le module a été renommé ; `participer` ne reste que dans les adresses, pour que les anciens liens marchent |
| Diagnostic terrain, l'assistant | l'ancien outil de diagnostic, les dossiers de zone | Diagnostic terrain, c'est désormais l'assistant et lui seul ; l'ancien outil a été retiré |
| l'espace de démonstration de la Métropole de Lyon | « en service à Lyon », « la Métropole de Lyon l'utilise » | Les espaces de Lyon sont des démonstrations, jamais des références client |
| un dépôt public, un code public | open source, logiciel libre | La [licence](../../Licence.md) permet seulement de lire le code : ni copie, ni modification, ni usage commercial sans l'accord écrit de Solal. « Open source » serait faux |
| Travaux du quotidien | Chantiers, quand on parle aux clients d'Hélios | Voir [Partenaires](09-partenaires.md) : chez Hélios, « SuperVision des chantiers » désigne notre module Travaux |
| un espace | une instance, un tenant | Chaque collectivité a son espace, avec son adresse `openprojets.com/ville/<code>` |

Deux règles de prudence :

- On peut parler publiquement des cartes de démonstration créées, des demandes de démonstration et des visiteurs du site. On ne publie jamais le nombre d'espaces clients ni le nombre de comptes.
- Une affirmation sur le produit doit se vérifier dans le produit. Si on n'est pas sûr qu'une fonction existe, on la montre en démonstration ou on demande à Solal avant de la promettre.
