# L'administration en Vue (essai)

L'administration (`/admin/`) réécrite en Vue 3, écran par écran, sur
**shadcn-vue** installé par sa CLI, avec **Tailwind 4** et le preset choisi pour
les deux produits d'Open Projets (`b2pjI13qd`) : style **Luma**, gris neutres,
thème émeraude, police **Geist**, icônes **Hugeicons**, menus sombres
translucides. Les effets de mouvement passent par `motion-v` (et Inspira UI
pour les rares effets prêts à l'emploi, comme le compteur de `ChiffreCle`).
Seuls le logo et la couleur de chaque module viennent d'Open Projets. `@`
désigne `src/`.

- `npm ci && npm run build` construit dans `admin/vue/` le cadre (`cadre.js`),
  chaque écran (`<écran>.js`), leurs morceaux communs, une seule feuille
  (`style.css`) et les deux jeux de Geist (latin et latin étendu). Le code est
  minifié. La commande de déploiement de `netlify.toml` le fait après le site.
- L'administration passe en Vue seulement sur demande : `?vue=1` dans
  l'adresse l'active pour ce navigateur, `?vue=0` revient aux anciens écrans
  (`admin/vue-ecrans.js`). Par défaut, rien ne change.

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
preset). Deux ajouts maison seulement, signalés dans leur fichier : la variante
`warning` d'`Alert` et la propriété `as` de `CardTitle`. Un composant qui ne
sert plus est retiré.

## Le cadre

Le cadre (`src/cadre/`) remplace le menu de l'ancienne administration : menu
latéral (`MenuLateral.vue`, pages dans `sections.js`), choix de l'espace
(`ChoixEspace.vue`), compte et thème (`MenuCompte.vue`), barre et panneau sur
téléphone. Il porte aussi les messages (Sonner) et la fenêtre de confirmation
(`Confirmation.vue`) de **toutes** les pages : `toast()` et `confirm()` de
`admin/components/ui.js` lui passent la main dès qu'il est monté
(`setCadreAffichage`). En Vue, l'administration garde l'émeraude du preset :
la couleur de la marque d'un espace ne la teinte pas.

## Les écrans et leur ombre

- Chaque écran vit dans une ombre (shadow DOM, `src/lib/monter.js`) : la
  feuille de l'administration ne l'atteint pas et la sienne ne déborde pas. Les
  feuilles des bibliothèques que la page charge (MapLibre, Toast UI, Font
  Awesome) y sont recopiées. Une ombre ignore les `@property` de Tailwind et
  les `@font-face` : `src/lib/regles-globales.js` les déclare une fois dans la
  page. Chaque écran garde les identifiants et attributs de l'ancien, pour que
  les essais Playwright existants le trouvent.
- Les menus, listes et fenêtres s'ouvrent dans le portail de l'écran
  (`ConfigProvider`), donc dans son ombre.
- Un écran reçoit ce que l'administration partage (`monterEcranVue` de
  `admin/vue-ecrans.js`), injecté sous le nom `contexte` : `store`, `api`,
  `router`, `toast`, `confirm`, `formatDate`, `formatRelativeDate`,
  `parametres` (l'adresse demandée), `carte` (`createMiniMap`, `pickBasemap`,
  `styleForBasemap`) et `icones` (le catalogue Font Awesome des catégories). Il
  n'appelle jamais la base lui-même et lit toujours le vrai résultat d'un
  appel : une écriture refusée par les règles de la base ne devient jamais un
  message de réussite.
- Briques communes : `src/components/ui/` (shadcn-vue), `src/components/`
  (en-tête de page `EnTete`, chiffre clé, recherche, choix à segments,
  pagination, état vide, panneau latéral, interrupteur avec son libellé, zone de
  dépôt, `Icone` pour Hugeicons) et `src/lib/` (catégories, dates, géométrie,
  fichiers, adresses sûres, thème, navigation, textes). Les formulaires sont
  faits des composants `Field` de shadcn-vue.
- L'éditeur d'article (Toast UI, chargé par la page) est habillé du thème par
  un bloc de `src/style.css` posé hors couche : sa feuille n'est dans aucune
  couche, elle l'emporterait sur toute règle `@layer`.

## Écrans convertis

**Contributions** (`src/ecrans/contributions/`), avec les catégories en onglet :
l'entrée Catégories du menu disparaît en Vue et son adresse mène à l'onglet.

| Adresse | Ce qui s'affiche |
|---|---|
| `/admin/contributions/` | les chiffres clés, la file des projets à valider, puis la liste (état, catégorie, recherche, tri, pages) |
| `/admin/contributions/123/` | la page du projet 123 : image, texte, tracé, article, documents, publication et aperçu sur la carte |
| `/admin/contributions/nouveau/` | la création d'un projet |
| `/admin/contributions/modifier/123/` | la modification du projet 123 |
| `/admin/contributions/categories/` | les catégories (admins seulement) |

- Le formulaire (`FormulaireProjet.vue`) tient sur une page en cinq parties
  (`SectionProjet.vue`) : le projet (nom, catégorie, description, lien),
  l'emplacement (`CarteTrace.vue` : dessin sur le fond de carte de l'espace,
  qui suit le thème, ou fichier GeoJSON), l'image (`ImageCouverture.vue`),
  l'article (`EditeurArticle.vue`) et les documents (`DocumentsProjet.vue`). À
  côté, la publication, ce qui manque à la fiche, et l'aperçu du projet sur la
  carte (`ApercuCarte.vue`) mis à jour pendant la saisie. Rien ne part avant
  « Enregistrer » ; l'enregistrement (`enregistrement.js`) n'envoie que ce qui
  a changé, étape par étape, et après une panne, seul le reste repart.
- L'assistant de rédaction (`AssistantRedaction.vue`) appelle `/api/ai-generate`
  et ne remplace un texte qu'après confirmation.
- Les catégories (`CategoriesProjets.vue`, `FormulaireCategorie.vue`,
  `ChoixIcone.vue`) : ordre de la carte au glisser (souris ou doigt) ou aux
  flèches du clavier, nombre de projets, icône, couleur, style des tracés et
  couches affichées.

**Utilisateurs** (`src/ecrans/utilisateurs/`) : chiffres de l'équipe,
filtres par rôle avec leur nombre (et « Jamais connectés » tant qu'il en
reste), recherche, invitation dans une fenêtre (`InviterPersonne.vue`, rôle
expliqué), renvoi d'une invitation jamais ouverte et changement de rôle depuis
la ligne (`LigneUtilisateur.vue`), avec confirmation. Le rôle ne se propose
pas là où la base le refuserait (`equipe.js` : son propre compte, un compte
qui a aussi d'autres espaces quand on n'est pas super administrateur) : c'est
le miroir de `profiles_rights_guard`, la protection reste en base.

## Les pages pas encore converties

Travaux, Signalement, Diagnostic, Structure, Villes, Modules et Référencement
s'affichent dans le cadre avec leur ancien code. `admin/admin-vue.css` leur
donne l'allure des nouveaux écrans en redonnant aux jetons `--adm-*` les
valeurs du preset (fonds unis, bords fins, rayons et ombres de Luma, émeraude,
Geist) ; les gris neutres sont posés dans `styles/00-colors.css`, sous
`html.adm-vue` seulement. Ce pont disparaît avec la dernière page convertie.
