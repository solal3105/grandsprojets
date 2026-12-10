/**
 * Le graphique d'une partie en image, pour un document qui ne sait pas
 * dessiner de graphique (Word) : les barres horizontales de l'écran et de la
 * note PDF (même géométrie, lib/graphique.js), dessinées au double de leur
 * taille sur un canevas pour rester nettes à l'impression. La barre dont parle
 * la partie garde l'accent, les autres passent en gris, la référence de
 * comparaison en lavande ; des séries s'empilent avec leur légende.
 * `creerCanevas` se remplace hors de la page (essais). Rend { image, largeur,
 * hauteur }, ou null quand rien ne se dessine.
 */
import { nombre } from '@/lib/nombres.js'
import { geometrieDesBarres } from './graphique.js'

const ENCRE = '#1c2430', GRIS = '#5a6472', ACCENT = '#5b33a8', ATTENUE = '#c5cad3', LAVANDE = '#b9a8e3'
const SERIES = ['#5b33a8', '#2f9e6e', '#e9a23b', '#c9485b', '#8e9aaf']
const POLICE = 'Geist, "Segoe UI", system-ui, sans-serif'

const canevasDeLaPage = (largeur, hauteur) => Object.assign(document.createElement('canvas'), { width: largeur, height: hauteur })

export function imageDeGraphique(g, { creerCanevas = canevasDeLaPage } = {}) {
  const bs = (g?.barres || []).slice(0, 12)
  if (bs.length < 2) return null
  const empile = Array.isArray(g.series) && g.series.length >= 2
  const ref = !empile && g.reference && !bs.some((b) => b.libelle === g.reference.libelle) ? g.reference : null
  const lignes = [...bs.map((b) => ({ libelle: b.libelle, b })), ...(ref ? [{ libelle: `Pour comparer : ${ref.libelle}`, ref }] : [])]
  const geo = geometrieDesBarres({ ...g, barres: bs, reference: ref })
  const k = 2, W = 640, PAS = 30, titre = g.titre ? 30 : 0, legende = empile ? 26 : 0
  const H = titre + legende + lignes.length * PAS + 8
  const canevas = creerCanevas(W * k, H * k), c = canevas.getContext('2d')
  c.scale(k, k)
  c.fillStyle = '#ffffff'
  c.fillRect(0, 0, W, H)
  c.textBaseline = 'middle'
  if (titre) {
    c.font = `600 13px ${POLICE}`
    c.fillStyle = ENCRE
    c.fillText(g.titre + (g.unite ? ` (${g.unite})` : ''), 0, 14)
  }
  let x = 0
  if (empile) {
    c.font = `12px ${POLICE}`
    g.series.forEach((nom, i) => {
      c.fillStyle = SERIES[i % SERIES.length]
      c.fillRect(x, titre + 8, 10, 10)
      c.fillStyle = GRIS
      c.fillText(nom, x + 15, titre + 13)
      x += 15 + c.measureText(nom).width + 18
    })
  }
  const GAUCHE = 230, BARRE = W - GAUCHE - 70, accent = bs.some((b) => b.accent)
  lignes.forEach((l, i) => {
    const y = titre + legende + i * PAS
    c.font = `12.5px ${POLICE}`
    c.fillStyle = ENCRE
    let libelle = l.libelle
    while (c.measureText(libelle).width > GAUCHE - 12 && libelle.length > 4) libelle = `${libelle.slice(0, -2).trimEnd()}…`
    c.fillText(libelle, 0, y + PAS / 2)
    if (l.ref) {
      const debut = Math.min(geo.zero, geo.reference), largeur = Math.abs(geo.reference - geo.zero)
      c.fillStyle = LAVANDE
      c.fillRect(GAUCHE + debut * BARRE, y + 7, Math.max(1, largeur * BARRE), PAS - 14)
      c.fillStyle = GRIS
      c.fillText(nombre(l.ref.valeur, 1), GAUCHE + (debut + largeur) * BARRE + 6, y + PAS / 2)
      return
    }
    const geoB = geo.barres[i]
    if (empile) {
      geoB.segments.forEach((s, j) => {
        c.fillStyle = SERIES[j % SERIES.length]
        c.fillRect(GAUCHE + (geoB.debut + s.debut * geoB.largeur) * BARRE, y + 7, Math.max(1, s.largeur * geoB.largeur * BARRE), PAS - 14)
      })
    } else {
      c.fillStyle = accent && !l.b.accent ? ATTENUE : ACCENT
      c.fillRect(GAUCHE + geoB.debut * BARRE, y + 7, Math.max(1, geoB.largeur * BARRE), PAS - 14)
    }
    c.fillStyle = GRIS
    c.font = `12px ${POLICE}`
    c.fillText(empile ? l.b.valeurs.map((v) => nombre(v, 1)).join(' · ') : nombre(l.b.valeur, 1), GAUCHE + (geoB.debut + geoB.largeur) * BARRE + 6, y + PAS / 2)
  })
  if (geo.negatif) {
    c.strokeStyle = GRIS
    c.lineWidth = 0.5
    c.beginPath()
    c.moveTo(GAUCHE + geo.zero * BARRE, titre + legende)
    c.lineTo(GAUCHE + geo.zero * BARRE, H - 8)
    c.stroke()
  }
  return { image: canevas.toDataURL('image/png'), largeur: W, hauteur: H }
}
