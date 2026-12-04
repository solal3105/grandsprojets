import { defineConfig, searchForWorkspaceRoot } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

/* L'administration : une application, construite dans /admin/ (non suivi par
 * git, refait au déploiement) et servie sous /admin/* par _redirects. Chaque
 * section est un morceau chargé à sa première ouverture (src/router.js).
 * Les scripts partagés (/modules/*), les fonctions (/api/*) et les images
 * (/img/*) sont ceux du site ; en développement, ils sont demandés à la
 * production. `@` désigne src/. */
const PRODUCTION = 'https://openprojets.com'
const versLaProduction = { target: PRODUCTION, changeOrigin: true }

export default defineConfig({
  base: '/admin/',
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  esbuild: { legalComments: 'none' },
  build: {
    outDir: '../admin',
    emptyOutDir: true,
    rollupOptions: {
      // MapLibre à part : le plus gros morceau, partagé par les écrans à carte, qui change rarement
      output: { manualChunks: (id) => (id.includes('node_modules/maplibre-gl') ? 'maplibre' : undefined) },
    },
    chunkSizeWarningLimit: 1100,
  },
  server: {
    // Les polices de la charte sont hors de admin-src
    fs: { allow: [searchForWorkspaceRoot(process.cwd()), fileURLToPath(new URL('../charte', import.meta.url))] },
    proxy: {
      '/api': versLaProduction,
      '/modules': versLaProduction,
      '/img': versLaProduction,
      '/apple-touch-icon.png': versLaProduction,
    },
  },
})
