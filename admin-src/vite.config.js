import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

/* L'administration en Vue, livrée en modules ES dans admin/vue/ : le cadre
 * (menu, messages, confirmation) et un module par écran converti, chacun
 * importé par admin/vue-ecrans.js sous son nom fixe (cadre.js, …) et gardant
 * ses exports. Ils partagent leurs morceaux communs (Vue, reka-ui, composants
 * shadcn-vue), nommés par leur empreinte. Une seule feuille, style.css, que
 * src/lib/monter.js recopie dans chaque ombre. Les polices sont des fichiers
 * à part, servis depuis /admin/vue/ en adresse absolue, ce qui permet de les
 * déclarer aussi dans la page (src/lib/regles-globales.js). Le code est
 * minifié, commentaires des bibliothèques compris. `@` désigne src/, `@admin`
 * l'ancienne administration, dont les écrans en Vue reprennent les fichiers
 * purs (modèles de modules, calculs du référencement). */
export default defineConfig({
  base: '/admin/vue/',
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Les fichiers sans écran de l'ancienne administration, partagés avec elle
      '@admin': fileURLToPath(new URL('../admin', import.meta.url)),
    },
  },
  esbuild: { legalComments: 'none' },
  build: {
    outDir: '../admin/vue',
    emptyOutDir: true,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      input: {
        cadre: 'src/cadre/cadre.js',
        utilisateurs: 'src/ecrans/utilisateurs/utilisateurs.js',
        contributions: 'src/ecrans/contributions/contributions.js',
        signalement: 'src/ecrans/signalement/signalement.js',
        travaux: 'src/ecrans/travaux/travaux.js',
        structure: 'src/ecrans/structure/structure.js',
        villes: 'src/ecrans/villes/villes.js',
        modules: 'src/ecrans/modules/modules.js',
        referencement: 'src/ecrans/referencement/referencement.js',
      },
      preserveEntrySignatures: 'strict',
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name]-[hash].js',
        assetFileNames: (fichier) => (fichier.names?.[0]?.endsWith('.css') ? 'style.css' : '[name]-[hash][extname]'),
      },
    },
  },
})
