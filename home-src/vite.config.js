import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'
import { createReadStream, statSync } from 'fs'

/* Le site vitrine, servi à la racine du domaine.
 *
 * Le build sort dans /home/ (dossier suivi par git). Netlify sert `/` et les
 * adresses des pages depuis ce dossier (_redirects), les assets hachés depuis
 * /home/assets/ (réécriture de /assets/*), et les fichiers de public/ depuis
 * /home/img/ et /home/audio/ en repli quand la racine du dépôt n'a pas le
 * fichier. La base reste `/` : les pages se référencent sans préfixe.
 *
 * Mesure d'audience : le site partage le module de la racine du dépôt
 * (`modules/analytics.js`), servi par Netlify sur `/modules/analytics.js`
 * comme pour tous les autres espaces. Une copie propre au site divergerait au
 * premier changement de configuration PostHog.
 * - build : la balise est injectée ici plutôt qu'écrite dans index.html, sinon
 *   Vite chercherait le fichier dans home-src/.
 * - `head-prepend` est OBLIGATOIRE : les scripts différés s'exécutent dans
 *   l'ordre du document, et le bundle Vue déclenche sa navigation initiale dès
 *   son évaluation. Injectée en fin de <head>, la balise se chargeait après,
 *   et la page vue de l'accueil, la plus consultée du site, n'était jamais
 *   comptée.
 * - dev : le serveur Vite (:5173) ne connaît pas la racine du dépôt, ce
 *   middleware lui sert le fichier pour que /modules/analytics.js réponde. */
const ANALYTICS_SOURCE = resolve(__dirname, '../modules/analytics.js')

function sharedAnalytics() {
  return {
    name: 'openprojets-shared-analytics',
    transformIndexHtml() {
      return [{
        tag: 'script',
        attrs: {
          defer: true,
          src: '/modules/analytics.js',
          'data-op-space': 'home',
          // SPA : les pages vues sont émises par le routeur (src/router.js)
          'data-op-pageview': 'manual',
        },
        injectTo: 'head-prepend',
      }]
    },
    configureServer(server) {
      server.middlewares.use('/modules/analytics.js', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript')
        const flux = createReadStream(ANALYTICS_SOURCE)
        // Sans ce gestionnaire, un fichier absent lèverait une exception non
        // capturée et tuerait le serveur de développement.
        flux.on('error', () => { res.statusCode = 404; res.end('') })
        flux.pipe(res)
      })
    },
  }
}

/* Les vidéos du site vivent à la racine du dépôt, sous /video/ (voir
 * video/README.md), et Netlify les sert en production. En développement, le
 * serveur Vite ne connaît pas ce dossier : ce middleware le lui sert, par
 * morceaux quand le navigateur le demande (sans quoi on ne peut pas avancer
 * dans la vidéo). */
const VIDEO_DIR = resolve(__dirname, '../video')
const VIDEO_TYPES = { mp4: 'video/mp4', webp: 'image/webp', vtt: 'text/vtt' }

function rootVideos() {
  return {
    name: 'openprojets-root-videos',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/video', (req, res, next) => {
        const chemin = decodeURIComponent((req.url || '').split('?')[0])
        const type = VIDEO_TYPES[chemin.split('.').pop()]
        const fichier = resolve(VIDEO_DIR, `.${chemin}`)
        if (!type || !fichier.startsWith(`${VIDEO_DIR}/`)) return next()
        let taille
        try { taille = statSync(fichier).size } catch { return next() }
        res.setHeader('Content-Type', type)
        res.setHeader('Accept-Ranges', 'bytes')
        const plage = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '')
        let debut = 0, fin = taille - 1
        if (plage) {
          debut = plage[1] ? Number(plage[1]) : taille - Number(plage[2])
          fin = plage[1] && plage[2] ? Math.min(Number(plage[2]), taille - 1) : taille - 1
          res.statusCode = 206
          res.setHeader('Content-Range', `bytes ${debut}-${fin}/${taille}`)
        }
        res.setHeader('Content-Length', fin - debut + 1)
        const flux = createReadStream(fichier, { start: debut, end: fin })
        flux.on('error', () => { res.statusCode = 404; res.end('') })
        flux.pipe(res)
      })
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [vue(), tailwindcss(), sharedAnalytics(), rootVideos()],
  resolve: {
    alias: [
      // Les composants shadcn-vue de la gamme : un seul jeu, celui de l'administration
      { find: '@/components/ui', replacement: resolve(__dirname, '../admin-src/src/components/ui') },
      // L'icône Hugeicons au trait du preset, la même que celle de l'administration
      { find: '@/components/Icone.vue', replacement: resolve(__dirname, '../admin-src/src/components/Icone.vue') },
      // L'icône en couleur d'un module, partagée de même
      { find: '@/components/IconeModule.vue', replacement: resolve(__dirname, '../admin-src/src/components/IconeModule.vue') },
      // La fusion de classes de ces composants connaît l'échelle de textes du site
      { find: /^cn$/, replacement: resolve(__dirname, 'src/lib/utils.js') },
      // Les aides que l'administration et la carte partagent déjà (dates, nombres) : prises, pas recopiées
      { find: '@admin', replacement: resolve(__dirname, '../admin-src/src/lib') },
      { find: '@', replacement: resolve(__dirname, 'src') },
    ],
  },
  build: {
    outDir: resolve(__dirname, '../home'),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
  },
})
