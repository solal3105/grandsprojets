/**
 * Les photos de rue d'un document : la partie que le moteur désigne (section.photos, les jeux lus par street_photos)
 * porte une planche de quatre photos au plus, deux par rangée, chacune recadrée au même format, puis le crédit de
 * chaque auteur avec sa licence, que la licence oblige à citer. Les photos sont lues chez Panoramax au moment de faire
 * le document ; une photo que son serveur ne donne pas reste dehors, et la planche part avec les autres.
 */
import { dateLongue } from '@/lib/dates.js'
import { phraseDeCredit, photosDeLaReponse } from './photos.js'

const PAR_PLANCHE = 4, COLONNES = 2
// Une photo de la planche, en pixels (4:3), et l'écart entre deux photos.
const LARGEUR = 800, HAUTEUR = 600, ECART = 16

// Une photo lue en image, ou null quand son serveur ne la donne pas à cette page.
async function lire(adresse) {
  try {
    const r = await fetch(adresse, { mode: 'cors' })
    if (!r.ok) return null
    return await createImageBitmap(await r.blob())
  } catch {
    return null
  }
}

// Les photos sur une planche, chacune recadrée au centre pour remplir sa case.
function planche(images) {
  const rangees = Math.ceil(images.length / COLONNES), colonnes = Math.min(COLONNES, images.length)
  const canevas = Object.assign(document.createElement('canvas'), { width: colonnes * LARGEUR + (colonnes - 1) * ECART, height: rangees * HAUTEUR + (rangees - 1) * ECART })
  const c = canevas.getContext('2d')
  c.fillStyle = '#ffffff'
  c.fillRect(0, 0, canevas.width, canevas.height)
  images.forEach((img, i) => {
    const echelle = Math.max(LARGEUR / img.width, HAUTEUR / img.height), w = LARGEUR / echelle, h = HAUTEUR / echelle
    c.drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, (i % COLONNES) * (LARGEUR + ECART), Math.floor(i / COLONNES) * (HAUTEUR + ECART), LARGEUR, HAUTEUR)
  })
  return { image: canevas.toDataURL('image/jpeg', 0.85), largeur: canevas.width / 3, hauteur: canevas.height / 3 }
}

/** La figure d'un jeu de photos, ou null quand aucune de ses photos n'a pu être lue. */
export async function figureDesPhotos(jeu) {
  const choisies = jeu.images.slice(0, PAR_PLANCHE)
  const lues = (await Promise.all(choisies.map((x) => lire(x.image)))).map((img, i) => (img ? { img, x: choisies[i] } : null)).filter(Boolean)
  if (!lues.length) return null
  const jours = lues.map(({ x }) => x.date).filter(Boolean).sort()
  const quand = jours.length ? (jours[0].slice(0, 10) === jours.at(-1).slice(0, 10) ? `le ${dateLongue(jours[0])}` : `du ${dateLongue(jours[0])} au ${dateLongue(jours.at(-1))}`) : ''
  return {
    genre: 'photos', titre: `Photos : ${jeu.titre}`, mesure: `${lues.length} photo${lues.length > 1 ? 's' : ''}${quand ? `, ${quand.replace(/^le /, '')}` : ''}`,
    images: [planche(lues.map(({ img }) => img))],
    description: `Photos de ${jeu.titre} prises au niveau de la rue${quand ? ` ${quand}` : ''}.`,
    lignes: [{ texte: `Prises ${quand || 'à une date non renseignée'}. Une photo montre la rue le jour de sa prise de vue. ${phraseDeCredit(lues.map(({ x }) => x), jeu.source)}` }],
  }
}

/**
 * Les figures du document avec ses photos : la Map partie => figures (figuresDuDocument), complétée par la planche de
 * chaque partie qui porte des photos, après ses dessins.
 */
export async function avecLesPhotos(figures, doc) {
  const out = new Map(figures)
  for (const s of doc?.sections || []) {
    const jeux = photosDeLaReponse(s.photos)
    for (const jeu of jeux) {
      const f = await figureDesPhotos(jeu)
      if (f) out.set(s, [...(out.get(s) || []), f])
    }
  }
  return out
}
