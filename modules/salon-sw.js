/* Le travailleur de l'écran du stand (/video).
 *
 * Seule la page /video l'installe (VideoView.vue), et seulement sur l'appareil
 * qui l'ouvre : la tablette du stand. Il garde sur l'appareil ce que le stand
 * montre, pour tenir sur le Wi-Fi faible d'un salon :
 *  - les films (/video/...), téléchargés un à un dès que la page le demande,
 *    puis servis depuis l'appareil, par morceaux comme le demande le lecteur
 *    vidéo (Safari ne lit pas un film sans réponse partielle) ;
 *  - les fichiers construits (leur nom change à chaque version) : gardés pour
 *    toujours, servis sans réseau ;
 *  - les images, la police et les scripts partagés : servis depuis l'appareil,
 *    relus en arrière-plan ;
 *  - les pages : toujours demandées au réseau d'abord, l'appareil ne répond
 *    qu'après quatre secondes sans réponse ou sans réseau.
 * Il ne touche ni aux fonctions (/api/), ni à la mesure d'audience (/ph/), ni à
 * un autre site (Supabase, Mapbox, IGN, Chantiers). */

const FILMS = 'salon-films-1'
const FICHIERS = 'salon-fichiers-1'
const PAGES = 'salon-pages-1'
const GARDES = [FILMS, FICHIERS, PAGES]
const ATTENTE_PAGE = 4000
const FICHIERS_MAX = 800

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const nom of await caches.keys()) if (nom.startsWith('salon-') && !GARDES.includes(nom)) await caches.delete(nom)
    await self.clients.claim()
  })())
})

const construit = (p) => /^\/(home\/|carte-publique\/|admin\/)?assets\//.test(p)
const partage = (p) => /^\/(img|charte|audio)\//.test(p) || /^\/modules\/(theme-init|analytics)\.js$/.test(p)
const jamais = (p) => /^\/(api|ph|\.netlify)\//.test(p)

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin || jamais(url.pathname)) return
  if (url.pathname.startsWith('/video/')) e.respondWith(film(req))
  else if (construit(url.pathname)) e.respondWith(depuisLAppareil(req, FICHIERS))
  else if (partage(url.pathname)) e.respondWith(relu(req, e))
  else if (req.mode === 'navigate') e.respondWith(page(req))
})

/* Un film : depuis l'appareil s'il y est, par morceaux, sinon depuis le réseau. */
async function film(req) {
  const garde = await caches.open(FILMS).then((c) => c.match(req.url))
  if (!garde) return fetch(req)
  return req.headers.has('range') ? enMorceau(req.headers.get('range'), garde) : garde
}

async function enMorceau(plage, reponse) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(plage.trim())
  const contenu = await reponse.blob()
  const taille = contenu.size
  if (!m || (!m[1] && !m[2])) return new Response(contenu, { headers: reponse.headers })
  let debut = m[1] ? Number(m[1]) : Math.max(0, taille - Number(m[2]))
  let fin = m[1] && m[2] ? Number(m[2]) : taille - 1
  fin = Math.min(fin, taille - 1)
  if (debut >= taille || debut > fin) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${taille}` } })
  return new Response(contenu.slice(debut, fin + 1), {
    status: 206,
    headers: {
      'Content-Type': reponse.headers.get('Content-Type') || 'video/mp4',
      'Content-Range': `bytes ${debut}-${fin}/${taille}`,
      'Content-Length': String(fin - debut + 1),
      'Accept-Ranges': 'bytes',
    },
  })
}

async function depuisLAppareil(req, nom) {
  const cache = await caches.open(nom)
  const garde = await cache.match(req)
  if (garde) return garde
  const rep = await fetch(req)
  if (rep.ok && rep.type === 'basic') cache.put(req, rep.clone()).catch(() => {})
  return rep
}

async function relu(req, e) {
  const cache = await caches.open(FICHIERS)
  const garde = await cache.match(req)
  const frais = fetch(req).then((rep) => {
    if (rep.ok && rep.type === 'basic') cache.put(req, rep.clone()).catch(() => {})
    return rep
  })
  if (garde) {
    e.waitUntil(frais.catch(() => {}))
    return garde
  }
  return frais
}

async function page(req) {
  const cache = await caches.open(PAGES)
  const reseau = fetch(req).then((rep) => {
    if (rep.ok && rep.type === 'basic' && !rep.redirected) cache.put(req, rep.clone()).catch(() => {})
    return rep
  })
  const delai = new Promise((resoudre) => setTimeout(resoudre, ATTENTE_PAGE))
  const premiere = await Promise.race([reseau.catch(() => null), delai])
  if (premiere) return premiere
  const garde = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }))
  return garde || reseau
}

/* La page du stand dit quoi garder : ses films et les écrans qu'elle ouvre.
 * Les films se téléchargent un à un (un Wi-Fi de salon ne supporte pas tout à
 * la fois) et ne se retéléchargent que s'ils ont changé. Les écrans sont lus
 * avec les fichiers qu'ils chargent d'emblée. */
let enCours = null
self.addEventListener('message', (e) => {
  if (e.origin && e.origin !== self.location.origin) return
  const d = e.data
  if (d?.type !== 'salon:garder' || enCours) return
  const films = (Array.isArray(d.films) ? d.films : []).filter((u) => typeof u === 'string' && u.startsWith('/video/'))
  const pages = (Array.isArray(d.pages) ? d.pages : []).filter((u) => typeof u === 'string' && u.startsWith('/') && !u.startsWith('//'))
  const fichiers = (Array.isArray(d.fichiers) ? d.fichiers : []).filter((u) => typeof u === 'string' && u.startsWith('/') && !u.startsWith('//'))
  enCours = garder(films, pages, fichiers).finally(() => { enCours = null })
  e.waitUntil(enCours)
})

async function garder(films, pages, fichiers) {
  for (const f of fichiers) {
    const p = new URL(f, self.location.origin).pathname
    if (construit(p) || partage(p)) await depuisLAppareil(new Request(f), FICHIERS).catch(() => {})
  }
  for (const p of pages) await garderPage(p).catch(() => {})
  await elaguer()
  const cache = await caches.open(FILMS)
  for (const f of films) await garderFilm(cache, f).catch(() => {})
  for (const client of await self.clients.matchAll()) client.postMessage({ type: 'salon:garde', films: (await cache.keys()).length })
}

async function garderFilm(cache, adresse) {
  const garde = await cache.match(adresse)
  if (garde) {
    const tete = await fetch(adresse, { method: 'HEAD', cache: 'no-store' }).catch(() => null)
    const etiquette = tete?.headers.get('etag')
    if (!tete?.ok || !etiquette || etiquette === garde.headers.get('etag')) return
  }
  const rep = await fetch(adresse, { cache: 'no-store' })
  if (rep.ok && rep.status === 200) await cache.put(adresse, rep)
}

async function garderPage(adresse) {
  const rep = await fetch(adresse, { cache: 'no-store' })
  // Une page redirigée ne se rejoue pas depuis l'appareil (Safari la refuse)
  if (!rep.ok || rep.redirected) return
  await caches.open(PAGES).then((c) => c.put(adresse, rep.clone()))
  const html = await rep.text()
  const fichiers = new Set()
  for (const m of html.matchAll(/(?:src|href)="(\/[^"#?]+\.(?:js|mjs|css|woff2|svg|webp|png))"/g)) fichiers.add(m[1])
  for (const f of fichiers) {
    if (construit(f) || partage(f)) await depuisLAppareil(new Request(f), FICHIERS).catch(() => {})
  }
}

// Les fichiers construits s'ajoutent à chaque version du site : au-delà de la
// borne, les plus anciens partent (ils reviennent du réseau s'ils servent encore).
async function elaguer() {
  const cache = await caches.open(FICHIERS)
  const cles = await cache.keys()
  for (const cle of cles.slice(0, Math.max(0, cles.length - FICHIERS_MAX))) await cache.delete(cle)
}
