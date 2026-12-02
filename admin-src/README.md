# L'administration en Vue (essai)

L'administration (`/admin/`) réécrite en Vue 3 sur le design system de
shadcn-vue (style « new-york », gris neutres) : ses composants de base vivent
dans `src/components/ui/` (bouton, champ, liste déroulante, menu, panneau
latéral, fenêtre, confirmation, tableau, onglets…), posés sur `reka-ui`, avec
Tailwind 3 et les icônes `lucide-vue-next`. Seuls le logo et la couleur de
chaque module viennent d'Open Projets (jetons de `src/style.css`, noms dans
`tailwind.config.js`). L'alias `@console` désigne `src/`.

- `npm ci && npm run build` construit le cadre dans `admin/vue/cadre.js`,
  chaque écran dans `admin/vue/<écran>.js` et leur feuille dans
  `admin/vue/style.css` (fait aussi par la commande de
  déploiement de `netlify.toml`, après le site).
- L'administration passe en Vue seulement sur demande : `?vue=1` dans
  l'adresse l'active pour ce navigateur, `?vue=0` revient aux anciens écrans
  (`admin/vue-ecrans.js`). Par défaut, rien ne change.
- Le cadre (`src/cadre/`) remplace alors le menu de l'ancienne administration :
  menu latéral (`MenuLateral.vue`, sections dans `sections.js`), choix de
  l'espace (`ChoixEspace.vue`), compte (`MenuCompte.vue`), barre et panneau
  sur téléphone. Il porte aussi les messages (`Messages.vue`, en haut de la
  page) et la fenêtre de confirmation (`Confirmation.vue`) de **toutes** les
  pages : `toast()` et `confirm()` de `admin/components/ui.js` lui passent la
  main dès qu'il est monté (`setCadreAffichage`). Les écrans pas encore
  convertis s'affichent tels quels à côté du menu.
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
- Briques communes : `src/components/ui/` (shadcn-vue), `src/components/`
  (en-tête de page, recherche, choix à segments, pagination, état vide,
  panneau latéral, interrupteur avec son libellé, zone de dépôt) et `src/lib/`
  (catégories, dates, géométrie, poids d'un fichier, adresses sûres, thème,
  navigation, textes).
- Les menus, listes et fenêtres s'ouvrent dans le portail de l'écran
  (`ConfigProvider` de `src/lib/monter.js`), donc dans son ombre. Étages : menu
  et barre 100, panneaux et fenêtres 270, listes et menus déroulants 280,
  confirmation 290, messages 300.

## Écrans convertis

**Utilisateurs** (`src/ecrans/UtilisateursEcran.vue`) : filtres par rôle avec
leur nombre (et « Jamais connectés » tant qu'il en reste), recherche,
invitation dans une fenêtre (rôle expliqué), renvoi d'une invitation jamais
ouverte, changement de rôle depuis la ligne avec confirmation. Le rôle ne se
propose pas là où la base le refuserait (son propre compte, un compte qui a
aussi d'autres espaces quand on n'est pas super administrateur) : c'est le
miroir de `profiles_rights_guard`, la protection reste en base.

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
