# Grands Projets - Carte interactive des projets urbains

## Commandes

```bash
npm run dev          # Netlify Dev → :3001 (site + fonctions serverless + edge functions)
npm run lint         # oxlint (pas d'ESLint) - 0 warning, 0 error exigé
npm test             # Playwright - suite complète (~5 min) - UNIQUEMENT si changement transversal
npx playwright test tests/unauth.administration.carte.spec.js  # cibler un fichier
npx playwright test --grep "20.2.4"                            # cibler un test
```

Build du site vitrine : `cd home-src && npm ci && npm run build` → output prérendu dans `/home/`, servi à la racine par `_redirects`.

Build des pages publiques en Vue (carte, fiches, villes, connexion, déconnexion, carte postale) : `cd carte-src && npm ci && npm run build` → `/carte-publique/` (non suivi par git, refait au déploiement, comme `admin/` l'est par `admin-src`). Sans ce build, `netlify dev` ne les sert pas.

## Architecture

| Zone | Stack |
|---|---|
| **Carte** (`carte-src/`, construite dans `/carte-publique/`, servie sous `/ville/{ville}/carte`, `/travaux`, `/participer`) | Vue 3 + Vite + vue-router, shadcn-vue (preset Luma, Tailwind 4, installé par sa CLI), motion-v pour les animations, MapLibre GL 5 utilisé directement. Une seule application pour la carte et les fiches (deux pages HTML : `index.html`, `fiche.html`). La ville et le module ouvert viennent du chemin, ce qu'on regarde (projet, chantier, signalement) de la requête (`?projet=`, `?chantier=`, `?signalement=`, `?signaler=1`). Les anciennes adresses (`/?city=`, `/besancon`, `/default`, `?cat=&project=`) sont redirigées (`_redirects`, edge `carte-legacy`) ou rouvertes par l'application |
| **Admin** (`/admin/`) | Vue 3 + Vite + vue-router, shadcn-vue + Tailwind 4 (`admin-src/`, une seule application construite dans `admin/`, non suivi par git), données par `admin-src/src/lib/donnees/` |
| **Fiche** (`/fiche/{ville}/{catégorie}/{projet}`) | La page `fiche.html` de `carte-src` (`src/pages/PageFiche.vue`), pré-rendue pour les robots par l'edge `fiche-ssr` |
| **Villes** (`/ville/`, `/ville/{ville}`) | La page `ville.html` de `carte-src` : `src/pages/PageVilles.vue` (toutes les villes rangées par région, recherche, carte de France) et `PageVille.vue` (les projets d'une ville en liste et sur sa carte, filtre de catégorie retenu dans `#c=`), pré-rendues pour les robots par l'edge `ville-hub` |
| **Connexion** (`/login/`, `/logout/`) | Les pages `connexion.html` et `deconnexion.html` de `carte-src` (`src/pages/PageConnexion.vue`, `PageDeconnexion.vue`, gestes de compte dans `src/lib/compte.js`). La connexion se tient sur la carte de fond (`components/compte/CarteSurvol.vue`) et, la session ouverte, vole jusqu'à la ville de la personne avant d'ouvrir sa carte |
| **Démonstration** (`/demo/`, écran du stand `?kiosk=1`) | La page `demo.html` de `carte-src` (`src/pages/PageDemo.vue`) : une commune tapée, sa carte construite en direct par `/api/demo-generate` sur une scène MapLibre (`src/lib/demo/scene.js`), récit traduit en gestes par `src/composables/demo/demo.js`, Inspira UI (`border-beam`, `flip-words`, `text-generate-effect`, `number-ticker`) - doc `docs/demo.md` |
| **Cartes des communes** (`/cartes/`, écran du stand `?kiosk=1`) | La page `cartes.html` de `carte-src` : `src/pages/PageCartes.vue` (la page du site : la France vue du ciel, la vitrine, toutes les communes) et `PageStand.vue` (l'écran du stand : scènes qui se relaient, saisie plein écran, cartes et génération ouvertes en couche, veille), ciel aérien IGN dans `src/components/cartes/CielAerien.vue`, catalogue assemblé par `netlify/lib/catalogue-cartes.mjs` (alias `@catalogue`), le même que pose l'edge `cartes` - doc `docs/cartes.md` |
| **Carte postale** (`/carte-postale/`) | La page `carte-postale.html` de `carte-src` (`src/pages/PageCartePostale.vue`, composants `components/carte-postale/`, calculs `lib/carte-postale/`), outil de salon : on cherche un lieu, la carte plonge dessus, on remonte le temps sur les fonds de l'IGN, puis on imprime une carte de 100 x 148 mm composée dans un canvas (1181 x 1748 px). Studio sombre quel que soit le thème. Les tuiles passent par le protocole `ign://` (`lib/carte-postale/tuiles.js`) : WMTS d'abord, WMS de la Géoplateforme quand un serveur WMTS refuse à tort. Essais `unauth.carte-postale.spec.js` |
| **Site vitrine** (`/home-src/`, sources dans `src/v2/` + vues partagées `src/views/`, build prérendu dans `/home/`, servi à la racine `/`) | Vue 3 + Vite + Tailwind, build séparé. Pages : accueil, `/carte` `/travaux` `/participer` `/chantiers` `/diagnostic` (modules), `/tarification`, `/ressources`, `/a-propos`, `/aide`, `/confidentialite`, `/alternative-*`, `/helios`, `/lien`, `/video` (écran de salon : un seul accueil, chaque icône ouvre l'outil lui-même sur tout l'écran sous une barre unique dont le retour remonte d'un cran, retour à la vidéo après une minute sans geste ; plein écran de la page tenu, rétabli au geste suivant après une sortie imposée, cadres en bac à sable sans plein écran ni nouvel onglet, chaque écran ouvert a son entrée d'historique `?ecran=` pour que le retour de l'appareil le referme sans quitter la page, et l'accueil garde une entrée à son adresse derrière lui ; nos pages y tournent avec `?salon=1`, sans en-tête ni retours propres, l'écran des communes en `/cartes/?kiosk=1&salon=1` piloté par `postMessage`, doc `docs/cartes.md`) et `/roue` (roue des lots du stand, moteur pur JS dans `src/v2/roue/`) (noindex, hors menu) |
| **Fonctions** (`/netlify/functions/`) | Node.js ESM `.mjs`, Netlify Functions v2 |
| **Edge Functions** (`/netlify/edge-functions/`) | SEO/SSR : `domain-redirect`, `carte-legacy` (anciennes adresses `/?city=`), `home-seo` (site), `carte-seo` (titre par ville et module de la carte), `fiche-ssr`, `ville-hub`, `cartes` - routes dans `netlify.toml [[edge_functions]]` - doc `docs/seo.md` |

## Patterns de code

### Carte et fiches (`carte-src/`)
- Vue 3 `<script setup>`. Une page HTML par écran, chacune avec son entrée dans `src/entrees/` : `index.html` et `fiche.html` (entrée `carte.js`, routeur `src/router.js` : `/ville/:ville/:module(carte|travaux|participer)` et `/fiche/:ville/:categorie/:projet`), `connexion.html` (servie sous `/login/`, `src/pages/PageConnexion.vue`), `deconnexion.html` (sous `/logout/`), `ville.html` (sous `/ville/` et `/ville/{ville}`, entrée `ville.js`), `lien-inconnu.html` (une adresse courte `/l/{code}` inconnue, servie en 404 par l'edge `lien-court`), `demo.html` (sous `/demo/`), `cartes.html` (sous `/cartes/`) et `carte-postale.html` (sous `/carte-postale/`, entrée `carte-postale.js`). Une nouvelle page s'inscrit dans `build.rollupOptions.input` de `vite.config.js` et dans `_redirects`. `npm run dev` dans `carte-src` sert l'application seule sur `:5173` ; pour les fonctions, les edge et les vraies adresses, construire puis passer par `netlify dev`
- Alias Vite (`vite.config.js`) : `@` → `src/`, `@admin` → `admin-src/src/lib` (ce que la carte partage avec l'administration), `@titres` → `netlify/lib/titres-pages.mjs` (titres et descriptions, les mêmes que ceux posés par `carte-seo` et `fiche-ssr`), `@projet-seo` → `netlify/lib/project-seo.mjs` (`isGeneratedSpace` : une carte d'essai bâtie sans la commune)
- Scripts classiques partagés, chargés en `defer` avant l'application par `index.html` et `fiche.html` (`ville.html` en prend une partie, avec des pages vues automatiques) : `security-utils.js`, le client Supabase, `auth.js` (session commune avec le site et l'administration, `window.__supabaseClient`), `markdownutils.js` (article d'un projet), `phaos-auth.js` (carte seule), `analytics.js` (`data-op-pageview="manual"`, les pages vues viennent du routeur) et `ga-init.js`. Toute lecture de la base passe par `src/lib/donnees/` (`client.js` reprend le client de `auth.js`, `memoire.js` fait chaque lecture une fois par visite et oublie celle qui a échoué)
- La carte : `useCarte()` (`src/composables/carte.js`) fournit `{ map, prete, survol }`. Le survol d'une couche passe par `useInteraction` (`composables/interaction.js`) : la vue dit ce que montre l'aperçu (`apercu(f)` : photo, catégorie, nom, résumé, état, ce que fait le clic) et `CarteFond` le pose avec `components/carte/ApercuSurvol.vue`, le seul aperçu des cartes de `carte-src` (la carte des villes s'en sert aussi). `map.value` n'existe qu'une fois MapLibre chargé : tout code qui touche la carte l'attend (`watch(map, ..., { immediate: true })` ou `map.value?.`), un formulaire ou un détail peut s'ouvrir avant elle par son adresse (essai 0.7.6)
- Un module est une vue de `src/vues/<clé>/` (`VueProjets`, `VueTravaux`, `VueParticiper`) : elle pose ses couches sur la carte (celles que l'administration dessine aussi sont dans `admin-src/src/lib/carte/` : `projets.js`, `signalements.js` ; celles de la carte seule dans le `couches.js` du dossier) et sa liste dans le panneau. Le registre est `VUES` dans `src/components/coque/EcranCarte.vue`. Un module que l'espace n'a pas ouvert mène au premier des siens, comme le fait `carte-seo`
- Ce que l'espace règle (`city_modules`, `city_branding` et ses `enabled_toggles`, `category_icons`, `layers`, `filter_items`, fonds `basemaps_v2`) est lu par `src/lib/donnees/espace.js` : aucun libellé, couleur ou icône de module n'est écrit dans le code. Les icônes de données passent par `IconeDonnee.vue` (`normalizeIconClass`), les couleurs par `SecurityUtils.safeColor`
- Les noms des modules sont Carte, Signalement et Travaux partout (la clé technique `participer` reste celle de la base et des adresses)
- Encart des espaces de démonstration et des cartes d'essai : `src/components/coque/EncartDemo.vue` (jamais dans un cadre, repli retenu dans `gp-invite-collapsed`, essais `unauth.encart.spec.js`)
- Toutes les cartes (carte publique, fiches, villes, administration) passent par MapLibre GL 5 directement ; ce qui les dessine (fonds, couches des projets et des signalements, pictos, animations, outils) est partagé sous `admin-src/src/lib/carte/`, que la carte lit par l'alias `@admin/carte/`. Une carte posée dans une page qui défile prend `GESTES_DANS_LA_PAGE` (deux doigts pour la déplacer). Ne jamais importer Leaflet

**Ajouter un module :**
1. Créer `carte-src/src/vues/<clé>/Vue<Clé>.vue` (sa liste, son détail dans la requête par `useChoix`, ses couches dans `couches.js`, ou dans `admin-src/src/lib/carte/` si l'administration les dessine aussi) et l'inscrire dans `VUES` de `EcranCarte.vue`
2. Ajouter la clé à `MODULES_CARTE` et ses titres à `metaCarte`, dans `netlify/lib/titres-pages.mjs` (le routeur, l'espace lu par la carte, `carte-seo`, `carte-legacy` et le plan du site prennent cette liste), puis aux réécritures de `_redirects` et à la route `carte-seo` de `netlify.toml`. Un module de l'administration seule (Diagnostic terrain) a sa ligne dans `city_modules` sans entrer dans cette liste : la carte ne lui donne pas d'onglet (essai 0.3.3)
3. Insérer une ligne dans `city_modules` pour chaque ville qui active ce module
4. Ajouter le template dans `MODULE_TEMPLATES` de `admin-src/src/ecrans/modules/modeles.js` (lu par la page Modules), puis reconstruire l'administration

### SSO Phaos (iframe Azure AD B2C)
Quand la carte tourne dans une iframe Phaos (`window.self !== window.top`), `modules/phaos-auth.js` attend le token Azure B2C envoyé par `postMessage` (origines strictement allowlistées dans `PHAOS_ORIGINS` - c'est le garde-fou de sécurité) et l'échange contre une session Supabase via `/api/auth/token`. La carte ne l'attend pas : elle s'affiche tout de suite et suit la session quand elle arrive. Hors iframe : aucun effet. Doc complète : `phaos-integration.md` à la racine.

### Admin (`admin-src/`)
- Dire « administration », jamais « console », dans l'interface comme dans les textes
- Une seule application Vite (`cd admin-src && npm ci && npm run build`, sortie minifiée dans `admin/`, non suivie par git, refaite au déploiement) : `index.html` charge les scripts partagés (`security-utils.js`, client Supabase, `auth.js`, `markdownutils.js`) puis `src/main.js`, qui ouvre la session (`src/lib/store.js`), choisit l'espace et monte `App.vue` (le cadre) avec le routeur `src/router.js` (vue-router, une route par section, sous-pages en routes nommées, une adresse inconnue mène à sa section ou à la Carte)
- Données : toute lecture et écriture passe par `src/lib/donnees/` (un fichier par domaine : `projets`, `espaces`, `modules`, `comptes`, `travaux`, `signalements`, `diagnostic` ; `client.js` pour le client de `auth.js`, l'espace validé et les dépôts), que les écrans lisent par `src/lib/api.js`. Une écriture refusée lève : jamais de message de réussite sur un refus de la base
- Écrans : sources dans `admin-src/` (Vue 3, shadcn-vue installé par sa CLI sur Tailwind 4, preset Luma : gris neutres, Geist, Hugeicons ; `cd admin-src && npm ci && npm run build`, build minifié dans `admin/`, refait au déploiement). Couleurs : agir à l'encre (jamais le vert, couleur de Chantiers), la couleur du module dans le menu et à côté du titre de sa page, celle de l'espace sur sa seule vignette, rouge, orange et vert pour de vrais états seulement (une file à traiter n'est pas une alerte), règle en tête de `admin-src/src/style.css`. Chaque écran est le composant de sa section (`src/ecrans/<section>/`), posé par le routeur ; il lit ses sous-pages dans `route.name` et ses messages et confirmations passent par `src/lib/messages.js` (`toast`, `confirm`), affichés par le cadre. Un formulaire non enregistré retient le départ (`useGardeDepart`, `src/lib/garde.js`). Un composant s'ajoute par `npx shadcn-vue@2.9.0 add` puis `npm run ui:corriger`, jamais recopié à la main. Pages : Carte (section `contributions` : liste, page d'un projet, formulaire avec assistant de rédaction, catégories en onglet `/admin/contributions/categories/`), Signalement (file, catégories, statuts et réglages en onglets), Travaux (chantiers saisis, ou ceux du flux open data avec leur carte, réglages propres au module en onglet ; allumer, nommer, ranger un module ne se fait que dans Modules), Utilisateurs, Structure, Villes, Modules (modèles de modules dans `admin-src/src/ecrans/modules/modeles.js`), Référencement (calculs et textes dans `admin-src/src/ecrans/referencement/modele.js`, testés en pur JS par `unauth.referencement-modele.spec.js` ; la base garde le réglage par trigger et tient le journal `city_indexing_log`, l'écran lit la vue `city_indexing_overview` - doc `docs/seo.md`) et Diagnostic terrain (ci-dessous). Le menu porte aussi Chantiers, montré à tous : un lien vers son application (`openprojets-chantiers.com/app/`) dans un nouvel onglet, pas une page (`lien` dans `admin-src/src/cadre/sections.js`). Icônes de l'interface en Hugeicons ; Font Awesome ne reste que pour les icônes qui sont des données de l'espace (catégories, boutons de la carte : catalogue `admin-src/src/lib/icones.js`). Le store (`admin-src/src/lib/store.js`) est réactif : un composant lit `store.city` ou `store.isAdmin` et suit l'espace sans s'abonner. Essais : `tests/unauth.administration.*.spec.js` (section 20, base simulée au niveau HTTP `tests/fixtures/administration-simulee.js` : le vrai client Supabase et la vraie couche `donnees/` tournent, chaque écriture reçue est notée ; sans compte réel avec `--no-deps`). Doc `admin-src/README.md`
- Diagnostic terrain (`admin-src/src/ecrans/diagnostic/`, doc `docs/diagnostic-terrain.md`) : un module de l'espace comme les autres (ligne `diagnostic` de `city_modules`, allumée dans Modules, modèle marqué `administration` : pas de bouton sur la carte publique, qui ne montre que les modules ayant une page, `MODULES_CARTE`) ; éteint, la page le dit en entier et le relais refuse l'espace. L'assistant qui répond aux administrateurs d'un espace sur leur territoire, en texte, tableaux, graphiques et sur la carte (MapLibre). Trois vues : les questions (`/admin/diagnostic/`, une conversation à `/admin/diagnostic/conversations/{id}/`, commune aux administrateurs de l'espace), les données que lit l'assistant (`/admin/diagnostic/donnees/` : fichiers et flux Waze de la collectivité, modules publiés de l'espace, données suivies pour le territoire) et les dossiers de zone de l'ancien outil, en lecture seule (`/admin/diagnostic/dossiers/{id}/`, l'ancienne adresse `/admin/diagnostic/{id}/` y mène). Une réponse s'emporte en note PDF ou en rapport de la zone. Le navigateur ne parle qu'au relais `netlify/functions/assistant-diagnostic.mjs` (`/api/diagnostic/*`), jamais au moteur. Un retour arrière qui reste dans la page ne la remonte pas (ses vues sont des routes nommées de la section, `adresses.js`) : la carte et la conversation restent. Chaque geste est mesuré dans PostHog par `lib/mesure.js` (événements `diagnostic_*`, catalogue dans `docs/analytics.md`), sans rien de ce qui est écrit ou déposé

### Site vitrine (`home-src/`)
- Vue 3 Composition API (`<script setup>`), Tailwind 4 sur la charte de la gamme (`charte/`), shadcn-vue installé par sa CLI (preset Luma, `components.json`, composants dans `src/components/ui/`, `npm run ui:corriger` après chaque ajout), icônes `lucide-vue-next`. Chrome à l'encre (`ink`, `paper`, `line`) et une couleur par module (`mod-carte`, `mod-travaux`, `mod-chantiers`, `mod-participer`, `mod-diagnostic`, chacune avec son `-soft`)
- Composants animés repris d'Inspira UI dans `src/components/inspira/` (réécrits en JavaScript, tableau des adaptations dans son `README.md`), bouton et accordéon de shadcn-vue (habillés par `Bouton` et `Accordeon`), onglets des modules par `reka-ui`
- Entrée `index.html` → `src/v2/main.js` ; routeur `src/v2/router.js` (base `/`, titres et descriptions de chaque page) ; vues propres dans `src/v2/views/`, vues partagées héritées (aide, alternatives, confidentialité, ressources) dans `src/views/`
- **Ne pas éditer `/home/`** - artefacts de build (prérendu)

#### Règles de développement Home

**Fichiers et build**
- Toujours éditer dans `home-src/src/` - jamais dans `/home/` (build artifact commité, servi à la racine par les réécritures de `_redirects` : `/` → `/home/index.html`, `/assets/*` → `/home/assets/*`, une règle par page prérendue, `/img/*` et `/audio/*` en repli)
- Builder après chaque série de changements : `cd home-src && npm run build`
- Serveur de dev local : `cd home-src && npm run dev` → `:5173` (Vite HMR, pas Netlify Dev)

**Composants et réutilisabilité**
- Avant d'écrire du markup, chercher ce qui existe : les classes de `src/style.css` (`.conteneur`, `.titre-hero`, `.titre-page`, `.titre-section`, `.titre-bloc`, `.titre-suite`, `.chapeau`, `.texte-intro`, `.texte`), `SiteHeader`, `SiteFooter`, `ContactBlock`, `DemoChoice`, `CaptureFonction`, `components/` (`Bouton`, `Accordeon`, `LecteurVideo`, `FondTrame`), `components/ui/` (shadcn-vue seul, écrit par sa CLI), `components/inspira/`, `LogoSvg`
- Toute logique UI répétée → extraire en composable dans `src/composables/` (existants : `useApparition` pour les apparitions sans masquer le prérendu, `useReducedMotion`, `useAudioPlayer`)
- Toute structure de données partagée entre vues → extraire dans `src/v2/data/` (ou `src/data/` pour les vues héritées)
- Les modules (noms, textes, captures, fonctions, démonstrations) n'existent qu'une fois, dans `src/v2/data/modules.js` : accueil, pages de modules, menu, tarification et flux produits le lisent. La navigation est dans `src/v2/data/nav.js` (`flatLinks`, `CONTACT_ANCRE`), jamais recopiée

**Couleurs et tokens**
- Utiliser exclusivement les jetons de la charte (`charte/charte.css`) et du site (`@theme` de `src/style.css`) : `text-ink`, `text-ink-soft`, `text-ink-muted`, `bg-paper`, `border-line`, `text-mod-*`, `bg-mod-*-soft`, `text-destructive`, `text-success`, etc.
- **Jamais** de couleur hexadécimale ou `rgba()` inline dans `style=` - si une couleur manque, l'ajouter à la charte (commune à la gamme) ou au `@theme` du site (propre au site)
- Les ombres sont dans le `@theme` du site (`shadow-card`, `shadow-pill`, `shadow-cadre`, `shadow-flottant`, `shadow-sombre`, `drop-shadow-telephone`) - ne pas les copier en inline

**Textes**
- Court et concret : on part du principe que le visiteur lit un tiers de la page. L'accueil reste bref et renvoie aux pages de modules pour le détail. Chaque phrase dit ce que voit l'habitant ou ce que fait l'agent, jamais une formule abstraite
- Chaque affirmation sur un produit se vérifie dans son code avant d'être écrite (nombre de situations, formats livrés, ce qui est public ou réservé)

**Flux produits (ChatGPT)**
- `/flux-produits.jsonl` et `/flux-produits.csv` sont écrits au build par `scripts/flux-produits.mjs` depuis `src/v2/data/flux-produits.mjs` : textes de `modules.js`, prix plancher de la grille (`tarification.mjs`, `tarification-chantiers.mjs`), schéma « Product feed » d'OpenAI. Un module ou un prix qui change suit au prochain build, rien ne se recopie à la main (test `unauth.flux-produits.spec.js`)

**Supabase**
- Toute requête Supabase passe par `src/lib/supabase.js` (instance unique) - ne jamais instancier `createClient` dans une vue

**URL et variables d'environnement**
- Les adresses hors du routeur (carte d'une ville, démo, cartes des communes) viennent de `src/data/siteUrls.js` (`spaceUrl(ville, module)`) - jamais recopiées dans un composant
- Chemins d'assets : toujours `` `${import.meta.env.BASE_URL}img/...` `` - jamais de chemin absolu hardcodé
- Toute nouvelle page indexable → quatre endroits : sa route dans `src/v2/router.js` (titre 60, description 160, canonical), `STATIC_ROUTES` de `scripts/prerender.mjs`, sa règle de réécriture dans `_redirects`, sa route `home-seo` dans `netlify.toml [[edge_functions]]` (+ `PAGES` de `home-seo.js`)
- Titre et description d'une page : définis **deux fois**, dans `src/v2/router.js` (rendu client + pré-rendu) et dans `netlify/edge-functions/home-seo.js` (données structurées) - les garder identiques

### Charte de la gamme - `charte/`
Source unique des réglages de style partagés par le site (`home-src`), l'administration (`admin-src`) et Chantiers (dépôt ozon) : police Geist (`polices.css` et ses deux fichiers woff2, servis sous `/charte/`), encre et gris (`ink`, `ink-soft`, `ink-muted`, `paper`, `line`), couleur de chaque module (`mod-carte`, `mod-travaux`, `mod-chantiers`, `mod-participer`, `mod-diagnostic`, ton doux `-soft` calculé), thème de shadcn (Luma, gris neutres, `primary` = encre), états (`destructive`, `warning`, `success`, `info`), échelle des arrondis, clair et sombre (classe `dark`). Une feuille Tailwind l'importe (`@import '../../charte/polices.css'` puis `charte.css`) ; une page sans build ne prend que la police (`<link rel="stylesheet" href="/charte/polices.css">`). Chantiers en garde une copie exacte (`src/charte.css`) que son test `npm run test:charte` compare à la source : une charte se change ici, puis `npm run charte:recopier` dans ozon. Ce qui n'appartient qu'à un produit (ombres du site, barre latérale de l'administration, vert de Chantiers en `module`) reste dans sa feuille. La carte, les fiches, les pages des villes et les pages de compte (`carte-src`) l'importent comme le site.

### Design system - `ds-bundle/` (généré)
`.design-sync/config.json` pilote un export **tokens-only** du design system vers `ds-bundle/` (sources de vérité : `charte/charte.css` + `home-src/src/style.css`). Ne jamais éditer `ds-bundle/` à la main - modifier les sources de tokens puis re-synchroniser.

### Fonctions Netlify (`netlify/functions/*.mjs`)
- CORS géré manuellement dans chaque fonction
- `ai-generate.mjs` : rédaction assistée d'une fiche projet (description ou article, recherche web facultative), relayée en flux - JWT Supabase (vérif via `/auth/v1/user`) + vérification serveur que le compte fait partie de l'équipe de la ville du projet (`isMemberOfVille` : ses administrateurs et ses contributeurs invités, un compte sans ville n'y a pas accès), champs reçus bornés (`readRequest`), chaque appel réservé puis réglé en base dans l'enveloppe du jour du compte pour cette ville (`lib/redaction-budget.mjs` : 1 $ par compte, par ville et par jour à l'heure de Paris, réservé et réglé par `lib/ai-budget.mjs` ; un appel dont le décompte n'arrive pas coûte toute sa réserve) - route `/api/ai-generate` - `OPENAI_API_KEY` injectée automatiquement par `netlify dev`
- `assistant-diagnostic.mjs` : relais de Diagnostic terrain (routes `/api/diagnostic/*`, liste en tête du fichier) entre l'administration et le moteur de l'assistant, un site à part (`ASSISTANT_URL`) qui reconnaît l'administration à une clé partagée (`CLE_ADMINISTRATION`, jamais envoyée au navigateur, `lib/assistant-moteur.mjs`). JWT + rôle admin de l'espace, chaque question réservée puis réglée en base dans l'enveloppe du jour de l'espace (`reserve_diagnostic_question` : 5 $ par espace et par jour à l'heure de Paris), réponse terminée gardée dans le compartiment privé `diagnostic`. Il relie aussi le flux Waze for Cities d'un espace (`POST /api/diagnostic/waze`, hôte waze.com obligatoire, convertisseur pur dans `lib/waze-feed.mjs`) et le relit pour le moteur. Décisions sans réseau dans `lib/assistant-diagnostic.mjs`
- `auth-token.mjs` : échange token Azure B2C → session Supabase (SSO Phaos), vérif JWKS - route `/api/auth/token`
- `lien-connexion.mjs` : envoie le lien de connexion demandé sur `/login/` (route `/api/lien-connexion`, logique pure dans `lib/lien-connexion.mjs`) : jeton fabriqué par `generate_link` sans envoi, message par Resend, même réservation que les formulaires publics. Le lien mène à `/login/?token_hash=&type=` du déploiement qui l'a envoyé (production, ou l'aperçu d'une PR : `domainesDeRetour`) et la session ne s'ouvre qu'au clic sur « Me connecter » (`verifyOtp`) : les antivirus de messagerie visitent les liens reçus et consommaient les liens à usage unique de Supabase (Grenoble, 17/11/2026). Les invitations (`invite-user`) suivent la même règle (`lienDeConnexion`) ; Supabase n'envoie plus aucun lien de connexion d'Open Projets
- `lien-court.mjs` : enregistre une adresse courte `openprojets.com/l/{code}` demandée par la page `/lien` (fabrique des liens marqués de l'équipe commerciale) - route `/api/lien-court`, clé de service, cible obligatoirement sur un de nos domaines, création plafonnée ; la résolution est l'edge `lien-court`, le calcul des marqueurs est dans `home-src/src/lib/utm.mjs` (partagé page et fonction), les supports dans `home-src/src/data/partages.js`
- `demo-relance-scheduled.mjs` : tâche planifiée (chaque heure) qui envoie la relance personnelle de Solal deux jours ouvrés après une démo, le matin, texte brut, une fois par adresse (`demo_leads.followup_status`) - doc `docs/demo.md`
- `contributions-geojson`, `travaux-geojson`, `sitemap`, `llms-txt` : GET publics (CORS seul, pas d'auth)
- `sitemap` et `llms-txt` partagent `lib/projects-index.mjs` : lecture **paginée** de `contribution_uploads` (PostgREST plafonne à 1 000 lignes par réponse, silencieusement), filtres et doublons identiques - toute lecture complète d'une table passe par `fetchAllRows`

### Edge Functions (`netlify/edge-functions/`)
- `domain-redirect` (toutes les routes), `carte-legacy` (`/` : redirige `?city=`, `?cat=&project=`, `?module=` vers `/ville/{ville}/{module}`), `home-seo` (JSON-LD et en-têtes des pages prérendues du site), `carte-seo` (`/ville/*/carte|travaux|participer` : titre, description, canonical, robots et JSON-LD par ville, page hors index si la ville est inconnue, 301 vers la carte si le module n'est pas activé), `fiche-ssr` (pré-rendu SEO de `/fiche/*/*/*`, 301 des anciennes adresses `/fiche/?cat=&project=`, canonical des doublons vers la page la plus ancienne), `lien-court` (`/l/{code}` : redirection 302 vers l'adresse marquée enregistrée dans `share_links`, les `utm_*` voyagent avec ; code inconnu = la page `lien-inconnu.html` de `carte-src`, en 404 hors index), `ville-hub` (`/ville/` et `/ville/{ville}` : titre, description, canonical, robots, JSON-LD et contenu pour les robots des pages des villes ; pour `/ville/`, les villes rangées par région en JSON `#vh-villes`, que l'application lit ; une ville sans projet en 200 hors index ; `/ville` mène à `/ville/` en 301), `cartes` (`/cartes/`)
- Routées via `[[edge_functions]]` dans `netlify.toml` - pas de détection automatique par chemin

### Mesure d'audience (`modules/analytics.js`)
Module PostHog **partagé par les 9 espaces**, chargé par une balise
`<script defer src="/modules/analytics.js" data-op-space="<espace>">`. Expose
`window.OPAnalytics` (`capture`, `pageview`, `identify`, `reset`, `setCity`,
`optOut`). Toujours appeler en optional chaining : un bloqueur de traceurs
peut empêcher le chargement, aucune fonctionnalité ne doit en dépendre.
- Clé projet et région : **une seule constante** en tête du module + le proxy
  inverse `/ph/*` de **`_redirects`** (pas `netlify.toml` : ses règles sont
  évaluées APRÈS celles de `_redirects`, dont le catch-all `/*` absorberait tout).
- SPA (admin, site vitrine) : `data-op-pageview="manual"`, les pages vues sont émises
  par le routeur. Le site injecte sa balise via le plugin `sharedAnalytics` de
  `home-src/vite.config.js` (sinon Vite chercherait le module dans `home-src/`).
- Se désactive tout seul sous `navigator.webdriver` : la suite Playwright et le
  prérendu du home n'émettent jamais rien (couvert par `tests/unauth.analytics.spec.js`).
- Refus visiteur : `/confidentialite` ou `?tracking=off` sur n'importe quelle URL.
- L'écran de l'administration et de la connexion n'est pas enregistré (`data-op-replay="off"` sur leur balise, test 15.2.4) : un nouvel écran qui affiche des comptes ou des signalements derrière une connexion le porte aussi. La mesure d'audience y reste.
- Doc complète : `docs/analytics.md`. GA4 reste en place en parallèle.

## Supabase
- Client instancié une seule fois sur `win.__supabaseClient` par `auth.js`, repris par `admin-src/src/lib/donnees/client.js` (administration) et par `carte-src/src/lib/donnees/client.js` (carte et fiches)
- **Couches par ville** : table `layers` (`name`, `url`, `style` jsonb, `is_default`, `icon`). Un tracé portant `properties._color` est colorié par la donnée (expression MapLibre native, `carte-src/src/lib/carte/couches-donnees.js`) - JAMAIS de table de correspondance de couleurs par ville. C'est le contrat des couches `transports` générées depuis OpenStreetMap par `netlify/functions/lib/transit-osm.mjs` (transport lourd uniquement : métro/tram/funiculaire, une entité par ligne, couleur officielle, opacité 0.55, affichée par défaut) ; une catégorie `category_icons` avec `layers_to_display` en fait un filtre activable dans le panneau carte (une catégorie peut exister par ses seules couches, sans fiche)
- Administration : `admin-src/src/lib/donnees/`. Carte et fiches : `carte-src/src/lib/donnees/`
- **Fonctions Supabase** (`supabase/functions/`, sources suivies par git, déployées à la main sur Supabase) : `clever-endpoint` (demande de démo → équipe) et `invite-user` (invitation depuis l'administration, logique pure dans `inviter.mjs` testée par `unauth.invitation.spec.js`). Tout e-mail du produit (connexion, invitation, démo, estimation, Signalement) est mis en page par le gabarit commun `supabase/functions/_shared/courriel.mjs` (couleurs de la charte recopiées en hexadécimal et tenues par `unauth.courriel.spec.js`, encre pour agir, couleur du module en étiquette, Geist puis police système, clair et sombre) : un message ne compose que son contenu. Chantiers (dépôt ozon) en garde une copie exacte, tenue par son `npm run test:charte` : le gabarit se change ici (`PRODUITS` y donne à chaque produit son site et sa phrase de pied, `expediteur` met une collectivité en tête), puis `npm run charte:recopier` dans ozon. Règle : un envoi d'e-mail qui échoue répond en erreur, jamais 200 (le 3/11/2026, `invite-user` répondait 200 sans avoir rien envoyé). Les liens d'invitation sont fabriqués par `generateLink` et envoyés par Resend : les inscriptions libres du projet sont fermées, un lien demandé par `/otp` pour un compte non confirmé est refusé. La page Utilisateurs de l'administration signale « Jamais connecté » (RPC `profils_etat_acces`) et propose « Renvoyer l'invitation »
- **City-scoping** : la carte et la fiche prennent la ville dans le chemin et la valident (`estCodeVille`) ; l'administration prend l'espace choisi (`store.city`, parmi ceux du profil) et le valide avant chaque requête (`espace()` de `donnees/client.js`, `SecurityUtils.isValidCityCode`)
- **Géographie d'un espace** : `city_branding.insee` porte le code INSEE de la commune (posé à la création par `demo-generate`), croisé avec la table de référence `fr_departements` (code, nom, région, découpage officiel) pour ranger les villes par région sur `/ville/`
- **Indexation par espace** : `city_branding.indexable` ne se change que par un super administrateur (`is_global_admin()`, trigger `city_indexing_guard`), chaque changement est journalisé par la base (`city_indexing_log`) ; un admin ne modifie que les villes de son profil (plus de règle « tout admin, toute ville »)
- Clé anon hardcodée (RLS protège les données)

## CSS

### Carte et fiches (`carte-src/src/style.css`)
- Tailwind 4 et la charte de la gamme importée telle quelle (`charte/polices.css` puis `charte/charte.css` : Geist, encre et gris, couleurs des modules `mod-*`, thème Luma, variante sombre). La page porte `.op-racine`, son thème dans `data-theme` (`light` ou `dark`, que lit aussi la page de l'administration) et la classe `dark` pour la charte (`theme-init.js` pose les deux avant le premier rendu, `composables/theme.js` les suit)
- Même règle de couleurs que l'administration, écrite en tête du fichier : agir à l'encre, la couleur d'un module pour dire où l'on est, celle de l'espace sur sa seule vignette, rouge, orange et vert pour de vrais états ; la couleur d'une catégorie, d'un statut ou d'un tracé est une donnée de l'espace et ne colore que ce qu'elle désigne
- Ce qui flotte sur la carte est en verre : l'utilitaire `verre` (fond `--verre`, flou, filet, `shadow-flottant`), jamais recopié à la main
- Les animations passent par motion-v (`Motion`, `AnimatePresence`) et s'effacent sous `prefers-reduced-motion` (`useSansAnimation`)
- Un composant shadcn-vue s'ajoute par `npx shadcn-vue@2.9.0 add` dans `carte-src`, puis `npm run ui:corriger`, jamais recopié à la main

### Vérification du design (Impeccable)
Après avoir créé ou remanié un écran, une page, un composant ou une feuille de style, passer le détecteur sur les fichiers touchés **avant de committer** :

```bash
.claude/skills/impeccable/scripts/impeccable detect <fichiers ou dossiers modifiés>
```

Ne jamais scanner le dépôt entier dans ce cadre : le passif est connu (252 remarques au 13/09/2026, dont 113 pour le rebond et 33 pour les polices) et il se traite comme un chantier séparé.

Les remarques se lisent et se prennent au sérieux, elles ne se survolent pas. Trois cas :
- **Défaut réel** (contraste sous 4,5:1, texte fonctionnel sous 11 px, `<img>` sans source, transition sur `width` / `height`, image enterrée sous un voile) : on corrige avant de committer.
- **Choix maison déjà tranché** : il doit être enregistré dans `.impeccable/config.json` (`impeccable ignores add-value <regle> <valeur> --reason "..."`, fichier suivi par git). Si une remarque déjà arbitrée revient, c'est l'enregistrement qui manque, pas la décision.
- **Désaccord de goût sur du neuf** : poser la question à Solal en une phrase, ne pas trancher seul et ne pas ignorer en silence.

**Le texte compte autant que le style.** Dès qu'un écran reçoit du texte, écrit ou modifié (titre, bouton, libellé de champ, message d'erreur, état vide, texte d'aide), passer la page à `/impeccable clarify <adresse ou fichier>` avant de committer. La commande vit dans la conversation, pas dans le terminal : si la compétence n'est pas chargée dans la session, appliquer la méthode à la main, elle est écrite dans `.claude/skills/impeccable/reference/clarify.md`. Ce qu'elle cherche : un bouton qui annonce autre chose que ce qui va se passer, un lien qui ne se comprend pas hors de sa phrase, deux libellés différents pour la même chose sur la même page, un champ dont l'étiquette n'est qu'un texte d'invite qui disparaît à la frappe, un état vide ou une erreur qui ne dit pas quoi faire ensuite. Les règles d'écriture de Solal (phrases entières, pas de fragments, pas de tirets longs) priment sur les préférences de l'outil.

L'outil est installé par poste : `.claude/` n'est pas suivi par git. S'il manque, `npx impeccable install` (Node 20 suffit malgré l'avertissement, le moteur est un binaire natif) ; en attendant, le travail n'est pas bloqué.

## Sécurité
- Une table qui reçoit des données personnelles (`contact_requests`, `demo_leads`) n'a **jamais** de politique de lecture publique : le dépôt est ouvert, la lecture est réservée. Conséquence pour le code : une insertion faite avec la clé anonyme ne demande pas la ligne en retour (pas de `.select()` après `.insert()`, pas de `Prefer: return=representation`), sinon PostgREST exige le droit de lecture et l'écriture échoue en entier.
- **Droits des comptes** (`profiles.role`, `profiles.ville`) : jamais écrits depuis le navigateur. L'administration change un rôle par la fonction de base `set_profile_role()` ; la règle « qui peut changer les droits de qui » n'est écrite que dans la garde `profiles_rights_guard` (personne ne change ses propres droits, un administrateur de ville ne change que le rôle d'un compte dont tous les espaces sont les siens, le reste relève du super administrateur), et chaque changement est noté dans `profiles_log`. Les fonctions serveur qui tiennent la clé de service (`invite-user`, SSO) écrivent sans passer par la garde. Toute retouche se rejoue sur une base locale : `supabase/tests/profils-droits.sql` (54 cas, mode d'emploi en tête du fichier), jamais sur le projet Supabase.
- **Lecture des comptes** : la base ne rend à chacun que les comptes qu'il a le droit de lire, par la règle unique `can_read_profile` (le sien, ceux qui partagent un espace pour un administrateur de ville, tous pour un super administrateur). Elle s'applique à la table `profiles`, à `get_profiles_with_email()` et à `profils_etat_acces()` : le navigateur ne décide plus de qui lit quoi, l'administration (`donnees/comptes.js`) ne garde que l'affichage de l'espace sélectionné. Essais sur base locale : `supabase/tests/profils-lecture.sql` (47 cas).
- **Stockage** : `storage.objects` n'a plus de règle générale de lecture, chaque compartiment n'a que les siennes. `travaux-geojson` est en lecture publique, `uploads` n'est servi que par ses adresses publiques : par l'API, un de ses fichiers ne se lit, ne se liste et ne se supprime que par qui a le droit de l'écrire (règle unique `can_write_upload` : les administrateurs de la ville quand le chemin la porte, `branding/<ville>/`, `demo/<espace>/`, `diagnostic/<ville>/` ; pour le fichier d'un projet, qui l'a déposé ou qui peut écrire le projet qui le désigne, `can_write_contribution` ; un fichier de projet que plus rien ne désigne relève de qui l'a déposé ou d'un super administrateur). Conséquence pour le code : les fichiers d'un projet se retirent avant sa ligne, comme le fait `deleteContribution`. `diagnostic` est réservé aux administrateurs de la ville du dossier (premier segment du chemin, `is_admin_for_ville`), `participer-photos` n'a aucune lecture par l'API (fonctions serveur, clé de service), `image` et `signatures` ne sont servis que par leur adresse publique, sans liste ni dépôt. Une adresse publique (`/object/public/`) ne traverse pas ces règles. Un nouveau compartiment privé vient avec sa propre règle de lecture, jamais avec une règle sans condition de compartiment. Les règles `op_chantier_*` appartiennent au dépôt de Chantiers : un de ses fichiers suit son dossier, appartenir à l'espace ne suffit pas à le lire. Une règle de `storage.objects` ne se renomme pas (la table appartient au service de stockage) : on crée, on modifie, on retire. Essais sur base locale : `supabase/tests/stockage-lecture.sql` (27 cas) et `supabase/tests/fichiers-par-projet.sql` (61 cas).
- **Écritures par ville** : ce qui appartient à une ville (`category_icons`, `city_modules`, `contribution_uploads`, sa ligne de `city_branding`, ses images `branding/<ville>/` dans le stockage) ne s'écrit que par ses administrateurs, par la règle unique `is_admin_for_ville(ville)`. Ce qui est commun à toutes les villes (`ui_toggles`), créer une ville et en supprimer une relèvent du super administrateur (`is_global_admin()`). Un dossier de concertation suit son projet (`contribution_id`) : l'écrit qui peut écrire ce projet, son auteur ou un administrateur de sa ville (`can_write_consultation_dossier`), et un dossier sans projet rattaché ne s'écrit que par un super administrateur. L'auteur d'un projet le modifie sans pouvoir le publier lui-même ni le déplacer dans une ville qui n'est pas la sienne. L'administration n'est que le miroir de ces règles : une page réservée aux super administrateurs le dit à qui l'ouvre par son adresse (`PageReservee` : pages Villes, Modules et Référencement). Une nouvelle table qui porte une colonne `ville` vient avec ces mêmes règles, jamais avec une règle qui ne regarde que le rôle. Essais sur base locale : `supabase/tests/ecritures-par-ville.sql` (87 cas).
- **Dépenses d'IA** : une fonction qui appelle un service payant vérifie le rôle et la ville du compte côté serveur, borne ce qu'elle reçoit, et réserve son coût maximal en base avant l'appel, puis règle le coût réel (clé de service). Le plafond est tenu par la base, jamais par le navigateur : par compte, par ville et par jour pour la rédaction assistée (`ai-generate`, `reserve_diagnostic_ai` / `settle_diagnostic_ai`, qui portent le nom du premier outil qui s'en est servi), par espace et par jour pour l'assistant du Diagnostic terrain (`assistant-diagnostic`, `reserve_diagnostic_question` / `settle_diagnostic_question`, et `reserve_diagnostic_carte` pour la carte d'une réponse). Sans suivi du budget, rien ne part vers le service. Essais sans appel réel : `tests/unauth.redaction-budget.spec.js` et `tests/unauth.diagnostic-base.spec.js` (base PGlite, service simulé).
- **Messages déclenchés par un formulaire public** (`/api/demo-lead`, `/api/tarif-lead`) : chaque demande est inscrite en base avant d'agir (`reserve_public_mail`, clé de service, `lib/public-mail.mjs`), et la base dit quoi en faire selon trois plafonds sur vingt-quatre heures glissantes (`LIMITS` en tête de chaque fonction) : le message part ; ou la demande est gardée sans message (l'adresse ou le formulaire entier a reçu son compte de messages), et l'écran ne promet alors aucun envoi ; ou elle est ignorée (l'origine a fait son compte de demandes, messages partis ou non). La base ne garde que des empreintes, trente jours. Base injoignable : le message part quand même, on ne perd pas une demande pour un compteur. Un nouveau formulaire public qui écrit à l'adresse saisie passe par la même réservation. Essais : `tests/unauth.envois-publics.spec.js` (base PGlite, service d'envoi simulé).
- **Fonctions de base à droits élevés** (`security definer`) : toujours `set search_path = ''` et chaque table nommée avec son schéma, pour que la réponse ne dépende jamais de la session qui appelle. Essais sur base locale : `supabase/tests/fonctions-chemin-fixe.sql` (41 cas).
- **Icônes et couleurs réglées par une collectivité** : la base ne garde qu'une valeur qui a la forme d'une classe d'icône ou d'une couleur (`is_icon_class`, `is_css_color`, une contrainte `*_presentation` sur `category_icons`, `city_modules`, `city_branding`, `participer_categories`, `participer_statuts`, `layers`, `city_travaux`, `filter_items`, `basemaps_v2`, `ui_toggles`), quel que soit le compte ou la fonction serveur qui l'envoie. Les pages gardent la même règle au moment d'écrire : `normalizeIconClass()` pour un attribut `class`, `SecurityUtils.safeColor()` pour un attribut `style`, jamais la valeur lue telle quelle. Une nouvelle colonne d'icône ou de couleur vient avec sa contrainte. Essais sur base locale : `supabase/tests/valeurs-de-presentation.sql` (78 cas).
- **Texte rédigé par un contributeur** (article d'un projet, rendu par `MarkdownUtils`) : il ne garde ni classe, ni attribut `data-*`, ni style, ni formulaire, et ses identifiants sont préfixés (`user-content-`). Un écran ne retrouve donc jamais un de ses propres éléments dans ce texte. Essais : `tests/unauth.security-utils.spec.js` (0.8.7).
- **Affichage dans un cadre** : l'administration et la connexion ne s'affichent que sur notre site et dans Phaos (`frame-ancestors` de `_headers` sur `/admin` et `/login`, origines https de `PHAOS_ORIGINS`, tenues identiques par le test 0.58.1). La carte, les fiches et les cartes des communes restent intégrables partout. Depuis la carte, un lien vers une page de compte passe par `SecurityUtils.openAccountPage()` : sur place sur notre site et dans Phaos, dans un nouvel onglet quand la carte est intégrée ailleurs. Essais : `tests/unauth.phaos-securite.spec.js` (0.58) et `tests/unauth.security-utils.spec.js` (0.8.9, 0.8.10).
- `SecurityUtils.escapeHtml()` pour toute injection DOM de contenu utilisateur
- `SecurityUtils.sanitizeUrl()` pour les liens externes (bloque `javascript:`, `data:text/html`)
- `SecurityUtils.ilikeAny()` pour tout filtre de recherche envoyé à la base par `.or()`, `SecurityUtils.csvCell()` pour toute cellule d'un export CSV : un texte saisi par quelqu'un d'autre n'y devient ni grammaire de filtre, ni formule de tableur (essais 0.8.11 à 0.8.13)
- Une fonction serveur ne télécharge l'adresse lue dans une ligne de la base que si elle désigne un fichier public de notre stockage (`isStoredFile` de `lib/geojson-aggregate.mjs`), et sa réponse publique ne recopie pas le texte d'une erreur de la base (essais `tests/unauth.geojson-agregat.spec.js`)
- Valider les codes ville : `/^[a-z0-9-]+$/i`
- Refresh token proactif toutes les 4 min, graceful degradation après 3 échecs
- SSO Phaos : ne jamais élargir `PHAOS_ORIGINS` sans validation - c'est l'unique barrière contre les postMessage forgés

## Conventions
- **Jamais de tirets longs** (U+2013, U+2014, U+2015) : nulle part (code, commentaires, UI, docs, commits). Tiret simple `-` uniquement.
- Code **anglais**, commentaires/logs **français** - Pas de TypeScript
- Icônes : Hugeicons dans l'interface de l'administration, de la carte et des fiches ; Font Awesome (`fas fa-*`) seulement pour les icônes qui sont des données de l'espace (catégories, modules) - Home : `lucide-vue-next`
- Données configurables → Supabase (jamais de mapping JS/CSS hardcodé)

### Titres et descriptions (ce que Google affiche)
Une seule grammaire pour toutes les pages publiques, vérifiée par `tests/unauth.seo-snippets.spec.js` (section 0.67) :
- Le `<title>` tient en **60 caractères**, un seul suffixe après la barre verticale : `| Open Projets` pour les pages du produit (site, cartes des villes, demo, index des villes), `| {Nom de la collectivité}` pour les fiches. `fitTitle(nom, suffixe)` de `netlify/edge-functions/_lib/seo.js` sacrifie le suffixe, jamais le nom.
- La `meta description` tient en **160 caractères** et se termine sur une phrase entière : `summarize(texte, 160)` s'arrête à la dernière ponctuation forte, et ne pose l'ellipse que s'il a fallu couper un mot. Jamais d'énumération d'étiquettes brutes de la base (les libellés de catégories sont saisis par la collectivité, accents compris ou non).
- Les nombres passent par `frNumber()` (espace fine insécable).
- Les titres et descriptions de la carte et des fiches sont écrits une seule fois, dans `netlify/lib/titres-pages.mjs` : `carte-seo` et `fiche-ssr` les posent pour les robots, l'application les relit par l'alias `@titres` en changeant de module ou de fiche. Les deux produisent donc le même titre.

## Tests - Règles

**Feature ajoutée = tests écrits. Bug fixé = test de non-régression.**

### Workflow
1. Implémenter la feature (ou corriger le bug)
2. Écrire les tests : une page de l'administration dans `tests/unauth.administration.*.spec.js` (base simulée, le rôle voulu) ; `tests/admin.*.spec.js` ou `invited.*.spec.js` seulement pour ce que seule la vraie base peut dire (règles d'écriture et de lecture, stockage) ; `unauth.*.spec.js` pour le public. **Bug fixé → test de non-régression obligatoire SI le bug est testable en E2E** (voir « Ce qui n'est PAS testable ») ; sinon, le signaler dans le message de commit et passer à l'étape suivante.
3. **Lancer uniquement le fichier spec concerné** - pas la suite complète à chaque itération :
   ```bash
   npx playwright test tests/unauth.administration.carte.spec.js --no-deps
   npx playwright test tests/unauth.administration.carte.spec.js --no-deps --grep "20.2.4"
   ```
4. Avant de pousser : **ne relancer que les tests impactés par le changement**. `npm test` (suite complète) uniquement si le changement est transversal (helpers partagés, auth, routeur, CSS global…). Un fix localisé dont le spec ciblé passe → pousser sans la suite complète. Si aucun spec ne couvre la zone modifiée, le lint suffit.
5. `npm run lint` - 0 warning, 0 error

### Structure des tests
- 1 fichier par section, numérotation `2.7.1`, `2.7.2`...
- Helpers des essais à compte réel : `waitForBoot(page, path = '/admin/')` - **dupliqué inline en tête de chaque spec** (pas de fichier helper partagé) : copier depuis un spec existant. Ceux de l'administration simulée viennent de sa base (`ouvrirAdministration`, `journal`, `messages`)
- Projets Playwright : `setup` → `admin` + `invited` → `admin-logout` ; `unauth` ne dépend que de `setup` (tourne en parallèle des autres)
- Messages de l'administration : ceux du cadre (`[data-sonner-toast]`, avec `data-type="success|error|warning"` ; `messages(page)` de la base simulée). La confirmation est `getByRole('alertdialog')`, le menu `getByRole('navigation', { name: 'Pages de l\'administration' })`
- Administration : `tests/unauth.administration.*.spec.js` tournent sur la base simulée `tests/fixtures/administration-simulee.js` (compte du rôle voulu, écritures notées dans `window.__journal`, pannes à la demande) ; aucun identifiant n'est nécessaire (`npx playwright test tests/unauth.administration. --no-deps`). Toute page de l'administration en Vue qui change met ses essais à jour

### Projets Playwright - ordre garanti
`admin.z-logout.spec.js` appelle `signOut()` qui révoque le token Supabase côté serveur (global scope). Ce fichier est isolé dans le projet `admin-logout` avec `dependencies: ['admin', 'invited']` - il tourne toujours EN DERNIER. Ne jamais le déplacer dans le projet `admin`.

### CSS et `[hidden]`
Si un composant utilise `element.hidden = true`, ajouter en CSS : `.mon-composant[hidden] { display: none; }`

### Transitions et `transitionend` en headless
`transitionend` ne se déclenche pas toujours en headless. Pour tout composant qui repose dessus pour `hidden = true`, ajouter un fallback :
```js
let done = false;
const hide = () => { if (!done && el) { done = true; el.hidden = true; } };
el.addEventListener('transitionend', hide, { once: true });
setTimeout(hide, 250); // fallback headless
```

### Ce qui n'est PAS testable en E2E actuellement
- **Villes - cycle réel créer puis supprimer** : nécessite un vrai super administrateur (non configuré). Les pages Villes et Référencement se parcourent sur la base simulée (`unauth.administration.villes`, `.referencement`) ; la vraie base refuse ces écritures à un administrateur de ville, et c'est ce que vérifient `admin.villes.spec.js` et `admin.referencement.spec.js`
- **Draw tools** : WebGL requis (MapLibre en headless)
- **Carte publique - ce que dessine MapLibre** : les essais de la carte (`unauth.carte`, `unauth.encart`, `unauth.adresses`) passent par l'interface (panneau, onglets, recherche, adresses, formulaire de signalement) et tournent avec le WebGL logiciel de `--use-angle=swiftshader` ; l'aspect des tracés et des pictos se vérifie à l'œil, captures à l'appui. Un signalement ne part jamais vers la vraie base : `simulerSignalement` de `unauth.carte.spec.js` répond à la place de `/api/participer/*`
- **Diagnostic terrain - carte et moteur réel** : la carte MapLibre demande WebGL, que le Chromium de Playwright ne donne qu'avec `--enable-unsafe-swiftshader --use-angle=swiftshader --use-gl=angle` ; une vraie question est payante et ne se pose qu'à la main. L'écran se parcourt sur la base simulée, le relais simulé par `page.route` (`unauth.administration.diagnostic.spec.js`), ses calculs et le relais en pur JS (`unauth.diagnostic-*.spec.js`), la migration sur PGlite (`unauth.diagnostic-base.spec.js`)
- **Démo salon - scène WebGL** : ce que dessine la scène (globe, plongée, volumes, arcs) se vérifie à l'œil avec le WebGL logiciel, captures à l'appui ; le parcours (accueil, génération simulée, fin, adresse, filets du stand, thème) se teste sans regarder la carte
- **Drag-drop reorder** : interactions Playwright DnD complexes
- **SSO Phaos** : l'échange de token Azure B2C réel (l'intégration iframe est testée avec token factice dans `unauth.phaos-iframe.spec.js`)

### Couverture - lacunes connues (compte réel : `ls tests/*.spec.js | wc -l`)
La suite couvre l'**admin**, la **carte publique** (`unauth.carte.spec.js` : démarrage, ville inconnue, onglets et adresses, projets, recherche, thème, commandes, signalement de bout en bout ; `unauth.encart.spec.js`, `unauth.adresses.spec.js`, `unauth.phaos-iframe.spec.js`), la **fiche** (`unauth.fiche.spec.js` : boot, canonical, og:url, JSON-LD), le **contrat des GeoJSON publics** (`unauth.feature-enrich.spec.js`) et la **mesure d'audience** (`unauth.analytics.spec.js` : chargement par espace, garde-fous, refus visiteur). Aucun test sur :

**Carte publique** : le module Travaux au-delà de son onglet (frise, détail d'un chantier), le menu de l'espace (changer de ville, de fond de carte), la géolocalisation réelle

**Home Vue SPA** : toutes les vues (`HomeView`, `HelpView`, `FeaturesView`, etc.) - aucun test E2E

**Admin** : sur la vraie base, les écrans eux-mêmes (ils sont parcourus sur la base simulée), le dépôt de fichiers dans le stockage, le comportement hors ligne, le renouvellement du jeton

**Edge Functions** : `home-seo`, `domain-redirect` - aucun test dédié (`fiche-ssr` et `ville-hub` sont couverts par `unauth.fiche` / `unauth.ville`, le sitemap par `unauth.sitemap`)

## Pièges courants
- Éditer `carte-src/**`, jamais `carte-publique/**` (build non suivi)
- L'administration et la carte chargent `auth.js` et `security-utils.js` via `<script>` → ces IIFE doivent rester fonctionnelles
- Éditer `admin-src/**`, jamais `admin/**` (build non suivi)
- Éditer `/home-src/**`, jamais `/home/**` (build) - idem `ds-bundle/**` (généré par design-sync)
- La racine `/` est le site vitrine (réécriture forcée vers `/home/index.html`) : la carte n'est joignable que sous `/ville/{ville}/{module}`. Dans les tests, ouvrir la carte sur `/ville/metropole-lyon/carte` (ou `/ville/test-e2e/carte`), jamais sur `/`
- Après connexion, `login/` envoie la personne sur la carte de sa première ville (`profiles.ville`), l'administrateur global dans `/admin/`
- Carte : `map.value` vaut `null` tant que MapLibre n'a pas chargé ; un écran ouvert par son adresse arrive souvent avant elle
- En iframe Phaos, la carte s'affiche sans attendre le SSO et suit la session quand elle arrive - en navigation directe, aucun effet

## Règle absolue - Pas de données métier dans le code
Labels, icônes, couleurs, URLs, ordres, activation → **table Supabase** (colonnes `label`, `icon`, `sort_order`, `active`). En cas de doute, demander avant de coder.
