# Démo salon : génération en direct de la carte d'une commune

Écran plein format (« Tapez le nom de votre commune ») qui génère en direct
l'espace Open Projets d'une commune à partir de sources publiques : site de la
mairie (logo, couleur, pages projets, dossiers officiels), site de
l'intercommunalité (pages qui nomment la commune), presse locale (articles lus
un par un), marchés publics de travaux (BOAMP, avis complet).

## L'écran : une scène de carte, trois moments

La page est une page de l'application de la carte (`carte-src/demo.html`,
servie sous `/demo/` par `_redirects`), en Vue avec shadcn-vue, Inspira UI et
motion-v. Son fond est une **scène de carte** (`src/lib/demo/scene.js`,
Mapbox, sur le plan Standard de la carte publique, `basemaps_v2`), qui se
déroule ainsi :

- **L'accueil** : le globe tourne lentement, avec les communes qui ont déjà
  leur carte allumées dessus.
- **La plongée** : un seul vol, doux, du globe jusqu'à la mairie, au niveau de
  la rue, dans la vraie ville en volume du plan (bâtiments, arbres,
  monuments). La mairie vient de l'annuaire de l'administration
  (service-public.fr), la fiche que lit aussi le serveur et avec la même
  règle (`netlify/lib/mairie.mjs`, alias `@mairie`) : l'écran la demande dès
  le geste du visiteur, pendant que le nom tapé part en poussière
  (`situerMairie` de `communes.js`, 1,5 s au plus), et la caméra part
  dessus ; elle ne se reprend jamais une fois posée. L'annuaire des communes
  (`geo.api.gouv.fr`, champ `mairie`) n'est que le repli, puis le centre :
  son adresse est parfois périmée (Toulouges : boulevard de Clairfont, quand
  la mairie est avenue Jules-Ferry, à 900 m). Le contour de la
  commune se dessine au passage, hors de la commune le sol passe sous un
  voile. Le relief est celui du plan (de l'échelle d'un département à celle
  d'une commune).
- **L'attente**, pendant la lecture des sources et l'analyse : la caméra
  tourne autour de la mairie ; un sonar court dans les rues, sous les
  bâtiments ; les arcs de collecte, des comètes d'une couleur par nature de
  source, passent au-dessus des toits et retombent sur la mairie
  (`signaux.js`). La ville vit des journées de vingt-quatre heures de
  quarante secondes (`lumiere.js`, les lumières du plan Standard reliées par
  leurs heures intermédiaires : soleil qui tourne, ombres, nuit), traversées
  d'une averse l'après-midi et de neige la nuit jusqu'au point du jour,
  jamais deux fois la même de suite (`meteo.js`). La première nuit a sa
  neige : une dizaine de secondes après l'arrivée en sombre, un quart de
  minute en clair, puis l'averse du lendemain. Les voiles du haut et du bas
  de la page suivent la lumière de la scène : la nuit, ils ne la blanchissent
  plus.
- **La localisation** : la lumière revient à celle du thème (le jour en
  clair, le crépuscule en sombre, puis la main est rendue aux lumières du
  plan), la caméra remonte au-dessus de la commune et chaque projet se pose :
  sa punaise, son emprise au sol ou son tracé.
- **La visite**, pendant les illustrations et la rédaction : la caméra
  descend au niveau de la rue sur les projets un à un (`visite.js` : douze au
  plus, en commençant par l'un de ceux qui se voient le mieux, puis de proche
  en proche), le nom du projet s'affiche en grand, sa punaise bat et ses
  bâtiments s'allument à la couleur de la commune, d'une onde qui part de son
  centre (`batiments.js` : l'ensemble `buildings` du plan et ses états
  `highlight` puis `select` ; une emprise jusqu'à deux hectares allume les
  bâtiments qu'elle couvre, une adresse celui où elle tombe, un tracé
  aucun).
- **La fin** : la caméra remonte en vue d'ensemble, à côté du panneau de fin.
  Sans visite (génération trop courte), un survol des projets les plus
  parlants la précède.

Sans WebGL, un fond calme remplace la carte et le récit continue. Sous
« réduire les animations », la caméra va droit au but et rien ne tourne : ni
orbite, ni journées, ni météo, ni visite.

Trois moments sur cette scène :

1. **L'accueil** (`EcranAccueil.vue`) : la promesse (le nom des communes qui
   ont déjà leur carte défile dans le titre), le champ de la commune
   (`ChampCommune.vue`, annuaire geo.api.gouv.fr, durée à prévoir, le nom part
   en poussière au lancement) et le compte des communes déjà faites.
2. **La génération** : une hiérarchie fixe, apprise en dix secondes.
   - **Le bandeau** (`BandeauEtapes.vue`) : la commune (son logo dès qu'il
     est trouvé), les cinq étapes, l'action en cours, l'avancement en filet.
     Il ne change qu'aux changements d'étape.
   - **La carte** : la scène, rien d'autre ne s'y superpose.
   - **L'établi** (`Etabli.vue`), en bas : le PLATEAU, seule voix de l'écran,
     montre une information à la fois, cadencée pour être lue (l'activité de
     l'instant, ou la PREUVE, la phrase exacte relevée dans la source,
     prioritaire et affichée plus longtemps), dans la place de ses deux
     lignes ; la RANGÉE des projets repérés (`MainDeCartes.vue`) : chaque
     projet repéré tombe en carte à gauche, la rangée n'en montre que les
     plus récents, chacun lisible en entier (autant que la largeur en tient,
     deux sur un téléphone), les plus anciens se rangent dans « et N
     autres » ; les doublons sont jetés à la vérification, chaque carte
     s'envole vers son point à la localisation, les sans-adresse partent au
     rebut ; les quatre compteurs. La hauteur de l'établi ne change qu'avec
     la rangée, qui s'ouvre à la première carte et se referme à la dernière.
3. **La fin** (`EcranFin.vue`), sur le côté (la carte reste visible) ou en bas
   sur téléphone : les chiffres, puis l'adresse demandée, puis l'accès à la
   carte et son QR code.

Les activités ne s'empilent jamais : la plus récente remplace celle qui
attendait, donc une rafale de cinq pages ne fait clignoter qu'un titre. Un
changement de phase vide le plateau. Le récit du serveur est traduit en gestes
par `src/composables/demo/demo.js`, un geste par événement ; le flux et ses
reprises sont dans `src/lib/demo/flux.js`, les textes du récit dans
`src/lib/demo/recit.js`, le contrat du stand dans `src/lib/demo/stand.js`.

## Une commune déjà générée se reconstruit sous les yeux du visiteur

Quand l'espace existe déjà, le serveur envoie, juste avant `done`, un
événement `replay` : les fiches publiées (titre, point, emprise, illustration)
lues dans `contribution_uploads` et leurs fichiers GeoJSON, plus le logo et la
couleur de `city_branding` (`lireRejeu`, 6 s au plus). L'écran rejoue alors la
construction avec les gestes de la génération : les cartes tombent dans la
main, s'envolent vers leur point avec épingle ou emprise, reçoivent leur
illustration, puis un court survol mène à l'écran de fin. Rien d'autre n'est
rejoué : les sources et citations ne sont plus conservées une fois l'espace
publié, et on ne les invente pas.

La durée suit le nombre de projets : 17 s jusqu'à 2 projets, 20 s pour 10,
32 s à partir de 40 (`src/lib/demo/rejeu.js`), dont le survol final au niveau
de la rue (près de cinq secondes par projet, le temps que ses bâtiments
s'allument). Le bouton « Passer l'animation »
passe directement à l'écran de fin. Sans événement `replay` (lecture en échec,
espace vide), l'écran de fin s'ouvre comme avant.

## Le site est exploré page par page

C'est le cœur du système, et il a changé. On lisait auparavant un nombre fixe de
pages, on en faisait **un seul document**, et on demandait à l'IA de le
dépouiller d'un coup. Sur une métropole ce document atteignait l'équivalent d'un
livre de cent cinquante pages, et l'IA en ratait le milieu : mesure sur Lyon,
dix projets tirés d'un corpus pourtant plus riche que celui qui en avait rendu
dix-neuf. Le fichier documentait déjà le même phénomène pour la sélection des
liens, découpée en lots pour cette raison exacte.

Le parcours actuel :

1. **Amorçage.** L'accueil et le sitemap donnent les adresses candidates, avec
   leurs seuls intitulés. Le sitemap est cherché aux chemins d'usage **et** dans
   le `robots.txt`, que certaines communes sont les seules à renseigner.
2. **Tri de masse.** Un appel par lot de 150 intitulés **écarte l'évident** :
   état civil, menus de cantine, vie associative, élus et instances. Il ne
   choisit pas les meilleures, il refuse les impossibles - la nuance est tout,
   car deviner laquelle des deux cents pages restantes décrit un chantier est
   impossible sans l'ouvrir. Mesure sur Ploudalmézeau : 325 candidates, 190
   écartées, 135 ouvertes.
3. **Lecture.** Chaque page survivante reçoit **un appel à elle seule**, qui
   répond à deux questions ensemble : quels projets décrit-elle, et quels de ses
   liens méritent d'être ouverts à leur tour. Cinq lectures de front.
4. **Descente.** Les liens recommandés rejoignent la file, débarrassés de ce qui
   a déjà été lu. L'exploration s'enfonce là où elle trouve et s'arrête quand la
   file est vide, pas quand un quota est atteint.

Deux curseurs, réglables sans déploiement : `DEMO_PAGES_MAX` (300 par défaut,
plafond de sécurité) et surtout `DEMO_BRUTS_MAX`, le **budget de matière** du
mode salon : l'exploration s'arrête quand elle a repéré assez de projets. Mesure
sur les traces réelles : les pistes froides produisent presque autant que les
chaudes (24 % contre 28 % sur Vannes) et les projets arrivent jusqu'à la
dernière page, donc ni un tri plus dur ni un arrêt au rendement ne marchent -
le budget de matière coupe tôt sur les villes riches (Bordeaux : 60 projets dès
la 80e page sur 266) et jamais sur les communes pauvres. **Actif par défaut à
100 projets repérés**, calibré pour une carte de 40 à 50 fiches ; `0` rétablit
le mode exhaustif.

**Aucun plafond sur le nombre de projets**, et plus de plafond de matière non
plus : il n'y a plus de document commun à rationner, donc plus de répartition à
négocier entre la mairie, les marchés et la presse. Conséquence assumée : une
petite commune se génère en 3 à 4 minutes, une métropole peut demander 6 à 8
minutes, et le coût d'analyse passe d'environ 0,30 à 1 euro par métropole.

## Trois étages de sources, du plus officiel au plus large

Une petite commune épuise vite son site : l'exploration monte alors d'un étage,
tant que le budget de matière n'est pas atteint.

1. **La mairie**, intégralement, comme décrit ci-dessus.
2. **L'intercommunalité.** Son site est identifié par l'annuaire de
   l'administration, et seules ses pages qui **nomment la commune** sont lues :
   le verrou s'applique aux liens suivis ET aux projets récoltés, sans quoi les
   rubriques vitrines de la métropole versaient La Duchère dans la carte de
   Quincieux (mesuré : 236 pages lues et 65 projets d'ailleurs avant le verrou,
   contre 42 pages après).
3. **La presse.** Les flux Google News sont illisibles (leurs liens rendent une
   coquille JavaScript) et le flux Bing est réservé à un usage personnel : la
   découverte passe par la recherche web d'OpenAI, déjà payée pour la
   rédaction, dont les **annotations** portent les adresses réelles des
   articles cités - jamais le texte du modèle, qui invente des adresses.
   Chaque article est ensuite lu par le même lecteur que les pages de mairie,
   sans suivre aucun de ses liens, avec une consigne durcie : opérations
   décidées, financées ou engagées, jamais une piste ni une promesse, et
   uniquement dans la commune. Mesure sur Quincieux : 3 articles lus (Le
   Progrès, Lyon Entreprises, DREAL), 2 fiches nouvelles dont la
   requalification du centre-bourg, invisible des sites officiels.

Le placement sur carte est cadencé à une requête par seconde et retente après
un refus : le géocodeur public bannit les rafales, et un refus transitoire ne
doit jamais faire conclure à tort « aucun projet documenté ».

## Un même chantier vu par plusieurs pages ne fait qu'une fiche

C'est la contrepartie de la lecture séparée. Le même écoquartier figure sur la
rubrique « nos projets », sur l'actualité qui annonce le chantier et dans l'avis
de marché : trois adresses distinctes, aucune lue deux fois, et pourtant trois
entrées à fondre en une. Le rapprochement se fait en trois temps : un tri
mécanique gratuit sur les mots caractéristiques et le lieu, un arbitrage par
l'IA sur les seules paires douteuses (les titres seuls, jamais les pages), puis
la fusion, qui garde le titre le plus informatif, la description la plus
complète, l'adresse la plus précise et **additionne les sources**.

Ce dernier point est un gain inattendu : le nombre de sources distinctes qui
attestent un projet devient une mesure de sa solidité, ce qu'on ne savait pas
mesurer quand une seule lecture voyait tout d'un coup et fusionnait sans dire
ni quoi ni pourquoi.

## Trois règles de fond

**Aucune position inventée.** Un projet qu'on ne sait pas situer précisément est
retiré de la carte. La localisation procède par étages : emprise ou tracé réels
(Nominatim), adresse postale (BAN), puis en dernier recours une requête IA qui
propose un lieu géocodable. Une carte qui invente des emplacements devant un élu
qui connaît sa commune coûte plus cher qu'une carte moins fournie.

**Aucune affirmation hors source.** Le rédacteur travaille à partir de l'extrait
des sources collectées et peut consulter les pages de ces sources, mais
uniquement les leurs : la recherche web est restreinte aux domaines déjà
attestés pour ce projet. Consigne constante de préférer trois lignes exactes à
quinze lignes plausibles. Les sources réellement consultées sont citées en fin
d'article, reconstruites à partir des adresses relevées et non de ce que le
modèle prétend avoir lu.

**Aucune illustration qui trompe.** Une photo n'est retenue que si un juge
visuel confirme qu'elle montre bien ce projet. À défaut, la fiche reçoit la vue
aérienne du lieu exact (IGN, Géoplateforme) : elle ne prétend pas montrer le
projet, elle montre l'endroit, ce qu'un élu peut vérifier d'un coup d'oeil. La
recherche de photos libres *à proximité* a été supprimée : elle rendait l'église
classée du quartier plutôt que la rue en travaux.

## Les marchés publics sont un dernier recours

Un avis de marché apporte l'adresse officielle du chantier et le maître
d'ouvrage, mais une prose administrative et aucun visuel. Il sert donc d'abord à
**compléter** un projet repéré ailleurs, ce que fait la fusion multi-sources. Il
ne crée une fiche à lui seul que si la commune ne documente pas assez
d'opérations par elle-même (seuil `DEMO_MARCHES_CIBLE`, 12 par défaut), et la
réserve écartée se rouvre si le géocodage fait descendre la carte sous huit
projets. Mesure sur Lyon : les douze projets venus du site de la ville ont tous
une vraie photo, les sept venus d'avis n'en avaient aucune.

## Le réseau de transport de la commune

À la fin de la création, l'espace reçoit une couche « transports en commun »
construite depuis OpenStreetMap (`netlify/functions/lib/transit-osm.mjs`) :
le TRANSPORT LOURD uniquement (métro, tramway, funiculaire), une entité par
ligne, la couleur officielle portée par chaque tracé (propriété `_color`, lue
nativement par la carte, sans table de correspondance), chaque rue comptée
une fois par ligne, opacité contenue (0,55) : le réseau est un fond de
contexte sous les projets, pas le sujet de la carte. Les réseaux de bus
complets ont été essayés et retirés : des dizaines de lignes recouvraient la
carte au point d'étouffer les projets. Le fichier va dans le storage
(`layer/<ville>/transports.geojson`), la couche `transports` (affichée par
défaut) et la catégorie sont inscrites pour la ville. Un échec du service
Overpass est silencieux et ne bloque jamais la création ; « Refaire le
recensement » reconstruit aussi cette couche. Aucune ligne de transport
lourd : pas de couche du tout.

## Thème d'affichage

L'écran s'affiche **en clair par défaut**, le sombre derrière l'interrupteur
soleil/lune en haut à droite de l'accueil : c'est la commande de celui qui
tient le stand, retenue par écran (`localStorage`, clé `demo-theme`, posée
avant le premier rendu par `modules/theme-init.js` avec `data-cle` et
`data-defaut`), jamais par visiteur, et partagée avec la page des cartes. La
bascule marche à tout moment, y compris en pleine génération : le fond de la
scène change et tout ce qu'elle a posé (préfixe `op-`) reste en place.

## URLs

- `/demo/` : écran de saisie (autocomplétion officielle geo.api.gouv.fr)
- `/demo/?commune=<INSEE>&auto=1` : lancement direct (liens de prospection) ;
  sans `auto=1`, le nom est seulement écrit dans le champ
- `/demo/?q=<nom>` : un nom tapé ailleurs (index des villes), repris dans le champ
- `/demo/?commune=<INSEE>&regen=1` : **refait** le recensement d'une commune déjà
  générée au lieu d'ouvrir son espace. L'adresse de l'espace ne change pas, ses
  fiches sont remplacées : un lien de prospection déjà envoyé reste valide.
  Le même geste est proposé à l'écran (bouton « Refaire le recensement »)
  lorsqu'on retombe sur une commune déjà générée.
- `/demo/?kiosk=1` : l'écran tenu par le stand (retour seul à l'accueil, contrat
  dans `docs/cartes.md`)
- Espaces créés : `/ville/essai-<commune>/carte` (préfixe `essai-` systématique)
- Codes INSEE acceptés : métropole (`69244`), **Corse (`2A004`, `2B033`)**,
  outre-mer (`97411`). La lettre corse est en deuxième position, pas en
  troisième : c'est le piège qui rendait la Corse indémontrable.

## Ce qu'on récolte

- **Adresse en fin de parcours, obligatoire** : l'accès à l'espace (bouton
  « Découvrir la carte » et QR code) reste masqué tant qu'une adresse valide
  n'a pas été envoyée. Il n'y a plus d'échappatoire à l'écran. Celui qui tient
  le stand dispose d'une porte de service : taper `vazy` dans le champ ouvre
  l'espace sans adresse, sans enregistrement et sans remerciement
  (`PORTE_DE_SERVICE` dans `carte-src/src/composables/demo/adresse.js`). Le compte à rebours de redirection ne démarre
  qu'une fois l'espace déverrouillé ; en mode kiosque, 120 s sans frappe
  ramènent l'écran à l'accueil (le visiteur est parti, l'espace n'est pas
  déverrouillé pour autant). Route `POST /api/demo-lead`, table `demo_leads`.
  En cas d'échec réseau ou de refus du serveur, le formulaire conserve
  l'adresse et permet de réessayer. Le remerciement n'apparaît qu'après un
  enregistrement confirmé ; il annonce l'envoi du lien uniquement si le
  serveur confirme aussi cet envoi.
- **Journal des générations** : table `demo_runs`, une ligne par tentative,
  ouverte en `running` puis close en `ready` ou `failed`, avec l'étape atteinte,
  le motif d'échec, la durée RÉELLE (de la première invocation à la dernière) et
  les tokens consommés. Une génération poursuivie sans sa page le note
  (« page quittee avant la phase X ») ; une ligne silencieuse depuis dix
  minutes (`updated_at`, rafraîchi à chaque phase) est close en `interrompu` à
  l'ouverture de la génération suivante. Avant, `demo_instances` ne gardait que
  les succès et effaçait tout le reste.

Les deux tables sont en RLS **sans aucune politique** : elles ne sont lisibles
que par la clé de service, côté serveur. Une adresse laissée par un élu n'a rien
à faire derrière la clé publique.

### Le message envoyé au visiteur

`netlify/functions/lib/demo-mail.mjs` compose et expédie le message. Ce n'est
pas une route : le fichier vit dans `lib/` précisément pour que Netlify ne le
prenne pas pour une fonction.

**Deux variables d'environnement à poser pour que l'envoi ait lieu**, l'une ou
l'autre selon le fournisseur retenu :

| Variable | Fournisseur |
|---|---|
| `RESEND_API_KEY` | Resend (`api.resend.com`) |
| `BREVO_API_KEY` | Brevo (`api.brevo.com`, hébergement européen) |

Deux réglages facultatifs : `DEMO_MAIL_FROM` (par défaut
`Open Projets <bonjour@openprojets.com>`) et `DEMO_MAIL_REPLY_TO`, qui accepte
plusieurs adresses séparées par des virgules.

`DEMO_MAIL_REPLY_TO` n'est pas vraiment facultative ici : le domaine
d'expédition n'a aucun enregistrement MX, donc une réponse envoyée à
`bonjour@openprojets.com` n'arrive nulle part. Or le message invite le visiteur
à répondre pour ne plus être contacté. Sans cette variable, la sortie
d'opposition promise n'existe pas. Brevo ne retient que la première adresse de
la liste, Resend les reçoit toutes.

**Sans clé, rien n'est envoyé** : le lead est enregistré avec
`mail_status = 'non_configure'`, l'écran remercie sans promettre de lien, et un
avertissement part dans les logs. Jamais de promesse non tenue à un visiteur.

Le **domaine d'expédition doit être vérifié chez le fournisseur** (SPF, DKIM),
sinon les messages partent en indésirable ou sont refusés. C'est la seule étape
que le code ne peut pas faire à votre place.

Le contenu dit franchement que la carte a été construite **sans la
collectivité**, à partir des seules sources publiques, et qu'elle est donc
incomplète. Ce n'est pas de la modestie : un élu qui y trouve une erreur nous
l'imputerait, et ce qui manque est précisément ce que la collectivité
apporterait. Le message porte aussi la mention d'où vient l'adresse et comment
ne plus être contacté.

Suivi : `select mail_status, count(*) from demo_leads group by 1;`

**L'image de la carte.** Entre la première phrase et le bouton, le message
montre la carte de la commune en image, qui mène à la carte : ses projets à la
couleur de la commune (celle du module Carte si son site n'en a livré aucune,
assombrie si elle est trop pâle pour le fond), le contour de la commune, sur le
Plan IGN adouci, crédité sous l'image (« Fond de carte : IGN, Plan IGN »,
Licence Ouverte). Jamais le plan de Mapbox : ses conditions interdisent d'en
diffuser une copie figée (Product Terms 1.7 et 2.8.1), et son service d'images
statiques ne connaît pas le style Standard. C'est la règle des cartes figées du
Diagnostic terrain.

L'image est servie par `netlify/functions/demo-apercu.mjs`
(`GET /api/demo-apercu/{espace}.jpg`, espaces `essai-` seulement, aucun
paramètre accepté), dessinée par `lib/demo-apercu.mjs` (`@napi-rs/canvas`) :
480 x 300 points à deux pixels par point, le fond demandé une fois et demie plus
fin pour que ses noms restent lisibles, le cadre de la vue d'ensemble de la démo
(`coeurDesPoints`, `vueMercator`). Le CDN la garde une semaine. L'écran de fin
la fait préparer dès qu'il s'ouvre, et `demo-lead` la redemande avant l'envoi
(cinq secondes au plus) : le message ne la montre que si elle a répondu, jamais
une image cassée. Essais `unauth.demo-apercu.spec.js` (section 0.107),
`unauth.demo-mail.spec.js` et `unauth.envois-publics.spec.js`.

### La relance personnelle, deux jours ouvrés plus tard

`netlify/functions/demo-relance-scheduled.mjs` (tâche planifiée chaque heure,
à la 17e minute) envoie un court message de Solal deux jours ouvrés après la
démo, entre 9 h et 12 h à Paris : texte brut, sans HTML, sans logo, sans lien.
Calendrier, tri et texte dans `lib/demo-relance.mjs`.

- **Une relance par adresse**, jamais de séquence : plusieurs démos de la même
  personne donnent une relance sur la commune la plus récente.
- **Écartés** (motif dans `followup_reason`) : l'équipe, les adresses
  factices, un premier message non parti, une adresse qui nous a déjà écrit
  par le formulaire (`contact_requests`), une démo de plus de 7 jours.
- **Réglages** : `DEMO_RELANCE_FROM` (par défaut
  `Solal Gendrin <solal@openprojets.com>`), `DEMO_RELANCE_REPLY_TO` et
  `DEMO_RELANCE_BCC` (par défaut `solal@vazy.app`), `DEMO_RELANCE_ACTIVE=false`
  pour couper l'envoi.
- Pas d'envoi rétroactif : la migration marque les leads existants `ignore`.

Suivi : `select followup_status, followup_reason, count(*) from demo_leads group by 1, 2;`

## Garde-fous

- Idempotence : une commune déjà générée rejoue la construction de l'espace
  existant puis y mène, sauf `regen=1` qui refait le recensement. Une relance
  abandonnée ou en échec ne cache plus la carte publiée : sans génération en
  cours, un espace qui a des fiches redevient une carte prête
- Quotas : 80 générations/jour au global, 15 par IP (constantes en tête de
  `netlify/functions/demo-generate.mjs`). Pour le salon : définir la variable
  d'env `DEMO_KIOSK_KEY` et ouvrir `/demo/?kiosk=1&k=<clé>` : le quota par IP
  est levé pour cet écran (le plafond global reste)
- Tenu par le stand (`/cartes/?kiosk=1`, voir `docs/cartes.md`) : l'écran
  reçoit `retour=<chemin>` et est ouvert en couche (iframe) par-dessus la page
  des cartes, pour que la tablette reste en plein écran. Il ne navigue alors
  pas : « Revenir à l'accueil », l'abandon de la saisie et « Découvrir
  l'espace » envoient un message à la page (`postMessage`, même origine,
  `{ type: 'cartes:retour', ouvrir?, nom? }`), qui referme la couche et ouvre
  la carte. Ouvert seul avec `retour`, il navigue vers ce chemin (même
  origine, chemin absolu uniquement). Avec `salon=1` (stand ouvert dans
  l'écran de la vidéo), il cache « Revenir à l'accueil » : la barre du salon
  porte le seul retour
- Génération en 6 invocations SSE courtes (sources → ai → locate → media →
  redact → create), état dans `demo_instances.status/payload`, reprise
  automatique côté client en cas de coupure ; échec « sources insuffisantes »
  mémorisé en statut `failed` (aucun re-coût IA)
- **La génération va au bout sans la page** (`lib/demo/relais.mjs`) : c'est le
  navigateur qui ouvre chaque invocation suivante, et une page fermée arrêtait
  tout (Saint-Denis, 10/12/2026, quittée au bout de trois minutes). La
  plateforme ne prévient pas une fonction que sa page est partie : le départ se
  lit au silence du brouillon. La tâche `demo-reprise-scheduled` (chaque
  minute) ouvre la phase d'un brouillon qui attend sa suite depuis 45 s, avec
  `?relais=1` ; une invocation relayée ouvre elle-même la suivante à sa fin
  (60 au plus), jusqu'à la carte publiée. La plateforme coupe une chaîne
  d'appels d'un site à lui-même vers le dixième : le relais refusé ne ferme
  rien, la tâche de la minute suivante repart sur une chaîne neuve. Un verrou de phase écrit depuis moins
  d'une invocation (65 s) n'est jamais relâché (`verrouVivant`) : le visiteur
  revenu reçoit `occupe`, et l'écran attend la fin de la phase au lieu de la
  relancer
- **Phases découpées en tranches** : `locate` et `media` travaillent pendant un
  budget borné (22 s) puis rendent la main en redemandant LA MÊME phase, qui
  reprend à son curseur. Sans cela, le déplafonnement du nombre de projets
  ferait perdre tous les projets au-delà du budget. Filet anti-boucle : 14
  tranches maximum, après quoi on finalise avec ce qu'on a
- **La rédaction avance par étapes enregistrées** : un article se fait en
  deux étapes (lire ses sources, puis un seul appel de gpt-5.4-mini qui lit
  leur texte jusqu'à 90 000 signes et écrit l'article, ou dit que les sources
  ne disent presque rien du projet, la fiche gardant alors sa description),
  et chacune est enregistrée dans le brouillon dès qu'elle est finie. Le banc
  d'essai du 13/11/2026 qui a fondé ce choix (48 projets, notes à l'aveugle)
  est décrit en tête de `netlify/functions/lib/demo/articles.mjs`. Une étape ne part que si sa durée
  maximale (`DUREES_DES_ETAPES`) tient avant l'échéance de l'invocation, posée
  5 s avant le mur de 60 s de la plateforme (`lib/demo-tranches.mjs`). Le
  13/11/2026 à Villeurbanne, un article à huit sources prenait une minute d'un
  seul tenant, n'était enregistré qu'en fin de tranche, et la rédaction a été
  tuée neuf fois de suite sans rien garder
- **Une phase qui n'avance plus s'arrête** : une invocation tuée par la
  plateforme n'atteint aucun `catch`. Chaque invocation pose donc
  `_sansAvancee_<phase>` dans le brouillon en entrant, et tout enregistrement
  qui avance le retire. À deux invocations de suite sans avancée, la rédaction
  conclut avec les articles déjà écrits, et les autres phases s'arrêtent sur
  une erreur définitive au lieu d'être rappelées à l'aveugle
- **Un brouillon récent se juge à sa dernière écriture** (`_vuLe`, posé par
  chaque écriture du brouillon), pas à sa création : une génération de plus
  d'un quart d'heure n'est plus prise pour abandonnée et relancée de zéro
- **Reprises bornées** : 4 par phase, et 12 au total pour une génération, ce
  second compteur n'étant jamais rechargé. Le compteur par phase seul rendait
  possible une boucle sans fin qui repayait l'IA à chaque tour
- Qualité : projet rejeté si sa source n'a pas été réellement collectée, si la
  confiance est basse, s'il géocode hors du contour de la commune, ou si aucun
  emplacement n'est identifiable ; deux fiches sont fusionnées si elles sont à
  moins de 250 m ET partagent deux mots distinctifs, ou à moins de 80 m et un
  seul (un seul mot à 250 m supprimait des projets réels : « avenue Berthelot »
  et « résidence Berthelot ») ; une position DÉJÀ OCCUPÉE écarte le projet, car
  un emplacement partagé par plusieurs fiches n'est celui d'aucune (mesuré sur
  Saint-Denis : cinq avis de marché sans lieu propre rabattus sur le même
  polygone)
- **La rareté n'arrête plus la génération** : un seul projet situé suffit à
  monter la carte, parce qu'un point sur la carte de sa commune vaut mieux
  qu'un écran de texte. Sous `CARTE_COURTE` (3) projets situés, un événement
  `notice` est émis juste après le géocodage, seul moment où le compte est
  définitif, et l'écran de fin remplace son compte rendu de performance par
  l'argument de la carte à construire (`courte: true` dans l'événement `done`).
  Le vide, lui, reste un arrêt : aucune source exploitable, aucun projet
  attesté ou aucun projet situé envoient un `error` de motif `sans-projet`
- **Plus aucun bandeau d'erreur** : le visiteur vient d'attendre trois minutes
  devant sa commune, lui rendre une vignette rouge et un bouton
  « Recommencer » (qui ne recommençait rien, il ramenait à la saisie) était la
  pire fin possible. Les trois issues qui n'ouvrent aucun espace convergent
  vers le même écran de fin : ni bouton d'accès, ni QR code,
  ni bandeau de chiffres, un emblème propre à chacune, l'adresse demandée sans
  être exigée et la sortie offerte d'emblée. Elles se décrivent dans la table
  `CONSTATS` de `carte-src/src/lib/demo/recit.js`, jamais dans le code qui les affiche :
  | motif | emblème | ce qu'on propose |
  |---|---|---|
  | `sans-projet` | loupe | préparer la carte avec vos documents |
  | `quota` | horloge | recevoir la carte demain matin |
  | `technique` | reprise | reprendre la carte de notre côté, ou réessayer |
  Le motif remonte à PostHog dans `demo_generation_failed.reason`. Le message
  technique du serveur (« Brouillon incomplet ») reste dans la console : il est
  utile au développeur et illisible pour un maire
- L'écran distingue ce qui est écarté faute d'emplacement vérifiable de ce qui
  est fusionné pour cause de doublon : les confondre revenait à mentir sur le
  motif du rejet. Sur une carte courte, ce décompte est tu : afficher cinq
  rejets au-dessus de deux projets retenus insiste sur ce qui manque
- SEO : les villes `essai-*` sont indexées comme les autres espaces, par choix
  (sitemap, llms.txt, index `/ville/`, hubs et fiches) ; seul
  `city_branding.indexable = false` retire un espace des moteurs. L'index les
  dit « carte d'essai », et leur hub et leurs fiches disent qu'Open Projets
  publie leurs projets sans la commune (`provenance()` de
  `netlify/lib/project-seo.mjs`)
- Modèles IA : `gpt-4o` par défaut (`DEMO_OPENAI_MODEL`) ; le tri, le
  rapprochement, la sélection et le juge des images sont sur `gpt-4.1`, le
  rattachement des lieux et les articles sur `gpt-5.4-mini`, chacun avec sa
  propre variable, en tête de son module. Les **tâches
  unitaires** - lire une page - tournent sur un modèle léger
  (`DEMO_OPENAI_MODEL_LIGHT`, `gpt-4o-mini` par défaut) : un petit problème
  fermé n'a pas besoin d'un grand modèle, et à l'échelle de quatre-vingt-dix
  pages c'est ce qui rend la lecture page par page moins chère que l'ancien
  dépouillement en bloc. Le **tri des intitulés** reste en revanche sur le
  grand modèle : c'est un jugement, et mesure faite sur Vannes, le léger
  n'écarte que 9 adresses sur 280 là où le grand en écarte 189, chaque adresse
  gardée à tort se payant ensuite en lecture. Les appels de
  vision ont leur propre variable `DEMO_OPENAI_VISION_MODEL`, qui pointe par
  défaut sur le même modèle : **ne pas y mettre un modèle léger**, mesure faite
  le juge d'image y passe de 953 à 13 565 tokens d'entrée par appel, ces
  modèles facturant les images à un tarif de tokens bien plus élevé
- Coût IA : chaque appel journalise ses tokens (`[demo-tokens] <schéma> input= output= total=`)
  et le cumul est persisté dans `demo_runs.tokens_in` / `tokens_out`. Le
  compteur est remis à zéro en tête de chaque invocation : sans cela, un
  conteneur de fonction réutilisé cumulait depuis son démarrage et annonçait
  deux à quatre fois la dépense réelle

## Appels IA

| Appel | Quand | Ordre de grandeur |
|---|---|---|
| `tri_liens` | un par lot de 150 intitulés, écarte l'évident | ~5 500 tokens |
| `lecture_page` | **un par page ouverte**, le gros poste | ~2 500 entrée / 300 sortie |
| `rapprochement_operations` | par lot de projets, réunit ceux qui sont une même opération (`gpt-4.1`) | non mesuré ici |
| `selection_projets` | choisit les projets montrés (`gpt-4.1`) | non mesuré ici |
| `avis_marches` | une fois, les avis BOAMP en une passe | ~8 000 tokens |
| `article_projet` | **un par fiche**, gpt-5.4-mini à raisonnement bas, sur le texte des sources du projet, sans recherche web | ~10 000 à 25 000 entrée / 1 500 sortie, 0,007 $ en moyenne |
| `jugement_images` | un par projet (`gpt-4.1`), images en `detail: 'low'` | ~950 tokens (mesuré avec l'ancien juge) |
| `logo_commune` | une fois, jusqu'à 4 candidats logo et 3 icônes du site en `detail: 'low'` | ~400 tokens |
| `rattachement_lieux` | par lot, situe les projets sans emplacement parmi les lieux de la commune (`gpt-5.4-mini`) | non mesuré ici |
| `tri_boamp` | **conditionnel** : seulement si les avis dépassent le plafond | ~4 500 tokens |

Deux de ces appels ont remplacé des règles écrites en dur :

- `logo_commune` remplace 60 lignes de score et deux listes de mots relevées
  commune par commune. Un modèle qui REGARDE l'image voit qu'un logo est en
  version blanche, donc invisible sur l'interface ; un motif textuel ne le peut
  pas. Il coûte moins que l'ancien appel couleur, qui envoyait une image en
  pleine résolution.

- `tri_boamp` remplace un tri par récence pure qui évinçait une ZAC majeure
  derrière vingt réfections de trottoir récentes.

### Installation du logo

Le logo est tenté sur **tous** les candidats retenus, dans l'ordre, jusqu'à ce
que l'un se télécharge. Une seule tentative, sans repli et sans trace, faisait
perdre le logo sur un simple délai dépassé : relevé en base, 7 espaces sur 27
sans logo, dont deux communes dont le logo se télécharge parfaitement quand on
rejoue la séquence. Trois corrections :

- **cascade** sur les candidats du scoring puis l'icône déclarée du site ;
- **délai propre de 15 s** au lieu des 8 s du moissonnage : c'est un fichier
  unique et petit, pas une page de site à parcourir ;
- **type lu dans les octets**, pas dans l'en-tête déclaré. Un serveur qui rend
  une page d'erreur en annonçant `image/png`, ou une image en annonçant
  `text/plain`, trompait le contrôle dans un sens comme dans l'autre.

Chaque échec est désormais journalisé avec son motif. Auparavant le `catch`
était muet : l'espace prenait le logo Open Projets et personne ne savait que la
commune en avait un.

**L'icône du site n'est plus un candidat.** Relevé en base le 6 septembre 2026 :
sur 78 espaces d'essai dotés d'un fichier, 53 portaient l'icône de l'onglet du
navigateur (un carré de 180 ou 192 pixels) à la place du logo. La cause : le
vrai logo est le plus souvent un `.svg`, que le juge visuel ne sait pas lire et
qui était donc retiré de sa liste, tandis que l'icône, un `.png`, lui était
toujours présentée ; il la désignait, elle passait en tête, et le logo trouvé
n'était jamais essayé. L'icône est désormais tenue à part (`iconeUrl`) et
ferme la cascade d'installation : elle n'est installée que si aucun logo n'a
pu l'être. Quand tous les candidats sont des `.svg`, le tri par position et
par nom fait foi.

**L'icône passe tout de même devant le juge, en dernier.** Relevé sur
Vénissieux le 14 septembre 2026 : l'en-tête du site pèse 110 Ko de styles en
ligne, la recherche du logo ne lisait que les 60 premiers Ko et ne rendait
rien ; l'espace recevait alors l'icône la plus grande déclarée par le site,
qui était l'image générique d'un module WordPress (« DEFAULT APP », 512 px),
sans que personne ne l'ait regardée. Trois corrections : la fenêtre de
recherche commence au `<body>` ; les trois plus grandes icônes déclarées sont
présentées au juge **après** les candidats logo, avec la consigne de n'en
retenir une qu'à défaut de logo et jamais une image générique ; et le verdict
dit d'où vient l'image retenue (`source` : `logo`, `icone` ou `aucun`), ce qui
sort de la cascade d'installation tout ce que le juge a regardé et écarté. Un
logo blanc n'est plus jamais retenu, même seul : mieux vaut le logo Open
Projets qu'un logo invisible. Un `.svg`, que le juge ne lit pas, garde la
priorité sur une icône. Même jour, même commune : la `meta theme-color`
déclarée était « #D5E0EB », un bleu-gris de fond d'écran, et le contrôle ne
rejetait que le blanc et le noir exacts ; une couleur trop claire, trop sombre
ou trop grise est désormais écartée (`couleurUtilisable`), et c'est la
couleur lue sur le logo qui sert. Un logo SVG
n'est pas converti en image matricielle : les navigateurs l'affichent tel
quel, et sa couleur de marque se lit directement dans le fichier
(`couleurDepuisSvg`, la couleur saturée la plus présente, hors blancs, noirs et
gris), là où seul le juge visuel savait la donner. Deux autres trous comblés
au passage : les attributs HTML sans guillemets (`<a class=logo><img
src=/logo.svg>`, relevé sur Rennes, où la détection ne trouvait rien) et le
mot « logo » porté par le lien ou le bloc qui entoure l'image plutôt que par
l'image elle-même. Restent hors de portée : les logos dessinés en SVG
directement dans la page ou construits par script (Bordeaux, Montpellier,
Paris, Strasbourg), et les sites qui bloquent la lecture automatique. Tests :
section 0.84 de `tests/unauth.demo-generate.spec.js`.

À l'inverse, deux endroits restent volontairement SANS IA, parce qu'un appel y
serait du gaspillage : le classement des liens du site de la mairie et le
nettoyage des menus de page.

### Les documents officiels sont jugés par la lecture de leur page

Les fichiers PDF d'une page partent au modèle EN MÊME TEMPS que le texte de
cette page, avec leur intitulé et leur nom de fichier, et c'est lui qui dit
lesquels sont le dossier d'une opération qu'il vient de retenir. Ils étaient
auparavant triés par une liste de mots, qui est la pire façon possible de juger
un document : sur un site de mairie, « dossier », « projet », « réunion » et
« orientation » désignent le dossier d'inscription à la cantine, le projet
éducatif, le compte rendu du conseil et le débat d'orientation budgétaire. Huit
documents administratifs courants passés dans ce filtre le 14/09/2026 : sept
étaient retenus, dont un règlement intérieur dont le lien s'intitulait « en
savoir plus », parce que « plu » y était cherché pour le plan local d'urbanisme.

Mesure sur six vraies pages (Saint-Nazaire, Bruz), 50 documents présents : les
pages de projets rendent leurs 12 dossiers de concertation et de travaux, les
pages « santé », « rapports et plans » et « démarches funéraires » n'en rendent
aucun. Un document retenu garde l'adresse de SA page, et la rédaction ne
propose à un projet que les dossiers trouvés là où il est décrit, au lieu de
faire choisir le modèle dans le tas de tout le site.

## Collecte sur le site de la commune

**C'est la source la plus précieuse**, loin devant les marchés publics : elle
seule raconte les projets. Trois défauts la bridaient, tous corrigés et mesurés
sur un panel de 18 communes réelles.

| | Avant | Après |
|---|---|---|
| Liens de projet repérés depuis l'accueil | 252 | **303** |
| Pages filles atteintes au second niveau | 60 | **392** |
| Part de menu retirée du texte envoyé à l'IA | 0 % | **jusqu'à 40 %** |

1. **Extraction des liens.** Le libellé était borné à 120 caractères *dans le
   motif*, ce qui faisait échouer le motif entier dès qu'un lien contenait du
   balisage imbriqué. Sur Bourgoin-Jallieu, 108 liens sur 169 étaient perdus,
   dont la rubrique « Les grands projets » qui regroupe tout le contenu utile.
   Les adresses contenant une ancre étaient également rejetées en bloc.
2. **Déclenchement du second niveau.** Il exigeait 45 points de score de
   libellé. Le barème n'accorde 60 points qu'à « grands projets » et 40 à
   « ZAC » : une page nommée « Travaux », le nom le plus courant pour la page
   qui recense les chantiers, plafonne à 23 et n'était donc **jamais dépliée**.
   Un sommaire se reconnaît désormais à ce qu'il expose : plusieurs liens de
   projet encore inconnus. L'ancien score reste en second déclencheur, pour ne
   pas reculer sur les communes où il fonctionnait.
3. **Menus et bandeaux.** `stripHtml` ne retire que `<nav>` et `<footer>` ;
   les CMS de mairie construisent leurs menus autrement. Comme le texte était
   coupé aux premiers caractères, l'IA recevait surtout de la navigation. Un
   enchaînement de 8 mots présent sur la majorité des pages d'un même site est
   désormais retiré : déterministe, sans dépendance, sans appel IA. La
   troncature n'intervient qu'après, donc sur du contenu réel.

### Limite connue : les sites protégés contre la lecture automatique

Quelques sites de communes ne servent pas leur contenu à un client automatique.
Ils renvoient une page de 220 octets qui déplace le navigateur par script vers
une adresse à jeton en posant un cookie ; cette adresse répond `307` **avec un
nouveau cookie** ; et la vraie page n'est rendue qu'à qui présente ce second
cookie. Sans cookie du tout : `403 Attack detected`.

Passer ce contrôle demanderait de reproduire le bocal à cookies d'un navigateur
dans le seul but de franchir un garde-barrière que la collectivité a
délibérément installé, et son `robots.txt` (le seul endroit où elle dirait ce
qu'elle autorise) est lui-même derrière ce garde-barrière. **On ne le franchit
donc pas.** On le détecte, on l'écrit dans les logs, on l'affiche à l'écran et
on le consigne dans `demo_runs` : une carte maigre sur une grande commune
s'explique alors d'un coup d'œil. Le recensement se poursuit sur la presse et
les marchés publics.

Mesure sur 160 communes (les 80 plus grandes, plus 80 moyennes tirées
régulièrement entre 5 000 et 50 000 habitants) : **2 sites concernés**, Reims et
Boulogne-Billancourt. Pour ces communes-là, le bon chemin est celui que la démo
propose déjà en cas de sources insuffisantes : préparer la carte avec la
collectivité, à partir de ses documents.

## Où vit le code du générateur

`netlify/functions/demo-generate.mjs` ne garde que la route : paramètres,
quotas, idempotence et aiguillage vers la phase demandée. Le reste est dans
`netlify/functions/lib/demo/`, un module par sujet, chacun sous 600 lignes et
ouvert par un commentaire qui dit ce qu'il fait :

- les phases, dans l'ordre : `phase-sources.mjs`, `exploration.mjs`,
  `analyse.mjs` (avec `rapprochement.mjs` et `selection.mjs`),
  `localisation.mjs`, `medias.mjs`, `articles.mjs`, `creation.mjs`, et leur
  enchaînement par tranches dans `phases.mjs` ;
- ce que les phases lisent : `site-mairie.mjs`, `liens.mjs`, `lecture.mjs`,
  `pdf.mjs`, `presse.mjs`, `annonces.mjs` (presse locale et BOAMP),
  `sources-projet.mjs`, `repertoire.mjs`, `donnees-ouvertes.mjs`,
  `rattachement.mjs`, `geocodage.mjs`, `emprises.mjs`, `images.mjs`,
  `illustrations.mjs`, `vue-aerienne.mjs`, `logo.mjs` ;
- le socle : `openai.mjs` (modèles et appels), `base.mjs` (brouillon,
  journal, quota, écritures), `reseau.mjs`, `texte.mjs`, `geometrie.mjs`,
  `reglages.mjs` (bornes et messages partagés).

Les essais `tests/unauth.demo-generate.spec.js` importent les fonctions de
ces modules directement.

## Développer en local

Les fonctions parlent toujours à OpenAI en direct (`lib/ai-common.mjs`), jamais
par la passerelle IA de Netlify. Comme `netlify dev` remplace `OPENAI_API_KEY`
par un jeton de passerelle, la clé se donne en local sous un nom qu'il ne
réécrit pas :

```bash
OPENAI_DIRECT_KEY="<la clé OpenAI>" DEMO_DUMP=1 netlify dev --port 3001
```

- `DEMO_OPENAI_KEY` : une clé propre à la démo, pour séparer son budget de
  celui du reste. Sans elle, la démo prend la clé commune
- `DEMO_DUMP=1` : déverse les artefacts complets (projets localisés,
  illustrations, articles) dans les logs sous `[demo-dump]`, seule façon de les
  inspecter quand la clé service Supabase manque et que la phase de création
  est court-circuitée

**La clé service Supabase n'arrive JAMAIS par `netlify dev`** : la variable
`SUPABASE_SERVICE_ROLE_KEY` est bien déclarée chez Netlify, mais le CLI ne
transmet pas sa valeur au contexte local (valeur secrète), elle arrive vide.
Conséquences en local : une commune déjà générée est REGÉNÉRÉE au lieu
d'ouvrir son espace (l'idempotence lit `demo_instances` avec cette clé), le
journal `demo_runs` ne s'écrit pas, et la génération se termine sur « la
création de l'espace est désactivée ici » après avoir payé toute l'analyse.
Un avertissement l'annonce désormais dès le départ, à l'écran et dans les
logs. Pour retrouver le comportement de production : copier la clé (tableau
de bord Supabase, ou `netlify env:get SUPABASE_SERVICE_ROLE_KEY`) dans un
fichier `.env` à la racine (ignoré par git), que `netlify dev` charge tout
seul :

```bash
SUPABASE_SERVICE_ROLE_KEY=<la clé service>
```

## Désinstallation complète

1. Supprimer la page de la démo dans `carte-src` (`demo.html`,
   `src/entrees/demo.js`, `src/pages/PageDemo.vue`, les dossiers `demo` de
   `src/components`, `src/composables` et `src/lib`), son entrée de
   `vite.config.js` et ses règles `/demo` de `_redirects`
2. Supprimer `netlify/functions/demo-generate.mjs` et le dossier
   `netlify/functions/lib/demo/`, `netlify/functions/demo-lead.mjs`,
   `netlify/functions/demo-apercu.mjs`, `netlify/functions/lib/demo-mail.mjs`,
   `netlify/functions/lib/demo-apercu.mjs`, `netlify/functions/lib/demo-exploration.mjs`
   et `netlify/functions/lib/demo-tranches.mjs`
   (les routes `/api/demo-generate`, `/api/demo-lead` et `/api/demo-apercu` sont
   déclarées dans ces fichiers, rien dans netlify.toml)
3. Retirer ce qui distingue les cartes d'essai : `isGeneratedSpace()` de
   `netlify/lib/project-seo.mjs` et ce qui le lit (rechercher
   `isGeneratedSpace`, `provenance(`, `spaceKind(` et `essai-`), dont
   `PREFIXE_ESSAI` de `netlify/lib/catalogue-cartes.mjs`
4. Données : `delete from contribution_uploads where ville like 'essai-%';`
   `delete from city_modules where ville like 'essai-%';`
   `delete from city_branding where ville like 'essai-%';`
   `delete from category_icons where ville like 'essai-%';`
   `delete from layers where ville like 'essai-%';` (couches réseau de transport)
   `drop table demo_leads;` (référence demo_runs), `drop table demo_runs;`,
   `drop table demo_instances;` et vider les dossiers `uploads/demo/`,
   `uploads/layer/essai-*` (fichiers réseau de transport) +
   `uploads/branding/essai-*` du storage
5. Supprimer les specs `tests/unauth.demo.spec.js`,
   `tests/unauth.demo-generate.spec.js`, `tests/unauth.demo-mail.spec.js` et
   `tests/unauth.demo-visuel.spec.js`, ainsi que la migration
   `supabase/migrations/20260728000000_demo_runs_et_leads.sql`

## Dépendance externe

Le QR code de l'écran final est rendu par `api.qrserver.com` (gratuit, sans
clé). En cas d'indisponibilité, seul le QR manque : le bouton et la
redirection automatique fonctionnent. La scène ne dépend que de Mapbox (plan,
relief, bâtiments, pluie et neige) et de l'annuaire des communes : sans la
mairie de l'annuaire, la caméra se pose au centre de la commune.
