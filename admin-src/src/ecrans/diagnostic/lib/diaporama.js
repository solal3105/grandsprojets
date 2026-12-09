/**
 * Le diaporama PowerPoint d'un document de l'assistant, quand on lui demande
 * une présentation (doc.format « powerpoint ») ou qu'on le prend dans ce
 * format : une couverture sur la carte du lieu, l'essentiel en grands
 * chiffres, une diapositive par partie (son message en titre, ses deux ou
 * trois phrases, un seul visuel : la carte telle que la page la montre, un
 * graphique que PowerPoint sait retoucher, ou un petit tableau), les suites,
 * puis les limites et les sources. Le texte entier de chaque partie va dans
 * les notes de l'orateur. Le fichier se fait dans le navigateur, avec
 * pptxgenjs, chargé au premier diaporama ; `composerDiaporama` reçoit la
 * bibliothèque pour se faire aussi hors de la page (essais).
 */
import { nombre } from '@/lib/nombres.js'
import { cartesDuDocument, nomDuFichier, phrasesDe, tableauDe, texteDesMorceaux } from './document.js'
import { telecharger } from './emporter.js'
import { texteSimple } from './texte.js'

// La charte des documents de l'assistant (pdf.js), sans dièse, et Calibri : la police que tout poste de bureau a.
const ENCRE = '1C2430', GRIS = '5A6472', ACCENT = '5B33A8', DOUX = 'F4F1FB', FILET = 'D5DAE1', NUIT = '15131F', LAVANDE = 'B9A8E3', POLICE = 'Calibri'
const SERIES = ['5B33A8', '2F9E6E', 'E9A23B', 'C9485B', '8E9AAF']
// Diapositive au format large (33,9 x 19,05 cm), en pouces comme pptxgenjs.
const L = 13.333, H = 7.5, X = 0.6, LARGE = L - 2 * X

// Une taille de police qui laisse tenir un texte : la plus grande des tailles dont le seuil de longueur n'est pas dépassé.
const taillePour = (texte, paliers) => (paliers.find(([n]) => String(texte).length <= n) || paliers.at(-1))[1]
const sansDiese = (c) => String(c || GRIS).replace('#', '').slice(0, 6).toUpperCase()

// Les morceaux d'une cellule en morceaux de texte de pptxgenjs, gras compris.
const enMorceaux = (ms, base = {}) => ms.filter((m) => m.texte).map((m) => ({ text: m.texte, options: { ...base, ...(m.type === 'gras' ? { bold: true } : {}), ...(m.type === 'lien' ? { hyperlink: { url: m.url } } : {}) } }))

function titre(s, texte, { y = 0.5, w = LARGE } = {}) {
  s.addShape('rect', { x: X, y: y - 0.12, w: 0.55, h: 0.06, fill: { color: ACCENT }, line: { type: 'none' } })
  s.addText(texte, { x: X, y, w, h: 1.15, fontFace: POLICE, fontSize: taillePour(texte, [[70, 28], [110, 24], [160, 21], [Infinity, 19]]), bold: true, color: ENCRE, valign: 'top', margin: 0 })
}

// Des phrases numérotées, le numéro à l'accent : l'essentiel, les suites.
function liste(s, phrases, { x = X, y, w = LARGE, h, numeros = true }) {
  const taille = taillePour(phrases.join(' '), [[260, 20], [420, 18], [620, 16], [Infinity, 14]])
  s.addText(phrases.flatMap((p, i) => [
    ...(numeros ? [{ text: `${i + 1}   `, options: { bold: true, color: ACCENT } }] : [{ text: '■   ', options: { color: ACCENT, fontSize: taille * 0.6 } }]),
    { text: p, options: { color: ENCRE, breakLine: true } },
  ]), { x, y, w, h, fontFace: POLICE, fontSize: taille, valign: 'top', paraSpaceAfter: taille * 0.7, margin: 0 })
}

function couverture(p, doc, { territoire, date, carte }) {
  const s = p.addSlide()
  s.background = { color: NUIT }
  const texte = carte ? 5.6 : LARGE
  if (carte) s.addImage({ data: carte.image, x: 6.25, y: 0, w: L - 6.25, h: H, sizing: { type: 'cover', w: L - 6.25, h: H } })
  s.addText('DIAGNOSTIC TERRAIN', { x: X, y: 0.75, w: texte, h: 0.4, fontFace: POLICE, fontSize: 12, bold: true, color: LAVANDE, charSpacing: 3, margin: 0 })
  s.addText(doc.titre, { x: X, y: 1.3, w: texte, h: 3.3, fontFace: POLICE, fontSize: taillePour(doc.titre, [[70, 36], [110, 31], [160, 27], [Infinity, 23]]), bold: true, color: 'FFFFFF', valign: 'top', margin: 0 })
  if (doc.objet) s.addText(texteSimple(doc.objet), { x: X, y: 4.75, w: texte, h: 1.45, fontFace: POLICE, fontSize: 14, color: 'C9CDD6', valign: 'top', margin: 0 })
  s.addText([{ text: territoire, options: { bold: true, color: 'FFFFFF', breakLine: true } }, { text: `${date} · Open Projets`, options: { color: 'A7ADBA' } }], { x: X, y: 6.35, w: texte, h: 0.7, fontFace: POLICE, fontSize: 12, margin: 0, valign: 'bottom' })
}

function essentiel(p, doc) {
  const cles = (doc.chiffres_cles || []).slice(0, 4), bref = (doc.en_bref || []).map(texteSimple)
  if (!cles.length && !bref.length) return
  const s = p.addSlide({ masterName: 'contenu' })
  titre(s, 'Ce qu’il faut retenir')
  let y = 1.75
  if (cles.length) {
    const ecart = 0.3, w = (LARGE - ecart * (cles.length - 1)) / cles.length
    cles.forEach((k, i) => {
      const x = X + i * (w + ecart)
      s.addShape('roundRect', { x, y, w, h: 1.75, fill: { color: DOUX }, line: { type: 'none' }, rectRadius: 0.12 })
      s.addText(k.valeur, { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: 0.8, fontFace: POLICE, fontSize: 40, bold: true, color: ACCENT, margin: 0 })
      s.addText(texteSimple(k.libelle), { x: x + 0.25, y: y + 0.98, w: w - 0.5, h: 0.65, fontFace: POLICE, fontSize: 14, color: GRIS, valign: 'top', margin: 0 })
    })
    y += 2.15
  }
  if (bref.length) liste(s, bref, { y, h: 6.75 - y })
}

// Le graphique d'une partie, que PowerPoint sait retoucher : une couleur par barre, celle dont parle la partie à
// l'accent et les autres en gris quand l'assistant en a mis une en avant, la référence de comparaison (« la commune »,
// « le territoire ») en lavande, chaque valeur au bout de sa barre.
function graphique(p, s, g, { x, y, w, h }) {
  const bs = g.barres.slice(0, 10), libelles = bs.map((b) => b.libelle)
  const entiers = bs.every((b) => (b.valeurs || [b.valeur]).every((v) => Number.isInteger(Number(v))))
  const commun = {
    x, y, w, h, barDir: 'bar', catAxisOrientation: 'maxMin', valAxisHidden: true, valGridLine: { style: 'none' }, catAxisLineShow: false,
    catAxisLabelFontFace: POLICE, catAxisLabelFontSize: 12, catAxisLabelColor: ENCRE, showValue: true, dataLabelFontFace: POLICE, dataLabelFontSize: 12,
    dataLabelFormatCode: entiers ? '#,##0' : 'General', barGapWidthPct: 45, showTitle: Boolean(g.titre), title: [g.titre, g.unite && `(${g.unite})`].filter(Boolean).join(' '),
    titleFontFace: POLICE, titleFontSize: 13, titleColor: GRIS,
  }
  if (g.series?.length >= 2) {
    const donnees = g.series.map((nom, i) => ({ name: nom, labels: libelles, values: bs.map((b) => Number(b.valeurs?.[i]) || 0) }))
    s.addChart(p.ChartType.bar, donnees, { ...commun, barGrouping: 'stacked', chartColors: SERIES, showLegend: true, legendPos: 'b', legendFontFace: POLICE, legendFontSize: 11, dataLabelPosition: 'ctr', dataLabelColor: 'FFFFFF' })
    return
  }
  const ref = g.reference && !bs.some((b) => b.libelle === g.reference.libelle) ? g.reference : null
  const accent = bs.some((b) => b.accent)
  const couleurs = [...bs.map((b) => (!accent || b.accent ? ACCENT : 'C5CAD3')), ...(ref ? [LAVANDE] : [])]
  s.addChart(p.ChartType.bar, [{ name: g.titre || 'Valeur', labels: [...libelles, ...(ref ? [`Pour comparer : ${ref.libelle}`] : [])], values: [...bs.map((b) => Number(b.valeur)), ...(ref ? [Number(ref.valeur)] : [])] }],
    { ...commun, chartColors: couleurs.length > 1 ? couleurs : [ACCENT, ACCENT], showLegend: false, dataLabelPosition: 'outEnd', dataLabelColor: ENCRE })
}

function tableau(s, t, { x, y, w }) {
  const n = t.rangees[0]?.length || t.entetes?.length || 0
  if (!n) return
  const rangees = t.rangees.slice(0, 9), taille = rangees.length <= 6 ? 14 : 12
  const largeurs = Array.from({ length: n }, (_, j) => Math.max(4, ...[t.entetes?.[j], ...rangees.map((r) => r[j])].filter(Boolean).map((c) => Math.min(40, texteDesMorceaux(c).length))))
  const somme = largeurs.reduce((a, b) => a + b, 0)
  const filet = [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 0.75, color: FILET }, { type: 'none' }]
  const cellule = (c, j, entete) => ({ text: enMorceaux(c), options: { bold: entete, color: entete ? GRIS : ENCRE, fill: entete ? { color: 'F3F5F8' } : undefined, align: t.numeriques[j] ? 'right' : 'left', border: filet, valign: 'middle' } })
  s.addTable([...(t.entetes ? [t.entetes.map((c, j) => cellule(c, j, true))] : []), ...rangees.map((r) => r.map((c, j) => cellule(c, j, false)))],
    { x, y, w, colW: largeurs.map((l) => (w * l) / somme), fontFace: POLICE, fontSize: taille, margin: [0.06, 0.1, 0.06, 0.1], autoPage: false })
}

function figureDeCarte(s, f, { x, y, w, h }) {
  const items = f.legende.slice(0, 4), place = items.length ? 0.3 * items.length + 0.1 : 0
  const hi = Math.min(h - place, (w * 620) / 990), wi = (hi * 990) / 620
  s.addImage({ data: f.image, x: x + (w - wi) / 2, y, w: wi, h: hi, sizing: { type: 'cover', w: wi, h: hi } })
  if (items.length) {
    s.addText(items.flatMap((it) => (it.titre ? [{ text: it.texte, options: { color: ENCRE, bold: true, breakLine: true } }] : [{ text: '■  ', options: { color: sansDiese(it.couleur), fontSize: 13 } }, { text: it.texte, options: { color: GRIS, breakLine: true } }])),
      { x: x + (w - wi) / 2, y: y + hi + 0.1, w: wi, h: place, fontFace: POLICE, fontSize: 10.5, valign: 'top', margin: 0 })
  }
}

// Une partie : son message en titre, ses phrases à gauche, son visuel à droite. Une partie qui a une carte et un
// graphique ou un tableau en fait deux diapositives : chaque diapositive ne montre qu'un visuel.
function partie(p, sec, cartes) {
  const carte = cartes.get(sec.carte), t = tableauDe(sec.tableau), g = sec.graphique?.barres?.length ? sec.graphique : null
  const visuels = [carte && ['carte', carte], g && ['graphique', g], t && ['tableau', t]].filter(Boolean)
  const phrases = phrasesDe(sec)
  const notes = texteSimple(sec.texte)
  if (!visuels.length) {
    const s = p.addSlide({ masterName: 'contenu' })
    titre(s, sec.titre)
    liste(s, phrases, { y: 1.85, h: 4.85, numeros: false })
    s.addNotes(notes)
    return
  }
  visuels.forEach(([genre, v], i) => {
    const s = p.addSlide({ masterName: 'contenu' })
    titre(s, sec.titre)
    const seul = i > 0 || !phrases.length
    if (!seul) liste(s, phrases, { y: 1.9, w: 4.35, h: 4.8, numeros: false })
    const cadre = seul ? { x: X, y: 1.85, w: LARGE, h: 4.9 } : { x: 5.35, y: 1.85, w: L - X - 5.35, h: 4.9 }
    if (genre === 'carte') figureDeCarte(s, v, cadre)
    else if (genre === 'graphique') graphique(p, s, v, cadre)
    else tableau(s, v, cadre)
    s.addNotes(notes)
  })
}

function fin(p, doc) {
  if (doc.suites?.length) {
    const s = p.addSlide({ masterName: 'contenu' })
    titre(s, 'Ces constats appellent les suites suivantes')
    liste(s, doc.suites.map(texteSimple), { y: 1.85, h: 4.85 })
  }
  const sources = [...new Set([...(doc.jeux || []), ...(doc.refs || []).map((r) => (r.group ? r.label : r.layer)).filter(Boolean)])].slice(0, 12)
  if (!doc.limites && !sources.length) return
  const s = p.addSlide({ masterName: 'contenu' })
  titre(s, doc.limites ? 'Ce que ces données ne permettent pas d’établir' : 'Les données lues pour ce document')
  if (doc.limites) s.addText(texteSimple(doc.limites), { x: X, y: 1.85, w: LARGE, h: 2.4, fontFace: POLICE, fontSize: taillePour(doc.limites, [[300, 20], [500, 17], [Infinity, 15]]), color: ENCRE, valign: 'top', margin: 0 })
  if (sources.length) {
    const y = doc.limites ? 4.45 : 1.85
    s.addText('Sources', { x: X, y, w: LARGE, h: 0.4, fontFace: POLICE, fontSize: 14, bold: true, color: ENCRE, margin: 0 })
    s.addText(sources.map((x) => ({ text: x, options: { breakLine: true } })), { x: X, y: y + 0.45, w: LARGE, h: 6.75 - y - 0.45, fontFace: POLICE, fontSize: 12, color: GRIS, valign: 'top', margin: 0, paraSpaceAfter: 4 })
  }
}

/**
 * Le diaporama, prêt à écrire. `cartes` : clé de carte => { image, legende,
 * titre } (cartesDuDocument). Rend l'objet pptxgenjs.
 */
export function composerDiaporama(PptxGenJS, doc, { territoire, date, cartes = new Map() }) {
  const p = new PptxGenJS()
  p.layout = 'LAYOUT_WIDE'
  Object.assign(p, { title: doc.titre, subject: doc.objet ? texteSimple(doc.objet) : '', author: 'Diagnostic terrain, Open Projets', company: 'Open Projets' })
  p.defineSlideMaster({
    title: 'contenu', background: { color: 'FFFFFF' },
    objects: [{ text: { text: `${territoire} · ${date}`, options: { x: X, y: 7.0, w: 9, h: 0.3, fontFace: POLICE, fontSize: 9, color: '8A93A1', margin: 0 } } }],
    slideNumber: { x: L - X - 0.6, y: 7.0, w: 0.6, h: 0.3, fontFace: POLICE, fontSize: 9, color: '8A93A1', align: 'right' },
  })
  // La couverture prend la première carte citée, celle du lieu étudié.
  const premiere = doc.sections.map((s) => cartes.get(s.carte)).find(Boolean)
  couverture(p, doc, { territoire, date, carte: premiere })
  essentiel(p, doc)
  for (const sec of doc.sections) partie(p, sec, cartes)
  fin(p, doc)
  return p
}

/** Ce que contient le diaporama, en quelques mots. */
export const resumeDiaporama = (doc) => {
  const n = 1 + Number(Boolean(doc.chiffres_cles?.length || doc.en_bref?.length)) + doc.sections.reduce((a, s) => a + Math.max(1, [s.carte != null, s.graphique?.barres?.length, s.tableau?.colonnes?.length].filter(Boolean).length), 0)
    + Number(Boolean(doc.suites?.length)) + Number(Boolean(doc.limites || doc.jeux?.length || doc.refs?.length))
  return `${nombre(n)} diapositives`
}

/** Fait et télécharge le diaporama. */
export async function telechargerDiaporama(doc, { territoire, date, carteDe }) {
  const [{ default: PptxGenJS }, cartes] = await Promise.all([import('pptxgenjs'), cartesDuDocument(doc, carteDe)])
  const fichier = await composerDiaporama(PptxGenJS, doc, { territoire, date, cartes }).write({ outputType: 'blob' })
  telecharger(nomDuFichier(doc.titre, 'pptx'), fichier, 'application/vnd.openxmlformats-officedocument.presentationml.presentation')
}
