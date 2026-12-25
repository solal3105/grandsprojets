// Génère les images de partage (Open Graph) du site : une générale et une par
// module, en 1200 x 630, à partir des vraies captures du produit.
//   node scripts/og-images.mjs
// Sortie : home-src/public/img/og/*.jpg (servies sous /img/og/ après le build
// du site). Rendu par le Chromium de Playwright, dans la police et les couleurs
// de la charte (charte/), lues dans ses fichiers : rien n'est chargé en ligne.
// L'image d'OpenArrêté (openarrete.jpg) suit la marque du générateur et ne se
// refait pas ici.
import { chromium } from '@playwright/test'
import { readFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PUB = resolve(ROOT, 'home-src/public')
const OUT = resolve(PUB, 'img/og')

const dataUrl = (rel) => {
  const buf = readFileSync(resolve(PUB, rel))
  const type = rel.endsWith('.png') ? 'image/png' : rel.endsWith('.webp') ? 'image/webp' : 'image/jpeg'
  return `data:${type};base64,${buf.toString('base64')}`
}

// Les titres reprennent ceux des pages de modules ; la couleur de chaque
// module vient de la charte (--mod-<clé>).
const MODULES = [
  {
    key: 'carte', name: 'Carte des projets urbains',
    titre: 'Chaque projet de votre commune a sa fiche sur la carte',
    texte: 'Une carte à vos couleurs, consultée sans compte ni application.',
    capture: 'img/modules/carte.webp',
  },
  {
    key: 'travaux', name: 'Travaux du quotidien',
    titre: 'Les chantiers du quotidien, avec leurs dates',
    texte: "Sur une carte : les riverains savent ce qui se passe sans appeler la mairie.",
    capture: 'img/modules/travaux.webp',
  },
  {
    key: 'participer', name: 'Signalement',
    titre: 'Vos habitants vous signalent un problème',
    texte: 'En deux minutes et sans compte. Vous décidez de ce qui devient public.',
    capture: 'img/modules/participer.webp',
  },
  {
    key: 'chantiers', name: 'Chantiers et arrêtés',
    titre: 'Les permissions de voirie et les arrêtés instruits en ligne',
    texte: "Les entreprises déposent, vos services instruisent dans un fil daté.",
    capture: 'img/chantiers/instruction.webp',
  },
  {
    key: 'diagnostic', name: 'Diagnostic terrain',
    titre: 'Une question sur un lieu, une réponse sourcée',
    texte: "L'assistant répond avec la carte, chaque phrase citant sa source.",
    // La réponse et sa carte, lisibles à cette taille : la capture entière y
    // serait illisible
    capture: 'img/assistant/reponse.webp', zoom: 'scale(1.45)', origine: '62% 22%',
  },
]

// L'icône en couleur d'un module (charte/modules/)
const icone = (key) => `data:image/svg+xml;base64,${readFileSync(resolve(ROOT, `charte/modules/${key}.svg`)).toString('base64')}`

const LOGO = dataUrl('img/logos/classic_color.png')

// La charte telle quelle : ses variables (encre, papier, modules) et Geist, dont
// les fichiers passent dans la page
const CHARTE = readFileSync(resolve(ROOT, 'charte/charte.css'), 'utf8')
const POLICES = readFileSync(resolve(ROOT, 'charte/polices.css'), 'utf8').replace(
  /url\(\.\/([^)]+)\)/g,
  (_, fichier) => `url(data:font/woff2;base64,${readFileSync(resolve(ROOT, 'charte', fichier)).toString('base64')})`,
)

const BASE_CSS = `${POLICES}${CHARTE}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:'Geist Variable',sans-serif;color:var(--ink);background:var(--paper);position:relative;
  -webkit-font-smoothing:antialiased}
h1{font-weight:600;letter-spacing:-0.035em;line-height:1.06;color:var(--ink);text-wrap:balance}
.logo{height:52px;width:auto;display:block;align-self:flex-start}
.url{font-weight:600;font-size:22px;letter-spacing:-0.01em;color:var(--ink)}
.url span{color:var(--t)}
.doux{background:color-mix(in srgb,var(--t) 10%,#fff)}
.cadre{border-radius:14px;overflow:hidden;box-shadow:0 24px 48px -16px rgb(0 0 0 / 30%),0 0 0 1px rgb(0 0 0 / 6%)}
`

function moduleHtml(m) {
  return `<!doctype html><html><head><meta charset="utf-8">
<style>${BASE_CSS}
body{--t:var(--mod-${m.key})}
.gauche{position:absolute;left:64px;top:60px;bottom:56px;width:492px;display:flex;flex-direction:column}
.module img{width:56px;height:56px}
.module{display:flex;align-items:center;gap:14px;margin-top:40px;font-size:24px;font-weight:500;letter-spacing:-0.01em;color:var(--t)}
h1{margin-top:14px;font-size:50px}
p{margin-top:20px;font-size:22px;line-height:1.4;color:var(--ink-soft);text-wrap:pretty}
.url{margin-top:auto}
.socle{position:absolute;left:612px;top:56px;right:-48px;bottom:56px;border-radius:32px}
.ecran{position:absolute;left:652px;top:115px;width:640px;height:400px}
.ecran img{display:block;width:100%;height:100%;object-fit:cover;object-position:left top}
</style></head><body>
<div class="gauche">
  <img class="logo" src="${LOGO}" alt="">
  <div class="module"><img src="${icone(m.key)}" alt="">${m.name}</div>
  <h1>${m.titre}</h1>
  <p>${m.texte}</p>
  <div class="url">openprojets.com<span>/${m.key}</span></div>
</div>
<div class="socle doux"></div>
<div class="ecran cadre"><img src="${dataUrl(m.capture)}" alt="" style="transform:${m.zoom || 'none'};transform-origin:${m.origine || '0 0'}"></div>
</body></html>`
}

function generalHtml() {
  const tuiles = MODULES.map((m) => `
  <div class="tuile" style="--t:var(--mod-${m.key})">
    <div class="vignette doux"><img class="cadre" src="${dataUrl(m.capture)}" alt=""></div>
    <div class="nom"><img src="${icone(m.key)}" alt="">${m.name}</div>
  </div>`).join('')
  // Le titre de l'accueil du site, mot pour mot
  return `<!doctype html><html><head><meta charset="utf-8">
<style>${BASE_CSS}
h1{position:absolute;left:64px;top:54px;font-size:52px}
h1 span{display:block;color:var(--ink-muted)}
.sous{position:absolute;left:64px;top:196px;font-size:22px;color:var(--ink-soft)}
.tuiles{position:absolute;left:64px;right:64px;top:244px;display:grid;grid-template-columns:repeat(5,1fr);gap:16px}
.vignette{position:relative;height:208px;border-radius:20px;overflow:hidden}
.vignette img{position:absolute;left:16px;top:20px;height:230px;width:auto;border-radius:10px}
.nom img{width:36px;height:36px;flex-shrink:0}
.nom{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:19px;font-weight:600;line-height:1.15;letter-spacing:-0.01em}
.pied{position:absolute;left:64px;right:64px;bottom:34px;display:flex;align-items:flex-end;justify-content:space-between}
.pied .logo{height:44px}
</style></head><body>
<h1>Projets, chantiers, signalements.<span>Une seule carte pour votre territoire.</span></h1>
<div class="sous">Cinq modules, vous n'activez que ce qui vous sert.</div>
<div class="tuiles">${tuiles}</div>
<div class="pied"><div class="url">openprojets.com</div><img class="logo" src="${LOGO}" alt=""></div>
</body></html>`
}

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
const render = async (html, name) => {
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: resolve(OUT, `${name}.jpg`), type: 'jpeg', quality: 88 })
  console.log('img/og/' + name + '.jpg')
}
await render(generalHtml(), 'open-projets')
for (const m of MODULES) await render(moduleHtml(m), m.key)
await browser.close()
