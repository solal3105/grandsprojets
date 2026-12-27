/* L'image de la carte postale : 100 x 148 mm à 300 points par pouce, soit
 * 1181 x 1748 pixels, peinte dans un canvas plutôt que confiée à l'impression
 * du navigateur. Une page imprimée dépend des marges, du navigateur et du
 * pilote ; une image, non. Ce qui est téléchargé et ce qui sort de
 * l'imprimante sont le même objet.
 *
 * Ses proportions et ses couleurs sont celles de format.js, que lit aussi
 * l'aperçu à l'écran : il cadre et s'écrit comme le papier. */
import { CONTACT_EMAIL } from '@admin/contact.js'
import qr from '@/assets/carte-postale/qr.svg'
import { FORMAT, PAPIER } from './format.js'

const DPI = 300
const MM = DPI / 25.4
const L = Math.round(100 * MM) // 1181
const H = Math.round(148 * MM) // 1748

const IMAGE_H = Math.round(H * FORMAT.image)
const MARGE = Math.round(L * FORMAT.marge)
const SECURITE = Math.ceil(5 * MM)
const INSCRIPTION_BAS_PLEINE = Math.round(12 * MM)
const SIGNATURE_COLONNE = Math.round(16 * MM)
const SIGNATURE_LOGO = Math.round(14 * MM)
const SIGNATURE_ECART = Math.round(3 * MM)
const POLICE = '"Geist Variable", sans-serif'

/** Les logos, servis par le site (/img/), hors du build. */
export const LOGOS = Object.freeze({ couleur: '/img/logos/classic_color.png', blanc: '/img/logos/square_white.png' })

/** Le même contact et le même QR sur l'aperçu et sur le papier. Le QR, embarqué,
 * encode `adresse` avec une zone blanche de quatre modules de chaque côté (24 mm,
 * correction M). Si l'adresse change, le régénérer avec qrcode-generator (installé
 * dans home-src) : qrcode(0, 'M'), addData(adresse), make(), puis
 * createSvgTag({ cellSize: 6, margin: 24, title: 'Ouvrir le site Open Projets' }). */
export const CONTACT = Object.freeze({
  email: CONTACT_EMAIL,
  telephone: '07 60 77 16 13',
  adresse: 'https://openprojets.com/l/carte-postale',
  site: 'openprojets.com',
  qr,
})

export const MENTION_IGN = 'Fond de carte © IGN, Géoplateforme'

function charger(src) {
  return new Promise((ok) => {
    const img = new Image()
    // Sans cela, le canvas serait « teinté » et refuserait de rendre l'image
    img.crossOrigin = 'anonymous'
    img.onload = () => ok(img)
    img.onerror = () => ok(null)
    img.src = src
  })
}

/* Les morceaux d'un paragraphe entre lesquels une ligne peut se couper, comme
 * dans l'aperçu (`overflow-wrap: anywhere`) : à une espace, qui ouvre le
 * morceau suivant, et après un trait d'union, qui reste en fin de ligne
 * (« Saint-Remy-en- » puis « Bouzemont »). Les traits et espaces insécables
 * (une période, epoques.js) ne coupent pas. */
const morceaux = (paragraphe) => paragraphe.split(' ').flatMap((mot, i) => mot.split(/(?<=-)/).map((m, j) => (i && !j ? ` ${m}` : m)))

/** Les lignes d'un texte dans une largeur, retours forcés compris. */
function lignes(ctx, texte, largeurMax) {
  const tient = (t) => ctx.measureText(t).width <= largeurMax
  const sortie = []
  for (const paragraphe of String(texte || '').split('\n')) {
    let courante = ''
    for (const morceau of morceaux(paragraphe)) {
      if (courante && tient(courante + morceau)) {
        courante += morceau
        continue
      }
      if (courante) sortie.push(courante)
      courante = morceau.trimStart()
      // En dernier recours, un mot plus large que la colonne se coupe là où elle s'arrête, comme à l'écran
      while (courante.length > 1 && !tient(courante)) {
        const lettres = Array.from(courante)
        let n = lettres.length - 1
        while (n > 1 && !tient(lettres.slice(0, n).join(''))) n--
        sortie.push(lettres.slice(0, n).join(''))
        courante = lettres.slice(n).join('')
      }
    }
    sortie.push(courante)
  }
  return sortie
}

function ecrire(ctx, texte, x, y, largeurMax, interligne) {
  for (const [i, ligne] of lignes(ctx, texte, largeurMax).entries()) ctx.fillText(ligne, x, y + i * interligne)
}

// Remplit la zone en gardant les proportions de la source, comme `cover`
function couvrir(ctx, img, x, y, l, h) {
  const r = Math.max(l / img.width, h / img.height)
  ctx.drawImage(img, x + (l - img.width * r) / 2, y + (h - img.height * r) / 2, img.width * r, img.height * r)
}

/* Les polices doivent être réellement chargées avant de peindre : un canvas
 * n'attend pas, il dessinerait avec la police de repli sans prévenir. */
async function policesPretes() {
  if (!document.fonts) return
  await Promise.all(['700 48px', '600 54px', '400 24px'].map((f) => document.fonts.load(`${f} "Geist Variable"`))).catch(() => {})
  await document.fonts.ready
}

const sansOmbre = (ctx) => {
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
}

// Le bandeau : le logo en couleur, l'accroche, le contact et le QR
async function peindreBandeau(ctx, accroche) {
  const hB = H - IMAGE_H
  ctx.fillStyle = PAPIER.fond
  ctx.fillRect(0, IMAGE_H, L, hB)

  const qrTaille = Math.round(L * FORMAT.qr)
  const qrX = L - MARGE - qrTaille
  const colonne = qrX - MARGE - 40

  /* Le logo en couleur ouvre le bandeau : c'est la seule note vive de l'objet,
   * et elle signe qui l'a fabriqué. */
  let y = IMAGE_H + Math.round(L * 0.03)
  const logo = await charger(LOGOS.couleur)
  if (logo) {
    const lLogo = Math.round(L * 0.22)
    const hLogo = Math.round((logo.height / logo.width) * lLogo)
    ctx.drawImage(logo, MARGE, y, lLogo, hLogo)
    y += hLogo + 52
  } else {
    y += 40
  }

  ctx.textBaseline = 'alphabetic'
  ctx.font = `700 48px ${POLICE}`
  ctx.fillStyle = PAPIER.encre
  const n = lignes(ctx, accroche, colonne).length
  ecrire(ctx, accroche, MARGE, y, colonne, 62)
  y += (n - 1) * 62 + 90

  // Le contact est détaché de l'accroche pour rester facile à repérer
  ctx.font = `600 38px ${POLICE}`
  ctx.fillText(CONTACT.email, MARGE, y)
  ctx.fillText(CONTACT.telephone, MARGE, y + 48)

  const code = await charger(CONTACT.qr)
  if (!code) throw new Error('Le QR code de la carte postale est indisponible.')
  const qrY = IMAGE_H + Math.round((hB - (qrTaille + 42)) / 2)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(code, qrX, qrY, qrTaille, qrTaille)
  ctx.imageSmoothingEnabled = true
  ctx.font = `400 28px ${POLICE}`
  ctx.fillStyle = PAPIER.gris
  ctx.textAlign = 'center'
  ctx.fillText(CONTACT.site, qrX + qrTaille / 2, qrY + qrTaille + 34)
  ctx.textAlign = 'left'
}

// La part de la seconde époque, à droite du curseur ou dans le cercle ; puis sa limite
function tracerPart(ctx, { forme, part }, h) {
  ctx.beginPath()
  if (forme === 'curseur') ctx.rect(part.x * L, 0, L - part.x * L, h)
  else ctx.arc(part.x * L, part.y * h, part.r * L, 0, 2 * Math.PI)
}
function tracerLimite(ctx, comparaison, h) {
  const { forme, part } = comparaison
  if (forme !== 'curseur') return tracerPart(ctx, comparaison, h)
  ctx.beginPath()
  ctx.moveTo(part.x * L, 0)
  ctx.lineTo(part.x * L, h)
}

/* La seconde époque dans sa part, puis sa limite : un trait blanc bordé d'un
 * filet sombre, lisible sur un toit clair comme sur un champ sombre, sans
 * ombre portée. */
function peindreSeconde(ctx, comparaison, seconde, h) {
  ctx.save()
  tracerPart(ctx, comparaison, h)
  ctx.clip()
  couvrir(ctx, seconde, 0, 0, L, h)
  ctx.restore()

  const trait = Math.round(L * FORMAT.trait)
  for (const [couleur, epaisseur] of [[PAPIER.filet, trait + 4], ['#ffffff', trait]]) {
    tracerLimite(ctx, comparaison, h)
    ctx.strokeStyle = couleur
    ctx.lineWidth = epaisseur
    ctx.stroke()
  }
}

/** La taille de la photo sur le papier, pour que la capture de la carte ait le bon cadrage. */
export const tailleImage = (bandeau) => ({ largeur: L, hauteur: bandeau ? IMAGE_H : H })

/** La carte postale peinte. Sans bandeau, la photo couvre les 148 mm, avec la
 * mention IGN (obligatoire) en bas à gauche et la signature en bas à droite.
 * `comparaison` pose une seconde époque dans sa part : `forme` (curseur ou
 * cercle), `part` (en fractions de la photo) et son `image`. */
export async function composer({ image, comparaison = null, inscription, accroche, bandeau = true }) {
  await policesPretes()
  const c = document.createElement('canvas')
  c.width = L
  c.height = H
  const ctx = c.getContext('2d')
  const hImage = bandeau ? IMAGE_H : H

  ctx.fillStyle = PAPIER.fond
  ctx.fillRect(0, 0, L, H)
  const fond = image ? await charger(image) : null
  if (fond) couvrir(ctx, fond, 0, 0, L, hImage)
  else {
    ctx.fillStyle = PAPIER.nuit
    ctx.fillRect(0, 0, L, hImage)
  }
  if (comparaison) {
    // Une moitié de comparaison ne s'imprime pas : sans la seconde image, on s'arrête
    const seconde = await charger(comparaison.image)
    if (!seconde) throw new Error("L'image de la seconde époque est illisible.")
    peindreSeconde(ctx, comparaison, seconde, hImage)
  }

  // Le voile du bas détache l'inscription, quelle que soit la photo
  const voile = ctx.createLinearGradient(0, hImage * 0.54, 0, hImage)
  voile.addColorStop(0, 'rgba(6,10,18,0)')
  voile.addColorStop(1, 'rgba(6,10,18,0.86)')
  ctx.fillStyle = voile
  ctx.fillRect(0, hImage * 0.54, L, hImage * 0.46)

  if (inscription) {
    ctx.font = `600 54px ${POLICE}`
    ctx.fillStyle = '#ffffff'
    ctx.textBaseline = 'alphabetic'
    ctx.shadowColor = 'rgba(0,0,0,0.65)'
    ctx.shadowBlur = 22
    ctx.shadowOffsetY = 3
    const largeur = L - MARGE * 2 - (bandeau ? 0 : SIGNATURE_COLONNE + SIGNATURE_ECART)
    const n = lignes(ctx, inscription, largeur).length
    const base = (bandeau ? IMAGE_H - 74 : H - INSCRIPTION_BAS_PLEINE) - (n - 1) * 64
    ecrire(ctx, inscription, MARGE, base, largeur, 64)
    sansOmbre(ctx)
  }

  if (bandeau) await peindreBandeau(ctx, accroche)

  // La mention IGN garde 5 mm sous ses lettres descendantes ; sur la photo, en blanc
  ctx.font = `400 24px ${POLICE}`
  ctx.fillStyle = bandeau ? PAPIER.gris : 'rgba(255,255,255,0.82)'
  if (!bandeau) {
    ctx.shadowColor = 'rgba(0,0,0,0.6)'
    ctx.shadowBlur = 8
  }
  const mention = ctx.measureText(MENTION_IGN)
  const site = ctx.measureText(CONTACT.site)
  const base = H - SECURITE - Math.max(mention.actualBoundingBoxDescent, bandeau ? 0 : site.actualBoundingBoxDescent)
  ctx.fillText(MENTION_IGN, MARGE, base)

  if (!bandeau) {
    const centre = L - MARGE - SIGNATURE_COLONNE / 2
    ctx.textAlign = 'center'
    ctx.fillText(CONTACT.site, centre, base)
    ctx.textAlign = 'left'
    sansOmbre(ctx)
    const logo = await charger(LOGOS.blanc)
    if (logo) {
      const hLogo = Math.round((logo.height / logo.width) * SIGNATURE_LOGO)
      const yLogo = base - site.actualBoundingBoxAscent - Math.round(1.4 * MM) - hLogo
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(logo, centre - SIGNATURE_LOGO / 2, yLogo, SIGNATURE_LOGO, hLogo)
    }
  }
  sansOmbre(ctx)
  return c
}

export function telecharger(canvas, nom) {
  const a = document.createElement('a')
  a.download = `${nom}.png`
  a.href = canvas.toDataURL('image/png')
  a.click()
}

/* L'impression ne montre que cette image, au format exact (règle @page de la
 * page) : la boîte n'apparaît qu'à l'impression. L'image est décodée avant
 * l'ouverture du dialogue et reste en place jusqu'à sa fermeture : certains
 * navigateurs rendent la main avant, aucun minuteur ne doit la retirer pendant
 * qu'on choisit le papier. Le pilote de l'imprimante peut encore imposer son
 * papier : choisir alors 100 x 148 mm, une échelle de 100 % et le mode sans
 * bordure. */
export async function imprimer(canvas, boite) {
  const img = new Image()
  img.alt = 'Carte postale prête à imprimer'
  img.src = canvas.toDataURL('image/png')
  await img.decode()
  boite.replaceChildren(img)
  window.addEventListener('afterprint', () => boite.replaceChildren(), { once: true })
  window.print()
}

/** Le nom du fichier téléchargé : la commune et l'année de chaque époque, sans accent ni espace. */
export const nomDuFichier = (commune, ...annees) => `carte-postale-${String(commune || 'commune').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${annees.map((a) => a || 'aujourdhui').join('-')}`
