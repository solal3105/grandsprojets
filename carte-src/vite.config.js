import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

/* Le prototype de la carte publique en Vue, servi sous /apercu/ par l'aperçu
 * Netlify : les mêmes adresses que la carte (/apercu/ville/{ville}/{module},
 * /apercu/fiche/{ville}/{catégorie}/{projet}), hors index (_headers). Les
 * fonctions (/api/*, /.netlify/functions/*) sont celles du déploiement ; en
 * développement, elles sont demandées à la production. `@` désigne src/. */
const PRODUCTION = 'https://openprojets.com'

export default defineConfig({
  base: '/apercu/',
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Les calculs purs que l'administration a déjà écrits (couleurs et icônes
      // des données, fond de carte, emprise d'un tracé) : partagés, pas recopiés
      '@admin': fileURLToPath(new URL('../admin-src/src/lib', import.meta.url)),
      // Le client Supabase du site (une seule instance, une seule clé publique)
      '@site': fileURLToPath(new URL('../home-src/src/lib', import.meta.url)),
    },
    // Les bibliothèques importées par ces fichiers viennent d'ici
    dedupe: ['@supabase/supabase-js'],
  },
  esbuild: { legalComments: 'none' },
  build: {
    outDir: '../apercu',
    emptyOutDir: true,
    // MapLibre à part : le plus gros morceau, qui change rarement, reste en cache
    rollupOptions: { output: { manualChunks: (id) => (id.includes('node_modules/maplibre-gl') ? 'maplibre' : undefined) } },
    chunkSizeWarningLimit: 1100,
  },
  server: {
    proxy: {
      '/api': { target: PRODUCTION, changeOrigin: true },
      '/.netlify/functions': { target: PRODUCTION, changeOrigin: true },
      // Vite préfixe de la base les scripts de la page : on les sert depuis la production
      '/apercu/modules': { target: PRODUCTION, changeOrigin: true, rewrite: (chemin) => chemin.replace(/^\/apercu/, '') },
      '/favicon.ico': { target: PRODUCTION, changeOrigin: true },
    },
  },
})
