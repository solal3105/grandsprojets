/* Les repères des points (signalements) : une goutte pleine de la couleur de la
 * catégorie, cerclée de blanc, l'icône de la catégorie en blanc. Dessinés à la
 * demande de Mapbox (« styleimagemissing ») ou d'avance (preparerPictos), une
 * fois par couleur et par icône, en double définition. L'icône est une classe Font Awesome saisie par
 * la collectivité : son caractère est lu dans la feuille de Font Awesome, sans
 * table de correspondance. */
const DEFINITION = 2
const RAYON = 15
const QUEUE = 8
const MARGE = 6
const POLICE_ICONES = '"Font Awesome 6 Free"'

let police = null
/** Attend la police des icônes : sans elle, un repère dessiné serait vide. */
export const attendrePoliceIcones = () => (police ||= document.fonts.load(`900 16px ${POLICE_ICONES}`).catch(() => []))

const caracteres = new Map()
function caractere(classe) {
  if (!caracteres.has(classe)) {
    const i = document.createElement('i')
    i.className = classe
    i.setAttribute('aria-hidden', 'true')
    i.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none'
    document.body.append(i)
    const contenu = getComputedStyle(i, '::before').content
    i.remove()
    caracteres.set(classe, contenu && contenu !== 'none' ? contenu.replace(/^["']|["']$/g, '') : '')
  }
  return caracteres.get(classe)
}

const PREFIXE = 'op-picto|'
/** Le nom de l'image d'un repère, tel que le style le demande. */
export const nomPicto = (couleur, icone, grand = false) => `${PREFIXE}${grand ? 'g' : 'n'}|${couleur}|${icone}`
export const estPicto = (nom) => String(nom).startsWith(PREFIXE)

/** L'image d'un repère, prête pour map.addImage. */
export function dessinerPicto(nom) {
  const [, taille, couleur, icone] = nom.split('|')
  const k = (taille === 'g' ? 1.3 : 1) * DEFINITION
  const r = RAYON * k
  const largeur = Math.ceil((RAYON + MARGE) * 2 * k)
  const hauteur = Math.ceil((RAYON * 2 + QUEUE + MARGE * 2) * k)
  const toile = new OffscreenCanvas(largeur, hauteur)
  const ctx = toile.getContext('2d')
  const cx = largeur / 2
  const cy = MARGE * k + r
  const pointe = cy + r + QUEUE * k
  const a = 0.72

  const goutte = () => {
    ctx.beginPath()
    ctx.arc(cx, cy, r, Math.PI / 2 + a, Math.PI / 2 - a + Math.PI * 2)
    ctx.quadraticCurveTo(cx + r * 0.28, pointe - QUEUE * k * 0.35, cx, pointe)
    ctx.quadraticCurveTo(cx - r * 0.28, pointe - QUEUE * k * 0.35, cx - r * Math.sin(a), cy + r * Math.cos(a))
    ctx.closePath()
  }

  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)'
  ctx.shadowBlur = 6 * k
  ctx.shadowOffsetY = 2 * k
  goutte()
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.restore()

  // La pastille de couleur, dans un liseré blanc
  ctx.beginPath()
  ctx.arc(cx, cy, r - 2.2 * k, 0, Math.PI * 2)
  ctx.fillStyle = couleur
  ctx.fill()

  const signe = caractere(icone)
  if (signe) {
    ctx.fillStyle = '#ffffff'
    ctx.font = `900 ${Math.round(12.5 * k)}px ${POLICE_ICONES}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(signe, cx, cy + 0.5 * k)
  }
  return ctx.getImageData(0, 0, largeur, hauteur)
}

/** Le décalage qui pose la pointe du repère sur le point (`icon-offset`, ancre en bas). */
export const decalagePicto = (grand = false) => [0, MARGE * (grand ? 1.3 : 1)]

const ajouter = (map, nom) => { if (!map.hasImage(nom)) map.addImage(nom, dessinerPicto(nom), { pixelRatio: DEFINITION }) }

/** Dessine les repères que le style demande (« styleimagemissing »), une fois chacun. */
export function brancherPictos(map) {
  map.on('styleimagemissing', (e) => { if (estPicto(e.id)) ajouter(map, e.id) })
}

/**
 * Dessine d'avance les repères qu'une couche peut montrer, à sa pose. Mapbox
 * (3.36) abandonne une image de la carte par tuile quand une image s'ajoute au
 * style alors qu'une entité de la source porte un état (le survol) et que la
 * source a des repères : la carte resterait figée. Dessinés ici, ils ne
 * s'ajoutent plus sous le pointeur (le grand repère d'un signalement ouvert,
 * l'icône d'un chantier qui paraît en zoomant).
 */
export function preparerPictos(map, noms) {
  for (const nom of new Set(noms)) ajouter(map, nom)
}
