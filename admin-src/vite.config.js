import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

/* Les écrans de la console en Vue, livrés comme modules ES dans admin/vue/.
 *
 * Ils sont bâtis avec la bibliothèque du site vitrine, lue à sa source :
 * `@` désigne home-src/src, comme dans le site, pour que ses composants
 * (Inspira UI, Bouton, cn) s'importent tels quels et résolvent leurs propres
 * dépendances. `@console` désigne les fichiers propres à la console.
 * `dedupe` garantit un seul Vue pour les deux arbres de fichiers. */
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@console': fileURLToPath(new URL('./src', import.meta.url)),
      '@': fileURLToPath(new URL('../home-src/src', import.meta.url)),
    },
    dedupe: ['vue', 'vue-router', '@vueuse/core', 'lucide-vue-next', 'reka-ui', 'clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: '../admin/vue',
    emptyOutDir: true,
    lib: {
      entry: {
        utilisateurs: 'src/ecrans/utilisateurs.js',
        contributions: 'src/ecrans/contributions/contributions.js',
        apercu: 'src/apercu/main.js',
      },
      formats: ['es'],
    },
  },
})
