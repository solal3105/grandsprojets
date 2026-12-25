// Tire en PNG les icônes des modules et le symbole du logo, là où un SVG ne
// passe pas : les e-mails, l'onglet et l'écran d'accueil de Safari.
//   node scripts/icones.mjs
// Sources : charte/modules/*.svg (les icônes) et img/logo-min-new.svg (le
// symbole officiel). Rendu par le Chromium de Playwright, comme og-images.mjs.
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ICONES = resolve(ROOT, 'charte/modules')
const SYMBOLE = resolve(ROOT, 'img/logo-min-new.svg')

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {})
const page = await browser.newPage()

/* `part` : la place du dessin dans le carré ; `fond` : les écrans d'accueil
 * demandent un carré plein, sinon la transparence y devient noire. */
async function tirer(source, sortie, cote, { part = 1, fond = '' } = {}) {
  await page.setViewportSize({ width: cote, height: cote })
  const svg = readFileSync(source).toString('base64')
  await page.setContent(`<body style="margin:0;display:grid;place-items:center;height:100vh;background:${fond || 'transparent'}">
<img src="data:image/svg+xml;base64,${svg}" style="width:${part * 100}%;height:${part * 100}%;object-fit:contain"></body>`, { waitUntil: 'load' })
  await page.screenshot({ path: resolve(ROOT, sortie), omitBackground: !fond })
  console.log(sortie)
}

mkdirSync(resolve(ICONES, 'png'), { recursive: true })
for (const fichier of readdirSync(ICONES).filter((f) => f.endsWith('.svg'))) {
  const cle = fichier.replace('.svg', '')
  await tirer(resolve(ICONES, fichier), `charte/modules/png/${cle}.png`, 96)
}
// Les deux applications qui portent l'icône de leur module dans l'onglet
for (const cle of ['diagnostic', 'chantiers']) {
  await tirer(resolve(ICONES, `${cle}.svg`), `charte/modules/png/${cle}-180.png`, 180, { part: 0.74, fond: '#fff' })
}
await tirer(SYMBOLE, 'home-src/public/img/logos/marque.png', 96)
await tirer(SYMBOLE, 'apple-touch-icon.png', 180, { part: 0.74, fond: '#fff' })
await browser.close()
