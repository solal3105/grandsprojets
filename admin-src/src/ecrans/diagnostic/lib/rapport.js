/**
 * Le rapport de diagnostic d'une zone tracée (doc.rapport) : la zone en
 * tête, la synthèse en quelques constats, puis une partie par thème avec ses
 * constats, son tableau et la carte de ses couches, enfin les enjeux et leurs
 * pistes d'action, et ce que les données ne disent pas. Chaque constat porte
 * son niveau : atout en vert, point de vigilance en ambre, alerte en rouge.
 */
import { ACCENT, figure, pages, tableau } from './pdf.js'

const NIVEAUX = { atout: ['#2f855a', 'Atout'], vigilance: ['#b7791f', 'Point de vigilance'], alerte: ['#c53030', 'Alerte'] }
const niveau = (n) => NIVEAUX[n] || NIVEAUX.vigilance
const COMBIEN = ['Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit']
const combien = (n) => COMBIEN[n - 2] || String(n)
// Pastille dessinée : les caractères ronds manquent dans la police du PDF.
const pastille = (couleur, taille = 7) => ({ canvas: [{ type: 'ellipse', x: taille / 2, y: 6.5, r1: taille / 2, r2: taille / 2, color: couleur }], width: taille + 5 })
const trait = (couleur) => ({ canvas: [{ type: 'rect', x: 0, y: 0, w: 3, h: 40, color: couleur }], width: 10 })

function constat(k) {
  const [couleur] = niveau(k.niveau)
  return { columns: [trait(couleur), { stack: [{ text: k.titre, bold: true, fontSize: 11, margin: [0, 0, 0, 3] }, { text: k.texte, color: '#2a3340' }] }], columnGap: 6, margin: [0, 0, 0, 11], unbreakable: true }
}

/**
 * Le PDF d'un rapport. `carteDe('ici', couches)` rend la figure de la carte
 * de la réponse réduite à ces couches et cadrée sur la zone (couches vides :
 * la zone seule), ou null.
 */
export async function definitionRapport(doc, { territoire, date, carteDe }) {
  const content = [{ text: `${territoire} · ${date}`, style: 'meta' }, { text: doc.titre, style: 'titre' }]
  if (doc.objet) content.push({ text: doc.objet, style: 'objet' })
  const zone = await carteDe('ici', [])
  if (zone) content.push(figure({ ...zone, titre: 'La zone étudiée.', legende: [] }, 300))
  if (doc.synthese?.length) {
    content.push({ text: `${combien(doc.synthese.length)} constats résument la zone`, style: 'section' })
    content.push({ columns: [{ text: 'Chaque constat porte une couleur :', style: 'legende', width: 'auto' }, ...Object.values(NIVEAUX).map(([c, l]) => ({ columns: [pastille(c), { text: l.toLowerCase(), style: 'legende', width: 'auto' }], width: 'auto', columnGap: 0 }))], columnGap: 10, margin: [0, 0, 0, 6] })
    content.push({
      table: { widths: ['*'], body: [[{ stack: doc.synthese.map((x) => ({ columns: [pastille(niveau(x.niveau)[0], 8), { text: x.constat }], columnGap: 4, margin: [0, 0, 0, 6] })), margin: [10, 10, 10, 4] }]] },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0, fillColor: () => '#f6f4fb' }, margin: [0, 0, 0, 6], unbreakable: true,
    })
  }
  for (const s of doc.sections) {
    content.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: 495, y2: 0, lineWidth: 0.6, lineColor: '#d5dae1' }], margin: [0, 18, 0, 10] })
    content.push({ text: s.titre, style: 'section', margin: [0, 0, 0, 10] })
    for (const k of s.constats || []) content.push(constat(k))
    if (s.tableau?.colonnes?.length) content.push({ stack: [tableau(s.tableau.colonnes, s.tableau.lignes || [], [])], unbreakable: (s.tableau.lignes || []).length <= 12 })
    const f = s.couches?.length ? await carteDe('ici', s.couches) : null
    if (f) content.push(figure({ ...f, titre: `${s.theme_label || s.titre} dans la zone étudiée.` }, 400))
  }
  if (doc.enjeux?.length) {
    content.push({ text: `${combien(doc.enjeux.length)} enjeux appellent des actions`, style: 'section', pageBreak: 'before' })
    doc.enjeux.forEach((e, i) => content.push({
      stack: [
        { text: [{ text: `${i + 1}. `, color: ACCENT }, e.titre], bold: true, fontSize: 11.5, margin: [0, 0, 0, 3] },
        { text: e.texte, margin: [0, 0, 0, 4] },
        ...(e.pistes?.length ? [{ ul: e.pistes.map(String), margin: [6, 0, 0, 0], color: '#2a3340' }] : []),
      ],
      margin: [0, 0, 0, 14], unbreakable: true,
    }))
  }
  if (doc.limites) content.push({ text: 'Ces données ne disent pas tout', style: 'section' }, { text: doc.limites, color: '#2a3340' })
  return pages({ titre: doc.titre, content, pied: `Rapport établi par l’assistant du Diagnostic terrain d’Open Projets le ${date}, à partir des données lues pour ${territoire}.` })
}
