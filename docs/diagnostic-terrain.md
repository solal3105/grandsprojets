# Diagnostic terrain

Diagnostic terrain est l'assistant qui répond aux questions des administrateurs
d'un espace sur leur territoire, chiffres à l'appui et sur la carte. Il vit dans
l'administration, à `/admin/diagnostic/`, comme les autres pages en Vue.

## Ce que voit un administrateur

| Adresse | Vue |
|---|---|
| `/admin/diagnostic/` | une nouvelle question : l'accueil, la carte du territoire et la zone de question |
| `/admin/diagnostic/conversations/{id}/` | une conversation de l'espace, rouverte telle qu'elle a été posée |
| `/admin/diagnostic/donnees/` | les données que lit l'assistant, et l'ajout de celles de la collectivité |

Les questions d'un espace sont communes à ses administrateurs : chacun voit
celles des autres dans « Questions posées », avec leur auteur. Un contributeur
invité ne voit qu'un message qui lui dit à qui demander le rôle.

L'accueil montre aussi, avant toute question, ce qui distingue le territoire de
ceux de même taille en France (`FaitsTerritoire.vue`, champ `faits` de la
description du territoire) : un chiffre par thème au plus, sa place parmi les
autres, et la question qu'il ouvre, qu'un clic place dans la zone de question. Le
moteur choisit ces chiffres et les écrit ; un territoire que rien n'écarte des
autres n'a pas cette partie.

Une réponse se lit en texte, en tableaux, en graphiques et sur la carte. Elle
s'emporte de deux façons : le document de la réponse, et le rapport de la zone
étudiée (`lib/note.js`, `lib/rapport.js`, mise en page dans `lib/pdf.js`). Le
document sort dans le format que la personne a demandé à l'assistant (note PDF
par défaut, présentation PowerPoint, document Word, classeur Excel), et le même
document se prend dans les trois autres par le menu à côté du bouton : le
diaporama (`lib/diaporama.js`, pptxgenjs : une diapositive par partie, un seul
visuel et, sous ses phrases, son tableau quand il y tient, son texte quand il s'y
lit bien, sinon ses phrases courtes, graphiques que
PowerPoint retouche, texte entier dans les notes), le
document Word (`lib/word.js`, docx), le classeur (`lib/classeur.js`, SheetJS :
une feuille de synthèse puis une par tableau et par graphique, nombres en
nombres). Les quatre se font dans le navigateur, chacun chargé au premier
document de son format ; ce qu'ils partagent est dans `lib/document.js`. La
carte d'un document est la même image que celle de la note PDF, sur les tuiles
de l'IGN.

Quand l'assistant a mesuré le relief d'une voie, la réponse porte son profil en
long (`profils_en_long` de l'événement final, dessiné par
`reponse/ProfilEnLong.vue`, positions calculées dans `lib/profil-en-long.js`) :
l'altitude du terrain le long de la voie, une bande de ses tronçons de pente
(plus l'encre est dense, plus la pente est forte, et la valeur est écrite), les
rues croisées, un passage sur un pont ou dans un tunnel hachuré et sans tracé,
un creux douteux du modèle en pointillé. Survoler ou toucher le profil dit le
point et le montre sur la carte de la réponse (`lib/point-sur-la-carte.js`).
Les altitudes viennent du RGE ALTI de l'IGN, un modèle du sol et non de la
chaussée : le dessin le dit sous lui.

Les dessins d'une réponse partent avec son document : la coupe d'une rue, la
rue entière vue de haut (avec la coupe de la séquence choisie par le moteur,
comme à l'écran) et le profil en long. `lib/dessins.js` en fait des SVG
autonomes, clairs, à l'encre et aux gris des documents ; la vue de haut et le
profil en long de l'écran sont les mêmes SVG, aux couleurs de la page (rôles
`PAGE`, qui suivent le thème), d'après les mêmes
calculs purs que l'écran (`lectureDeLaCoupe` et `rubanDeLaRue` de
`lib/coupe.js`, `geometrieDuProfil` de `lib/profil-en-long.js`) : aucune règle
de mise en place n'y est réécrite, et les phrases de légende, de source et de
limites sont celles de l'écran, écrites une fois dans ces deux fichiers. La
note PDF garde le SVG en vecteurs (`dessin` de `lib/pdf.js`, un bloc qui ne se
coupe pas d'une page à l'autre) ; le document Word et le diaporama en reçoivent
une image PNG faite par le navigateur (`enImage`), au triple de sa taille pour
Word, au quadruple pour une diapositive, chaque dessin sur sa propre
diapositive ; le classeur en reçoit les chiffres, une feuille par rue (ses
séquences et leurs largeurs mesurées) et une par profil (ses tronçons de
pente). Une note PDF dont la
longueur est demandée (`doc.pages`) se compose, puis se resserre jusqu'à 9 points
si elle déborde (`enPdf` de `lib/pdf.js`) ; trop longue même ainsi, elle garde sa
mise en page ordinaire. Un document ne défile pas : une rue plus longue que la ligne revient à
la ligne (trois lignes au plus sur une page, deux sur une diapositive), et une
rue plus longue encore serre ses longueurs, ce que dit la note sous le dessin.
La rue posée sur la carte n'entre dans aucun document.

Le format de document du moteur (`document_pdf`) n'a pas de place pour un
dessin : c'est la page qui les joint (`dessinsDuDocument` de
`lib/document.js`). Un document emporte les dessins de sa propre réponse, et
ceux des réponses dont une de ses parties montre la carte (une note demandée
après coup cite la carte du tour précédent) ; chaque dessin suit la partie qui
montre la carte de son tour, ou la dernière partie, et ne part qu'une fois. Le
rapport de zone, dont les parties citent des couches et non des tours, n'en
emporte pas.

Quand la réponse porte sur une rue ou un lieu précis, l'assistant peut y joindre
des photos de terrain (`photos` de l'événement final, montrées par
`reponse/PhotosDeLaRue.vue`, mises en forme dans `lib/photos.js`) : six au plus,
trouvées par le moteur dans Panoramax, le commun français des photos prises au
niveau de la rue (IGN, OpenStreetMap France, collectivités, bénévoles), pour
toute la France. Une bande de vignettes sous le texte, le jour de la prise de
vue sous chacune, et une ligne de crédit : l'auteur et la licence de chaque
photo (Licence Ouverte 2.0 ou CC BY-SA 4.0 selon l'instance qui la publie), que
ces licences obligent à citer. Les images restent chez Panoramax : la page les
lie (vignette, puis image standard), sans les recopier ni dire d'où vient la
visite (`referrerpolicy="no-referrer"`), et une photo qui ne se charge pas
quitte la bande sans message. Un clic agrandit la photo dans une fenêtre, avec
sa légende et le lien « Voir dans Panoramax », qui ouvre la visionneuse de
Panoramax dans un nouvel onglet ; une photo à 360 degrés y est montrée à plat,
la visionneuse permet d'y tourner le regard. La photo survolée, choisie au
clavier ou agrandie montre son point sur la carte de la réponse
(`lib/point-sur-la-carte.js`, comme le profil en long). Seules partent dans la
page les adresses en https, passées par `lienSur`. L'assistant ne voit pas ces
photos : il n'en reçoit que le nombre, les dates, les auteurs et les licences,
et n'en décrit rien. La note PDF, le document Word et le diaporama en montrent
quatre au plus dans la partie qui les cite, datées et créditées avec leur
licence (`lib/photos-documents.js`). Essais
`unauth.diagnostic-photos.spec.js` (0.120) et
`unauth.administration.diagnostic-photos.spec.js` (20.13).

## Les calculs de Mapbox et la vue de la carte

L'assistant calcule avec les services de trajet de Mapbox : ce qu'on atteint en
N minutes à pied, à vélo ou en voiture (isochrones), les temps de trajet entre
des lieux (matrices), et le trajet en voiture au trafic habituel d'un jour et
d'une heure, comparé au même trajet la nuit pour dire où il ralentit. Le moteur
appelle Mapbox avec sa variable `MAPBOX_TOKEN` (site du moteur sur Netlify).

Le trafic habituel d'une heure ne vient pas avec un niveau par tronçon : Mapbox
ne le donne que pour le trafic du moment. Chaque tronçon se compare donc au
même tronçon la nuit, et le trajet de nuit suit le chemin de celui de l'heure
voulue (`passagesDeNuit` : six de ses sommets en points de passage
silencieux, avec leur sens de marche). Sans cela, Mapbox prend souvent la nuit
un autre chemin, plus rapide sans trafic : de la place Bellecour à l'aéroport
de Lyon, un mardi à 8 h, 96 % du trajet restait sans mesure. Pas plus de six
points : au-delà de huit coordonnées, Mapbox calcule ses durées autrement.

Les conditions de Mapbox interdisent d'en garder le résultat (Product Terms,
2.10.1) : le moteur n'envoie que la recette de chaque calcul (`calcul` d'une
zone ou d'une couche, décrit dans son contrat), et la page la refait avec le
jeton public de ses cartes (`lib/trajets.js`), en mémoire le temps de la page.
Ce qui en vient porte `mapbox: true` et ne part dans aucun fichier : ni le
GeoJSON emporté (`lib/emporter.js`), ni l'image de carte d'une note ou d'un
rapport (`lib/image-carte.js`, qui reste sur le Plan IGN). Le texte de la
réponse cite les durées. Un calcul que la page n'a pas pu refaire est dit sur
la carte et compté (`diagnostic_map_calculation_failed`).

L'assistant règle aussi la carte quand on le lui demande (« en relief », « vue
satellite », « avec le trafic », « sans les noms », « fais le tour »), par un
événement `vue` : le fond (plan ou satellite), le relief du terrain, les
bâtiments en volume, la lumière, les couleurs du plan, les noms affichés, le
trafic du moment en direct, l'inclinaison et l'orientation. Cette vue vaut pour
toute la conversation (`useConversation.js`) ; elle se reprend à la main dans
les réglages de la carte, d'où « Revenir au choix de l'assistant » la rétablit.
Un geste de caméra (rapprocher, faire le tour de la réponse, survoler le
trajet) ne se joue qu'une fois, sur la réponse qui vient d'être posée, et
s'arrête dès que la personne touche la carte (`lib/mouvements.js`, boutons de
la carte). Le style se règle par `lib/fond.js`, le relief, le trafic et la
caméra par `lib/vue-carte.js`.

La vue porte aussi une époque (`epoque` de l'événement `vue`, `lib/epoque.js`) :
quand la question porte sur ce qu'un lieu était ou sur ce qui a changé,
l'assistant remonte le temps de lui-même, sur une photographie aérienne ou une
carte ancienne de l'IGN (Cassini, état-major, carte de 1950, vues aériennes de
1950 à 1965, de 1965 à 1980, de 2000 à 2005, de 2011 à 2015 et de 2021 à 2023).
Le catalogue est celui de la carte postale (`admin-src/src/lib/carte/epoques.js`),
ses tuiles sont demandées de la même façon (`tuiles-ign.js` : WMTS, puis WMS
quand un serveur refuse à tort). L'image se pose sur la même carte, en couche
sous les noms et sous ce que la réponse dessine, jamais sur une seconde carte :
le fond passe en vue satellite, sans ses routes, et un curseur
(`carte/CurseurEpoque.vue`) fait passer de l'époque à aujourd'hui. C'est un
témoin à regarder, pas une donnée : l'assistant ne voit pas l'image et n'en
tire aucun chiffre, et chaque époque dit sa limite (couverture, finesse du
trait, année de prise de vue qui varie d'un lieu à l'autre). La page annonce
qu'elle sait le faire par la capacité `epoques` (`CAPACITES_CARTE` du relais).

Ce que la carte montre, l'assistant le compose lui-même avant d'écrire sa
réponse (outil `afficher_sur_la_carte` du moteur, événement `carte_composee`) :
quelles couches (celles du territoire, un fichier déposé, OpenStreetMap), quels
objets selon n'importe quel champ (même grammaire `where` que ses calculs :
valeurs, bornes, texte contenu), sur quelle zone, sous quelle forme (points,
lignes, surfaces, chaleur), colorés par quel champ, à quelle taille, avec quelle
étiquette. Un champ chiffré prend un dégradé, une surface un aplat. Des objets proches
d'une autre donnée (les accidents à moins de 200 m d'une école) se montrent avec
leurs abords dessinés dessous. Un classement calculé par un outil (rues ou
quartiers classés, à l'encre) ne s'affiche sur une carte composée que si
l'assistant l'y met. La page ne
reconnaît aucun mot : elle dessine ce qu'on lui dit (`lib/carte.js`,
`lib/dessin.js`). Le moteur ne rend pas sans carte composée une réponse qui a
fait une zone ou posé des objets : il la renvoie une fois à l'assistant. Une
réponse qui n'a pas composé sa carte montre ses zones et les objets que ses
outils ont posés. Une carte composée sans aucune couche, elle, montre le lieu
seul : ses zones et ses tracés. Tout se reprend dans les
réglages de la carte (« Objets montrés »).

La carte qu'on regarde part avec la question suivante (`carte_affichee`,
`lib/carte-affichee.js` : couches, filtres, objets montrés, emprise, vue) :
l'assistant la relit (`lire_la_carte`) pour la reprendre ou s'en servir comme
zone. Un tableau déposé part en entier (20 000 lignes au plus) et l'assistant
en fait une couche en désignant ses colonnes de position (`tableau_en_couche`,
degrés ou Lambert 93, la lecture qui tombe sur le territoire l'emporte).

Le moteur ne donne ces outils à l'assistant que si la page sait les refaire, ce
que le relais lui annonce à chaque question (`CAPACITES_CARTE` : `navigation`,
`vue`) : la version d'essai ne les a pas.

## Où est le code

| Partie | Fichiers |
|---|---|
| Écran | `admin-src/src/ecrans/diagnostic/` : `EcranDiagnostic.vue` (en-tête, onglets, adresses), `VueQuestions.vue`, `carte/`, `reponse/`, `donnees/`, et la logique sans interface dans `lib/` |
| Essai public | `admin-src/src/essai/` (deuxième entrée de l'application, `admin-src/essai.html`), qui monte les écrans ci-dessus ; voir « L'essai public » plus bas |
| Relais | `netlify/functions/assistant-diagnostic.mjs` (routes `/api/diagnostic/*`, liste en tête du fichier), décisions sans réseau dans `lib/assistant-diagnostic.mjs`, appel du moteur dans `lib/assistant-moteur.mjs`, flux Waze dans `lib/waze-feed.mjs` |
| Base | `supabase/migrations/20261204090000_assistant_diagnostic.sql` : la table `diagnostic_questions`, la réserve et le règlement d'une question ; `20261204100000_ancien_diagnostic_retire.sql` : le retrait de l'ancien outil, appliqué à la mise en ligne ; `20261207090000_essai_diagnostic.sql` : les visiteurs de l'essai public et leur crédit |
| Moteur | le site de l'assistant (dépôt privé `solal3105/diagnostic-assistant`, déployé par Netlify depuis sa branche `main`), qui calcule la réponse ; son contrat avec le relais est dans son `docs/contrat-administration.md` |

Le navigateur ne parle jamais au moteur. Le relais vérifie que le compte
administre l'espace (`isAdminForVille`), tient le budget en base, donne au
moteur les données de l'espace et garde chaque réponse terminée dans le
compartiment privé `diagnostic` (`<ville>/questions/<id>.json.gz`).

Le relais et le moteur se reconnaissent par une clé partagée,
`CLE_ADMINISTRATION` (au moins 32 caractères, la même des deux côtés, jamais
envoyée au navigateur). Côté administration, `ASSISTANT_URL` donne l'adresse
du moteur ; côté moteur, `ADMINISTRATION_URL` donne celle de l'administration,
où il lit les flux de l'espace (`GET /api/diagnostic/couche`). Une variable de Netlify n'est lue qu'à la construction : pour qu'un aperçu de l'administration parle à l'aperçu d'une PR du moteur, on pose `ASSISTANT_URL` dans le seul contexte `deploy-preview` puis on reconstruit l'aperçu par un commit, et on remet l'adresse habituelle une fois la PR du moteur fusionnée. Le moteur ne
reçoit jamais la clé de service de Supabase : le relais lui signe des liens de
lecture de quinze minutes vers les fichiers de l'espace.

## Budget

Chaque espace a une enveloppe de 5 $ par jour, à l'heure de Paris, pour toutes
ses questions (`ENVELOPPE_MICRO`). Une question réserve 0,50 $ avant de partir
(`RESERVE_MICRO` : sa réponse, que le moteur borne à 0,40 $, et une marge), puis
règle ce qu'elle a réellement coûté, carte comprise (l'assistant la compose
pendant la réponse). La base tient le plafond sous verrou
(`reserve_diagnostic_question`) : deux demandes
simultanées ne dépassent jamais l'enveloppe. Une question restée en cours plus
de vingt minutes passe « expirée » et compte sa réserve entière, jusqu'à un
règlement tardif. `reserve_diagnostic_carte` et `CARTE_MICRO` restent en base
pour les cartes demandées avant le 15/12/2026 : plus aucune page ne les appelle.

Un site peut régler l'enveloppe de son contexte par la variable
`DIAGNOSTIC_ENVELOPPE_DOLLARS` (`enveloppeDuJour`) : les aperçus des essais la
relèvent, la production n'en a pas et garde les 5 $.

## L'essai public

`/diagnostic/essai/` laisse un visiteur sans compte poser ses questions à
l'assistant, sur les données publiques du territoire de sa commune. C'est le
même assistant, le même relais et les mêmes écrans que dans l'administration :
seuls changent qui demande et ce que la page montre autour.

- La page est une deuxième entrée de l'application de l'administration
  (`admin-src/essai.html`, construite dans `admin/essai.html` et servie sous
  `/diagnostic/essai/` par `_redirects`), hors index. Elle propose de taper sa
  commune (l'annuaire officiel, chaque commune avec le territoire qui la
  couvre, ou les territoires couverts de son département et la demande du
  sien), puis ouvre `/diagnostic/essai/{territoire}/`. Les écrans de
  l'assistant y sont ceux de l'administration, montés par le contexte
  `provide('diagnostic', …)` que donne `EcranEssai.vue` à la place
  d'`EcranDiagnostic.vue` : le relais de l'essai, le territoire au lieu de
  l'espace, ni onglet Données ni noms de comptes. Une conversation garde son
  territoire (le relais refuse une question sur un autre).
- Le visiteur n'a pas de compte : le relais le reconnaît à un témoin
  `op_essai_diagnostic` qu'il signe avec `CLE_ADMINISTRATION` (HttpOnly,
  limité à `/api/diagnostic/`, quatre-vingt-dix jours). Ce n'est pas
  l'inscription anonyme de Supabase : elle se règle pour tout le projet, que
  Chantiers partage, et donnerait au visiteur le rôle `authenticated` de
  toutes les tables. Un réseau n'ouvre que cinquante essais par jour, assez
  pour le Wi-Fi d'un salon ou d'une mairie (empreinte de son adresse, effacée
  au bout de trente jours).
- Le crédit, tenu par la base (`ESSAI` dans `lib/essai-diagnostic.mjs`) :
  0,20 $ sans adresse, 2 $ une fois l'adresse e-mail confirmée. Une question
  part tant que le crédit n'est pas épuisé, et sa réponse s'affiche en entier
  même si elle le dépasse : une première réponse à 0,21 $ se lit, puis la
  question suivante reste dans son champ et l'essai propose de confirmer son
  adresse. Chaque question reste bornée par sa réserve de 0,50 $ : le moteur
  vise 0,40 $, et le relais l'arrête net s'il atteint la réserve
  (`depasseSaReserve`). Toutes les questions d'essai sont celles d'un espace à
  part, `essai-diagnostic`, dont l'enveloppe du jour (100 $) plafonne l'essai
  entier : une sécurité contre qui recommence sans fin en effaçant son témoin
  ou en changeant de réseau, qu'aucun jour normal n'atteint.
- L'adresse se confirme par un lien signé de quarante-huit heures, envoyé par
  Resend sur le gabarit commun, qui ne fait rien avant le clic sur
  « Confirmer et continuer » (les antivirus de messagerie visitent les liens).
  Il vaut sur n'importe quel appareil, qui reprend alors l'essai du visiteur ;
  une adresse déjà confirmée retrouve son essai. Les envois passent par la
  même réservation que les formulaires publics (`reserve_public_mail`).
- La table `diagnostic_essais` porte les adresses : aucune lecture ni écriture
  par l'API, le relais seul. Un visiteur sans adresse absent depuis trente
  jours est effacé, ses questions restent sans lui.
- Sur la tablette d'un stand, l'écran du salon (`/video`) ouvre
  `/diagnostic/essai/?stand=1` : chaque ouverture demande un essai neuf
  (`POST essai/commencer` avec `{ neuf: true }`), avec son propre crédit et
  sans les questions du visiteur précédent, même si la tablette porte déjà un
  témoin. Un essai où personne n'a encore posé de question reste celui de la
  tablette (`garderLEssai`) : l'écran du salon se rouvre à chaque passage, et
  les cinquante essais par réseau compteraient sinon les passages, pas les
  visiteurs. Un essai ouvert ainsi est celui du stand, sans clé (choix de
  Solal le 10/12/2026, pour ne rien avoir à penser sur ses tablettes) : 5 $
  par visiteur, cinq cents essais par réseau et par jour, comptés à part des
  téléphones du même Wi-Fi (`origineDuStand`). L'arrêt de chaque question à
  sa réserve de 0,50 $ et l'enveloppe du jour de l'essai tiennent. Un
  visiteur qui confirme son adresse depuis le stand reprend son essai sur son
  téléphone, au clic sur le lien. Tant qu'une réponse s'écrit, la page le dit
  à l'écran du salon (message `salon:etat` avec `attente`), qui ne la referme
  pas au bout d'une minute sans geste. Le site mène à l'essai depuis la page
  du module (« Essayer sur votre commune », `home-src/src/data/modules.js`).

## Les données de l'assistant

L'onglet Données montre trois familles.

1. **Ajoutées par la collectivité** : les lignes de `diagnostic_layers` de
   l'espace. Un fichier (GeoJSON, CSV géolocalisé, shapefile, archive zip,
   export Strava Metro reconnu par `donnees/lib/recettes.js`) est lu dans le
   navigateur (`donnees/lib/depot.js`), réglé (nom, nature, description, champs
   gardés, mesures additionnées ou moyennées : `donnees/lib/couche.js`), compressé
   puis déposé dans le compartiment privé `diagnostic`. Un flux Waze for Cities
   se relie par `POST /api/diagnostic/waze` : le relais vérifie le lien, le lit
   une fois, puis écrit ses deux couches (alertes et ralentissements), relues à
   chaque question (référence `waze:?feed=&part=`). Le lien porte le jeton de
   la collectivité : il ne passe jamais dans une adresse.
2. **Publiées par l'espace sur Open Projets** : ses modules Carte, Travaux et
   Signalement, relus à chaque question tels qu'ils sont publiés.
3. **Suivies par Open Projets pour le territoire** : les données nationales que
   le moteur tient à jour pour tout le territoire (accidents, Baromètre vélo,
   compteurs, aménagements cyclables et le reste de sa légende).

Une couche de la collectivité a une nature : des témoignages (textes que
l'assistant lit) ou des mesures (comptages qu'il additionne ou moyenne). Le
moteur ne sait faire que la somme et la moyenne, et lit au plus douze champs par
couche ; l'écran ne propose rien d'autre.

La carte d'accueil montre les trois familles et les nomme dans « Données sur
la carte ». L'aperçu publié avec le territoire n'a que la troisième : celui
des deux autres est calculé par le moteur au préchauffage (`POST
/api/diagnostic/prechauffer` lui passe les couches de l'espace), pour chaque
couche nouvelle ou modifiée, et la page relit l'aperçu quand le préchauffage
est prêt (`useTerritoire.js`). À la première ouverture après un dépôt, une
couche arrive donc sur la carte quelques secondes après les autres.

## Un espace qu'aucun territoire ne couvre

Le relais cherche le territoire de l'espace par sa commune (la commune seule, puis son intercommunalité, puis son
département). Sans territoire, la page le dit (`EtatAbsent.vue`). Un super administrateur en prépare alors les données
d'un geste, « Préparer les données de … » : `POST /api/diagnostic/preparation` lance la tâche GitHub « Ajouter un
territoire » du dépôt du moteur (`ajouter-territoire.yml`, `docs/fabrique.md` de ce dépôt) avec le code INSEE de la
commune. Elle déclare le territoire (l'intercommunalité de la commune), le fabrique, le range dans la base, le publie,
puis met sa déclaration sur main : le moteur se redéploie avec lui.

La page suit la préparation (`usePreparation.js`, `GET /api/diagnostic/preparation` toutes les quinze secondes) :
l'exécution de la commune se retrouve par son titre, et ses étapes se traduisent en trois étapes lisibles
(`lib/fabrique-territoire.mjs`). Tous les administrateurs de l'espace la voient avancer ; seul un super administrateur
la lance, la relance après un échec et ouvre son journal sur GitHub. Les données prêtes, la page relit le territoire
jusqu'à ce que le moteur redéployé le propose, puis s'ouvre sur l'assistant. Le relais relit la liste des territoires
du moteur, une fois par minute au plus, tant qu'un espace n'en a pas.

Le relais lance et lit la tâche avec `FABRIQUE_GITHUB_TOKEN` (jeton GitHub à grain fin : droits Actions en lecture et
écriture sur le seul dépôt du moteur), variable du site sur Netlify, jamais envoyée au navigateur. Sans elle, la page
garde son message d'avant : écrire à l'équipe.

## Les anciens dossiers de zone

Les dossiers de l'ancien Diagnostic terrain (table `diagnostic_reports`, images
sous `<ville>/figures/` du compartiment `diagnostic`) sont retirés depuis le
05/12/2026 : plus personne ne les relisait. Ils sont archivés hors ligne, la
table est supprimée par `20261205200000_anciens_dossiers_diagnostic_retires.sql`.
Leurs anciennes adresses (`/admin/diagnostic/dossiers/{id}/`, et
`/admin/diagnostic/{id}/` imprimée dans leurs PDF) mènent à une nouvelle question.

## Mesure

Chaque geste de l'écran part dans PostHog sous un nom `diagnostic_*`, par un
seul fichier, `lib/mesure.js` : les questions et d'où elles partent, l'issue,
la durée et le coût de chaque réponse, les exports, la carte, les zones, les
données ajoutées. L'essai public ajoute ses propres événements
(`diagnostic_trial_*`, par `admin-src/src/essai/mesure.js`) sous l'espace
`diagnostic-essai`. Le catalogue et ce qu'il sert à
décider sont dans `docs/analytics.md`. Rien de ce qu'une personne écrit ou
dépose ne part (texte d'une question, nom d'un fichier, lien d'un flux, forme
d'une zone).

## Essais

- Écran : `tests/unauth.administration.diagnostic.spec.js`, sur la base simulée
  de l'administration, le relais simulé par `page.route`. Ses essais 20.10.13 à
  20.10.15 lisent ce que la page remet à PostHog.
- Calculs sans interface (dépôt, recettes, réglage d'une couche, relais,
  flux Waze) : `tests/unauth.diagnostic-*.spec.js`, en pur JS. Les calculs de
  Mapbox refaits par la page : `tests/unauth.diagnostic-trajets.spec.js`, sur
  le Mapbox simulé des essais (`calculSimule` de `tests/fixtures/mapbox-simule.js`),
  que l'écran reprend dans ses essais 20.10.26 à 20.10.32.
- Profil en long d'une voie : ses positions à l'écran en pur JS dans
  `tests/unauth.diagnostic-profil-en-long.spec.js` (0.119), l'écran dans
  `tests/unauth.administration.diagnostic-profil.spec.js` (20.12 : dessin,
  survol, largeur d'un téléphone, point posé sur la carte).
- Dessins d'une réponse dans ses documents : en pur JS dans
  `tests/unauth.diagnostic-dessins-documents.spec.js` (0.122 : le SVG comparé à
  la géométrie de l'écran, puis ce que chaque format en garde), et de bout en
  bout dans l'essai 20.10.72 de l'écran (les quatre fichiers téléchargés,
  leurs images mesurées).
- Base : la migration se rejoue sur PGlite dans
  `tests/unauth.diagnostic-base.spec.js` (0.103 pour l'essai public : crédit,
  première réponse au-delà, enveloppe, adresse confirmée).
- Essai public : `tests/unauth.diagnostic-essai.spec.js` (section 0.109), le
  relais simulé par `tests/fixtures/essai-simule.js` avec les vraies règles du
  crédit ; témoin, lien et arrêt net en pur JS dans
  `tests/unauth.diagnostic-relais.spec.js` (0.101.14 à 0.101.19).

- Contrat avec le moteur : à chaque PR qui touche `lib/assistant-moteur.mjs` ou
  le relais, le workflow `contrat-moteur-diagnostic.yml` fait appeler les
  fonctions du moteur par le client de la PR, sans appel au modèle (il lit le
  dépôt du moteur avec le secret `MOTEUR_DIAGNOSTIC_LECTURE`).

Aucun essai n'appelle le modèle : une vraie question est payante et se pose à
la main.

## Ancienne version d'essai

La page de la version d'essai du moteur (`moteur.openprojets.com`, fermée le 7 décembre 2026) mène
en 301 à l'essai public `/diagnostic/essai/` (`utm_source=ancienne-beta`).
