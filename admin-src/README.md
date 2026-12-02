# Écrans de la console en Vue (essai)

Les écrans de la console (`/admin/`) réécrits en Vue 3, sur la grammaire de la
refonte du site vitrine : Tailwind, composants à la manière de shadcn-vue
(`reka-ui`, `class-variance-authority`), icônes `lucide-vue-next`.

- `npm ci && npm run build` construit chaque écran dans `admin/vue/<écran>.js`
  (fait aussi par la commande de déploiement de `netlify.toml`).
- La console charge un écran Vue seulement sur demande : `?vue=1` dans
  l'adresse l'active pour ce navigateur, `?vue=0` revient à l'ancien écran
  (`admin/vue-ecrans.js`).
- Chaque écran vit dans une ombre (shadow DOM, `src/lib/monter.js`) : la
  feuille de la console ne l'atteint pas et la sienne ne déborde pas. Il garde
  les identifiants et attributs de l'ancien écran, pour que les essais
  Playwright existants le trouvent.

Écran converti : Utilisateurs (`src/ecrans/UtilisateursEcran.vue`).
