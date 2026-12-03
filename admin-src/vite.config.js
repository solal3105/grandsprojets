import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

/* L'administration en Vue, livrée en modules ES dans admin/vue/ : le cadre
 * (menu, messages, confirmation) et un module par écran converti. Ils partagent
 * leurs morceaux communs (Vue, reka-ui, composants shadcn-vue). Les fichiers
 * sont servis depuis /admin/vue/ : les polices de la feuille y pointent en
 * adresse absolue, ce qui permet de les déclarer aussi dans la page
 * (src/lib/regles-globales.js). `@` désigne src/. */
export default defineConfig({
  base: '/admin/vue/',
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: '../admin/vue',
    emptyOutDir: true,
    lib: {
      entry: {
        cadre: 'src/cadre/cadre.js',
        utilisateurs: 'src/ecrans/utilisateurs/utilisateurs.js',
        contributions: 'src/ecrans/contributions/contributions.js',
      },
      formats: ['es'],
      // La feuille que monter.js recopie dans chaque ombre : admin/vue/style.css
      cssFileName: 'style',
    },
  },
})
