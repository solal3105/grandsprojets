# L'administration

L'administration (`/admin/`), écrite en Vue 3 sur
**shadcn-vue** installé par sa CLI, avec **Tailwind 4** et le preset choisi pour
les deux produits d'Open Projets (`b2pjI13qd`) : style **Luma**, gris neutres,
police **Geist**, icônes **Hugeicons**, menus sombres translucides. Les
passages d'une page ou d'un onglet à l'autre sont animés par `motion-v`.

Les jetons (police, encre et gris, couleurs des modules `mod-*`, thème de
shadcn, états, arrondis) viennent de la charte de la gamme, `charte/` à la
racine du dépôt, que lisent aussi le site et Chantiers ; `src/style.css` n'y
ajoute que la barre latérale et les graphiques. Les couleurs suivent la règle
écrite en tête de `src/style.css` : agir est
à l'encre (boutons pleins, interrupteurs, cases, sélection : `primary`, noir en
clair, blanc cassé en sombre ; l'émeraude du preset est la couleur de
Chantiers) ; la couleur d'un module dit où l'on est (son icône dans le menu et
à côté du titre de sa page, `EnTete module="…"`) ; la couleur d'un espace ne
marque que sa vignette dans le menu quand il n'a pas de logo ; rouge, orange
et vert ne disent qu'un état (erreur, retard ou manque, publié ou fait). Une
file de travail (à traiter, à valider, jamais connecté) reste à l'encre. `@`
désigne `src/`.

- `npm ci && npm run build` construit dans `admin/vue/` le cadre (`cadre.js`),
  chaque écran (`<écran>.js`), leurs morceaux communs, une seule feuille
  (`style.css`) et les deux jeux de Geist (latin et latin étendu, tirés de `charte/`). Le code est
  minifié. La commande de déploiement de `netlify.toml` le fait après le site.
- La page servie, `admin/index.html`, charge les bibliothèques (Supabase,
  Toast UI, Font Awesome ; MapLibre est livré avec les écrans, dans son
  propre morceau `maplibre-*.js`) et `admin/app.js`, qui ouvre la session
  (`admin/store.js`), monte le cadre puis l'écran de la section demandée
  (`admin/vue-ecrans.js`, routeur `admin/router.js`). Les appels à la base
  passent tous par `admin/api.js`. Sa feuille, `admin/admin.css`, ne tient que
  la page autour du cadre : fond, police, écran de chargement, place de la
  page à côté du menu.

## Ajouter un composant shadcn-vue

Toujours par la CLI, jamais recopié à la main, puis la passe de correction :

```bash
npx shadcn-vue@2.9.0 add <composant>
npm run ui:corriger
```

La CLI de shadcn-vue ne connaît pas encore tout le preset : `ui:corriger`
(`scripts/corriger-ui.mjs`) branche les icônes sur `HugeiconsIcon`, pose les
menus inversés et translucides, et retire les classes propres à la version
React. Elle ne change pas un fichier déjà corrigé. Les valeurs du thème sont
celles du preset, recopiées dans `src/style.css` (la CLI refuse le code du
preset). Trois ajouts maison seulement, signalés dans leur fichier : la variante
`warning` d'`Alert`, la propriété `as` de `CardTitle` et les noms français des
flèches de `RangeCalendar` (reka les nomme en anglais). Un composant qui ne
sert plus est retiré.

Les composants animés d'Inspira UI s'ajoutent par la même CLI, depuis leur
registre (`npx shadcn-vue@2.9.0 add https://registry.inspira-ui.com/<nom>.json`),
et `npm run ui:corriger` leur donne notre `cn`, les nombres à la française et la
couleur du texte de leur parent. Seul `NumberTicker` sert pour l'instant (les
chiffres des pages Travaux et Signalement).

## Le cadre

Le cadre (`src/cadre/`) tient tout ce qui entoure les pages : menu
latéral (`MenuLateral.vue`, pages dans `sections.js`), choix de l'espace
(`ChoixEspace.vue`), compte et thème (`MenuCompte.vue`), barre et panneau sur
téléphone. Il porte aussi les messages (Sonner) et la fenêtre de confirmation
(`Confirmation.vue`) de **toutes** les pages : le `toast()` et le `confirm()`
du contexte de chaque écran (`admin/vue-ecrans.js`) lui passent la main dès
qu'il est monté. La couleur de l'espace (`city_branding.primary_color`)
ne teinte que sa vignette, avec un texte blanc ou à l'encre selon ce qu'elle
porte (`texteSur` de `src/lib/couleur.js`).

Deux événements du document tiennent le cadre à jour : `adm:marque` (la page
Structure a changé le nom ou le logo de l'espace : le menu et le choix de
l'espace les relisent) et `adm:espaces` (une ville a été créée ou supprimée :
le choix de l'espace relit sa liste). Le menu se replie en icônes sur
ordinateur et devient un panneau sur téléphone.

## Les écrans et leur ombre

- Chaque écran vit dans une ombre (shadow DOM, `src/lib/monter.js`) : la
  feuille de l'administration ne l'atteint pas et la sienne ne déborde pas. Les
  feuilles des bibliothèques que la page charge (Toast UI, Font Awesome) y
  sont recopiées ; celle de MapLibre est importée par `src/style.css`. Une ombre ignore les `@property` de Tailwind et
  les `@font-face` : `src/lib/regles-globales.js` les déclare une fois dans la
  page.
- Les menus, listes et fenêtres s'ouvrent dans le portail de l'écran
  (`ConfigProvider`), donc dans son ombre.
- Un écran reçoit ce que l'administration partage (`monterEcran` de
  `admin/vue-ecrans.js`), injecté sous le nom `contexte` : `store`, `api`,
  `router`, `toast`, `confirm`, `formatDate` et `formatDateTime` ; le cadre
  reçoit en plus `compte` (déconnexion, thème). L'écran lit lui-même son
  adresse. Il n'appelle jamais la base
  lui-même et lit toujours le vrai résultat d'un appel : une écriture refusée
  par les règles de la base ne devient jamais un message de réussite.
- Le `store` du contexte est le store de l'administration (`admin/store.js`,
  un objet à abonnés que Vue ne voit pas changer) vu à travers
  `src/lib/store.js` : `monterEcran` le pose pour le cadre et pour chaque
  écran. Toute lecture faite dans un gabarit, un `computed` ou un `watch`
  (`store.city`, `store.isAdmin`, `store.user`...) se refait d'elle-même quand
  l'espace ou le compte change. Aucun composant ne s'abonne lui-même au store
  ni ne tient de compteur pour se relire : c'est ce qui laissait le lien de la
  carte publique sur l'espace d'avant.
- Un seul écran à la fois : `monterEcran` démonte le précédent et numérote
  chaque demande. Si une autre arrive pendant le chargement du code de l'écran
  (un changement d'espace suivi d'un clic dans le menu), la première
  abandonne au lieu de monter un second écran par-dessus.
- Les icônes de l'interface sont celles de Hugeicons (`Icone.vue`). Font
  Awesome ne sert qu'aux icônes qui sont des données de l'espace (catégorie de
  projet ou de signalement, bouton d'un module, boutons de la carte) : la
  carte publique les dessine avec ses classes, et la base ne garde que des
  classes de cette forme (`is_icon_class`).
- Briques communes : `src/components/ui/` (shadcn-vue) et `src/components/` :
  - la page : `EnTete` (un titre et ses actions, sans surtitre ni sous-titre),
    `Onglets` (onglets avec leur nombre et des outils à droite),
    `CarteListe` (une liste en carte, avec son chargement et son état vide),
    `EtatVide`, `PaginationListe`, `LienRetour`, `PageReservee` (ce qu'on
    montre à qui ouvre par son adresse une page réservée aux super
    administrateurs) ;
  - les formulaires, faits des composants `Field` de shadcn-vue :
    `SectionFormulaire`, `BarreEnregistrement` (la barre du bas qui
    enregistre ou annule), `PanneauLateral`, `ChampRecherche`,
    `ChampInterrupteur`, `ChampNombre`, `ChoixPastilles`, `ChoixCouleur`,
    `ChoixIcone`, `ChoixImage` (image déposée ou adresse, avec aperçu),
    `ChoixVue` (centre et zoom d'ouverture d'une carte, avec recherche de
    commune), `ZoneDepot` ;
  - l'affichage : `Icone` (Hugeicons), `TuileIcone`, `PastilleEtat`,
    `LogoEspace` (le logo d'un espace, celui fait pour fond sombre en thème
    sombre), `MiniCarte`, `CarteTrace`.

  `src/lib/` tient le reste : catégories, dates, géométrie, fichiers,
  adresses sûres, thème, navigation, textes, ce que les cartes lisent de
  l'espace (`espace.js`), la carte posée sur le fond de l'espace
  (`carte-espace.js`, `useCarteEspace`), le catalogue d'icônes des catégories (`icones.js`) et le
  montage dans l'ombre (`monter.js`).
- `src/lib/carte/` est le code des cartes commun à l'administration et à la
  carte publique (`carte-src` le lit sous `@admin/carte/`) : fonds
  (`fonds.js`), création d'une carte en français (`nouvelle.js`), gestes et
  couches (`outils.js`), repères dessinés (`pictos.js`), animations
  (`animer.js`), couches des projets (`projets.js`) et des signalements
  (`signalements.js`). Une carte de l'administration se dessine donc comme
  celle des habitants ; seul un projet à valider y est marqué (tracé pâli,
  point évidé).
- L'éditeur d'article (Toast UI, chargé par la page) est habillé du thème par
  un bloc de `src/style.css` posé hors couche : sa feuille n'est dans aucune
  couche, elle l'emporterait sur toute règle `@layer`.

## Écrans convertis

Toutes les pages de l'administration sont en Vue.
Chaque section garde ses adresses : un lien copié ou le retour du navigateur
rouvre la même page, et on passe d'une page à l'autre sans recharger l'écran.

**Carte** (section `contributions`, `src/ecrans/contributions/`) : les projets
de la carte publique et, en onglet pour les administrateurs, leurs catégories
(l'entrée Catégories du menu disparaît en Vue, son adresse mène à l'onglet).

| Adresse | Ce qui s'affiche |
|---|---|
| `/admin/contributions/` | les projets, en onglets par état avec leur nombre (Tous, À valider, Publiés), recherche, tri, catégories en pastilles comptées, pages ; la liste à côté de la carte de ses projets |
| `/admin/contributions/123/` | la page du projet 123 : image et tracé en tête, texte, article, documents ; étapes de la publication, contenu de la fiche, aperçu sur la carte |
| `/admin/contributions/nouveau/` | la création d'un projet |
| `/admin/contributions/modifier/123/` | la modification du projet 123 |
| `/admin/contributions/categories/` | les catégories (admins seulement) |

- La liste (`ListeProjets.vue`) tient à côté de la carte des projets de la
  page (`CarteProjets.vue`) : chaque tracé au style de sa catégorie, un
  repère à son icône, plein s'il est publié, évidé s'il attend sa
  validation. Survoler une ligne éclaire son projet sur la carte et
  inversement, cliquer un repère ouvre sa page. Sous 1 280 px, on bascule
  entre la liste et la carte. Les catégories sont des pastilles
  (`FiltreCategories.vue`) qui comptent les projets de l'onglet ouvert, et
  survoler l'image d'une ligne montre le projet tel qu'il paraît sur la
  carte publique. Les tracés sont lus une fois par session (`traces.js`).
- La page d'un projet (`PageProjet.vue`) montre ses étapes de publication
  (Stepper) et ce que contient sa fiche (`ContenuFiche.vue`, partagé avec le
  formulaire) : un élément manquant ouvre sa partie du formulaire
  (`/admin/contributions/modifier/123/#cw-sect-article`).
- Le formulaire (`FormulaireProjet.vue`) tient sur une page en cinq parties
  (`SectionFormulaire`) : le projet (nom, catégorie, description, lien),
  l'emplacement (`CarteTrace` : dessin sur le fond de carte de l'espace, qui
  suit le thème, ou fichier GeoJSON), l'image (`ChoixImage`), l'article
  (`EditeurArticle.vue`) et les documents (`DocumentsProjet.vue`). À côté, la
  publication, ce qui manque à la fiche, et l'aperçu du projet sur la carte
  (`ApercuCarte.vue`) mis à jour pendant la saisie. Rien ne part avant
  « Enregistrer » ; l'enregistrement (`enregistrement.js`) n'envoie que ce qui
  a changé, étape par étape, et après une panne, seul le reste repart.
- L'assistant de rédaction (`AssistantRedaction.vue`) appelle `/api/ai-generate`
  et ne remplace un texte qu'après confirmation.
- Les catégories (`CategoriesProjets.vue`, `FormulaireCategorie.vue`) : ordre
  de la carte au glisser (souris ou doigt) ou aux flèches du clavier, nombre
  de projets et part de chaque catégorie, icône, couleur, style des tracés et
  couches affichées. À côté, le panneau Carte de la carte publique tel que
  les habitants le verront dans cet ordre (`PanneauPublic.vue`).

**Signalement** (section `participer`, `src/ecrans/signalement/`) : la file des
signalements des habitants, que toute l'équipe traite, et pour les
administrateurs trois onglets de réglage. La section est fermée à qui n'est pas
de l'équipe : la file contient des données personnelles, la base restant la
vraie barrière.

| Adresse | Ce qui s'affiche |
|---|---|
| `/admin/participer/` | les quatre files en grandes cartes chiffrées (`SyntheseFiles.vue` : À traiter dit depuis quand le plus ancien attend, Clos combien sont résolus et en combien de temps, Tous les arrivées sur douze mois), la recherche, les catégories en pastilles qui filtrent (`FiltreCategories.vue`), puis la liste et la carte côte à côte (l'une ou l'autre sur téléphone), export tableur ; un signalement s'ouvre en panneau depuis sa ligne ou son point (`FicheSignalement.vue`, avec son parcours en quatre étapes, `ParcoursSignalement.vue`) |
| `/admin/participer/categories/` | ce que les habitants peuvent signaler, en cartes avec leur nombre de signalements et ceux à traiter |
| `/admin/participer/statuts/` | les mots, couleurs et courriels des statuts, rangés sur le parcours (arrivée, traitement, clôture) |
| `/admin/participer/config/` | les réglages du module (textes, alertes, pause des dépôts, garde-fous) |

- La carte et les chiffres lisent l'aperçu de tous les signalements de
  l'espace, sans texte ni photo (`getParticiperApercu`, par pages de 1 000
  jusqu'à 5 000), relu après chaque changement ; les calculs sont dans
  `apercu.js`. La carte (`CarteSignalements.vue`) groupe les points proches en
  pastilles dont l'anneau se partage entre les couleurs des catégories (des
  `Marker`, pas une couche de texte : elles ne dépendent pas des polices du
  fond). Survoler une ligne grossit son point ; un point cliqué relit le
  signalement complet (`getParticiperSignalement`).
- L'export (`export.js`) ne contient ni courriel ni empreinte de connexion, et
  chaque cellule passe par `SecurityUtils.csvCell`.
- Une lecture des réglages en échec ne montre pas de formulaire : enregistré,
  il écraserait les vrais réglages par ceux par défaut.

**Travaux** (`src/ecrans/travaux/`) : les chantiers que l'espace saisit pour sa
carte publique et, en onglet pour les administrateurs, les réglages du module.

| Adresse | Ce qui s'affiche |
|---|---|
| `/admin/travaux/` | les chantiers (Tous, À valider, Publiés, avec leur nombre), recherche, tri, pages ; un bandeau dit quand la carte publique ne les montre pas (module éteint ou absent : il mène à la page Modules) |
| `/admin/travaux/nouveau/` | la création d'un chantier |
| `/admin/travaux/123/` | la modification du chantier 123 |
| `/admin/travaux/config/` | les réglages propres au module : source des chantiers (saisis ici ou flux open data) et couches affichées avec eux |

Allumer, nommer, changer l'icône ou la place du module se fait seulement dans la
page Modules (super administrateurs) : les réglages Travaux ne le répètent pas.
Quand la carte lit un flux open data, la liste le lit comme elle (`flux.js`) :
un encadré présente le flux, son nombre de chantiers et leur carte
(`SourceFlux.vue`, ou ce qui l'empêche de se lire), puis ses chantiers se rangent
par avancement, déduit des dates comme sur la frise de la carte publique (En
cours, À venir, Terminés). Les chantiers saisis ici restent consultables dans un
dernier onglet, mais ne se créent ni ne se modifient plus.

**Utilisateurs** (`src/ecrans/utilisateurs/`) : onglets par rôle avec leur
nombre (et « Jamais connectés » tant qu'il en reste), recherche, invitation dans
une fenêtre (`InviterPersonne.vue`, rôle expliqué), renvoi d'une invitation
jamais ouverte et changement de rôle depuis la ligne (`LigneUtilisateur.vue`),
avec confirmation. Le rôle ne se propose pas là où la base le refuserait
(`equipe.js` : son propre compte, un compte qui a aussi d'autres espaces quand
on n'est pas super administrateur) : c'est le miroir de
`profiles_rights_guard`, la protection reste en base.

**Structure** (`src/ecrans/structure/`, `/admin/structure/`) : l'espace tel
que la carte publique le montre, sur une page : son nom, ses logos (clair et
sombre) et son icône d'onglet, sa couleur (avec son contraste sur blanc), la
vue et le fond de carte d'ouverture (`ChoixVue`), les boutons de la carte
(`BoutonsCarte.vue`, catalogue commun `ui_toggles`) et les espaces de son
sélecteur (`EspacesSelecteur.vue`). Une lecture en échec ne montre pas de
formulaire. Après un enregistrement, les cartes des écrans relisent la marque
(`oublierEspace`) et le cadre aussi (`adm:marque`).

**Villes** (`src/ecrans/villes/`, super administrateurs) :

| Adresse | Ce qui s'affiche |
|---|---|
| `/admin/villes/` | toutes les villes rangées par nom, recherche, pages ; administrer une ville, régler sa structure, la supprimer |
| `/admin/villes/nouvelle/` | la création d'une ville : nom, code (proposé d'après le nom) et vue d'ouverture ; la page Structure de la nouvelle ville s'ouvre ensuite |

**Modules** (`src/ecrans/modules/`, `/admin/modules/`, super
administrateurs) : les modules que la carte publique de l'espace propose, dans
l'ordre de ses boutons. On en allume ou éteint un, on change son nom, son
icône ou sa place, on en ajoute un (`AjoutModule.vue`, modèles de
`src/ecrans/modules/modeles.js`) ou on en supprime un. Chaque écriture
garde les réglages propres du module (`config`). Ajouter Signalement crée ses
statuts et catégories de départ.

**Référencement** (`src/ecrans/referencement/`, `/admin/referencement/`, super
administrateurs) : quels espaces sont proposés aux moteurs de recherche
(`city_branding.indexable`), en onglets Tous, Proposés, Retirés, avec
recherche, puis le journal des derniers changements (`city_indexing_log`). Les
calculs et les textes de confirmation viennent de
`src/ecrans/referencement/modele.js`, testé en pur JS
(`tests/unauth.referencement-modele.spec.js`) ; la base garde le
réglage et tient le journal.

**Diagnostic terrain** (`src/ecrans/diagnostic/`, administrateurs de
l'espace) : l'assistant qui répond aux questions sur le territoire de
l'espace, en texte, tableaux, graphiques et sur la carte. Doc complète :
`docs/diagnostic-terrain.md`.

| Adresse | Ce qui s'affiche |
|---|---|
| `/admin/diagnostic/` | une nouvelle question : l'accueil et la carte du territoire, la zone de question (une zone se trace sur la carte) |
| `/admin/diagnostic/conversations/{id}/` | une conversation de l'espace : chaque échange, ses étapes de recherche, sa réponse et sa carte ; la note PDF ou le rapport de zone s'emportent |
| `/admin/diagnostic/donnees/` | ce que lit l'assistant : les fichiers et le flux Waze de la collectivité (ajouter, allumer, renommer, retirer), les modules publiés de l'espace, les données suivies pour le territoire |
| `/admin/diagnostic/dossiers/{id}/` | un dossier de zone de l'ancien outil, en lecture seule, avec son PDF |

- L'écran ne parle qu'au relais `/api/diagnostic/*` (`api.js` :
  `relaisDiagnostic`). La conversation, la zone tracée et le territoire sont
  tenus par l'écran (`useConversation.js`, `useZone.js`, `useTerritoire.js`)
  et fournis à ses vues sous le nom `diagnostic` : passer aux données et
  revenir ne perd rien.
- Le routeur laisse l'écran suivre lui-même ses adresses
  (`router.suivreAdresse`) : un retour arrière dans la page rouvre la
  conversation d'avant sans redessiner la carte.
- Les questions posées (`HistoriqueQuestions.vue`) sont celles de tout
  l'espace, avec leur auteur, et les anciens dossiers de zone à la suite.
- Un fichier ajouté est lu dans le navigateur (`donnees/lib/depot.js` : GeoJSON,
  CSV, shapefile, archive zip ; exports reconnus dans `donnees/lib/recettes.js`),
  réglé dans `FormulaireFichier.vue` (`donnees/lib/couche.js`), compressé puis
  déposé dans le compartiment privé `diagnostic`.

## Essais

Chaque page a ses essais Playwright, sur une base simulée
(`tests/fixtures/administration-simulee.js` : un compte du rôle voulu, un
espace fictif, chaque écriture notée dans `window.__journal`, des pannes à la
demande) : `tests/unauth.administration.*.spec.js`, section 20 (20.1 le cadre,
puis une page par fichier). Aucun compte réel n'est nécessaire :

```bash
npx playwright test tests/unauth.administration. --no-deps
```

Une page qui change garde ses essais à jour ; un défaut corrigé y laisse le
sien. Les essais qui demandent un compte réel (`tests/admin.*.spec.js`,
`tests/invited.*.spec.js`) ne vérifient plus que ce que seule la vraie base
peut dire (règles d'écriture et de lecture, fichiers supprimés avec leur
projet, invitation).
