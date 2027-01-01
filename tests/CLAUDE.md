# Essais (`tests/`)

La règle sur ce qu'on lance, et combien de fois, est dans le `CLAUDE.md` de la racine.

## Structure des tests
- 1 fichier par section, numérotation `2.7.1`, `2.7.2`...
- Helpers des essais à compte réel : `waitForBoot(page, path = '/admin/')` - **dupliqué inline en tête de chaque spec** (pas de fichier helper partagé) : copier depuis un spec existant. Ceux de l'administration simulée viennent de sa base (`ouvrirAdministration`, `journal`, `messages`)
- Projets Playwright : `setup` → `admin` + `invited` → `admin-logout` ; `unauth` ne dépend que de `setup` (tourne en parallèle des autres)
- Sur iPhone : un fichier `tests/unauth.*.telephone.spec.js` tourne dans le projet `unauth-iphone` (WebKit, écran et toucher d'un iPhone 15), pas dans `unauth`. Il touche (`tap`) et tape comme une personne. Sous WebKit, chaque lecture de Playwright (attendre un élément, évaluer un script) compte comme un geste de la personne : un essai qui vérifie ce que Safari fait d'un geste échu (un téléchargement après une longue préparation) ne lit rien dans la page pendant l'attente (`unauth.diagnostic-pdf.telephone.spec.js`)
- Messages de l'administration : ceux du cadre (`[data-sonner-toast]`, avec `data-type="success|error|warning"` ; `messages(page)` de la base simulée). La confirmation est `getByRole('alertdialog')`, le menu `getByRole('navigation', { name: 'Pages de l\'administration' })`
- Administration : `tests/unauth.administration.*.spec.js` tournent sur la base simulée `tests/fixtures/administration-simulee.js` (compte du rôle voulu, écritures notées dans `window.__journal`, pannes à la demande) ; aucun identifiant n'est nécessaire (`npx playwright test tests/unauth.administration. --no-deps`). Toute page de l'administration en Vue qui change met ses essais à jour

## Projets Playwright - ordre garanti
`admin.z-logout.spec.js` appelle `signOut()` qui révoque le token Supabase côté serveur (global scope). Ce fichier est isolé dans le projet `admin-logout` avec `dependencies: ['admin', 'invited']` - il tourne toujours EN DERNIER. Ne jamais le déplacer dans le projet `admin`.

## CSS et `[hidden]`
Si un composant utilise `element.hidden = true`, ajouter en CSS : `.mon-composant[hidden] { display: none; }`

## Transitions et `transitionend` en headless
`transitionend` ne se déclenche pas toujours en headless. Pour tout composant qui repose dessus pour `hidden = true`, ajouter un fallback :
```js
let done = false;
const hide = () => { if (!done && el) { done = true; el.hidden = true; } };
el.addEventListener('transitionend', hide, { once: true });
setTimeout(hide, 250); // fallback headless
```

## Ce qui n'est PAS testable en E2E actuellement
- **Villes - cycle réel créer puis supprimer** : nécessite un vrai super administrateur (non configuré). Les pages Villes et Référencement se parcourent sur la base simulée (`unauth.administration.villes`, `.referencement`) ; la vraie base refuse ces écritures à un administrateur de ville, et c'est ce que vérifient `admin.villes.spec.js` et `admin.referencement.spec.js`
- **Draw tools** : WebGL requis (Mapbox en headless)
- **Carte publique - ce que dessine Mapbox** : les essais de la carte (`unauth.carte`, `unauth.encart`, `unauth.adresses`) passent par l'interface (panneau, onglets, recherche, adresses, formulaire de signalement) et tournent avec le WebGL logiciel de `--use-angle=swiftshader` ; l'aspect des tracés et des pictos se vérifie à l'œil, captures à l'appui. Un signalement ne part jamais vers la vraie base : `simulerSignalement` de `unauth.carte.spec.js` répond à la place de `/api/participer/*`
- **Diagnostic terrain - carte et moteur réel** : la carte Mapbox demande WebGL, que le Chromium de Playwright ne donne qu'avec `--enable-unsafe-swiftshader --use-angle=swiftshader --use-gl=angle` ; une vraie question est payante et ne se pose qu'à la main. L'écran se parcourt sur la base simulée, le relais simulé par `page.route` (`unauth.administration.diagnostic.spec.js`), ses calculs et le relais en pur JS (`unauth.diagnostic-*.spec.js`), la migration sur PGlite (`unauth.diagnostic-base.spec.js`)
- **Démo salon - scène WebGL** : ce que dessine la scène (globe, plongée dans la ville en volume, journées et météo, sonar, arcs, bâtiments allumés, visite) se vérifie à l'œil avec le WebGL logiciel, captures à l'appui ; ses calculs (heures et lumières, épisodes de pluie et de neige, bâtiments à allumer, ordre et cadrage de la visite) sont essayés en pur JS (`unauth.demo-scene.spec.js`, sur une carte factice qui note ce qu'on lui demande) ; le parcours (accueil, génération simulée, fin, adresse, filets du stand, thème) se teste sans regarder la carte
- **Drag-drop reorder** : interactions Playwright DnD complexes
- **SSO Phaos** : l'échange de token Azure B2C réel (l'intégration iframe est testée avec token factice dans `unauth.phaos-iframe.spec.js`)

## Couverture - lacunes connues (compte réel : `ls tests/*.spec.js | wc -l`)
La suite couvre l'**admin**, la **carte publique** (`unauth.carte.spec.js` : démarrage, ville inconnue, onglets et adresses, projets, recherche, thème, commandes, signalement de bout en bout ; `unauth.encart.spec.js`, `unauth.adresses.spec.js`, `unauth.phaos-iframe.spec.js`), la **fiche** (`unauth.fiche.spec.js` : boot, canonical, og:url, JSON-LD), le **contrat des GeoJSON publics** (`unauth.feature-enrich.spec.js`) le **module Travaux** (`unauth.carte-travaux.spec.js` : jours, frise, source injoignable, impression) et la **mesure d'audience** (`unauth.analytics.spec.js` : chargement par espace, garde-fous, refus visiteur). Ce qui manque :

**Carte publique** : le menu de l'espace (changer de ville, de fond de carte), la géolocalisation réelle

**Site vitrine** : chaque route est ouverte par `unauth.home-routes.spec.js` et les ressources, la tarification, `/video`, `/roue` et `/lien` ont leurs essais ; le contenu et les gestes des autres pages (accueil, modules, aide) ne sont pas parcourus

**Admin** : sur la vraie base, les écrans eux-mêmes (ils sont parcourus sur la base simulée), le dépôt de fichiers dans le stockage, le comportement hors ligne (le renouvellement du jeton et la session perdue se jouent sur la base simulée, `unauth.administration.session.spec.js`)

**Edge Functions** : `domain-redirect` n'a pas d'essai à elle (`unauth.envois-publics` vérifie seulement qu'aucune edge function ne se place devant `/api/`) ; `home-seo` est essayée par `unauth.seo-updates`, `fiche-ssr` et `ville-hub` par `unauth.fiche` et `unauth.ville`, leur socle d'échappement par `unauth.seo-lib.spec.js`, le sitemap par `unauth.sitemap`

## Piège

- La racine `/` est le site vitrine (réécriture forcée vers `/home/index.html`) : la carte n'est joignable que sous `/ville/{ville}/{module}`. Dans les tests, ouvrir la carte sur `/ville/metropole-lyon/carte` (ou `/ville/test-e2e/carte`), jamais sur `/`
