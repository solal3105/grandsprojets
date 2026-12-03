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

## Architecture

| Zone | Stack |
|---|---|
| **Carte** (`/index.html` + `main.js` à la racine, servie sous `/ville/{ville}/carte`, `/travaux`, `/participer`) | Vanilla JS, modules IIFE sur `window`, pas de bundler. La ville et le module ouvert viennent du chemin (`CityManager.parseCityFromPath` / `parseModuleFromPath`), l'adresse suit le module ouvert (`NavPanel.openModule`). Les anciennes adresses (`/?city=`, `/besancon`, `/default`) sont redirigées (`_redirects`, edge `carte-legacy`) |
| **Admin** (`/admin/`) | Vue 3 + shadcn-vue + Tailwind 4 (`admin-src/`, construit dans `admin/vue/`), monté par des ES modules sans bundler (`admin/*.js`, routeur pushState custom) ; Diagnostic terrain seul reste en Vanilla JS |
| **Fiche** (`/fiche/`) | Vanilla JS, IIFE autonome (`fiche-v2.js`) |
| **Cartes des communes** (`/cartes/`) | Vanilla JS, module ES (`cartes.js` + `catalogue.js` partagé avec l'edge `cartes`), page site + écran de salon `?kiosk=1` - doc `cartes/README.md` |
| **Site vitrine** (`/home-src/`, sources dans `src/v2/` + vues partagées `src/views/`, build prérendu dans `/home/`, servi à la racine `/`) | Vue 3 + Vite + Tailwind, build séparé. Pages : accueil, `/carte` `/travaux` `/participer` `/chantiers` `/diagnostic` (modules), `/tarification`, `/ressources`, `/a-propos`, `/aide`, `/confidentialite`, `/alternative-*`, `/helios`, `/lien`, `/video` (écran de salon : un seul accueil, chaque icône ouvre l'outil lui-même sur tout l'écran sous une barre unique dont le retour remonte d'un cran, retour à la vidéo après une minute sans geste ; plein écran de la page tenu, rétabli au geste suivant après une sortie imposée, cadres en bac à sable sans plein écran ni nouvel onglet, chaque écran ouvert a son entrée d'historique `?ecran=` pour que le retour de l'appareil le referme sans quitter la page, et l'accueil garde une entrée à son adresse derrière lui ; nos pages y tournent avec `?salon=1`, sans en-tête ni retours propres, l'écran des communes en `/cartes/?kiosk=1&salon=1` piloté par `postMessage`, doc `cartes/README.md`) et `/roue` (roue des lots du stand, moteur pur JS dans `src/v2/roue/`) (noindex, hors menu) |
| **Fonctions** (`/netlify/functions/`) | Node.js ESM `.mjs`, Netlify Functions v2 |
| **Edge Functions** (`/netlify/edge-functions/`) | SEO/SSR : `domain-redirect`, `carte-legacy` (anciennes adresses `/?city=`), `home-seo` (site), `carte-seo` (titre par ville et module de la carte), `fiche-ssr`, `ville-hub`, `cartes` - routes dans `netlify.toml [[edge_functions]]` - doc `docs/seo.md` |

## Patterns de code

### Modules carte (`modules/*.js`)
- **IIFE sur `window`** : `window.Module = (() => { ... return {...}; })();`
- Communication inter-modules via `window` globals + optional chaining : `window.FilterManager?.syncUI?.()`
- **NE PAS** convertir en ES modules - l'ordre de chargement dans `index.html` en dépend
- `modules/ui/toggles.js` est la seule exception : `<script type="module">`
- `main.js` (à la racine du repo, pas dans `modules/`) orchestre l'init en phases **0→9**, avec sous-phases : 0a (SSO Phaos), 0b (health-check localStorage), 2.5 (branding), 5.5 (layers par défaut)

### `window.L` N'EST PAS Leaflet
`maplibre-compat.js` expose un shim `window.L` (API Leaflet → MapLibre GL JS en interne). Ne jamais importer Leaflet. Les couches GeoJSON passent par `datamodule.js` (`createGeoJsonLayer`) et `layerregistry.js`.

### SSO Phaos (iframe Azure AD B2C)
Quand la carte tourne dans une iframe Phaos (`window.self !== window.top`), `modules/phaos-auth.js` intercepte l'init : il attend le token Azure B2C envoyé par `postMessage` (origines strictement allowlistées dans `PHAOS_ORIGINS` - c'est le garde-fou de sécurité), l'échange contre une session Supabase via `/api/auth/token`, puis débloque `main.js` (Phase 0a). Hors iframe : aucun effet. Doc complète : `phaos-integration.md` à la racine.

### Admin (`admin/*.js`, `admin-src/`)
- Dire « administration », jamais « console », dans l'interface comme dans les textes
- `admin/` est servi tel quel, en ES modules (seul sous-projet à les utiliser côté navigateur) : `index.html` charge les bibliothèques et `app.js`, qui ouvre la session, monte le cadre puis l'écran de la section (`vue-ecrans.js`). Accède à `window.supabaseService` et `window.AuthModule` (chargés par le HTML parent) ; toute requête passe par `admin/api.js`
- État : `admin/store.js` (pub/sub simple) - Routeur : `admin/router.js` (une section inconnue mène à `/admin/contributions/`)
- Feuilles : `admin/admin.css` ne tient que la page autour du cadre (fond, police Geist, chargement, place à côté du menu) ; `styles/00-colors.css` pose les gris neutres sous `html.adm`
- Écrans : sources dans `admin-src/` (Vue 3, shadcn-vue installé par sa CLI sur Tailwind 4, preset Luma : gris neutres, Geist, Hugeicons ; `cd admin-src && npm ci && npm run build`, build minifié dans `admin/vue/`, refait au déploiement). Couleurs : agir à l'encre (jamais le vert, couleur de Chantiers), la couleur du module dans le menu et à côté du titre de sa page, celle de l'espace sur sa seule vignette, rouge, orange et vert pour de vrais états seulement (une file à traiter n'est pas une alerte), règle en tête de `admin-src/src/style.css`. Chaque écran est monté dans une ombre par `admin/vue-ecrans.js` et reçoit un `contexte` (`store`, `api`, `router`, `toast`, `confirm`, `formatDate`, `formatDateTime`). Un composant s'ajoute par `npx shadcn-vue@2.9.0 add` puis `npm run ui:corriger`, jamais recopié à la main. Le cadre (menu, espace, compte) affiche les messages et confirmations de toutes les pages, Diagnostic terrain compris (`setCadreAffichage` de `admin/components/ui.js`). Pages : Carte (section `contributions` : liste, page d'un projet, formulaire avec assistant de rédaction, catégories en onglet `/admin/contributions/categories/`), Signalement (file, catégories, statuts et réglages en onglets), Travaux (chantiers saisis, ou ceux du flux open data avec leur carte, réglages propres au module en onglet ; allumer, nommer, ranger un module ne se fait que dans Modules), Utilisateurs, Structure, Villes, Modules (modèles de modules dans `admin-src/src/ecrans/modules/modeles.js`) et Référencement (calculs et textes dans `admin-src/src/ecrans/referencement/modele.js`, testés en pur JS par `unauth.referencement-modele.spec.js` ; la base garde le réglage par trigger et tient le journal `city_indexing_log`, l'écran lit la vue `city_indexing_overview` - doc `docs/seo.md`). Le menu porte aussi Chantiers, montré à tous : un lien vers son application (`openprojets-chantiers.com/app/`) dans un nouvel onglet, pas une page (`lien` dans `admin-src/src/cadre/sections.js`). Icônes de l'interface en Hugeicons ; Font Awesome ne reste que pour les icônes qui sont des données de l'espace (catégories, boutons de la carte : catalogue `admin-src/src/lib/icones.js`). Le store est vu par Vue à travers `admin-src/src/lib/store.js` (posé par `monterEcran`) : un composant lit `store.city` ou `store.isAdmin` et suit l'espace sans s'abonner. Essais : `tests/unauth.administration.*.spec.js` (section 20, base simulée `tests/fixtures/administration-simulee.js`, sans compte réel avec `--no-deps`). Doc `admin-src/README.md`
- Diagnostic terrain, seule page restée en HTML en attendant l'assistant qui la remplace : `admin/sections/diagnostic.js` et `admin/sections/diagnostic/`, avec sa feuille `diagnostic/diagnostic.css` (réduite à ce qu'elle affiche, jetons `--adm-*` aux valeurs du preset, actions à l'encre, titre à la couleur du module) et `diagnostic/dossier/dossier.css`. Elle seule se sert encore du panneau latéral (`#adm-slide-panel`, `slidePanel`) et de l'échappement (`esc`) d'`admin/components/ui.js` : tout cela part avec elle
- Diagnostic terrain en détail (`admin/sections/diagnostic/` en modules ES - carte MapLibre plein écran, couches par ville dans `diagnostic_layers`, analyse IA de zone, rapports dans `diagnostic_reports` ; cleanup carte via `router.setBeforeNavigate`). **Ajouter des données** (`diagnostic/catalog.js`) : l'entrée unique est un **catalogue de sources** (`diagnostic/sources.js` : familles, modes `internal` / `auto` / `file` / `soon` / `advanced`, textes, tutoriels) - jamais de vocabulaire SIG sur le chemin principal, le wizard complet (`wizard.js`) ne sert que par « Un autre fichier » ou « Réglages avancés ». Sources automatiques : compteurs vélo (`sources/counters.js` : pages publiques Eco-Visio, réseau national 891 + observatoires du catalogue `sources/eco-visio-organismes.js` dont l'emprise touche le territoire, compteurs filtrés par les contours geo.api.gouv (`resolveContours`), chiffres de la liste publique : moyenne journalière, veille, total), accidents corporels BAAC (`sources/baac.js` : catalogue data.gouv puis les trois CSV annuels lus en flux depuis le navigateur, CORS ouvert, filtrés sur les codes INSEE du territoire, victimes et véhicules rattachés, une couche de référence colorée par gravité), Waze for Cities (`sources/waze.js` + fonction `source-waze.mjs`, route `/api/sources/waze`, relais JWT admin d'un flux partenaire dont l'hôte est vérifié, `lib/waze-feed.mjs` convertit alertes → points et ralentissements → lignes ; deux couches `url` rechargées à chaque ouverture, `loadLayerData` joint la session sur `/api/sources/*`), Baromètre vélo FUB (`sources/fub.js` + fonction `source-fub.mjs`, route `/api/sources/fub`, relais de la plateforme opendata.parlons-velo.fr : liste par code INSEE / EPCI puis archive en flux, JWT admin) et aménagements cyclables OpenStreetMap (`sources/osm.js`, Overpass depuis le navigateur). Le territoire (commune + EPCI + liste des communes) vient de geo.api.gouv.fr depuis le centre de la carte (`sources/territory.js`, cache `dg.territory`). Le **dossier de zone** (`diagnostic/dossier/`, doc `docs/diagnostic-dossiers.md`, analyse du 23/09/2026 dans `docs/diagnostic-analyse-2026-09-23.md`) remplace l'ancien rapport (`legacy-report.js`, lecture seule des versions historiques) : `report.js` crée le dossier (`dossier/model.js`, chiffres calculés par le code), l'enregistre et ouvre sa page `/admin/diagnostic/{id}/` (`dossier/page.js`, rendus web et A4 dans `dossier/view.js`). L'analyse (`dossier/analyze.js`, relais `netlify/functions/lib/diagnostic-dossier.mjs`) lit les textes par lots de 12 (gpt-5.4-mini), relit chaque lot, rapproche ensuite les constats de chaque couche lue en plusieurs lots (étape `synthesize`, textes d'origine joints ; un groupe oublié reste un constat), puis rédige la synthèse (gpt-5.4, raisonnement moyen) à partir des constats et des originaux. Chaque appel est réservé puis réglé en base (`reserve_diagnostic_ai` : plafond de 1 $ et d'appels par génération ; le panneau Analyse refuse d'avance une zone qui ne pourrait pas aller jusqu'à sa synthèse, `forecastAnalysis`). Les contacts et liens écrits dans les textes sont masqués avant l'envoi (`maskPersonalData`). Une réouverture reprend seulement une analyse interrompue ; après une panne, la reprise attend le clic de l'agent. L'analyse terminée complète la version enregistrée à l'ouverture (update en place). Les images de cartes d'un dossier sont rangées dans le compartiment privé `diagnostic` (`<ville>/figures/<empreinte>.jpg`, `dossier/figure-store.js`) : la version ne garde que leur emplacement, le dossier en mémoire garde ses data URL. Sous cinq accidents, ils sont listés, pas statistiqués. Les **fenêtres au clic** sont rendues par `diagnostic/popups.js` : une présentation par source du catalogue (signalement, projet, chantier, Baromètre, aménagement, accident, compteur, Strava, alertes et ralentissements Waze) sur une grammaire commune (`.dgp__*` : en-tête avec provenance, état, grands chiffres, pastilles, citation, pied), et une présentation générique pilotée par `popup.title_field` / `popup.fields` pour les couches décrites à la main. `#dg-mapwrap._dg` expose l'état aux essais pilotés. Le dock a trois onglets : Couches (deux sections, « Sources connectées » = couches venues du catalogue, « Mes fichiers » = couches décrites à la main, groupées par `group_label`), Carte (fond plan / satellite, fond sombre, relief, chaleur) et Analyse. L'ordre des couches se change au glisser-déposer dans le dock (poignée `.dg-row__grip`, `moveInList` + `reorderLayers` dans `layers.js`, `sort_order` réécrit, `syncLayerOrder` de `map.js` : la première de la liste est dessinée au-dessus). Une couche du catalogue porte sa provenance dans `popup.source` (+ `popup.dataset`) : c'est ce qui affiche « Déjà ajouté » et l'icône de source dans la liste. Le moteur d'import sans interface est `diagnostic/engine.js` (lecture d'un dépôt, recette, jointure, enregistrement). Les couches déposées sont **compressées en gzip** côté navigateur avant l'envoi (`uploadDiagnosticGeoJSON`, fichiers `.geojson.gz`, coordonnées arrondies à 6 décimales dans `admin/api.js`, refus au-delà de 45 Mo compressés) et décompressées au chargement par `loadLayerData` : le plafond par objet du stockage ne se rencontre plus. Import brut : on dépose **un fichier, plusieurs, un dossier ou une archive zip** (GeoJSON, CSV géolocalisé, shapefile `.shp/.dbf/.shx/.prj` avec son tableau, lien) - archives lues sans dépendance (`readZipEntries`, DecompressionStream), shapefile via `shpjs` chargé à la demande depuis cdnjs (reprojection incluse). Un **tableau CSV** qui accompagne la source est rattaché de lui-même si une colonne porte le même nom des deux côtés (lecture en flux, filtre colonne = valeur, colonnes reprises), sinon manuellement ; les champs conservés sont choisis à l'import. **Exports connus** : `diagnostic/recipes.js` (catalogue technique de signatures : Strava Metro pour l'instant) reconnaît un export à ses colonnes et applique d'office jointure, dernière année, colonnes, nature, style, chiffres de zone et contexte IA - ajouter un format = une entrée dans `RECIPES`. Chaque couche a une **nature** : `temoignages` (textes lus par l'IA, tous ceux de la zone) ou `reference` (comptages, mesures : affichées, chiffres de zone calculés côté client, transmis à l'IA comme contexte, jamais dans le plafond). Nature et métriques (`{field, agg}`) vivent dans le jsonb `popup` (`popup.kind`, `popup.metrics`), le style gradué dans `style` (`mode: 'graduated'`, `value_field`, paliers = quantiles calculés au chargement, jamais persistés) rendu en **carte de chaleur** : palette bleu → rouge (la même que la heatmap de densité), petites valeurs quasi transparentes, halo lumineux (`dg-<id>-glow`), et **fond de carte sombre** activé de lui-même quand une couche graduée est visible (`dg.darkBase`, interrupteur dans le dock) ; le fond se choisit entre **plan OpenStreetMap et satellite** (photographies aériennes IGN, Géoplateforme WMTS, `dg.basemap`, `setBasemap`), la figure du rapport suit le fond choisi

### Modules carte - architecture découplée

La carte publique utilise un **système de modules enregistrables** piloté par la table Supabase `city_modules`. Chaque ville définit ses modules actifs (carte, travaux, etc.) sans code spécifique dans le tronc commun.

| Couche | Rôle |
|---|---|
| **`city_modules`** (Supabase) | Source de vérité : `(ville, module_key, label, icon_class, sort_order, enabled, config)` |
| **`sidebar.js`** | Génère les boutons modules depuis `win._cityModules` |
| **`nav-panel.js`** | Contrôleur 3 niveaux (L1→L3) + registre `registerModule(key, renderer)` |
| **`modules/carte/carte-nav.js`** | Renderer carte : L2 = catégories, L3 = contenu catégorie |
| **`modules/travaux/travaux-nav.js`** | Renderer travaux : L2 = sections (timeline/admin/contrib), L3 = vue |
| **`modules/travaux/travaux-views.js`** | Builders partagés : `buildTimeline`, `buildFilters`, `buildAdmin`, `buildContributor`, `drawPanelHTML`, `bindListActions` |

**Ajouter un module :**
1. Créer `modules/<key>/<key>-nav.js` - IIFE exposant `win.<Key>Nav` avec `register()` qui appelle `NavPanel.registerModule(key, { renderL2, renderL3, clearLayers, onBack, onClose })`
2. Ajouter le `<script>` dans `index.html` après `nav-panel.js`
3. Appeler `win.<Key>Nav?.register()` dans `main.js` Phase 5
4. Insérer une ligne dans `city_modules` pour chaque ville qui active ce module
5. Ajouter le template dans `MODULE_TEMPLATES` de `admin-src/src/ecrans/modules/modeles.js` (lu par la page Modules), puis reconstruire l'administration

### Site vitrine (`home-src/`)
- Vue 3 Composition API (`<script setup>`), Tailwind 3.4, icônes `lucide-vue-next`. Chrome à l'encre (`ink`, `paper`, `line`) et une couleur par module (`mod-carte`, `mod-travaux`, `mod-chantiers`, `mod-participer`, `mod-diagnostic`, chacune avec son `-soft`)
- Composants animés repris d'Inspira UI dans `src/components/inspira/` (réécrits en JavaScript pour Tailwind 3, tableau des adaptations dans son `README.md`), accordéon et onglets par `reka-ui`
- Entrée `index.html` → `src/v2/main.js` ; routeur `src/v2/router.js` (base `/`, titres et descriptions de chaque page) ; vues propres dans `src/v2/views/`, vues partagées héritées (aide, alternatives, confidentialité, ressources) dans `src/views/`
- **Ne pas éditer `/home/`** - artefacts de build (prérendu)

#### Règles de développement Home

**Fichiers et build**
- Toujours éditer dans `home-src/src/` - jamais dans `/home/` (build artifact commité, servi à la racine par les réécritures de `_redirects` : `/` → `/home/index.html`, `/assets/*` → `/home/assets/*`, une règle par page prérendue, `/img/*` et `/audio/*` en repli)
- Builder après chaque série de changements : `cd home-src && npm run build`
- Serveur de dev local : `cd home-src && npm run dev` → `:5173` (Vite HMR, pas Netlify Dev)

**Composants et réutilisabilité**
- Avant d'écrire du markup, chercher ce qui existe : les classes de `src/style.css` (`.conteneur`, `.titre-hero`, `.titre-page`, `.titre-section`, `.titre-bloc`, `.titre-suite`, `.chapeau`, `.texte-intro`, `.texte`), `SiteHeader`, `SiteFooter`, `ContactBlock`, `DemoChoice`, `CaptureFonction`, `components/ui/` (`Bouton`, `Accordeon`, `LecteurVideo`, `FondTrame`), `components/inspira/`, `LogoSvg`
- Toute logique UI répétée → extraire en composable dans `src/composables/` (existants : `useApparition` pour les apparitions sans masquer le prérendu, `useReducedMotion`, `useAudioPlayer`)
- Toute structure de données partagée entre vues → extraire dans `src/v2/data/` (ou `src/data/` pour les vues héritées)
- Les modules (noms, textes, captures, fonctions, démonstrations) n'existent qu'une fois, dans `src/v2/data/modules.js` : accueil, pages de modules, menu, tarification et flux produits le lisent. La navigation est dans `src/v2/data/nav.js` (`flatLinks`, `CONTACT_ANCRE`), jamais recopiée

**Couleurs et tokens**
- Utiliser exclusivement les classes Tailwind définies dans `tailwind.config.js` : `text-ink`, `text-ink-soft`, `text-ink-muted`, `bg-paper`, `border-line`, `text-mod-*`, etc. (`gray-text`, `dark`, `primary` ne restent que dans les vues héritées et les écrans internes)
- **Jamais** de couleur hexadécimale ou `rgba()` inline dans `style=` - si une couleur manque dans le config, l'y ajouter
- Les ombres sont dans le config (`shadow-card`, `shadow-pill`, `shadow-cadre`, `shadow-flottant`, `shadow-sombre`, `drop-shadow-telephone`) - ne pas les copier en inline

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

### Design system - `ds-bundle/` (généré)
`.design-sync/config.json` pilote un export **tokens-only** du design system vers `ds-bundle/` (sources de vérité : `home-src/tailwind.config.js` + `home-src/src/style.css`). Ne jamais éditer `ds-bundle/` à la main - modifier les sources de tokens puis re-synchroniser.

### Fonctions Netlify (`netlify/functions/*.mjs`)
- CORS géré manuellement dans chaque fonction
- `ai-generate.mjs` : rédaction assistée d'une fiche projet (description ou article, recherche web facultative), relayée en flux - JWT Supabase (vérif via `/auth/v1/user`) + vérification serveur que le compte fait partie de l'équipe de la ville du projet (`isMemberOfVille` : ses administrateurs et ses contributeurs invités, un compte sans ville n'y a pas accès), champs reçus bornés (`readRequest`), chaque appel réservé puis réglé en base dans l'enveloppe du jour du compte pour cette ville (`lib/redaction-budget.mjs` : 1 $ par compte, par ville et par jour à l'heure de Paris, mêmes tables et mêmes fonctions de base que le diagnostic ; un appel dont le décompte n'arrive pas coûte toute sa réserve) - route `/api/ai-generate` - `OPENAI_API_KEY` injectée automatiquement par `netlify dev`
- `ai-diagnostic.mjs` : analyse IA du dossier de zone (Diagnostic terrain), une étape par appel (lecture, relecture, rapprochement, synthèse) dans `lib/diagnostic-dossier.mjs` - JWT + vérification serveur du rôle admin/ville, sorties JSON strictes, chaque appel réservé puis soldé dans le budget en base (1 $ et 160 appels par génération) - route `/api/ai-diagnostic` ; l'ancienne analyse en un seul appel (SSE, hors budget) est retirée depuis le 23/09/2026
- `auth-token.mjs` : échange token Azure B2C → session Supabase (SSO Phaos), vérif JWKS - route `/api/auth/token`
- `source-waze.mjs` : relais du flux Waze for Cities d'une collectivité (JWT + rôle admin, hôte waze.com obligatoire, `mode=check` ou `part=alerts|jams` en GeoJSON) - route `/api/sources/waze` ; convertisseur pur dans `lib/waze-feed.mjs`
- `source-fub.mjs` : relais de la plateforme open data de la FUB (Baromètre vélo) pour le diagnostic - JWT + rôle admin, `mode=list` (jeux par INSEE / EPCI) ou `mode=download&uid=` (archive zip relayée en flux, jeton public de la plateforme) - route `/api/sources/fub`
- `lien-connexion.mjs` : envoie le lien de connexion demandé sur `/login/` (route `/api/lien-connexion`, logique pure dans `lib/lien-connexion.mjs`) : jeton fabriqué par `generate_link` sans envoi, message par Resend, même réservation que les formulaires publics. Le lien mène à `/login/?token_hash=&type=` du déploiement qui l'a envoyé (production, ou l'aperçu d'une PR : `domainesDeRetour`) et la session ne s'ouvre qu'au clic sur « Me connecter » (`verifyOtp`) : les antivirus de messagerie visitent les liens reçus et consommaient les liens à usage unique de Supabase (Grenoble, 17/11/2026). Les invitations (`invite-user`) suivent la même règle (`lienDeConnexion`) ; Supabase n'envoie plus aucun lien de connexion d'Open Projets
- `lien-court.mjs` : enregistre une adresse courte `openprojets.com/l/{code}` demandée par la page `/lien` (fabrique des liens marqués de l'équipe commerciale) - route `/api/lien-court`, clé de service, cible obligatoirement sur un de nos domaines, création plafonnée ; la résolution est l'edge `lien-court`, le calcul des marqueurs est dans `home-src/src/lib/utm.mjs` (partagé page et fonction), les supports dans `home-src/src/data/partages.js`
- `demo-relance-scheduled.mjs` : tâche planifiée (chaque heure) qui envoie la relance personnelle de Solal deux jours ouvrés après une démo, le matin, texte brut, une fois par adresse (`demo_leads.followup_status`) - doc `demo/README.md`
- `contributions-geojson`, `travaux-geojson`, `sitemap`, `llms-txt` : GET publics (CORS seul, pas d'auth)
- `sitemap` et `llms-txt` partagent `lib/projects-index.mjs` : lecture **paginée** de `contribution_uploads` (PostgREST plafonne à 1 000 lignes par réponse, silencieusement), filtres et doublons identiques - toute lecture complète d'une table passe par `fetchAllRows`

### Edge Functions (`netlify/edge-functions/`)
- `domain-redirect` (toutes les routes), `carte-legacy` (`/` : redirige `?city=`, `?cat=&project=`, `?module=` vers `/ville/{ville}/{module}`), `home-seo` (JSON-LD et en-têtes des pages prérendues du site), `carte-seo` (`/ville/*/carte|travaux|participer` : titre, description, canonical, robots et JSON-LD par ville, page hors index si la ville est inconnue, 301 vers la carte si le module n'est pas activé), `fiche-ssr` (pré-rendu SEO de `/fiche/*/*/*`, 301 des anciennes adresses `/fiche/?cat=&project=`, canonical des doublons vers la page la plus ancienne), `lien-court` (`/l/{code}` : redirection 302 vers l'adresse marquée enregistrée dans `share_links`, les `utm_*` voyagent avec ; code inconnu = page 404 hors index), `ville-hub` (`/ville/` = index des villes rangé par région, carte de France en SVG par `_lib/france-map.js` ; `/ville/{ville}` = hub), `cartes` (`/cartes/`)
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
- Client instancié une seule fois sur `win.__supabaseClient` (partagé `auth.js` + `supabaseservice.js`)
- **Couches par ville** : table `layers` (`name`, `url`, `style` jsonb, `is_default`, `icon`). Un tracé portant `properties._color` est colorié par la donnée (expression MapLibre native du shim) - JAMAIS de table de correspondance de couleurs par ville. C'est le contrat des couches `transports` générées depuis OpenStreetMap par `netlify/functions/lib/transit-osm.mjs` (transport lourd uniquement : métro/tram/funiculaire, une entité par ligne, couleur officielle, opacité 0.55, affichée par défaut) ; une catégorie `category_icons` avec `layers_to_display` en fait un filtre activable dans le panneau carte (une catégorie peut exister par ses seules couches, sans fiche)
- `window.supabaseService` = couche données centralisée - toute requête passe par là
- **Fonctions Supabase** (`supabase/functions/`, sources suivies par git, déployées à la main sur Supabase) : `clever-endpoint` (demande de démo → équipe) et `invite-user` (invitation depuis l'administration, logique pure dans `inviter.mjs` testée par `unauth.invitation.spec.js`). Règle : un envoi d'e-mail qui échoue répond en erreur, jamais 200 (le 3/11/2026, `invite-user` répondait 200 sans avoir rien envoyé). Les liens d'invitation sont fabriqués par `generateLink` et envoyés par Resend : les inscriptions libres du projet sont fermées, un lien demandé par `/otp` pour un compte non confirmé est refusé. La page Utilisateurs de l'administration signale « Jamais connecté » (RPC `profils_etat_acces`) et propose « Renvoyer l'invitation »
- **City-scoping** : toujours `supabaseService.getActiveCity()` (fallback `metropole-lyon`)
- **Géographie d'un espace** : `city_branding.insee` porte le code INSEE de la commune (posé à la création par `demo-generate`), croisé avec la table de référence `fr_departements` (code, nom, région, découpage officiel) pour ranger les villes par région sur `/ville/`
- **Indexation par espace** : `city_branding.indexable` ne se change que par un super administrateur (`is_global_admin()`, trigger `city_indexing_guard`), chaque changement est journalisé par la base (`city_indexing_log`) ; un admin ne modifie que les villes de son profil (plus de règle « tout admin, toute ville »)
- Clé anon hardcodée (RLS protège les données) - cache TTL 10 min dans `datamodule.js` (override : 1 h pour `layer_travaux`)

## CSS

- Pas de build CSS pour la carte - chaque feuille est chargée par un `<link>` individuel dans `index.html`. **L'ordre réel = l'ordre des `<link>`** (`00-colors.css` toujours en premier). La numérotation `00-` → `14-` est indicative, pas exhaustive (fichiers non numérotés : `gp-*`, `hover-popup`, `demo-banner`). Nouvelle feuille → ajouter le `<link>` dans `index.html`.
- Nommage BEM-like : `dock-panel__header`, préfixe `gp-` pour les composants carte, états `.is-active / .is-visible` (du legacy `.active` / `.open` subsiste - tout nouveau code en `.is-*`)
- **Transitions : PAS de `*` global.** `01-base.css` applique `transition: all 0.3s ease-in-out` à une allowlist de sélecteurs (`a`, `button`, `input`, `[class*="btn"]`, `[class*="card"]`, …). Un nouvel élément animé doit y être ajouté ou définir sa propre transition. Les exemptions MapLibre (`.maplibregl-* { transition: none !important }`) sont en place - ne pas les casser.

### Couleurs - 3 couches (ne pas bypasser)
1. **Tokens** : `--color-primary #14AE5C`, `--color-danger #EF4444`, `--color-info #2563EB`, `--color-warning #F59E0B`, `--color-success #10B981` + `--gray-50`→`--gray-900` (`--primary` existe comme alias de `--color-primary`)
2. **Variantes alpha** : `--primary-alpha-12` (fond), `--primary-alpha-35` (bordure) - via `color-mix()`. `00-colors.css` ne contient **que les paliers réellement consommés** (audit code mort 2026-07) : un palier manquant s'ajoute au fichier, on n'invente pas un `var()` qui n'existe pas.
3. **Alias sémantiques** (à utiliser dans tout nouveau CSS) : `--text-primary/secondary/tertiary`, `--surface-base/raised/overlay`, `--border-light/medium`

**Pattern badge/pill** : `color: var(--primary); background: var(--primary-alpha-12); border: 1px solid var(--primary-alpha-35); border-radius: 999px;` (référence : `.etat-pill` dans `04-components.css`)

### Dark mode
Activé par `html[data-theme='dark']`. Le bloc dark de `00-colors.css` redéfinit l'échelle `--gray-*`, les alias sémantiques et les tokens d'état - **c'est le SEUL fichier autorisé à le faire**. Dans un CSS de composant, un bloc `[data-theme='dark']` ne touche que des tokens locaux de composant (`--dock-bg`, `--sb-bg`, …), jamais les alias sémantiques ni les tokens globaux.
- `box-shadow` : toujours `rgba(0,0,0,...)` hardcodé
- Hover dark : `color-mix(in srgb, var(--color-primary) 115%, white)` (s'éclaircit)

### Glassmorphism
Signature commune des panneaux : fond translucide clair + `backdrop-filter: blur(28-44px) saturate(160-180%)` + shimmer `inset 0 1.5px 0 rgba(255,255,255,0.95)` - **le shimmer est la signature visuelle, toujours présent**. Les panneaux existants portent leur fond dans un token de composant (`--dock-bg`, `--sb-bg`, `--nav-panel-bg`). Pour un NOUVEAU panneau : `background: color-mix(in srgb, var(--surface-base) 75%, transparent)` + `backdrop-filter: blur(16px) saturate(160%)` + le shimmer signature (référence : boutons flottants de `04-components.css`).

### Rayons / Spacing / Animations
- Panneaux `18-22px` (nav-panel 18, dock 20, sidebar 22), cards `16px`, boutons `11-14px`, pills `999px` - spacing multiples de 4px
- Durée standard : `0.3s ease-in-out` - rebond : `cubic-bezier(0.34, 1.56, 0.64, 1)` - entrée panneau : `cubic-bezier(0.16, 1, 0.3, 1)`
- Hover bouton flottant : `scale(1.08)` - bouton fermer : `scale(1.12) rotate(90deg)`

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
- **Lecture des comptes** : la base ne rend à chacun que les comptes qu'il a le droit de lire, par la règle unique `can_read_profile` (le sien, ceux qui partagent un espace pour un administrateur de ville, tous pour un super administrateur). Elle s'applique à la table `profiles`, à `get_profiles_with_email()` et à `profils_etat_acces()` : le navigateur ne décide plus de qui lit quoi, `admin/api.js` ne garde que l'affichage de l'espace sélectionné. Essais sur base locale : `supabase/tests/profils-lecture.sql` (47 cas).
- **Stockage** : `storage.objects` n'a plus de règle générale de lecture, chaque compartiment n'a que les siennes. `travaux-geojson` est en lecture publique, `uploads` n'est servi que par ses adresses publiques : par l'API, un de ses fichiers ne se lit, ne se liste et ne se supprime que par qui a le droit de l'écrire (règle unique `can_write_upload` : les administrateurs de la ville quand le chemin la porte, `branding/<ville>/`, `demo/<espace>/`, `diagnostic/<ville>/` ; pour le fichier d'un projet, qui l'a déposé ou qui peut écrire le projet qui le désigne, `can_write_contribution` ; un fichier de projet que plus rien ne désigne relève de qui l'a déposé ou d'un super administrateur). Conséquence pour le code : les fichiers d'un projet se retirent avant sa ligne, comme le fait `deleteContribution`. `diagnostic` est réservé aux administrateurs de la ville du dossier (premier segment du chemin, `is_admin_for_ville`), `participer-photos` n'a aucune lecture par l'API (fonctions serveur, clé de service), `image` et `signatures` ne sont servis que par leur adresse publique, sans liste ni dépôt. Une adresse publique (`/object/public/`) ne traverse pas ces règles. Un nouveau compartiment privé vient avec sa propre règle de lecture, jamais avec une règle sans condition de compartiment. Les règles `op_chantier_*` appartiennent au dépôt de Chantiers : un de ses fichiers suit son dossier, appartenir à l'espace ne suffit pas à le lire. Une règle de `storage.objects` ne se renomme pas (la table appartient au service de stockage) : on crée, on modifie, on retire. Essais sur base locale : `supabase/tests/stockage-lecture.sql` (27 cas) et `supabase/tests/fichiers-par-projet.sql` (61 cas).
- **Écritures par ville** : ce qui appartient à une ville (`category_icons`, `city_modules`, `contribution_uploads`, sa ligne de `city_branding`, ses images `branding/<ville>/` dans le stockage) ne s'écrit que par ses administrateurs, par la règle unique `is_admin_for_ville(ville)`. Ce qui est commun à toutes les villes (`ui_toggles`), créer une ville et en supprimer une relèvent du super administrateur (`is_global_admin()`). Un dossier de concertation suit son projet (`contribution_id`) : l'écrit qui peut écrire ce projet, son auteur ou un administrateur de sa ville (`can_write_consultation_dossier`), et un dossier sans projet rattaché ne s'écrit que par un super administrateur. L'auteur d'un projet le modifie sans pouvoir le publier lui-même ni le déplacer dans une ville qui n'est pas la sienne. L'administration n'est que le miroir de ces règles : une page réservée aux super administrateurs le dit à qui l'ouvre par son adresse (`PageReservee` : pages Villes, Modules et Référencement). Une nouvelle table qui porte une colonne `ville` vient avec ces mêmes règles, jamais avec une règle qui ne regarde que le rôle. Essais sur base locale : `supabase/tests/ecritures-par-ville.sql` (87 cas).
- **Dépenses d'IA** : une fonction qui appelle un service payant vérifie le rôle et la ville du compte côté serveur, borne ce qu'elle reçoit, et réserve son coût maximal en base avant l'appel, puis règle le coût réel (`reserve_diagnostic_ai` / `settle_diagnostic_ai`, clé de service). Le plafond est tenu par la base, jamais par le navigateur : par génération pour le diagnostic (`ai-diagnostic`), par compte, par ville et par jour pour la rédaction assistée (`ai-generate`). Sans suivi du budget, rien ne part vers le service. Essais sans appel réel : `tests/unauth.diagnostic-ai.spec.js` et `tests/unauth.redaction-budget.spec.js` (base PGlite, service simulé).
- **Messages déclenchés par un formulaire public** (`/api/demo-lead`, `/api/tarif-lead`) : chaque demande est inscrite en base avant d'agir (`reserve_public_mail`, clé de service, `lib/public-mail.mjs`), et la base dit quoi en faire selon trois plafonds sur vingt-quatre heures glissantes (`LIMITS` en tête de chaque fonction) : le message part ; ou la demande est gardée sans message (l'adresse ou le formulaire entier a reçu son compte de messages), et l'écran ne promet alors aucun envoi ; ou elle est ignorée (l'origine a fait son compte de demandes, messages partis ou non). La base ne garde que des empreintes, trente jours. Base injoignable : le message part quand même, on ne perd pas une demande pour un compteur. Un nouveau formulaire public qui écrit à l'adresse saisie passe par la même réservation. Essais : `tests/unauth.envois-publics.spec.js` (base PGlite, service d'envoi simulé).
- **Fonctions de base à droits élevés** (`security definer`) : toujours `set search_path = ''` et chaque table nommée avec son schéma, pour que la réponse ne dépende jamais de la session qui appelle. Essais sur base locale : `supabase/tests/fonctions-chemin-fixe.sql` (41 cas).
- **Icônes et couleurs réglées par une collectivité** : la base ne garde qu'une valeur qui a la forme d'une classe d'icône ou d'une couleur (`is_icon_class`, `is_css_color`, une contrainte `*_presentation` sur `category_icons`, `city_modules`, `city_branding`, `participer_categories`, `participer_statuts`, `layers`, `city_travaux`, `filter_items`, `basemaps_v2`, `ui_toggles`), quel que soit le compte ou la fonction serveur qui l'envoie. Les pages gardent la même règle au moment d'écrire : `normalizeIconClass()` pour un attribut `class`, `SecurityUtils.safeColor()` pour un attribut `style`, jamais la valeur lue telle quelle. Une nouvelle colonne d'icône ou de couleur vient avec sa contrainte. Essais sur base locale : `supabase/tests/valeurs-de-presentation.sql` (78 cas).
- **Texte rédigé par un contributeur** (article d'un projet, rendu par `MarkdownUtils`) : il ne garde ni classe, ni attribut `data-*`, ni style, ni formulaire, et ses identifiants sont préfixés (`user-content-`). Un écran ne retrouve donc jamais un de ses propres éléments dans ce texte ; les boutons d'un panneau de l'administration se relient dans son pied (`slidePanel.open()` rend `footer`), pas par une recherche dans tout le panneau. Essais : `tests/unauth.security-utils.spec.js` (0.8.7, 0.8.8).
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
- Icônes : Font Awesome 6.2 (`fas fa-*`) - Home : `lucide-vue-next`
- Données configurables → Supabase (jamais de mapping JS/CSS hardcodé)

### Titres et descriptions (ce que Google affiche)
Une seule grammaire pour toutes les pages publiques, vérifiée par `tests/unauth.seo-snippets.spec.js` (section 0.67) :
- Le `<title>` tient en **60 caractères**, un seul suffixe après la barre verticale : `| Open Projets` pour les pages du produit (site, cartes des villes, demo, index des villes), `| {Nom de la collectivité}` pour les fiches. `fitTitle(nom, suffixe)` de `netlify/edge-functions/_lib/seo.js` sacrifie le suffixe, jamais le nom.
- La `meta description` tient en **160 caractères** et se termine sur une phrase entière : `summarize(texte, 160)` s'arrête à la dernière ponctuation forte, et ne pose l'ellipse que s'il a fallu couper un mot. Jamais d'énumération d'étiquettes brutes de la base (les libellés de catégories sont saisis par la collectivité, accents compris ou non).
- Les nombres passent par `frNumber()` (espace fine insécable).
- Les métas posées côté client (`fiche/fiche-v2.js`) appliquent les mêmes règles que le rendu serveur : les deux doivent produire le même titre.

## Tests - Règles

**Feature ajoutée = tests écrits. Bug fixé = test de non-régression.**

### Workflow
1. Implémenter la feature (ou corriger le bug)
2. Écrire les tests : une page de l'administration dans `tests/unauth.administration.*.spec.js` (base simulée, le rôle voulu) ; `tests/admin.*.spec.js` ou `invited.*.spec.js` seulement pour ce que seule la vraie base peut dire (règles d'écriture et de lecture, stockage) et pour Diagnostic terrain ; `unauth.*.spec.js` pour le public. **Bug fixé → test de non-régression obligatoire SI le bug est testable en E2E** (voir « Ce qui n'est PAS testable ») ; sinon, le signaler dans le message de commit et passer à l'étape suivante.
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
- Messages de l'administration : ceux du cadre (`[data-sonner-toast]`, avec `data-type="success|error|warning"` ; `messages(page)` de la base simulée), ≠ `.gp-toast` de la carte. La confirmation est `getByRole('alertdialog')`, le menu `getByRole('navigation', { name: 'Pages de l\'administration' })`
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
- **Diagnostic terrain - rendu carte, lasso, flux IA** : absents de la suite. Le rendu et le lasso fonctionnent pourtant dans le Chromium de Playwright lancé avec `--enable-unsafe-swiftshader --use-angle=swiftshader --use-gl=angle` (vérifié le 23/09/2026, parcours scripté avec la session `tests/.auth/admin.json` et `#dg-mapwrap._dg.map`) ; le flux IA réel est payant et ne se lance qu'à la demande ; le dock (CRUD des couches, catalogue de sources, wizard, shapefile zippé, jointure d'un tableau, couche de référence) est volontairement indépendant de la carte et se teste sans WebGL (`admin.diagnostic.spec.js`, fixtures `tests/fixtures/diagnostic-*` ; la plateforme FUB y est simulée par `page.route`, l'appel réel n'est couvert qu'à la main) ; les calculs (CSV en flux, jointure, quantiles, chiffres de zone, partition témoignages / référence) sont couverts en pur JS dans `unauth.diagnostic-chiffres.spec.js`
- **Démo salon - scène WebGL** : fond de carte, rejeu de scène à la bascule de thème (`MapFX.setTheme`) - WebGL requis ; l'attribut `data-theme`, l'interrupteur et sa persistance se testent sans (section 0.35)
- **Drag-drop reorder** : interactions Playwright DnD complexes (exception : l'ordre des couches du diagnostic, testé avec `dragTo` sur la poignée, test 12.5.2b)
- **SSO Phaos** : l'échange de token Azure B2C réel (l'intégration iframe est testée avec token factice dans `unauth.phaos-iframe.spec.js`)

### Couverture - lacunes connues (compte réel : `ls tests/*.spec.js | wc -l`)
La suite couvre l'**admin**, la **carte publique** (UI/navigation), la **fiche** (`unauth.fiche.spec.js` : boot, canonical, og:url, JSON-LD) et la **mesure d'audience** (`unauth.analytics.spec.js` : chargement par espace, garde-fous, refus visiteur). Aucun test sur :

**Carte publique** : `feature-interactions.js` (markers), vues de `modules/travaux/`, `lightbox.js`, `geolocation.js`, `layerregistry.js`, `datamodule.js`, `citybranding.js` / `citymanager.js`

**Home Vue SPA** : toutes les vues (`HomeView`, `HelpView`, `FeaturesView`, etc.) - aucun test E2E

**Admin** : sur la vraie base, les écrans eux-mêmes (ils sont parcourus sur la base simulée), le dépôt de fichiers dans le stockage, le comportement hors ligne, le renouvellement du jeton

**Edge Functions** : `home-seo`, `domain-redirect` - aucun test dédié (`fiche-ssr` et `ville-hub` sont couverts par `unauth.fiche` / `unauth.ville`, le sitemap par `unauth.sitemap`)

## Pièges courants
- `modules/ui/toggles.js` est le seul `<script type="module">` de la carte
- `main.js` est à la racine du repo, pas dans `modules/`
- L'admin charge `auth.js` et `supabaseservice.js` via `<script>` → les IIFE doivent rester fonctionnelles
- Éditer `/home-src/**`, jamais `/home/**` (build) - idem `ds-bundle/**` (généré par design-sync)
- La racine `/` est le site vitrine (réécriture forcée vers `/home/index.html`) : la carte n'est joignable que sous `/ville/{ville}/{module}`. Dans les tests, ouvrir la carte sur `/ville/metropole-lyon/carte` (ou `/ville/test-e2e/carte`), jamais sur `/`
- Après connexion, `login/` envoie la personne sur la carte de sa première ville (`profiles.ville`), l'administrateur global dans `/admin/`
- `activeCity` : toujours via `supabaseService.getActiveCity()` (3 sources possibles)
- Transitions : allowlist dans `01-base.css` - un nouvel élément n'est PAS animé par défaut ; exemptions MapLibre à préserver
- En iframe Phaos, l'init carte attend le SSO (Phase 0a) - en navigation directe, aucun effet

## Règle absolue - Pas de données métier dans le code
Labels, icônes, couleurs, URLs, ordres, activation → **table Supabase** (colonnes `label`, `icon`, `sort_order`, `active`). En cas de doute, demander avant de coder.
