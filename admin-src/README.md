# Écrans de l'administration en Vue (essai)

Les écrans de l'administration (`/admin/`) réécrits en Vue 3 avec la
bibliothèque du site vitrine : les composants Inspira UI de
`home-src/src/components/inspira/`, le bouton et la trame de
`home-src/src/components/ui/`, les jetons de `home-src/tailwind.config.js`
(repris comme préréglage Tailwind), `reka-ui` pour les contrôles, icônes
`lucide-vue-next`. Rien n'est recopié : l'alias `@` désigne `home-src/src`,
l'alias `@console` ce dossier.

- `npm ci && npm run build` construit chaque écran dans `admin/vue/<écran>.js`
  et sa feuille dans `admin/vue/style.css` (fait aussi par la commande de
  déploiement de `netlify.toml`, après le site).
- L'administration charge un écran Vue seulement sur demande : `?vue=1` dans
  l'adresse l'active pour ce navigateur, `?vue=0` revient aux anciens écrans
  (`admin/vue-ecrans.js`). Par défaut, rien ne change.
- Chaque écran vit dans une ombre (shadow DOM, `src/lib/monter.js`) : la
  feuille de l'administration ne l'atteint pas et la sienne ne déborde pas. Il
  garde les identifiants et attributs de l'ancien écran, pour que les essais
  Playwright existants le trouvent.
- Un écran reçoit ce que l'administration partage (`monterEcranVue` de
  `admin/vue-ecrans.js`), injecté sous le nom `contexte` : `store`, `api`,
  `router`, `toast`, `confirm`, `formatDate`, `formatRelativeDate`,
  `parametres` (l'adresse demandée), `carte` (`createMiniMap`, `pickBasemap`,
  `parseCategoryStyles`) et `icones` (le catalogue Font Awesome de
  `admin/components/icon-picker.js`). Il n'appelle jamais la base lui-même et
  lit toujours le vrai résultat d'un appel : une écriture refusée par les
  règles de la base ne devient jamais un message de réussite.
- Briques communes : `src/ui/` (bouton, en-tête d'écran, tiroir, segments,
  interrupteur, recherche, pagination, état vide, classes des champs) et
  `src/lib/` (catégories, dates, géométrie, poids d'un fichier, adresses sûres,
  thème, navigation).

## Écrans convertis

**Utilisateurs** (`src/ecrans/UtilisateursEcran.vue`).

**Contributions** (`src/ecrans/contributions/`), avec les catégories en onglet :
l'entrée Catégories du menu disparaît en Vue et son adresse mène à l'onglet.

| Adresse | Ce qui s'affiche |
|---|---|
| `/admin/contributions/` | la liste des projets : état, catégorie, recherche, tri, pages |
| `/admin/contributions/123/` | la liste, avec la fiche du projet 123 en panneau |
| `/admin/contributions/nouveau/` | la création d'un projet |
| `/admin/contributions/modifier/123/` | la modification du projet 123 |
| `/admin/contributions/categories/` | les catégories (admins seulement) |

- Le formulaire de projet (`FormulaireProjet.vue`) tient sur une page, comme
  l'ancien : nom, catégorie, description, lien, emplacement (`CarteTrace.vue` :
  dessin sur la carte ou fichier GeoJSON), image (`ImageCouverture.vue`),
  article (`EditeurArticle.vue`, Toast UI), documents (`DocumentsProjet.vue`) et
  publication. Rien ne part avant « Enregistrer » ; l'enregistrement
  (`enregistrement.js`) n'envoie que ce qui a changé, étape par étape, et après
  une panne, seul le reste repart.
- L'assistant de rédaction (`AssistantRedaction.vue`) appelle `/api/ai-generate`
  et ne remplace un texte qu'après confirmation.
- Les catégories (`CategoriesProjets.vue`, `FormulaireCategorie.vue`,
  `ChoixIcone.vue`) : ordre de la carte au glisser (souris ou doigt, la page
  défile au bord de l'écran) ou aux flèches du clavier, nombre de projets,
  icône, couleur, style des tracés et couches affichées.

Corrigé en passant, dans les anciens écrans aussi : renommer un projet
renomme ses dossiers de concertation (`renameConsultationDossiers`), sans quoi
la base refusait ensuite de les modifier ; une écriture de catégorie refusée
par la base (création, réglage, ordre, suppression) n'est plus annoncée comme
faite ; renommer une catégorie garde ses étiquettes (`available_tags`).

## Maquette (`/admin/apercu/`)

Une maquette de l'administration entière dans ce style, servie par
`admin/apercu/index.html` (`src/apercu/`) : contributions, fiche projet,
travaux, signalements et le vrai écran Utilisateurs, avec des données
fictives (`src/apercu/donnees.js`) et sans connexion à la base. `?theme=dark`
l'ouvre en sombre. Les photos sont des copies allégées de celles du site
(`admin/apercu/photos/`).
