# Le stand de salon

Sur un salon, tout part d'un seul écran : [openprojets.com/video](https://openprojets.com/video), ouvert en plein écran sur une tablette ou un grand écran tactile. Une vidéo tourne en boucle ; un visiteur qui touche l'écran voit des icônes, et chacune ouvre un outil sur tout l'écran, sous une barre unique dont le bouton de retour remonte d'un cran. Après une minute sans geste, l'écran revient à la vidéo.

## Ce que propose l'écran du salon

**Les modules**, un par icône, chacun ouvert dans sa démonstration :

- Carte, Travaux et Signalement : l'espace de démonstration de la Métropole de Lyon ;
- Diagnostic terrain : l'essai public, neuf pour chaque visiteur ;
- Chantiers : la démonstration de Chantiers, sans compte.

**Les outils du stand :**

| Icône | Ce qu'elle fait |
|---|---|
| Films | Le film de chaque module, avec le son |
| Ma commune | Les cartes déjà construites, la France vue du ciel, et la saisie « Tapez le nom de votre commune » qui construit la carte de la commune du visiteur |
| Carte postale | Le visiteur cherche son lieu, remonte le temps sur les photos et cartes anciennes de l'IGN (de la carte de Cassini à la photo d'aujourd'hui), compare deux époques, et imprime une carte postale de 100 × 148 mm |
| Arrêtés | OpenArrêté : l'arrêté se rédige sous les yeux du visiteur, sans compte, et rien n'est gardé pour le visiteur suivant |
| Roue des lots | La roue à faire tourner pour gagner un lot |
| Tarification | Le simulateur de prix |

## Diagnostic terrain sur le stand

Ouvert depuis l'écran du salon, l'essai de Diagnostic terrain a un crédit plus large que sur Internet : 5 $ par visiteur, soit plusieurs questions, chaque question restant plafonnée à 0,50 $. Chaque visiteur repart d'un essai neuf, sans les questions du précédent. Si un visiteur laisse son adresse e-mail, il reçoit un lien qui lui permet de continuer son essai sur son téléphone.

Tant qu'une réponse s'écrit, l'écran ne revient pas à la vidéo.

## Préparer la tablette

- Ouvrir [openprojets.com/video](https://openprojets.com/video) **une fois avec une connexion**, la veille si possible : l'écran garde alors sur la tablette les films et les écrans du stand, et tient même si le Wi-Fi du salon tombe. Les outils qui interrogent nos serveurs (construction d'une carte, Diagnostic terrain, carte postale) ont besoin du réseau.
- Pour construire des cartes de communes sans limite sur une même connexion, ouvrir une fois `openprojets.com/video?k=<clé du stand>` : la tablette retient la clé et l'efface de l'adresse. La clé se demande à Solal ; elle ne s'écrit nulle part.
- Le Wi-Fi d'un salon est partagé par des centaines de téléphones. Un partage de connexion 4G sur la tablette évite les mauvaises surprises.
- Un navigateur Android sort parfois du plein écran tout seul. Pour l'écran des communes seul, une application de kiosque (Fully Kiosk Browser) ouverte sur `openprojets.com/kiosk` tient le plein écran.

## Les réflexes sur le stand

- Pour montrer la carte d'une commune sans demander l'adresse du visiteur (un élu pressé, une démonstration rapide), taper `vazy` dans le champ de l'adresse à la fin de la construction.
- Une carte construite sur le stand est publique : on peut l'envoyer au visiteur, elle reste à son adresse `openprojets.com/ville/essai-<commune>/carte`.
- Tout QR code imprimé pour le stand passe par un lien suivi (voir [Les supports](08-supports-et-communication.md)), avec le support « Un salon ou un rendez-vous » : on saura combien de visiteurs l'ont ouvert.
- Les plaquettes, kakémonos et cartes de visite suivent [la charte](04-charte-graphique.md).

Le fonctionnement détaillé de l'écran des communes est dans [`docs/cartes.md`](../cartes.md), celui de la construction des cartes dans [`docs/demo.md`](../demo.md), et celui de l'essai de Diagnostic terrain dans [`docs/diagnostic-terrain.md`](../diagnostic-terrain.md).
