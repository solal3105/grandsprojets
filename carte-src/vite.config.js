import { defineConfig, searchForWorkspaceRoot } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { RACINE_DU_DEPOT, exigerJetonMapbox } from '../admin-src/jeton-mapbox.mjs'

/* Les pages publiques en Vue : la carte, les fiches des projets, les pages
 * des villes, la connexion, la déconnexion, la démonstration, les cartes des
 * communes et la carte postale. Construites dans /carte-publique/ (leurs
 * fichiers sous /carte-publique/assets/), elles sont servies à leurs adresses
 * par _redirects : /ville/{ville}/{module} lit index.html,
 * /fiche/{ville}/{catégorie}/{projet} lit fiche.html (chacun porte les
 * balises que son edge function remplace : carte-seo, fiche-ssr), /ville/ et
 * /ville/{ville} lisent ville.html (ville-hub), /login/
 * lit connexion.html, /logout/ deconnexion.html, /demo/ demo.html,
 * /cartes/?kiosk=1 cartes.html (l'écran du stand, son edge function cartes y
 * pose le catalogue) et
 * /carte-postale/ carte-postale.html. Les scripts partagés (/modules/*), les
 * fonctions (/api/*, /.netlify/functions/*), les images (/img/*) et leur
 * service de réduction (/.netlify/images) sont ceux du site ; en développement,
 * ils sont demandés à la production. `@` désigne src/. */
const PRODUCTION = 'https://openprojets.com'
const versLaProduction = { target: PRODUCTION, changeOrigin: true }
const BASE = '/carte-publique/'

/* La carte et la fiche partagent leur entrée, qui choisit sa page une fois
 * lancée : le HTML de la carte annonce la sienne, et le navigateur la
 * télécharge avec l'entrée au lieu d'attendre qu'elle ait tourné. */
const annoncerLaCarte = {
  name: 'annoncer-la-carte',
  transformIndexHtml(html, { bundle, filename }) {
    if (!bundle || !filename.endsWith('/index.html')) return
    const fichiers = new Set()
    const suivre = (fichier) => {
      if (fichiers.has(fichier)) return
      fichiers.add(fichier)
      bundle[fichier]?.imports?.forEach(suivre)
    }
    suivre(Object.values(bundle).find((m) => m.name === 'PageCarte').fileName)
    return [...fichiers].filter((f) => !html.includes(f))
      .map((f) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: BASE + f }, injectTo: 'head' }))
  },
}

export default defineConfig(({ command, mode }) => {
  exigerJetonMapbox(command, mode)
  return {
    base: command === 'build' ? BASE : '/',
    envDir: RACINE_DU_DEPOT,
    plugins: [vue(), tailwindcss(), annoncerLaCarte],
    resolve: {
      // Le thème et le moteur de carte viennent de l'administration (@admin/) :
      // une seule Vue et un seul Mapbox, ceux de la carte
      dedupe: ['vue', 'mapbox-gl'],
      alias: {
        // Les composants shadcn-vue de la gamme : un seul jeu, celui de l'administration
        '@/components/ui': fileURLToPath(new URL('../admin-src/src/components/ui', import.meta.url)),
        // L'icône Hugeicons au trait du preset, la même que celle de l'administration
        '@/components/Icone.vue': fileURLToPath(new URL('../admin-src/src/components/Icone.vue', import.meta.url)),
        // L'icône en couleur d'un module, partagée de même
        '@/components/IconeModule.vue': fileURLToPath(new URL('../admin-src/src/components/IconeModule.vue', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        // Les calculs purs que l'administration a déjà écrits (couleurs et icônes
        // des données, fond de carte, emprise d'un tracé) : partagés, pas recopiés
        '@admin': fileURLToPath(new URL('../admin-src/src/lib', import.meta.url)),
        // Les titres des pages, ceux que posent les edge functions (carte-seo, fiche-ssr)
        '@titres': fileURLToPath(new URL('../netlify/lib/titres-pages.mjs', import.meta.url)),
        // La mise en page de la fiche, celle que sert l'edge function fiche-ssr
        '@mise-en-page-fiche': fileURLToPath(new URL('../netlify/lib/fiche-mise-en-page.mjs', import.meta.url)),
        // Ce qui distingue une carte d'essai (recensée sans la commune), même règle que les edge functions
        '@projet-seo': fileURLToPath(new URL('../netlify/lib/project-seo.mjs', import.meta.url)),
        // Le catalogue des communes qui ont leur carte, partagé avec l'edge function cartes
        '@catalogue': fileURLToPath(new URL('../netlify/lib/catalogue-cartes.mjs', import.meta.url)),
        // La mairie d'une commune dans l'annuaire de l'administration, lue comme la lit le serveur de la démo
        '@mairie': fileURLToPath(new URL('../netlify/lib/mairie.mjs', import.meta.url)),
      },
    },
    esbuild: { legalComments: 'none' },
    build: {
      outDir: '../carte-publique',
      emptyOutDir: true,
      rollupOptions: {
        input: {
          carte: fileURLToPath(new URL('./index.html', import.meta.url)),
          fiche: fileURLToPath(new URL('./fiche.html', import.meta.url)),
          connexion: fileURLToPath(new URL('./connexion.html', import.meta.url)),
          deconnexion: fileURLToPath(new URL('./deconnexion.html', import.meta.url)),
          ville: fileURLToPath(new URL('./ville.html', import.meta.url)),
          demo: fileURLToPath(new URL('./demo.html', import.meta.url)),
          cartes: fileURLToPath(new URL('./cartes.html', import.meta.url)),
          lienInconnu: fileURLToPath(new URL('./lien-inconnu.html', import.meta.url)),
          'carte-postale': fileURLToPath(new URL('./carte-postale.html', import.meta.url)),
        },
        // Les moteurs de carte à part (Mapbox, et MapLibre pour la carte postale) : les plus gros
        // morceaux, qui changent rarement, restent en cache
        output: {
          manualChunks: (id) => (id.includes('node_modules/mapbox-gl/') ? 'mapbox' : id.includes('node_modules/maplibre-gl/') ? 'maplibre' : undefined),
        },
      },
      chunkSizeWarningLimit: 1800,
    },
    server: {
      // Les polices de la charte sont hors de carte-src : sans cette permission,
      // le serveur de développement les refuse et les pages prennent la police de repli
      fs: { allow: [searchForWorkspaceRoot(process.cwd()), fileURLToPath(new URL('../charte', import.meta.url))] },
      proxy: {
        '/api': versLaProduction,
        '/.netlify': versLaProduction,
        '/modules': versLaProduction,
        '/img': versLaProduction,
        '/apple-touch-icon.png': versLaProduction,
      },
    },
  }
})
