# Écrans de la console en Vue (essai)

Les écrans de la console (`/admin/`) réécrits en Vue 3 avec la bibliothèque du
site vitrine : les composants Inspira UI de `home-src/src/components/inspira/`,
le bouton et la trame de `home-src/src/components/ui/`, les jetons de
`home-src/tailwind.config.js` (repris comme préréglage Tailwind), `reka-ui`
pour les contrôles, icônes `lucide-vue-next`. Rien n'est recopié : l'alias `@`
désigne `home-src/src`, l'alias `@console` ce dossier.

- `npm ci && npm run build` construit chaque écran dans `admin/vue/<écran>.js`
  et sa feuille dans `admin/vue/style.css` (fait aussi par la commande de
  déploiement de `netlify.toml`, après le site).
- La console charge un écran Vue seulement sur demande : `?vue=1` dans
  l'adresse l'active pour ce navigateur, `?vue=0` revient à l'ancien écran
  (`admin/vue-ecrans.js`).
- Chaque écran vit dans une ombre (shadow DOM, `src/lib/monter.js`) : la
  feuille de la console ne l'atteint pas et la sienne ne déborde pas. Il garde
  les identifiants et attributs de l'ancien écran, pour que les essais
  Playwright existants le trouvent.

Écran converti : Utilisateurs (`src/ecrans/UtilisateursEcran.vue`).

## Maquette (`/admin/apercu/`)

Une maquette de la console entière dans ce style, servie par
`admin/apercu/index.html` (`src/apercu/`) : contributions, fiche projet,
travaux, signalements et le vrai écran Utilisateurs, avec des données
fictives (`src/apercu/donnees.js`) et sans connexion à la base. `?theme=dark`
l'ouvre en sombre. Les photos sont des copies allégées de celles du site
(`admin/apercu/photos/`).
