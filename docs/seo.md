# Référencement

Ce document décrit ce que les moteurs de recherche voient du site, où chaque
page indexable est produite, et les règles à respecter pour ne pas casser le
référencement. Il s'appuie sur l'audit du 6 septembre 2026 (Search Console,
base de données, pages servies en production).

## Les pages indexables et qui les produit

| Adresse | Produite par | Contenu servi sans JavaScript |
|---|---|---|
| `/` et les pages du site vitrine (`/carte`, `/travaux`, `/participer`, `/chantiers`, `/diagnostic`, `/tarification`, `/a-propos`, `/aide`, `/confidentialite`, `/alternative-*`, `/ressources`) | pré-rendu Vite (`home-src/scripts/prerender.mjs`, fichiers dans `/home/`, servis par `_redirects`) puis edge `home-seo` | page complète (HTML rendu), titre, description et canonical posés par le routeur et figés au prérendu, JSON-LD ajouté par l'edge (WebPage ou Article, BreadcrumbList, Organization) |
| `/ressources/{slug}` | idem, métas lues dans `home/ressources/manifest.json` | guide complet |
| `/ville/{ville}/carte`, `/ville/{ville}/travaux`, `/ville/{ville}/participer` | l'application de la carte (`carte-src`, page `/carte-publique/index.html`) puis edge `carte-seo` | titre, description, canonical, robots (`city_branding.indexable`) et données structurées par ville et par module ; h1 masqué. La carte elle-même exige JavaScript, et reprend en changeant de module les titres de `netlify/lib/titres-pages.mjs`, ceux que l'edge a posés. Ville inconnue : la même application en 404, sous le titre « Cette carte n’existe pas » (onglet, partage, h1 masqué), en `noindex` et sans adresse canonique, et c'est elle qui affiche l'écran d'erreur avec un lien vers `/ville/` (le corps d'un 404 rendu par une edge function arrive au navigateur et s'exécute) ; module non activé : 301 vers la carte. |
| `/ville/` | edge `ville-hub` (index) sur la page `ville.html` de `carte-src` | toutes les villes qui ont une fiche, rangées par région (un `h2` par région, la plus fournie en tête), avec leur département et leur nombre de projets, et des liens vers chaque page de ville. La région vient de `city_branding.insee` croisé avec la table de référence `fr_departements` ; sans elle la page retombe sur une liste unique. La même liste rangée part en JSON (`#vh-villes`) : l'application (`PageVilles.vue`) en fait la liste, sa recherche, ses régions et la carte de France (Mapbox) |
| `/ville/{ville}` | edge `ville-hub` sur la page `ville.html` de `carte-src` | titre, liens vers la carte et les modules de la ville, puis ses projets (200 au plus), chacun avec son titre (`h2`) relié à sa fiche, sa catégorie et son résumé, JSON-LD CollectionPage + ItemList ; l'application (`PageVille.vue`) remplace ce contenu par la liste filtrable et la carte de la ville, avec les mêmes titres (`titreVille` de `titres-pages.mjs` en `h1`, chaque projet en `h2`) et les mêmes résumés. La refonte du 4 décembre 2026 n'y avait laissé que les noms, et ces pages ont reculé dans Google. Une ville inconnue (ni marque ni projet en base) répond 404 comme sa carte ; une ville sans projet est servie en 200 hors index |
| `/fiche/{ville}/{catégorie}/{slug}` | edge `fiche-ssr` (sur la page `fiche.html` de `carte-src`) | la fiche elle-même, dans la mise en page de l'application (`netlify/lib/fiche-mise-en-page.mjs`), que visiteurs et robots lisent dès l'arrivée du HTML : fil d'Ariane, titre, article markdown rendu en HTML, description, image, projets liés du même espace, lien vers le hub |
| `/cartes/` | edge `cartes` | 301 vers `/ville/` : la page du site qui listait les cartes d'essai doublait l'index des villes, retirée le 06/12/2026. Seul l'écran du stand vit à cette adresse (`?kiosk=1`), hors des moteurs (`noindex`) |
| `/demo/` | statique | l'écran de démonstration |
| `/sitemap.xml` | fonction `sitemap` | index des trois sous-plans ci-dessous |
| `/sitemap-pages.xml` | fonction `sitemap-pages` | site vitrine, guides Ressources, catalogue et démo |
| `/sitemap-villes.xml` | fonction `sitemap-villes` | index des villes, hubs et modules publics des espaces indexables |
| `/sitemap-fiches.xml` | fonction `sitemap-fiches` | fiches canoniques et images de couverture |
| `/llms.txt` | fonction `llms-txt` | le même inventaire, en markdown, pour les assistants IA |

Un espace entier peut être retiré des moteurs sans être fermé :
`city_branding.indexable = false` (migration du 8 septembre 2026). Le plan du
site et `llms.txt` l'ignorent (`fetchNoindexVilles` dans `projects-index.mjs`),
`fiche-ssr` et `ville-hub` servent ses fiches et sa page ville en `noindex,
follow`, et l'index `/ville/` ne le relie plus. La carte et les liens partagés
continuent de fonctionner. Premier espace concerné : le hub national `france`
(974 fiches importées en avril 2026, sans commune derrière), dont les fiches
courtes étaient explorées puis écartées par Google et diluaient le budget
d'exploration des espaces des collectivités. Depuis le 14 septembre 2026, les
espaces des collectivités sont tous retirés sauf `metropole-lyon`, ainsi que
l'espace de test `test-e2e`.

Le réglage se fait depuis l'administration, page « Référencement »
(`/admin/referencement/`, `admin-src/src/ecrans/referencement/`), réservée aux
super administrateurs (profil admin avec `global`). La base garde le réglage
elle-même, quel que soit le chemin (migration `20260914020000`) :

- `is_global_admin()` exprime le rôle une seule fois ;
- le trigger `city_indexing_guard` refuse tout changement de
  `city_branding.indexable` venant d'un utilisateur qui n'est pas super
  administrateur (les écritures sans utilisateur, clé de service ou SQL,
  restent libres) ;
- le trigger `city_indexing_log_change` consigne chaque changement dans
  `city_indexing_log` (espace, nouvelle valeur, date, auteur et son adresse
  figée), table lisible par les seuls super administrateurs et jamais écrite
  depuis le client ; le journal a été amorcé avec les retraits antérieurs ;
- la vue `city_indexing_overview` (`security_invoker`) sert l'écran : un
  espace par ligne, son réglage, le nombre de fiches qui seraient proposées
  (mêmes critères que l'inventaire du plan du site, doublons comptés une
  fois) et son dernier changement ;
- la règle « tout admin peut modifier toute ville » a disparu : un
  administrateur ne modifie que les villes de son profil.

Le changement n'est pas instantané côté moteurs : le plan du site est en
cache une heure, les pages cinq minutes, puis Google retire ou ajoute les
pages à son rythme (jours à semaines). L'écran le dit tel quel.

Les pages qui ne doivent pas être indexées le disent elles-mêmes :
`/login/`, `/carte-postale/`, les guides imprimables de l'aide
(`/aide/guide-*`), le document d'estimation (`/tarification/estimation`) et la
page des clients Hélios (`/helios`, absente du menu et du plan du site)
portent un `noindex` (balise posée par le routeur, en-tête `X-Robots-Tag`
posé par `_headers`). Une fiche ou une ville inconnues répondent 404, hors
index, sous le titre que dit leur écran (`PAGE_INCONNUE` de
`netlify/lib/titres-pages.mjs`, posé par `notFoundPage` de
`netlify/edge-functions/_lib/seo.js`) : l'application s'exécute sur la page en
404 et affiche son écran d'erreur. Le 404 suit une réponse de la base, jamais
une lecture en échec (`fetchRows(…, { strict: true })`) : sans réponse, la
coquille est servie en 200 hors index et l'application relit elle-même. `/fiche/`
sans projet et une ville sans projet restent en 200 avec l'en-tête
`X-Robots-Tag: noindex`, comme la balise de leur coquille.

## Anciennes adresses du site et de la carte

Le site vitrine a vécu sous `/home/` jusqu'au 14 septembre 2026, et sa refonte
sous `/home2/` (hors index, sauf la tarification). La carte d'une collectivité
vivait à la racine, sous `/?city={ville}`, ou en un seul segment (`/besancon`,
`/default` pour la démonstration). Toutes ces adresses répondent par une
redirection permanente : `/home/*` et `/home2/*` vers la même page sans
préfixe (`_redirects`, règles forcées, les images des courriels déjà envoyés
comprises), `/?city=` vers `/ville/{ville}/{module}` en conservant les
paramètres de projet (edge `carte-legacy`), les espaces en un seul segment
vers leur carte (liste dans `_redirects`).

## Un seul inventaire pour le sitemap et le llms.txt

`netlify/functions/lib/projects-index.mjs` est la seule source de la liste des
fiches référençables. Une fiche y figure si elle est approuvée, si elle a une
adresse complète (ville, catégorie, slug), un contenu (article ou description),
et si elle n'est pas une entrée de la suite de tests. Le sitemap et le llms.txt
doivent lister exactement les mêmes fiches : le test `0.66.6` le vérifie.

La base est lue page par page. PostgREST plafonne chaque réponse à 1 000
lignes sans le signaler ; avec un seul appel trié par date décroissante, le
premier millier était entièrement composé de cartes d'essai, et le sitemap de
production ne contenait plus aucune fiche des collectivités réelles. Toute
lecture complète d'une table passe par `fetchAllRows` (fonctions Node dans
`projects-index.mjs`, edge dans `_lib/seo.js`).

L'adresse `/sitemap.xml` reste déclarée dans `robots.txt` et Search Console.
Elle liste trois sous-plans, ce qui permet de suivre séparément les pages,
les villes et les fiches. Les espaces `essai-*` restent indexables selon le
même réglage `city_branding.indexable`. Les images gardent `image:loc` ; les
anciennes balises `image:title` et `image:caption` ne sont plus émises.

Le sitemap ne porte pas de `lastmod` sur les pages statiques ni sur l'index :
une date de génération ne prouve pas une modification. Les fiches portent
`content_updated_at`, avec repli sur `created_at` pour l'historique inconnu.
Le JSON-LD conserve `created_at` dans `datePublished` et utilise la même date
éditoriale dans `dateModified`. Un hub reprend la modification la plus récente
de ses fiches, même si la fiche modifiée est ancienne. Les guides gardent leur
date `updated` ou `date` issue du frontmatter.

La migration `20260916205020_fiches_date_editoriale.sql` ajoute le champ et
le trigger `contribution_content_updated`. Celui-ci suit les changements du
titre, de la description, de la catégorie, de l'adresse, des liens d'article,
d'image et de géométrie, du lien officiel, des métadonnées publiques, des tags
et de l'approbation. Les articles déposés depuis l'admin reçoivent une nouvelle
URL à chaque sauvegarde. Un fichier remplacé directement dans Storage à la
même adresse doit aussi faire évoluer sa référence dans la fiche pour que
sa modification soit signalée. Une sauvegarde identique conserve la date ;
le client ne peut pas imposer une autre date. Aucune date historique n'est
inventée lors de la migration.

Appliquer cette migration Supabase avant ou avec le déploiement. Si le code
arrive avant elle, la lecture réessaie sans le nouveau champ uniquement pour
l'erreur SQL « colonne absente » et garde la date de création. Les autres
erreurs ne sont pas masquées. Le test SQL autonome
`tests/sql/project-content-updates.sql` vérifie le trigger dans une table
temporaire avec rollback, sans modifier les fiches de l'application.

Si le manifest des guides est indisponible, le sous-plan des pages répond
en erreur au lieu de publier un inventaire tronqué.

## Doublons

Le hub national `france` contient plusieurs centaines de projets saisis deux
fois, avec un suffixe numérique de slug (`bains-dunkerquois` et
`bains-dunkerquois-1321`). La règle est la même partout : dans un groupe (même
ville, même nom, même catégorie), la page la plus ancienne est la page de
référence. Les autres restent servies et indexables, mais portent une balise
canonical vers elle, et seule la page de référence est listée dans le sitemap et
le llms.txt. Le nettoyage des doublons en base reste souhaitable, il n'est pas
nécessaire au référencement.

## Anciennes adresses de fiches

Le format `/fiche/?cat={catégorie}&project={nom}&city={ville}` est encore
présent dans l'index de Google et dans des liens partagés. L'edge `fiche-ssr`
retrouve le projet par son nom (la ville demandée d'abord, puis la catégorie,
puis le plus ancien) et répond par une redirection 301 vers l'adresse
canonique. Sans correspondance, la page est servie en `noindex`.

## Projets renommés ou rangés ailleurs

L'adresse d'une fiche suit le nom, la catégorie et l'espace de son projet : elle
change quand l'un des trois change, et seulement alors. La base retient chaque
adresse publique que le projet quitte (table `fiche_anciennes_adresses`, écrite
par le déclencheur `contribution_ancienne_adresse`), et `fiche-ssr` y répond par
une redirection 301 vers l'adresse du moment, lue sur le projet : renommer deux
fois ne fait pas de chaîne, revenir au premier nom ne fait pas de boucle. Une
adresse retenue ne sert jamais à un autre projet, elle ne se lit que si le sien
est publié, et elle disparaît avec lui (essais 0.75.17 et
`supabase/tests/anciennes-adresses.sql`).

## Fiches retirées ou fusionnées

Quand une fiche est retirée, ou fusionnée dans une autre qui décrit le même
projet, son adresse reste dans l'index de Google. La table `fiche_redirections`
(ville, catégorie, slug, cible) dit vers quelle page la mener : la fiche qui la
remplace, ou la page de la ville quand rien ne la remplace. `fiche-ssr` répond
alors par une redirection 301, et les moteurs reportent sur la cible ce que
l'adresse avait gagné. La table se lit par tous et ne s'écrit que par les
administrateurs de la ville. Sans redirection, une fiche absente est servie en
`noindex` (essai 0.9.10).

## Titres

Les guides Ressources appliquent automatiquement `resourceSeo` de
`home-src/src/lib/resource-seo.mjs` dans la vue et dans `home-seo`. Le
prérendu utilise cette même vue. Le titre tient en 60 caractères : un
sous-titre après deux-points peut être retiré, puis la marque si nécessaire,
avec une coupure au mot en dernier recours. La description tient en 160
caractères, en gardant des phrases entières si possible, sinon une ellipse.
Le H1 et l'introduction visibles restent complets. Ajouter un nouveau guide
ne demande aucun champ SEO supplémentaire ni modification du routeur.

Le titre d'une fiche est son nom suivi de sa collectivité (`titreFiche`), sauf
si la base lui en donne un pour la recherche
(`contribution_uploads.search_title`) : celui-ci remplace la balise `title` et
les titres de partage. Le nom du projet, le h1 et l'adresse n'en dépendent
pas. Il commence par le nom du projet, tient en 60 caractères et n'annonce que
ce que la fiche contient. La date de mise à jour de la fiche n'en change pas.

Les hubs parlent de projets « recensés sur le territoire ». Sur les espaces
`essai-*` et sur l'espace de démonstration (`metropole-lyon`), qu'Open Projets
alimente lui-même, une mention visible sur le hub et les fiches précise qu'Open
Projets les publie à partir de sources publiques (`provenance()` de
`netlify/lib/project-seo.mjs`, une seule source pour l'application et les
edges). Le `publisher` des fiches et leur `og:site_name` désignent alors Open
Projets ; la ville reste le sujet (`about`), le titre et le fil d'Ariane. Les
espaces des collectivités conservent leur attribution.

- Carte (`/ville/{ville}/carte`) : `{nom de la structure} : la carte des projets et des travaux | Open Projets`, le suffixe sacrifié si le nom est long ; `/travaux` et `/participer` ont leur propre formule (edge `carte-seo`). Chaque espace a aussi sa page `/ville/{ville}`.
- Accueil du site (`/`) : « La carte des projets de votre collectivité | Open Projets » ; pages de modules : « Carte des projets urbains de votre commune », « Les travaux du quotidien sur une carte »… (routeur et edge `home-seo`).
- Fiche : `{nom du projet} - {catégorie} | {nom de la structure}`. La catégorie est le libellé de la base avec une majuscule initiale ; il n'existe pas de colonne de libellé séparée.
- Page d'une ville : `{nom de la structure} : les projets urbains | Open Projets`. Le nom vient de `city_branding.brand_name` : un libellé de travail en base (« Carte de france des projets ») s'affiche tel quel dans les résultats de recherche.
- Site vitrine : titres et descriptions définis deux fois, dans `home-src/src/router.js` (rendu client et pré-rendu) et dans `netlify/edge-functions/home-seo.js` (réécriture à la volée). Les deux doivent rester identiques.

## Maillage interne

- La carte (`/ville/{ville}/{module}`) n'a aucun lien HTML hors de l'application : son bloc `noscript` relie `/ville/`.
- Le pied de page du site vitrine relie la carte de la Métropole de Lyon, `/demo/`, le centre d'aide, la confidentialité et les trois pages de comparaison.
- Chaque page de ville relie sa carte (et ses travaux quand le module est activé) ; chaque fiche relie son hub, les projets de la même catégorie dans le même espace, et l'accueil.
- `/ville/` relie tous les hubs ; chaque hub relie toutes ses fiches.

## Ce que dit Search Console (période du 8 juin au 5 septembre 2026)

- Le site recevait l'essentiel de ses impressions sur la racine, alors la carte de Lyon, pour des requêtes lyonnaises : « lyon projet », « carte travaux lyon », « grands projets », « projet lyon » (142 clics et 3 003 impressions du 16 juin au 13 septembre 2026). Depuis le 14 septembre, la racine est le site vitrine : ces requêtes doivent être reprises par `/ville/metropole-lyon` et `/ville/metropole-lyon/carte`, à surveiller.
- Le site vitrine (alors `/home/`) n'apparaissait presque que sur la marque et sur « panneau de chantier qr code » (guide en position 10).
- Les fiches des espaces `fdlm`, `france`, `metropole-lyon`, `vannes` et `besancon` se placent entre les positions 5 et 10 sur le nom du projet.
- Les anciennes adresses `/fiche/?cat=…` cumulaient encore plus de 400 impressions et menaient à une page d'erreur.

## À faire côté compte Google

- Rien à ajouter dans Search Console : la propriété de domaine suffit. La note précédente réclamait une seconde propriété « préfixe d'URL » pour lire et soumettre le plan du site par l'API ; c'était une limite du connecteur installé sur le poste, pas de l'API. `scripts/google-index.mjs` lit l'état du plan du site et le resoumet avec la propriété de domaine, vérifié le 14 septembre 2026.
- Après déploiement, demander l'inspection de `/sitemap.xml`, `/ville/` et de deux ou trois anciennes adresses de fiches pour accélérer la prise en compte des redirections.
- Après la bascule du 14 septembre 2026 : demander l'inspection de `/`, de `/ville/metropole-lyon/carte` et de `/home/` (redirigée), et surveiller les requêtes lyonnaises pendant quelques semaines.
