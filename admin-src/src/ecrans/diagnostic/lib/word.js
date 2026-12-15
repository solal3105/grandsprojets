/**
 * Le document Word d'une note de l'assistant, quand on la lui demande
 * modifiable (doc.format « word ») ou qu'on la prend dans ce format : la même
 * note que le PDF (titre, chiffres clés, l'essentiel, une partie par thème
 * avec son texte, son graphique, son tableau et sa carte, les suites, les
 * limites et les sources, et les dessins de la réponse en images nettes à
 * l'impression), écrite avec les styles de Word (titres de parties
 * dans le volet de navigation, listes et tableaux qu'on retouche). Le fichier
 * se fait dans le navigateur, avec la bibliothèque docx, chargée au premier
 * document ; `composerWord` la reçoit pour se faire aussi hors de la page.
 */
import { RESSERREE, carteDeLaPartie, cartesDuDocument, nomDuFichier, tableauDe } from './document.js'
import { figuresDuDocument, figuresEnImages } from './dessins-documents.js'
import { avecLesPhotos } from './photos-documents.js'
import { imageDeGraphique } from './graphique-image.js'
import { blocs, ordreDesRenvois, texteSimple } from './texte.js'

const ENCRE = '1C2430', GRIS = '5A6472', ACCENT = '5B33A8', ALERTE = 'B45309', DOUX = 'F4F1FB', FILET = 'D5DAE1', POLICE = 'Calibri'
// Largeur du texte sur une page A4 aux marges de 2 cm, en pixels (ce que mesurent les images de docx) : 17 cm à 96 ppp.
const LARGEUR = 642

const octets = (dataUrl) => Uint8Array.from(atob(dataUrl.split(',')[1]), (c) => c.charCodeAt(0))

/**
 * Le document, prêt à écrire. `cartes` : clé de carte => { image, legende,
 * titre } (cartesDuDocument) ; `graphiques` : la partie => son image PNG
 * ({ image, largeur, hauteur }), absente quand il n'a pas pu se dessiner ;
 * `dessins` : la partie => les figures des dessins de la réponse, leurs images
 * en PNG (figuresEnImages).
 */
export function composerWord(docx, doc, { territoire, date, cartes = new Map(), graphiques = new Map(), dessins = new Map() }) {
  const { Document, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ImageRun, AlignmentType, Footer, PageNumber, ShadingType, BorderStyle, LevelFormat, ExternalHyperlink, TabStopType, TableLayoutType, VerticalAlign, LineRuleType } = docx
  const textes = [doc.objet, ...doc.sections.map((s) => `${s.texte}\n${(s.tableau?.lignes || []).flat().join(' ')}`), doc.limites].join('\n')
  const ordre = ordreDesRenvois(textes).filter((r) => (doc.refs || []).some((x) => x.ref === r))
  const aucun = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, filet = { style: BorderStyle.SINGLE, size: 4, color: FILET }

  // Les morceaux d'une ligne (texte.js) en morceaux de Word : gras, liens, renvois numérotés en exposant.
  const enLigne = (ms, base = {}) => ms.flatMap((m) => {
    if (m.type === 'renvois') return m.renvois.map((r) => ordre.indexOf(r.ref) + 1).filter(Boolean).map((n) => new TextRun({ text: ` ${n}`, superScript: true, color: GRIS }))
    if (m.type === 'lien') return [new ExternalHyperlink({ link: m.url, children: [new TextRun({ text: m.texte, style: 'Hyperlink', ...base })] })]
    return [new TextRun({ text: m.texte, bold: m.type === 'gras' || base.bold, ...base })]
  })
  const tableau = (t) => {
    const n = Math.max(t.entetes?.length || 0, ...t.rangees.map((r) => r.length))
    const cellule = (ms, j, entete) => new TableCell({
      children: [new Paragraph({ alignment: t.numeriques[j] ? AlignmentType.RIGHT : AlignmentType.LEFT, spacing: { after: 0 }, children: enLigne(ms, { size: 19, ...(entete ? { bold: true, color: GRIS } : {}) }) })],
      shading: entete ? { type: ShadingType.CLEAR, fill: 'F3F5F8', color: 'auto' } : undefined, verticalAlign: VerticalAlign.CENTER,
      margins: { top: 60, bottom: 60, left: 100, right: 100 }, borders: { top: aucun, left: aucun, right: aucun, bottom: filet },
    })
    const rang = (r, entete) => new TableRow({ tableHeader: entete, cantSplit: true, children: Array.from({ length: n }, (_, j) => cellule(r[j] || [], j, entete)) })
    return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.AUTOFIT, rows: [...(t.entetes ? [rang(t.entetes, true)] : []), ...t.rangees.map((r) => rang(r, false))] })
  }
  // Chaque liste a sa numérotation : sans elle, Word continue d'une liste à l'autre (une deuxième liste numérotée
  // commençait à 4, et les sources, numérotées comme leurs renvois, ne leur répondaient plus).
  let listes = 0
  const numerotation = (reference) => { const instance = ++listes; return { reference, level: 0, instance } }
  // Le texte d'une partie : paragraphes, listes et tableaux, comme à l'écran.
  const texte = (t) => blocs(t, { refs: doc.refs || [] }).blocs.flatMap((b) => {
    if (b.type === 'tableau') return [tableau(b), new Paragraph({ spacing: { after: 120 } })]
    if (b.type === 'liste') { const n = numerotation(b.ordonnee ? 'numeros' : 'puces'); return b.items.map((it) => new Paragraph({ numbering: n, children: enLigne(it) })) }
    return [new Paragraph({ children: enLigne(b.morceaux) })]
  })
  const intertitre = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, children: [new TextRun(t)] })
  const image = (data, type, largeur, hauteur) => new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 80, line: 240, lineRule: LineRuleType.AUTO },
    children: [new ImageRun({ type, data: octets(data), transformation: { width: largeur, height: hauteur } })] })
  // Une note d'une page resserre ses cartes à la moitié de la largeur : en pleine largeur, une carte prenait la
  // moitié de la page (Talant, nuit du 09/12/2026 : une note « d'une page » rendue en trois).
  const largeurCarte = doc.pages === 1 ? Math.round(LARGEUR * RESSERREE) : LARGEUR
  const carte = (f) => [
    image(f.image, 'jpg', largeurCarte, Math.round((largeurCarte * 620) / 990)),
    ...(f.titre ? [new Paragraph({ keepNext: f.legende.length > 0, spacing: { after: 40 }, children: [new TextRun({ text: f.titre, italics: true, size: 18, color: GRIS })] })] : []),
    ...f.legende.map((x, i) => new Paragraph({ keepNext: i < f.legende.length - 1, spacing: { after: 20 }, children: x.titre ? [new TextRun({ text: x.texte, size: 17, bold: true })] : [new TextRun({ text: '■  ', color: String(x.couleur || GRIS).replace('#', '').slice(0, 6), size: 20 }), new TextRun({ text: x.texte, size: 17, color: GRIS })] })),
    new Paragraph({ spacing: { after: 120 } }),
  ]
  // Le dessin d'une réponse : son titre et ce qu'il mesure, ses chiffres, ses images sur toute la largeur, puis sa
  // légende, ses notes et sa source, tenus ensemble sur la même page. Un chiffre ne se coupe pas en fin de ligne.
  const dessin = (f) => [
    new Paragraph({ keepNext: true, spacing: { before: 200, after: 40 }, children: [new TextRun({ text: f.titre, bold: true, size: 21 }), ...(f.mesure ? [new TextRun({ text: `    ${f.mesure}`, size: 17, color: GRIS })] : [])] }),
    ...(f.intro ? [new Paragraph({ keepNext: true, spacing: { after: 40 }, children: [new TextRun({ text: f.intro, size: 17, color: GRIS })] })] : []),
    ...(f.chiffres?.length ? [new Paragraph({ keepNext: true, spacing: { after: 40 }, children: f.chiffres.flatMap((c, i) => [new TextRun({ text: `${i ? '     ' : ''}${c.libelle} : `, size: 17, color: GRIS }), new TextRun({ text: c.valeur.replace(/ /g, '\u00a0'), size: 18, bold: true })]) })] : []),
    ...f.images.map((i) => image(i.image, 'png', LARGEUR, Math.round((LARGEUR * i.hauteur) / i.largeur))),
    ...f.lignes.map((l, i) => new Paragraph({ keepNext: i < f.lignes.length - 1, spacing: { after: 20 }, children: [new TextRun({ text: l.texte, size: 17, color: l.alerte ? ALERTE : GRIS })] })),
    new Paragraph({ spacing: { after: 120 } }),
  ]

  const corps = [
    new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: 'DIAGNOSTIC TERRAIN', bold: true, color: ACCENT, size: 17, characterSpacing: 40 }), new TextRun({ text: `   ${territoire} · ${date}`, color: GRIS, size: 17 })] }),
    new Paragraph({ style: 'TitreNote', children: [new TextRun(doc.titre)] }),
    ...(doc.objet ? [new Paragraph({ style: 'Objet', children: enLigne(blocs(doc.objet).blocs.flatMap((b) => b.morceaux || [])) })] : []),
  ]
  const cles = (doc.chiffres_cles || []).slice(0, 4)
  if (cles.length) {
    corps.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.FIXED, columnWidths: cles.map(() => Math.floor(9638 / cles.length)),
      borders: { top: aucun, bottom: aucun, left: aucun, right: aucun, insideHorizontal: aucun, insideVertical: { style: BorderStyle.SINGLE, size: 24, color: 'FFFFFF' } },
      rows: [new TableRow({ cantSplit: true, children: cles.map((k) => new TableCell({
        shading: { type: ShadingType.CLEAR, fill: DOUX, color: 'auto' }, margins: { top: 140, bottom: 140, left: 180, right: 180 },
        children: [new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: k.valeur, bold: true, size: 44, color: ACCENT })] }), new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: texteSimple(k.libelle), size: 18, color: GRIS })] })],
      })) })],
    }), new Paragraph({ spacing: { after: 120 } }))
  }
  if (doc.en_bref?.length) { const n = numerotation('essentiel'); corps.push(intertitre('Ce qu’il faut retenir'), ...doc.en_bref.map((t) => new Paragraph({ numbering: n, children: [new TextRun(texteSimple(t))] }))) }
  for (const s of doc.sections) {
    corps.push(intertitre(s.titre), ...texte(s.texte))
    const g = graphiques.get(s)
    if (g) corps.push(image(g.image, 'png', LARGEUR, Math.round((LARGEUR * g.hauteur) / g.largeur)), new Paragraph({ spacing: { after: 120 } }))
    const t = tableauDe(s.tableau)
    if (t) corps.push(tableau(t), new Paragraph({ spacing: { after: 120 } }))
    const f = cartes.get(carteDeLaPartie(s))
    if (f) corps.push(...carte(f))
    for (const d of dessins.get(s) || []) corps.push(...dessin(d))
  }
  // Les suites se numérotent comme l'essentiel, ainsi que dans la note PDF.
  if (doc.suites?.length) { const n = numerotation('essentiel'); corps.push(intertitre('Ces constats appellent les suites suivantes'), ...doc.suites.map((t) => new Paragraph({ numbering: n, children: [new TextRun(texteSimple(t))] }))) }
  if (doc.limites) corps.push(intertitre('Ce que ces données ne permettent pas d’établir'), ...texte(doc.limites))
  const refs = ordre.map((r) => doc.refs.find((x) => x.ref === r)).filter(Boolean)
  if (refs.length || doc.jeux?.length) corps.push(intertitre('Sources'))
  const sources = numerotation('numeros')
  if (refs.length) corps.push(...refs.map((r) => new Paragraph({ numbering: sources, children: [new TextRun({ text: r.group ? r.label : r.text || r.ref, size: 18 }), new TextRun({ text: r.group ? '' : `  ${r.layer || ''}`, size: 18, color: GRIS })] })))
  if (doc.jeux?.length) corps.push(new Paragraph({ children: [new TextRun({ text: `Données lues : ${doc.jeux.join(', ')}.`, size: 18, color: GRIS })] }))

  const liste = (reference, format, texteDuNiveau, couleur) => ({ reference, levels: [{ level: 0, format, text: texteDuNiveau, alignment: AlignmentType.START, style: { run: { color: couleur, bold: format !== LevelFormat.BULLET }, paragraph: { indent: { left: 400, hanging: 300 } } } }] })
  return new Document({
    creator: 'Diagnostic terrain, Open Projets', title: doc.titre, description: doc.objet ? texteSimple(doc.objet) : undefined,
    styles: {
      default: { document: { run: { font: POLICE, size: 22, color: ENCRE }, paragraph: { spacing: { after: 140, line: 288, lineRule: LineRuleType.AUTO } } }, heading1: { run: { font: POLICE, size: 30, bold: true, color: ENCRE }, paragraph: { spacing: { before: 360, after: 140 }, keepNext: true } } },
      paragraphStyles: [
        { id: 'TitreNote', name: 'Titre de la note', basedOn: 'Normal', next: 'Normal', run: { size: 48, bold: true, color: ENCRE }, paragraph: { spacing: { after: 200, line: 252, lineRule: LineRuleType.AUTO } } },
        { id: 'Objet', name: 'Objet de la note', basedOn: 'Normal', next: 'Normal', run: { size: 24, color: GRIS }, paragraph: { spacing: { after: 280 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ACCENT, space: 12 } } } },
      ],
    },
    numbering: { config: [liste('essentiel', LevelFormat.DECIMAL, '%1', ACCENT), liste('numeros', LevelFormat.DECIMAL, '%1.', ENCRE), liste('puces', LevelFormat.BULLET, '■', ACCENT)] },
    sections: [{
      properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      footers: { default: new Footer({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: 9638 }], children: [
        new TextRun({ text: `Note établie par l’assistant du Diagnostic terrain d’Open Projets le ${date}, pour ${territoire}.`, size: 15, color: '7A8492' }),
        new TextRun({ children: ['\tPage ', PageNumber.CURRENT, ' sur ', PageNumber.TOTAL_PAGES], size: 15, color: '7A8492' }),
      ] })] }) },
      children: corps,
    }],
  })
}

/** Prépare le document Word : { fichier (Blob), nom }. */
export async function preparerWord(doc, { territoire, date, carteDe, dessins = [] }) {
  const [docx, cartes, figures] = await Promise.all([import('docx'), cartesDuDocument(doc, carteDe), avecLesPhotos(figuresDuDocument(dessins), doc).then((f) => figuresEnImages(f))])
  const graphiques = new Map(doc.sections.filter((s) => s.graphique?.barres?.length).map((s) => [s, imageDeGraphique(s.graphique)]).filter(([, g]) => g))
  return { fichier: await docx.Packer.toBlob(composerWord(docx, doc, { territoire, date, cartes, graphiques, dessins: figures })), nom: nomDuFichier(doc.titre, 'docx') }
}
