# Site vitrine (`home-src/`)

- Vue 3 + Vite + Tailwind, build séparé
- Pages : accueil, `/carte` `/travaux` `/participer` `/chantiers` `/diagnostic` (modules), `/tarification`, `/ressources`, `/a-propos`, `/aide`, `/confidentialite`, `/mentions-legales`, `/alternative-*`, `/helios`, `/lien`, `/video` (écran de salon : un seul accueil, chaque icône ouvre l'outil lui-même sur tout l'écran sous une barre unique dont le retour remonte d'un cran, retour à la vidéo après une minute sans geste ; plein écran de la page tenu, rétabli au geste suivant après une sortie imposée, cadres en bac à sable sans plein écran ni nouvel onglet, chaque écran ouvert a son entrée d'historique `?ecran=` pour que le retour de l'appareil le referme sans quitter la page, et l'accueil garde une entrée à son adresse derrière lui ; nos pages y tournent avec `?salon=1`, sans en-tête ni retours propres, l'écran des communes en `/cartes/?kiosk=1&salon=1` piloté par `postMessage`, doc `docs/cartes.md`, l'essai du Diagnostic en `/diagnostic/essai/?stand=1`, neuf pour chaque visiteur qui pose une question) et `/roue` (roue des lots du stand, moteur pur JS dans `src/roue/`) (noindex, hors menu)

## Patterns

- Vue 3 Composition API (`<script setup>`), Tailwind 4 sur la charte de la gamme (`charte/`), shadcn-vue (le jeu commun de `admin-src/src/components/ui/`, voir le `CLAUDE.md` de la racine), dates et nombres par l'alias `@admin` (`@admin/dates.js`, `@admin/nombres.js`, la règle de l'adresse e-mail et du téléphone d'un formulaire `@admin/coordonnees.js`, que ses fonctions serveur appliquent aussi, et la tablette du stand `@admin/tablette.js`, comme la carte ; un fichier `.mjs` que lit aussi une fonction serveur les importe par son chemin relatif), icônes Hugeicons par `Icone` (`@/components/Icone.vue`, le composant de l'administration, comme pour la carte). Chrome à l'encre (`ink`, `paper`, `line`) et une couleur par module (`mod-carte`, `mod-travaux`, `mod-chantiers`, `mod-participer`, `mod-diagnostic`, chacune avec son `-soft`)
- Composants animés repris d'Inspira UI dans `src/components/inspira/` (réécrits en JavaScript, tableau des adaptations dans son `README.md`), bouton et accordéon de shadcn-vue (habillés par `Bouton` et `Accordeon`), onglets des modules par `reka-ui`
- Entrée `index.html` → `src/main.js` ; routeur `src/router.js` (base `/`, titres et descriptions de chaque page) ; une vue par page dans `src/views/`, ses blocs dans `src/sections/` et `src/components/`
- **Ne pas éditer `/home/`** - artefacts de build (prérendu)

## Règles de développement

**Fichiers et build**
- Toujours éditer dans `home-src/src/` - jamais dans `/home/` (build non suivi par git, servi à la racine par les réécritures de `_redirects` : `/` → `/home/index.html`, `/assets/*` → `/home/assets/*`, une règle par page prérendue, `/img/*` et `/audio/*` en repli)
- Builder après chaque série de changements : `cd home-src && npm run build`
- Serveur de dev local : `cd home-src && npm run dev` → `:5173` (Vite HMR, pas Netlify Dev)

**Composants et réutilisabilité**
- Avant d'écrire du markup, chercher ce qui existe : les classes de `src/style.css` (`.conteneur`, `.titre-hero`, `.titre-page`, `.titre-section`, `.titre-bloc`, `.titre-suite`, `.chapeau`, `.texte-intro`, `.texte`), `SiteHeader`, `SiteFooter`, `ContactBlock`, `DemoChoice`, `CaptureFonction`, `components/` (`Bouton`, dont `sombre` et `clair` sur un fond d'encre et la taille `icone`, `Champ`, `Accordeon`, `LecteurVideo`, `FondTrame`), `@/components/ui/` (le jeu commun de shadcn-vue, dans `admin-src`), `components/inspira/`, `LogoSvg`
- Toute logique UI répétée → extraire en composable dans `src/composables/` (existants : `useApparition` pour les apparitions sans masquer le prérendu, `useReducedMotion`, `useAudioPlayer`)
- Toute structure de données partagée entre vues → extraire dans `src/data/`
- Les modules (noms, textes, captures, fonctions, démonstrations) n'existent qu'une fois, dans `src/data/modules.js` : accueil, pages de modules, menu, tarification et flux produits le lisent. La navigation est dans `src/data/nav.js` (`flatLinks`, `CONTACT_ANCRE`), jamais recopiée

**Couleurs et tokens**
- Utiliser exclusivement les jetons de la charte (`charte/charte.css`) et du site (`@theme` de `src/style.css`) : `text-ink`, `text-ink-soft`, `text-ink-muted`, `bg-paper`, `border-line`, `text-mod-*`, `bg-mod-*-soft`, `text-destructive`, `text-success`, etc.
- **Jamais** de couleur hexadécimale ou `rgba()` inline dans `style=` - si une couleur manque, l'ajouter à la charte (commune à la gamme) ou au `@theme` du site (propre au site)
- Les ombres sont dans le `@theme` du site (`shadow-card`, `shadow-pill`, `shadow-cadre`, `shadow-flottant`, `shadow-sombre`, `drop-shadow-telephone`) - ne pas les copier en inline

**Textes**
- Court et concret : on part du principe que le visiteur lit un tiers de la page. L'accueil reste bref et renvoie aux pages de modules pour le détail. Chaque phrase dit ce que voit l'habitant ou ce que fait l'agent, jamais une formule abstraite
- Chaque affirmation sur un produit se vérifie dans son code avant d'être écrite (nombre de situations, formats livrés, ce qui est public ou réservé)

**Flux produits (ChatGPT)**
- `/flux-produits.jsonl` et `/flux-produits.csv` sont écrits au build par `scripts/flux-produits.mjs` depuis `src/data/flux-produits.mjs` : textes de `modules.js`, prix plancher de la grille (`tarification.mjs`, `tarification-chantiers.mjs`), schéma « Product feed » d'OpenAI. Un module ou un prix qui change suit au prochain build, rien ne se recopie à la main (test `unauth.flux-produits.spec.js`)

**Supabase**
- Le site ne parle pas à Supabase : ses formulaires passent par les fonctions Netlify (`/api/contact-lead` pour une demande de démonstration, `/api/tarif-lead`, `/api/lien-court`), qui tiennent la clé de service

**URL et variables d'environnement**
- Les adresses hors du routeur (carte d'une ville, index des villes, démo, écran des communes du stand) viennent de `src/data/siteUrls.js` (`spaceUrl(ville, module)`) - jamais recopiées dans un composant
- Chemins d'assets : toujours `` `${import.meta.env.BASE_URL}img/...` `` - jamais de chemin absolu hardcodé
- Toute nouvelle page indexable → quatre endroits : sa route dans `src/router.js` (titre 60, description 160, canonical), `STATIC_ROUTES` de `scripts/prerender.mjs`, sa règle de réécriture dans `_redirects`, sa route `home-seo` dans `netlify.toml [[edge_functions]]` (+ `PAGES` de `home-seo.js`). Une page hors des moteurs (`noindex`) prend les trois premiers : sans sa ligne dans `STATIC_ROUTES` et `_redirects`, son adresse rend la page introuvable (404)
- Titre et description d'une page : définis **deux fois**, dans `src/router.js` (rendu client + pré-rendu) et dans `netlify/edge-functions/home-seo.js` (données structurées) - les garder identiques

## Pièges

- `modules/salon-sw.js` est le travailleur (service worker) de l'écran du stand : seule `/video` l'installe (`useGardeHorsLigne`), sur l'appareil qui l'ouvre, pour garder films, fichiers construits et écrans du stand ; il ne touche ni `/api/`, ni `/ph/`, ni un autre site, et les pages passent toujours par le réseau d'abord. Les essais ne l'installent pas (il passerait devant `page.route`), sauf avec `op-salon-sw-essai` dans le stockage local
