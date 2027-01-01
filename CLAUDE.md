# Open Projets : site, carte publique et administration

Ce fichier porte ce qui vaut partout. Le détail de chaque zone est dans son propre `CLAUDE.md`, chargé quand on ouvre un fichier du dossier : le lire avant d'y travailler, y compris quand on passe par le terminal, qui ne le charge pas toujours (`cat` d'un seul fichier, oui ; une recherche, non).

| On touche à | Lire d'abord |
|---|---|
| La carte, les fiches, les villes, la connexion, la démo, le stand | `carte-src/CLAUDE.md` |
| L'administration | `admin-src/CLAUDE.md` |
| Le Diagnostic terrain | `admin-src/src/ecrans/diagnostic/CLAUDE.md`, puis `docs/diagnostic-terrain.md` |
| Ce que dessine une carte, où qu'elle soit | `admin-src/src/lib/carte/CLAUDE.md` |
| Le site vitrine et `/video` | `home-src/CLAUDE.md` |
| Une fonction serveur, un e-mail, une edge function, un titre de page | `netlify/CLAUDE.md` |
| La base, ses règles d'accès, le stockage | `supabase/CLAUDE.md` |
| Un essai | `tests/CLAUDE.md` |
| Un sujet précis | `docs/` : `demo.md`, `cartes.md` (stand), `carte-postale.md`, `participer.md` (Signalement), `seo.md`, `analytics.md` ; `phaos-integration.md` à la racine |

Un détail nouveau s'écrit dans le fichier de sa zone. Ici n'entre que ce qu'il faut savoir quelle que soit la tâche.

## Commandes

```bash
npm run dev          # Netlify Dev → :3001 (site + fonctions serverless + edge functions)
npm run lint         # oxlint (pas d'ESLint) - 0 warning, 0 error exigé
npm test             # Playwright - suite complète (~5 min) - UNIQUEMENT si changement transversal
npx playwright test tests/unauth.administration.carte.spec.js  # cibler un fichier
npx playwright test --grep "20.2.4"                            # cibler un test
```

Installation : un seul `npm ci` à la racine. `admin-src`, `carte-src` et `home-src` sont des espaces de travail npm (`workspaces` du `package.json` racine, un seul `package-lock.json`) ; une dépendance d'une application s'ajoute par `npm install <paquet> -w <application>`.

Composants shadcn-vue : un seul jeu pour les trois applications, dans `admin-src/src/components/ui/`. La carte et le site le lisent par l'alias `@/components/ui` de leur `vite.config.js` (et le `@source` de leur feuille, pour Tailwind). Un composant s'ajoute dans `admin-src` seulement : `npx shadcn-vue@2.9.0 add <composant>` puis `npm run ui:corriger`, jamais recopié à la main.

Build du site vitrine : `npm run build -w home-src` → output prérendu dans `/home/` (non suivi par git, refait au déploiement), servi à la racine par `_redirects`.

Build des pages publiques en Vue (carte, fiches, villes, connexion, déconnexion, carte postale) : `npm run build -w carte-src` → `/carte-publique/` (non suivi par git, refait au déploiement, comme `admin/` l'est par `admin-src`). Sans ce build, `netlify dev` ne les sert pas.

Publication : Netlify ne publie pas le dépôt mais `/publication/` (non suivi), que `node scripts/publier.mjs` remplit en fin de déploiement avec une liste d'entrées autorisées (`_headers`, `_redirects`, `home/`, `admin/`, `carte-publique/`, `modules/`, `charte/`, `img/`, `video/`, deux documents publics de `docs/`…). Un nouveau dossier servi au public s'ajoute à `ENTREES` de `scripts/publication-entrees.mjs`, sinon il reste hors ligne. En local, `netlify dev` sert la racine du dépôt (`[dev]` de `netlify.toml`), aux mêmes chemins.

Les cartes demandent le jeton public de Mapbox à la construction (`VITE_MAPBOX_TOKEN`, lu par `admin-src/jeton-mapbox.mjs` pour les deux applications) : variable du site sur Netlify, fichier `.env.local` à la racine du dépôt sur un poste (non suivi par git, la protection des secrets de GitHub refuse le jeton dans le code). Sans lui, la construction de `admin-src` et de `carte-src` s'arrête.

## Architecture

| Zone | Où | Adresses |
|---|---|---|
| Pages publiques | `carte-src/` → `/carte-publique/` | `/ville/…`, `/fiche/…`, `/login/`, `/logout/`, `/demo/`, `/cartes/?kiosk=1`, `/carte-postale/` |
| Administration, et essai public du Diagnostic | `admin-src/` → `/admin/` | `/admin/`, `/diagnostic/essai/` |
| Site vitrine | `home-src/` → `/home/` | `/` et ses pages |
| Fonctions serveur | `netlify/functions/` | `/api/…` |
| Référencement et anciennes adresses | `netlify/edge-functions/` | routes dans `netlify.toml` |
| Base | `supabase/` | |

Les trois applications sont en Vue 3 (`<script setup>`), Vite et Tailwind 4, avec un seul jeu de composants shadcn-vue (preset Luma). Les dossiers construits (`/carte-publique/`, `/admin/`, `/home/`) ne s'éditent jamais. Ce que les applications partagent (session, garde-fous, dates, nombres, cartes) vit dans `admin-src/src/lib/`, lu par l'alias `@admin`, jamais recopié. La racine `/` est le site : la carte n'est joignable que sous `/ville/{ville}/{module}`.

Le moteur du Diagnostic terrain (`solal3105/diagnostic-assistant`) et Chantiers (`solal3105/ozon`) sont des dépôts à part.

### Cartes

Toutes les cartes passent par Mapbox GL JS 3, sauf la carte postale (MapLibre). Deux garde-fous : chaque carte créée est un chargement facturé, et une carte figée dans un document ou une image ne montre jamais le plan Mapbox, que ses conditions interdisent à l'impression, seulement les tuiles de l'IGN.

### Charte de la gamme - `charte/`
Source unique des réglages de style partagés par le site (`home-src`), l'administration (`admin-src`) et Chantiers (dépôt ozon) : police Geist (`polices.css` et ses deux fichiers woff2, servis sous `/charte/`), encre et gris (`ink`, `ink-soft`, `ink-muted`, `paper`, `line`), couleur de chaque module (`mod-carte`, `mod-travaux`, `mod-chantiers`, `mod-participer`, `mod-diagnostic`, ton doux `-soft` calculé), thème de shadcn (Luma, gris neutres, `primary` = encre), états (`destructive`, `warning`, `success`, `info`), échelle des arrondis, clair et sombre (classe `dark`). Une feuille Tailwind l'importe (`@import '../../charte/polices.css'` puis `charte.css`) ; une page sans build ne prend que la police (`<link rel="stylesheet" href="/charte/polices.css">`). Chantiers en garde une copie exacte (`src/charte.css`) que son test `npm run test:charte` compare à la source : une charte se change ici, puis `npm run charte:recopier` dans ozon. Ce qui n'appartient qu'à un produit (ombres du site, barre latérale de l'administration, vert de Chantiers en `module`) reste dans sa feuille. La carte, les fiches, les pages des villes et les pages de compte (`carte-src`) l'importent comme le site.

### Mesure d'audience (`modules/analytics.js`)
PostHog, un seul module pour toutes les pages, `window.OPAnalytics`. Toujours l'appeler en optional chaining : un bloqueur peut l'empêcher de charger, aucune fonctionnalité n'en dépend. Un écran qui affiche des comptes ou des signalements derrière une connexion porte `data-op-replay="off"`. Le proxy `/ph/*` vit dans `_redirects`, pas dans `netlify.toml` dont les règles passent après. Doc `docs/analytics.md`.

## Règle absolue - Pas de données métier dans le code
Labels, icônes, couleurs, URLs, ordres, activation → **table Supabase** (colonnes `label`, `icon`, `sort_order`, `active`). En cas de doute, demander avant de coder.

## Sécurité

- La protection est en base (RLS), l'interface n'en est que le miroir. Une table qui reçoit des données personnelles n'a jamais de lecture publique. Règles complètes : `supabase/CLAUDE.md`
- Une fonction qui appelle un service payant vérifie le rôle et la ville côté serveur et réserve son coût en base avant l'appel ; un formulaire public qui écrit à une adresse saisie passe par la réservation d'envois : `netlify/CLAUDE.md`
- **Texte rédigé par un contributeur** (article d'un projet, rendu par `admin-src/src/lib/markdown.js`) : il ne garde ni classe, ni attribut `data-*`, ni style, ni formulaire, et ses identifiants sont préfixés (`user-content-`). Un écran ne retrouve donc jamais un de ses propres éléments dans ce texte. Essais : `tests/unauth.security-utils.spec.js` (0.8.7).
- **Affichage dans un cadre** : l'administration et la connexion ne s'affichent que sur notre site et dans Phaos (`frame-ancestors` de `_headers` sur `/admin` et `/login`, origines https de `PHAOS_ORIGINS`, tenues identiques par le test 0.58.1). La carte, les fiches et l'écran des communes du stand restent intégrables partout. Depuis la carte, un lien vers une page de compte passe par `openAccountPage()` (`securite.js`) : sur place sur notre site et dans Phaos, dans un nouvel onglet quand la carte est intégrée ailleurs. Essais : `tests/unauth.phaos-securite.spec.js` (0.58) et `tests/unauth.security-utils.spec.js` (0.8.9, 0.8.10).
- Les garde-fous sont les fonctions de `admin-src/src/lib/securite.js`, importées par la carte, l'administration et les fonctions serveur (jamais recopiées) : Vue échappe ce qu'il affiche, et un texte rendu en HTML (`v-html`) ne vient que de `markdown.js`, ou d'un dessin du Diagnostic fait par `lib/dessins.js`, qui échappe chaque texte qu'il écrit
- `sanitizeUrl()` (ou `lienSur()`) pour les liens externes (bloque `javascript:`, `data:text/html`)
- `ilikeAny()` pour tout filtre de recherche envoyé à la base par `.or()`, `csvCell()` pour toute cellule d'un export CSV : un texte saisi par quelqu'un d'autre n'y devient ni grammaire de filtre, ni formule de tableur (essais 0.8.11 à 0.8.13)
- Valider les codes ville : `/^[a-z0-9-]+$/i`
- Le jeton de session se renouvelle par supabase-js (`autoRefreshToken`, y compris au retour sur un onglet en arrière-plan) ; une session perdue se suit par `onAuthStateChange`
- SSO Phaos : ne jamais élargir `PHAOS_ORIGINS` sans validation - c'est l'unique barrière contre les postMessage forgés

## Conventions
- **Jamais de tirets longs** (U+2013, U+2014, U+2015) : nulle part (code, commentaires, UI, docs, commits). Tiret simple `-` uniquement.
- Code **anglais**, commentaires/logs **français** - Pas de TypeScript
- Icônes : Hugeicons partout (administration, carte, fiches, site), par le composant `Icone` de l'administration (`admin-src/src/components/Icone.vue`, que la carte et le site lisent par l'alias `@/components/Icone.vue`) ; Un module, lui, porte partout son icône en couleur (`charte/modules/`), par `IconeModule` (`@/components/IconeModule.vue`, partagé de même) ; les courriels et les onglets de navigateur en prennent les PNG, tirés par `node scripts/icones.mjs`. Font Awesome (`fas fa-*`) seulement pour les icônes qui sont des données de l'espace (catégories, module dont l'espace a choisi l'icône : `admin-src/src/lib/icone-choisie.js`). Un composant shadcn-vue que la CLI écrit avec Lucide est converti par `npm run ui:corriger` (table `LUCIDE`)
- Données configurables → Supabase (jamais de mapping JS/CSS hardcodé)
- Dire « administration », jamais « console »

## Vérification du design (Impeccable)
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

## Tests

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

### Jusqu'où vérifier
Les vérifications servent à trouver un défaut, pas à se rassurer : leur profondeur suit le risque du changement.

- Lancer une fois les tests de ce qu'on a changé. La suite complète passe une seule fois, à la fin, et seulement pour un changement transversal (point 4 ci-dessus).
- Un test qui passe ne se relance pas tant que rien n'a changé. Une mesure de performance ou une comparaison entre l'ancien et le nouveau se fait quand Solal la demande, ou quand elle est le but de la tâche.
- Faire ce qui est demandé. Une autre amélioration repérée en route se propose à la fin, avec un avis, sans la faire.
- Un bug difficile à reproduire, une migration, une règle de sécurité ou une mise en production se vérifie autant que nécessaire. Après une livraison, on contrôle soi-même la nouveauté en ligne.
- Garder son propre jugement : l'avis d'un autre agent est une information à vérifier, pas un ordre.

Structure de la suite, base simulée, iPhone, et ce qui ne se teste pas : `tests/CLAUDE.md`.
