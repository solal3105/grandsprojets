# L'écran des communes du stand

`/cartes/?kiosk=1` montre sur la tablette du stand toutes les cartes
construites par la démo (les espaces `essai-*`) et l'espace de démonstration
de la Métropole de Lyon. C'est la page `cartes.html` de `carte-src` (Vue,
shadcn-vue, motion-v, Inspira UI), servie par la réécriture `/cartes/` de
`_redirects`, et l'écran auquel tout revient (`src/pages/PageStand.vue`) : les
scènes se relaient toutes seules, tout ce qu'un visiteur ouvre se pose en
couche par-dessus, et une veille referme chaque couche sans geste. **On ne
sort jamais de la page.**

Sans `kiosk=1`, `/cartes/` mène à `/ville/` en 301 : la page du site qui y
vivait doublait l'index des villes (recherche, régions, carte de France, lien
vers `/demo/` pour une commune absente) et a été retirée le 06/12/2026.
L'écran est hors des moteurs (`noindex`).

## Le parti pris : la commune vue du ciel

Derrière tout, une image aérienne réelle de l'IGN (Géoplateforme, sans clé),
tenue par `components/cartes/CielAerien.vue` : la France vue d'avion, les
communes déjà cartographiées posées dessus en points ; la commune elle-même
quand elle est mise en scène, à 2,4 km de côté. Un voile (sombre ou clair
selon le thème) assure la lecture.

Le passage de la France à une commune est une plongée : la France grossit vers
le point de la commune pendant qu'elle s'efface, la vue de la commune arrive et
se pose. D'une commune à l'autre, deux calques d'images se relaient. Rien n'y
est animé hors `transform` et `opacity`.

De temps en temps, une commune s'allume sur la France, son nom à côté. Le nom
ne s'écrit jamais sous un texte de la page : tout élément marqué
`data-ciel-evite` (titre, champ, chiffres, en-tête, barre du bas) est évité au
moment du tirage.

Une seule image par vue, à la taille de l'écran (WMS `GetMap`, 1920 × 1080 ou
1080 × 1920 selon la forme de la place), plutôt qu'une mosaïque de tuiles. Le
service limite à une requête par seconde : la rotation en fait une toutes les
douze secondes, et précharge la suivante.

Le contour de la France (`lib/cartes/france.js`) et les points sont tracés en
Mercator (EPSG:3857), le même repère que les images : les deux cadres
(`VUES_FRANCE` dans `lib/cartes/ciel.js`) ne changent que le viewBox. Changer
un cadre sans refaire le tracé placerait les points à côté des côtes.

## Ce que montre le stand

La rotation (`composables/cartes/rotation.js`) : l'accueil (15 s), puis trois
communes tirées au sort dans la vitrine (12 s chacune), puis en alternance
« Comment la carte se construit » et la Métropole de Lyon (11 et 12 s). Une
barre de progression montre où l'on en est. Un geste retient la scène en
cours ; vingt secondes de calme et la rotation repart de l'accueil.

La **vitrine** n'accueille que les communes qui ont au moins six fiches
illustrées (`VITRINE_MIN_ILLUSTREES` de `netlify/lib/catalogue-cartes.mjs`).
Une commune mise en scène montre son logo, son nom en très grand (réglé sur sa
longueur et son plus long mot, `--n` et `--mot`), une phrase de 150 caractères
au plus et trois tirages de ses fiches.

En bas, toujours à la même place : « Tapez le nom de votre commune », qui ouvre
la saisie plein écran (le champ en haut, le clavier de la tablette en bas, les
propositions entre les deux ; le focus est donné dans le geste, Android n'ouvre
son clavier qu'ainsi), et « Les N cartes », la liste de toutes les communes,
filtrable par nom, département et région (`components/cartes/IndexCommunes.vue`).

Une commune qui a sa carte l'ouvre **en couche** (`CoucheCarte.vue`) : une
barre (revenir à l'accueil, l'identité de la commune, « Emporter cette
carte ») au-dessus de la carte dans une iframe de même origine. La carte y
reste l'application, pas un bloc de la page d'une commune : un doigt la
déplace (`integreeAUnSite()` de `lib/phaos.js` ne compte pas le cadre d'une
page de notre site). Les liens vers d'autres sites y sont neutralisés et les
nouveaux onglets ramenés dans le cadre ; « Partager » n'ouvre pas la feuille
de partage de la tablette, qui mène à ses applications. Une bulle explique
pourquoi, près du doigt, six secondes, et renvoie à « Emporter cette carte ».
« Emporter cette carte » (`PanneauEmporter.vue`) donne un code à scanner, et
pour une carte d'essai le lien par e-mail (`/api/demo-lead`, qui n'accepte
qu'elles).

Une commune sans carte se construit dans l'écran `/demo/`, ouvert **en couche
lui aussi** (`CoucheGeneration.vue`, jamais à la place de la page : changer de
page ferait sortir la tablette du plein écran). Il reçoit une adresse de
retour, le signe qu'il est tenu par le stand, et prévient la page par message
(`postMessage`, même origine, `{ type: 'cartes:retour', ouvrir, nom }`) : la
page referme la couche et ouvre la carte construite.

Le thème par défaut du stand est le sombre : c'est lui qui laisse les vues
aériennes porter l'écran. Le réglage est celui de l'écran de génération (même
clé `demo-theme`, lue par `modules/theme-init.js` grâce à `data-cle`).

## Les filets de la veille

| Ce qui est ouvert | Sans geste pendant | Ce qui se passe |
|---|---|---|
| une carte en couche | 75 s | rappel à 10 s de la fin, puis retour à l'accueil |
| la saisie, la liste des communes | 45 s | retour à l'accueil |
| une scène retenue par un geste | 20 s | la rotation repart, depuis l'accueil |
| l'écran de génération | 20 min | filet seul : l'écran de génération rend la main lui-même (`docs/demo.md`) |

Deux garde-fous de plus : un script en erreur recharge l'accueil après une
minute de calme, et après trois heures la page se recharge au premier moment
calme de dix minutes. Un rechargement n'a lieu que si la page peut revenir :
sans réseau, ou quand le site ne répond pas, le navigateur mettrait sa page
d'erreur à la place du stand. La page demande donc d'abord l'accueil au site,
et reste en place tant qu'il ne répond pas. Un changement d'orientation recadre le ciel seul : la
saisie, la carte ouverte et une génération en cours restent en place.

## La tablette

La page demande à garder l'écran allumé (Wake Lock) et propose un bouton de
plein écran, mais un navigateur Android sort du plein écran à la première
occasion. Pour un stand, installer une application kiosque (Fully Kiosk
Browser) avec `/cartes/?kiosk=1` comme adresse de départ.

## Dans l'écran du salon

L'écran de la vidéo (`/video`) ouvre cette page en
`/cartes/?kiosk=1&salon=1`, dans un cadre. Elle n'affiche alors ni son
en-tête, ni ses retours, ni la croix du panneau pour emporter la carte, et
l'écran de génération qu'elle ouvre cache aussi son retour : la barre du salon
porte le titre, le retour et « Emporter cette carte ». Les deux pages se
parlent par `postMessage`, même origine uniquement
(`composables/cartes/salon.js`) :

- la page envoie `{ type: 'salon:etat', niveau, titre?, retour?, action?,
  attente? }` à chaque changement ;
- elle envoie `{ type: 'salon:geste' }` à chaque geste, au plus un par seconde ;
- le salon envoie `{ type: 'salon:retour' }` (fermer ce qui est ouvert, du plus
  haut au plus bas) et `{ type: 'salon:action' }` (ouvrir ou fermer le panneau
  pour emporter la carte).

Dans ce mode, la veille de la page ne referme rien : le salon revient lui-même
à la vidéo. Ouverte seule, la page ignore `salon=1`.

## Paramètres d'adresse

- `/cartes/` et `/cartes` sans `kiosk=1` : 301 vers `/ville/` ; `/cartes?kiosk=1`
  mène à `/cartes/?kiosk=1` en 301
- `/kiosk` : adresse courte, redirigée vers `/cartes/?kiosk=1`
- `/cartes/?kiosk=1` : le stand ; `&k=<clé>` transmet la clé de stand à
  l'écran de génération (voir `docs/demo.md`)
- `/cartes/?kiosk=1&salon=1` : le stand dans le cadre de l'écran du salon
- `/cartes/?kiosk=1&ouvrir=<slug>&nom=<Nom>` : ouvre tout de suite cette carte
  en couche ; l'adresse est nettoyée à la fermeture

## Comment la page est construite

`netlify/lib/catalogue-cartes.mjs` lit `city_branding`, `contribution_uploads`
(par pages de 1 000 lignes) et `fr_departements`, et assemble le catalogue :
règle de vitrine, images réduites par le service de Supabase
(`render/image`, `resize=contain`, sans quoi il recadre), département et
région. L'edge function `netlify/edge-functions/cartes.js` l'importe pour
poser le catalogue en JSON dans la coquille (`#cartes-catalogue`), gardée
cinq minutes par le CDN (la requête fait partie de la clé du cache). L'écran
l'importe aussi (alias `@catalogue`) pour se reconstruire seul si le
catalogue manque ; la coquille est alors servie sans cache.

La page expose `window.__cartes` (`montrer(type, slug)`, `vitrine()`,
`arreter()`) pour poser une scène à la main.

## Mesure d'audience

Espace `cartes` (PostHog, voir `docs/analytics.md`) : `cartes_ville_ouverte`
(`origine` : recherche, scène, liste ou génération), `cartes_generation_lancee`,
`cartes_adresse_laissee`, `cartes_retour_veille`.

## Tests

`tests/unauth.cartes.spec.js` (section 0.38) : les adresses (301 vers `/ville/`,
`/kiosk`), le catalogue embarqué hors des moteurs, la rotation et la veille à
l'horloge simulée, la couche et la
neutralisation des liens, la saisie, l'envoi par e-mail, la génération en
couche et son retour. Les cartes ouvertes en couche sont remplacées par des
coquilles, sauf dans le test qui vérifie que la destination sert la vraie
application. `tests/unauth.cartes-tablette.spec.js` (section 0.39) vérifie, sur
six formats de 800 × 480 à 1920 × 1080, que le contenu reste entre l'en-tête et
la barre du bas, que les boutons se touchent, le thème et le plein écran ;
puis, sur la vraie application, qu'une carte ouverte suit un doigt et que
« Partager » ne sort pas de la page, et que les filets de la veille attendent
le réseau et le site.

Non testable en E2E : le rendu réel de la carte dans la couche (WebGL), le
plein écran et le Wake Lock, la fluidité du ciel sur la tablette.
