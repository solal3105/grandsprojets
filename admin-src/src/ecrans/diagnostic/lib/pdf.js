/**
 * Ce que partagent les documents PDF de l'assistant (la note et le rapport
 * de zone) : pdfmake, chargé au premier usage, le texte de l'assistant mis en
 * blocs, les tableaux, la figure d'une carte, celle d'un dessin de la réponse
 * et le cadre des pages.
 */
export const ENCRE = '#1c2430', GRIS = '#5a6472', ACCENT = '#5b33a8', ALERTE = '#b45309'

/**
 * Un texte que Roboto, la police de ces PDF, sait écrire en entier : elle n'a ni l'espace fine insécable des milliers
 * (« 1 240 » sortait avec un carré), ni la flèche d'un trajet, que remplacent une espace insécable et « à ».
 */
export const lisible = (t) => String(t ?? '').replace(/\u202f/g, '\u00a0').replace(/\s*→\s*/g, ' à ')

/** pdfmake et ses polices, chargés au premier document. */
export async function chargerPdf() {
  const [{ default: pdfMake }, { default: polices }] = await Promise.all([import('pdfmake/build/pdfmake'), import('pdfmake/build/vfs_fonts')])
  pdfMake.addVirtualFileSystem(polices)
  return pdfMake
}

// Texte de l'assistant en blocs pdfmake : paragraphes, listes, tableaux, gras ; un renvoi devient un exposant numéroté.
export function enLigne(texte, ordre) {
  const out = []
  for (const morceau of String(texte).replace(/\[([^[\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1 ($2)').split(/(\*\*[^*]+\*\*|\s*\[\[[^\]]+\]\])/g)) {
    if (!morceau) continue
    const gras = morceau.match(/^\*\*([^*]+)\*\*$/), renvoi = morceau.match(/^\s*\[\[([^\]]+)\]\]$/)
    if (gras) out.push({ text: gras[1], bold: true })
    else if (renvoi) { const n = ordre.indexOf(renvoi[1]) + 1; if (n) out.push({ text: ` ${n}`, sup: true, color: GRIS }) }
    else out.push({ text: morceau.replace(/`/g, '') })
  }
  return out
}

export function tableau(colonnes, lignes, ordre) {
  const n = Math.max(colonnes.length, ...lignes.map((r) => r.length))
  const cellule = (c, entete) => ({ text: enLigne(c, ordre), bold: entete, fontSize: 9, margin: [3, 3, 3, 3] })
  const completer = (r) => [...r, ...Array(n - r.length).fill('')]
  return {
    table: { headerRows: 1, widths: Array(n).fill('*'), body: [completer(colonnes).map((c) => cellule(c, true)), ...lignes.map((r) => completer(r).map((c) => cellule(c, false)))] },
    layout: { hLineWidth: () => 0.5, vLineWidth: () => 0, hLineColor: () => '#d5dae1', fillColor: (i) => (i === 0 ? '#f3f5f8' : null) },
    margin: [0, 2, 0, 12],
  }
}

export function texteRiche(texte, ordre) {
  const blocs = []
  let puces = [], numeros = [], lignes = []
  const vider = () => {
    if (puces.length) blocs.push({ ul: puces.map((l) => ({ text: enLigne(l, ordre) })), margin: [0, 0, 0, 8] })
    if (numeros.length) blocs.push({ ol: numeros.map((l) => ({ text: enLigne(l, ordre) })), margin: [0, 0, 0, 8] })
    if (lignes.length) {
      const rangs = lignes.filter((l) => !/^\s*\|?\s*:?-{3,}/.test(l)).map((l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()))
      blocs.push(tableau(rangs[0], rangs.slice(1), ordre))
    }
    puces = []; numeros = []; lignes = []
  }
  for (const ligne of String(texte || '').split('\n')) {
    if (!ligne.trim()) { vider(); continue }
    if (/^\s*\|.*\|\s*$/.test(ligne)) { if (puces.length || numeros.length) { const t = lignes; lignes = []; vider(); lignes = t } lignes.push(ligne); continue }
    if (lignes.length) vider()
    const puce = ligne.match(/^\s*[-•*]\s+(.*)/), numero = ligne.match(/^\s*\d+[.)]\s+(.*)/)
    if (puce) { if (numeros.length) vider(); puces.push(puce[1]); continue }
    if (numero) { if (puces.length) vider(); numeros.push(numero[1]); continue }
    vider()
    blocs.push({ text: enLigne(ligne.trim(), ordre), margin: [0, 0, 0, 8] })
  }
  vider()
  return blocs
}

/** La figure d'une carte : son image, son titre et sa légende, une ligne par couleur, le titre d'une échelle en gras. */
export function figure({ image, titre, legende }, largeur = 495) {
  return {
    stack: [
      { image, width: largeur, alignment: 'center', margin: [0, 4, 0, 6] },
      ...(titre ? [{ text: titre, style: 'legende' }] : []),
      ...legende.map((x) => (x.titre ? { text: x.texte, style: 'legende', bold: true, margin: [0, 3, 0, 0] } : { columns: [{ width: 14, canvas: [{ type: 'rect', x: 0, y: 3, w: 9, h: 6, color: x.couleur }] }, { text: x.texte, style: 'legende' }], margin: [0, 1, 0, 0] })),
    ],
    unbreakable: true, margin: [0, 2, 0, 14],
  }
}

/**
 * La figure d'un dessin de la réponse (coupe d'une rue, rue vue de haut, profil en long : lib/dessins-documents.js) :
 * son titre et ce qu'il mesure, ses chiffres, le dessin en vecteurs sur toute la largeur du texte, puis sa légende, ses
 * notes et sa source. Elle ne se coupe jamais d'une page à l'autre.
 */
export function dessin(f, largeur = 495) {
  const chiffres = f.chiffres?.length ? [{
    table: { widths: f.chiffres.map(() => '*'), body: [f.chiffres.map((c) => ({ stack: [{ text: lisible(c.libelle), fontSize: 8, color: GRIS }, { text: lisible(c.valeur), fontSize: 9.5, bold: true }], border: [false, false, false, false] }))] },
    layout: { paddingLeft: () => 0, paddingRight: () => 8, paddingTop: () => 0, paddingBottom: () => 0 }, margin: [0, 4, 0, 2],
  }] : []
  return {
    stack: [
      { columns: [{ text: lisible(f.titre), bold: true, fontSize: 10, width: '*' }, { text: lisible(f.mesure), fontSize: 8.5, color: GRIS, width: 'auto', margin: [0, 1.5, 0, 0] }], columnGap: 12, margin: [0, 4, 0, 0] },
      ...(f.intro ? [{ text: lisible(f.intro), style: 'legende' }] : []),
      ...chiffres,
      ...f.images.map((i) => ({ ...(i.svg ? { svg: i.svg } : { image: i.image }), width: largeur, margin: [0, 6, 0, 4] })),
      ...f.lignes.map((l) => ({ text: lisible(l.texte), style: 'legende', ...(l.alerte ? { color: ALERTE } : {}), margin: [0, 1, 0, 0] })),
    ],
    unbreakable: true, margin: [0, 2, 0, 14],
  }
}

/** Le cadre des pages : A4, pied de page avec la date et le territoire, styles communs. */
export function pages({ titre, pied, content }) {
  return {
    pageSize: 'A4', pageMargins: [50, 50, 50, 56],
    // Un intertitre ne reste jamais seul en bas de page.
    pageBreakBefore: (n) => n.style === 'section' && n.startPosition?.verticalRatio > 0.8,
    info: { title: titre, author: 'Diagnostic terrain, Open Projets' },
    content,
    footer: (page, total) => ({ columns: [{ text: pied, width: '*' }, { text: `Page ${page} sur ${total}`, width: 70, alignment: 'right' }], margin: [50, 18, 50, 0], fontSize: 7.5, color: '#7a8492' }),
    defaultStyle: { font: 'Roboto', fontSize: 10.5, lineHeight: 1.3, color: ENCRE },
    styles: {
      meta: { fontSize: 9, color: GRIS, margin: [0, 0, 0, 6] },
      titre: { fontSize: 19, bold: true, lineHeight: 1.2, margin: [0, 0, 0, 10] },
      objet: { fontSize: 11, margin: [0, 0, 0, 14] },
      section: { fontSize: 13, bold: true, lineHeight: 1.2, margin: [0, 10, 0, 6] },
      legende: { fontSize: 8.5, color: GRIS, lineHeight: 1.25 },
    },
  }
}
