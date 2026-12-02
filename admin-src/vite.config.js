import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

/* Les écrans de l'administration en Vue, livrés comme modules ES dans admin/vue/ :
 * le cadre (menu, messages, confirmation) et un module par écran converti. Ils
 * partagent leurs morceaux communs (Vue, reka-ui, composants shadcn-vue).
 * `@console` désigne src/. */
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@console': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: '../admin/vue',
    emptyOutDir: true,
    lib: {
      entry: {
        cadre: 'src/cadre/cadre.js',
        utilisateurs: 'src/ecrans/utilisateurs.js',
        contributions: 'src/ecrans/contributions/contributions.js',
      },
      formats: ['es'],
    },
  },
})
