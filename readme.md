# Open Projets

Open Projets est une suite d'outils en ligne pour les collectivités : une carte publique de leurs projets d'aménagement, de leurs chantiers et des signalements de leurs habitants, une administration pour leurs agents, et un assistant d'intelligence artificielle qui répond à leurs questions sur leur territoire. Le service est en ligne sur [openprojets.com](https://openprojets.com/).

Il est édité par VAZY, société à mission installée à Villeurbanne, référencée à l'UGAP.

> **Vous travaillez avec Open Projets sans écrire de code ?** La [base de connaissance](docs/base-de-connaissance/README.md) réunit tout ce qu'il faut pour le quotidien : les modules, les adresses, la charte graphique, les prix, les démonstrations, le stand de salon, les supports et les partenaires.

## Les modules

| Module | Ce qu'il fait | Où il vit |
|---|---|---|
| Carte | Les projets d'aménagement sur une carte publique, chacun avec sa page référencée | `/ville/{ville}/carte`, `/fiche/{ville}/{catégorie}/{projet}` |
| Travaux | Les chantiers en cours, avec leurs dates, saisis ou lus dans un flux de données ouvertes | `/ville/{ville}/travaux` |
| Signalement | Les habitants signalent un problème sans compte et suivent la réponse | `/ville/{ville}/participer` |
| Diagnostic terrain | L'assistant qui répond aux administrateurs sur leur territoire, en texte, tableaux, graphiques et sur la carte | `/admin/diagnostic/`, essai public `/diagnostic/essai/` |
| Chantiers | L'instruction en ligne des permissions de voirie et des arrêtés, et le générateur OpenArrêté | dépôt à part, [solal3105/ozon](https://github.com/solal3105/ozon), sur [openprojets-chantiers.com](https://openprojets-chantiers.com/) |

## Les applications du dépôt

Tout le dépôt est en Vue 3, construit par Vite, sur Tailwind 4 et la bibliothèque shadcn-vue (style Luma, icônes Hugeicons). Un seul jeu de composants sert aux trois applications, dans `admin-src/src/components/ui/`.

| Dossier | Application | Adresses |
|---|---|---|
| `home-src/` | Le site vitrine, prérendu (accueil, pages de modules, tarification, ressources, aide, écran du salon `/video`, roue `/roue`, fabrique de liens `/lien`) | `/`, `/carte`, `/tarification`, `/aide`… |
| `carte-src/` | Les pages publiques : la carte et ses modules, les fiches, l'index des villes, la connexion, la démonstration en direct, l'écran des communes du stand, la carte postale | `/ville/…`, `/fiche/…`, `/login/`, `/demo/`, `/cartes/?kiosk=1`, `/carte-postale/` |
| `admin-src/` | L'administration d'un espace (Carte, Signalement, Travaux, Diagnostic terrain, Utilisateurs, Structure, Modules, Villes, Référencement) et l'essai public de Diagnostic terrain | `/admin/`, `/diagnostic/essai/` |
| `charte/` | La charte de la gamme : police Geist, encre et gris, couleur de chaque module, thème clair et sombre, arrondis. Chantiers en garde une copie exacte | `/charte/` |
| `netlify/functions/` | Les fonctions serveur (Node, ESM) : formulaires, invitations, connexion, génération des cartes de démonstration, relais de Diagnostic terrain, signalements, flux GeoJSON, plan du site | `/api/…` |
| `netlify/edge-functions/` | Le référencement : titres, descriptions et contenu prérendu pour les robots, anciennes adresses, liens courts | voir `netlify.toml` |
| `supabase/` | Les migrations de la base et leurs essais sur base locale | |
| `tests/` | La suite Playwright | |
| `docs/` | Le fonctionnement détaillé de chaque sujet, et la base de connaissance | |

Les cartes sont dessinées par Mapbox GL JS 3 (plan Standard), sauf la carte postale, dessinée par MapLibre avec les seules tuiles de l'IGN. Les données vivent dans Supabase (PostgreSQL, PostGIS, stockage), protégées par les règles de la base. Le moteur de Diagnostic terrain est un service à part, dans un dépôt privé, que l'administration n'appelle que par son relais (`netlify/functions/assistant-diagnostic.mjs`). La mesure d'audience passe par PostHog (`modules/analytics.js`).

## Développer

```bash
npm ci                                  # une seule installation, à la racine (espaces de travail npm)
npm run dev                             # Netlify Dev sur :3001 : site, fonctions et edge functions
npm run build -w home-src               # le site, prérendu dans home/
npm run build -w carte-src              # les pages publiques, dans carte-publique/
npm run build -w admin-src              # l'administration, dans admin/
npm run lint                            # oxlint : 0 avertissement, 0 erreur
npx playwright test tests/<fichier>.spec.js --no-deps   # un fichier d'essais
```

Les cartes demandent le jeton public de Mapbox à la construction (`VITE_MAPBOX_TOKEN`, dans un fichier `.env.local` à la racine, jamais dans le code).

Les conventions du dépôt (architecture, sécurité, essais, écriture) sont dans [`CLAUDE.md`](CLAUDE.md), et celles de chaque dossier dans le `CLAUDE.md` qu'il porte. Le fonctionnement détaillé de chaque sujet est dans [`docs/`](docs/) : la démonstration en direct ([`demo.md`](docs/demo.md)), l'écran du stand ([`cartes.md`](docs/cartes.md)), la carte postale ([`carte-postale.md`](docs/carte-postale.md)), Diagnostic terrain ([`diagnostic-terrain.md`](docs/diagnostic-terrain.md)), les signalements ([`participer.md`](docs/participer.md)), le référencement ([`seo.md`](docs/seo.md)) et la mesure d'audience ([`analytics.md`](docs/analytics.md)).

## Déployer

Netlify construit les trois applications à chaque fusion sur `main` (commande dans `netlify.toml`), et chaque demande de modification a son aperçu. Netlify ne publie pas le dépôt entier mais le dossier `publication/`, que `scripts/publier.mjs` remplit en fin de construction à partir d'une liste d'entrées autorisées (`scripts/publication-entrees.mjs`). Les migrations de la base (`supabase/migrations/`) s'appliquent à part, après leurs essais sur une base locale.

## Licence

Open Projets est un logiciel propriétaire. Son code est visible publiquement pour être lu et vérifié, mais il n'est ni libre ni « open source » : sa copie, son exécution, sa modification, sa distribution et tout usage commercial sont interdits sans autorisation écrite. Voir [`Licence.md`](Licence.md).
