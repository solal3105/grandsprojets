import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// Les écrans de la console réécrits en Vue, livrés comme modules ES que la
// console actuelle charge à la demande (admin/app.js). Un écran = une entrée ;
// Vue et les composants communs partent dans un morceau partagé.
export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: '../admin/vue',
    emptyOutDir: true,
    lib: {
      entry: { utilisateurs: 'src/ecrans/utilisateurs.js' },
      formats: ['es'],
    },
  },
})
