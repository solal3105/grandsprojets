/**
 * Le diaporama PowerPoint d'un document de l'assistant, quand on lui demande
 * une présentation (doc.format « powerpoint ») ou qu'on le prend dans ce
 * format : une couverture sur la carte du lieu, l'essentiel en grands
 * chiffres, une diapositive par partie (son message en titre, ses
 * phrases, un seul visuel : la carte telle que la page la montre, un
 * graphique que PowerPoint sait retoucher, ou un tableau), une
 * diapositive par dessin de la réponse (coupe d'une rue, rue vue de haut,
 * profil en long), les suites, puis les limites et les sources. Le texte entier de chaque partie va dans
 * les notes de l'orateur. Le fichier se fait dans le navigateur, avec
 * pptxgenjs, chargé au premier diaporama ; `composerDiaporama` reçoit la
 * bibliothèque pour se faire aussi hors de la page (essais).
 */
import { nombre } from '@/lib/nombres.js'
import { carteDeLaPartie, cartesDuDocument, nomDuFichier, phrasesDe, tableauDe, texteDesMorceaux } from './document.js'
import { figuresDuDocument, figuresEnImages } from './dessins.js'
import { avecLesPhotos } from './photos-documents.js'
import { texteSimple } from './texte.js'

// La charte des documents de l'assistant (pdf.js), sans dièse, et Calibri : la police que tout poste de bureau a.
const ENCRE = '1C2430', GRIS = '5A6472', ACCENT = '5B33A8', ALERTE = 'B45309', DOUX = 'F4F1FB', FILET = 'D5DAE1', NUIT = '15131F', LAVANDE = 'B9A8E3', POLICE = 'Calibri'
const SERIES = ['5B33A8', '2F9E6E', 'E9A23B', 'C9485B', '8E9AAF']
// Diapositive au format large (33,9 x 19,05 cm), en pouces comme pptxgenjs.
const L = 13.333, H = 7.5, X = 0.6, LARGE = L - 2 * X

// Une taille de police qui laisse tenir un texte : la plus grande des tailles dont le seuil de longueur n'est pas dépassé.
const taillePour = (texte, paliers) => (paliers.find(([n]) => String(texte).length <= n) || paliers.at(-1))[1]

// La plus grande taille (en points, de `max` à 14) à laquelle des paragraphes tiennent dans un cadre de w x h pouces : un
// caractère de Calibri prend au plus une demi-cadratin, une ligne 1,2 fois la taille, et chaque paragraphe se suit d'un
// blanc de 0,7 fois la taille. Une liste de deux suites courte s'écrivait en 16 points sur une diapositive vide aux trois
// quarts (Talant, nuit du 09/12/2026) ; une longue garde une taille qui tient.
export function tailleQuiTient(paragraphes, w, h, max = 28) {
  for (let t = max; t > 14; t -= 1) if (hauteurDesPhrases(paragraphes, w, t) <= h) return t
  return 14
}
function hauteurDesPhrases(paragraphes, w, t) {
  const parLigne = Math.max(1, Math.floor(w / ((t * 0.5) / 72)))
  return paragraphes.reduce((a, p) => a + (Math.ceil((String(p).length + 4) / parLigne) * t * 1.2 + t * 0.7) / 72, 0)
}
// La plus petite taille à laquelle les phrases d'une diapositive se lisent encore du fond d'une salle.
const LISIBLE = 16
const sansDiese = (c) => String(c || GRIS).replace('#', '').slice(0, 6).toUpperCase()

// Les morceaux d'une cellule en morceaux de texte de pptxgenjs, gras compris.
const enMorceaux = (ms, base = {}) => ms.filter((m) => m.texte).map((m) => ({ text: m.texte, options: { ...base, ...(m.type === 'gras' ? { bold: true } : {}), ...(m.type === 'lien' ? { hyperlink: { url: m.url } } : {}) } }))

function titre(s, texte, { y = 0.5, w = LARGE } = {}) {
  s.addShape('rect', { x: X, y: y - 0.12, w: 0.55, h: 0.06, fill: { color: ACCENT }, line: { type: 'none' } })
  s.addText(texte, { x: X, y, w, h: 1.15, fontFace: POLICE, fontSize: taillePour(texte, [[70, 28], [110, 24], [160, 21], [Infinity, 19]]), bold: true, color: ENCRE, valign: 'top', margin: 0 })
}

// Des phrases numérotées, le numéro à l'accent : l'essentiel, les suites. Le texte prend la plus grande taille qui
// tient dans son cadre, 24 points au plus sur toute la largeur, 20 dans la colonne d'une diapositive à visuel.
const tailleMax = (w) => (w > 8 ? 24 : 20)
function liste(s, phrases, { x = X, y, w = LARGE, h, numeros = true }) {
  const taille = tailleQuiTient(phrases, w, h, tailleMax(w))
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

// L'essentiel d'un document qui n'en a pas écrit est ce que disent ses parties, dont chaque titre est un message : ses
// chiffres clés restaient seuls en haut d'une diapositive vide (Grenoble, 28/12/2026).
function essentiel(p, doc) {
  if (!doc.chiffres_cles?.length && !doc.en_bref?.length) return
  const cles = (doc.chiffres_cles || []).slice(0, 4), bref = (doc.en_bref?.length ? doc.en_bref : doc.sections.map((s) => s.titre).filter(Boolean)).map(texteSimple)
  const s = p.addSlide({ masterName: 'contenu' })
  titre(s, 'Ce qu’il faut retenir')
  let y = 1.75
  if (cles.length) {
    const ecart = 0.3, w = (LARGE - ecart * (cles.length - 1)) / cles.length
    cles.forEach((k, i) => {
      const x = X + i * (w + ecart)
      s.addShape('roundRect', { x, y, w, h: 1.75, fill: { color: DOUX }, line: { type: 'none' }, rectRadius: 0.12 })
      s.addText(k.valeur, { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: 0.8, fontFace: POLICE, fontSize: 40, bold: true, color: ACCENT, margin: 0 })
      s.addText(texteSimple(k.libelle), { x: x + 0.25, y: y + 0.98, w: w - 0.5, h: 0.65, fontFace: POLICE, fontSize: taillePour(k.libelle, [[70, 14], [Infinity, 12]]), color: GRIS, valign: 'top', margin: 0 })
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

// Les largeurs des colonnes d'un tableau large de `w`, la taille de son texte et la hauteur qu'il prend.
function mesureDuTableau(t, w) {
  const n = t.rangees[0]?.length || t.entetes?.length || 0
  if (!n) return null
  const rangees = t.rangees.slice(0, 9), taille = rangees.length <= 6 ? 14 : 12
  // Chaque colonne tient au moins son plus long mot sur une ligne (« Valeur » ne se coupe pas en « Vale ur ») ;
  // la place qui reste se partage selon la longueur des textes, qui vont alors à la ligne.
  const textes = Array.from({ length: n }, (_, j) => [t.entetes?.[j], ...rangees.map((r) => r[j])].filter(Boolean).map(texteDesMorceaux))
  const largeurs = textes.map((ts) => Math.max(4, ...ts.map((c) => Math.min(40, c.length))))
  const somme = largeurs.reduce((a, b) => a + b, 0), em = (taille / 72) * 0.6
  const minimum = textes.map((ts) => Math.min(w / n, 0.22 + em * Math.max(0, ...ts.flatMap((c) => c.split(/\s+/).map((m) => m.length)))))
  const reste = w - minimum.reduce((a, b) => a + b, 0), colW = largeurs.map((l, j) => minimum[j] + (reste * l) / somme)
  const lignesDe = (r) => Math.max(...r.map((c, j) => Math.ceil((texteDesMorceaux(c).length * em) / (colW[j] - 0.2)) || 1))
  const hauteur = [...(t.entetes ? [t.entetes] : []), ...rangees].reduce((a, r) => a + (lignesDe(r) * taille * 1.2) / 72 + 0.14, 0)
  return { rangees, taille, colW, hauteur }
}

function tableau(s, t, { x, y, w }) {
  const mesure = mesureDuTableau(t, w)
  if (!mesure) return
  const { rangees, taille, colW } = mesure
  const filet = [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 0.75, color: FILET }, { type: 'none' }]
  const cellule = (c, j, entete) => ({ text: enMorceaux(c), options: { bold: entete, color: entete ? GRIS : ENCRE, fill: entete ? { color: 'F3F5F8' } : undefined, align: t.numeriques[j] ? 'right' : 'left', border: filet, valign: 'middle' } })
  s.addTable([...(t.entetes ? [t.entetes.map((c, j) => cellule(c, j, true))] : []), ...rangees.map((r) => r.map((c, j) => cellule(c, j, false)))],
    { x, y, w, colW, fontFace: POLICE, fontSize: taille, margin: [0.06, 0.1, 0.06, 0.1], autoPage: false })
}

// La carte d'une partie, aussi grande que son cadre le permet, et sa légende dessous, ses entrées à la suite sur une ou
// deux lignes : une entrée par ligne prenait un quart de la hauteur à la carte (Talant, nuit du 09/12/2026).
function figureDeCarte(s, f, { x, y, w, h }) {
  const items = f.legende.slice(0, 5), titres = items.filter((it) => it.titre), entrees = items.filter((it) => !it.titre)
  const longueur = entrees.reduce((a, it) => a + it.texte.length + 6, 0)
  const lignes = titres.length + (entrees.length ? Math.min(3, Math.ceil((longueur * 0.085) / w)) : 0), place = lignes ? 0.27 * lignes + 0.15 : 0
  const hi = Math.min(h - place, (w * 620) / 990), wi = (hi * 990) / 620, x0 = x + (w - wi) / 2
  s.addImage({ data: f.image, x: x0, y, w: wi, h: hi, sizing: { type: 'cover', w: wi, h: hi } })
  if (!lignes) return
  s.addText([
    ...titres.map((it) => ({ text: it.texte, options: { color: ENCRE, bold: true, breakLine: true } })),
    ...entrees.flatMap((it, i) => [{ text: '■ ', options: { color: sansDiese(it.couleur), fontSize: 14 } }, { text: `${it.texte}${i < entrees.length - 1 ? '      ' : ''}`, options: { color: GRIS } }]),
  ], { x: x0, y: y + hi + 0.12, w: wi, h: place, fontFace: POLICE, fontSize: 12, valign: 'top', margin: 0 })
}

// Une partie : son message en titre, ses phrases à gauche, son visuel à droite. Une partie qui a une carte et un
// graphique en fait deux diapositives. Un tableau qui accompagne un autre visuel se pose sous les phrases quand il y tient :
// deux lignes de chiffres occupaient seules une diapositive (Grenoble et Lyon, 28/12/2026).
function partie(p, sec, cartes) {
  const carte = cartes.get(carteDeLaPartie(sec)), t = tableauDe(sec.tableau), g = sec.graphique?.barres?.length ? sec.graphique : null
  const visuels = [carte && ['carte', carte], g && ['graphique', g], t && ['tableau', t]].filter(Boolean)
  // Un texte court se lit sur la diapositive : resté dans les notes, il la laissait presque vide sous une ou deux phrases
  // (Grenoble, 28/12/2026).
  const cadreDesPhrases = visuels.length ? { w: 4.15, h: 4.75 } : { w: LARGE, h: 4.75 }
  const selon = (h) => { const tient = (ps) => hauteurDesPhrases(ps, cadreDesPhrases.w, LISIBLE) <= h, ps = phrasesDe(sec, tient); return { ps, tient: ps.length > 0 && tient(ps) } }
  const place = t && visuels.length > 1 ? cadreDesPhrases.h - (mesureDuTableau(t, cadreDesPhrases.w)?.hauteur ?? 0) - 0.2 : 0
  const sousLesPhrases = place > 0 && selon(place).tient
  if (sousLesPhrases) { visuels.pop(); cadreDesPhrases.h = place }
  const phrases = selon(cadreDesPhrases.h).ps
  const notes = texteSimple(sec.texte)
  if (!visuels.length) {
    const s = p.addSlide({ masterName: 'contenu' })
    titre(s, sec.titre)
    liste(s, phrases, { y: 1.95, ...cadreDesPhrases, numeros: false })
    s.addNotes(notes)
    return
  }
  visuels.forEach(([genre, v], i) => {
    const s = p.addSlide({ masterName: 'contenu' })
    titre(s, sec.titre)
    const seul = i > 0 || !phrases.length
    if (!seul) liste(s, phrases, { y: 1.95, ...cadreDesPhrases, numeros: false })
    if (!seul && sousLesPhrases) tableau(s, t, { x: X, y: 1.95 + hauteurDesPhrases(phrases, cadreDesPhrases.w, tailleQuiTient(phrases, cadreDesPhrases.w, cadreDesPhrases.h, tailleMax(cadreDesPhrases.w))) + 0.2, w: cadreDesPhrases.w })
    const cadre = seul ? { x: X, y: 1.8, w: LARGE, h: 5.0 } : { x: 5.05, y: 1.8, w: L - X - 5.05, h: 5.0 }
    if (genre === 'carte') figureDeCarte(s, v, cadre)
    else if (genre === 'graphique') graphique(p, s, v, cadre)
    else tableau(s, v, cadre)
    s.addNotes(notes)
  })
}

// Les dessins d'une diapositive sont plus larges que ceux d'une page (une diapositive est trois fois plus large que
// haute) : la rue vue de haut y tient sur deux lignes au plus, et le profil garde les proportions de son cadre.
export const DESSIN_DIAPO = { largeur: 900, hauteur: 210, rangees: 2 }
// Le bas du contenu d'une diapositive, au-dessus de son pied de page.
const BAS = 6.8

// Le dessin d'une réponse sur sa diapositive : son titre, ce qu'il mesure et ses chiffres, ses images aussi grandes que
// le cadre le permet, puis sa légende, ses notes et sa source, dans la plus grande taille qui tient (de 14 à 11 points).
// Ce qu'on en dit à voix haute est en note.
function dessin(p, f) {
  const s = p.addSlide({ masterName: 'contenu' })
  titre(s, f.titre)
  // Un titre d'une ligne laisse sa place au dessin.
  let y = f.titre.length <= 55 ? 1.2 : 1.7
  const sous = [f.mesure, f.intro].filter(Boolean).join(' · ')
  if (sous) { s.addText(sous, { x: X, y, w: LARGE, h: 0.3, fontFace: POLICE, fontSize: 14, color: GRIS, margin: 0 }); y += 0.42 }
  if (f.chiffres?.length) {
    const w = LARGE / f.chiffres.length
    f.chiffres.forEach((c, i) => s.addText([{ text: c.libelle, options: { color: GRIS, fontSize: 11, breakLine: true } }, { text: c.valeur, options: { color: ENCRE, fontSize: 16, bold: true } }], { x: X + i * w, y, w: w - 0.15, h: 0.6, fontFace: POLICE, valign: 'top', margin: 0 }))
    y += 0.75
  }
  // La hauteur du texte sous le dessin : une ligne de Calibri en 11 points tient environ 165 signes sur la largeur.
  const hauteurDuTexte = (taille) => (f.lignes.length ? (f.lignes.reduce((a, l) => a + Math.ceil(l.texte.length / ((165 * 11) / taille)), 0) * taille * 1.25) / 72 + 0.1 : 0)
  const cadre = { x: X, y: y + 0.05, w: LARGE, h: BAS - hauteurDuTexte(11) - y - 0.2 }
  const hauteur = f.images.reduce((a, i) => a + i.hauteur, 0), parPixel = Math.min(cadre.w / f.images[0].largeur, cadre.h / hauteur)
  let yi = cadre.y
  for (const i of f.images) {
    const w = i.largeur * parPixel, h = i.hauteur * parPixel
    s.addImage({ data: i.image, x: cadre.x + (cadre.w - w) / 2, y: yi, w, h, altText: f.description })
    yi += h
  }
  if (f.lignes.length) {
    const taille = [14, 13, 12].find((t) => hauteurDuTexte(t) <= BAS - yi - 0.15) || 11
    s.addText(f.lignes.map((l) => ({ text: l.texte, options: { color: l.alerte ? ALERTE : GRIS, breakLine: true } })), { x: X, y: yi + 0.15, w: LARGE, h: hauteurDuTexte(taille), fontFace: POLICE, fontSize: taille, valign: 'top', margin: 0 })
  }
  s.addNotes([f.description, ...f.lignes.map((l) => l.texte)].filter(Boolean).join('\n'))
}

function fin(p, doc) {
  if (doc.suites?.length) {
    const s = p.addSlide({ masterName: 'contenu' })
    titre(s, 'Ces constats appellent les suites suivantes')
    liste(s, doc.suites.map(texteSimple), { y: 1.95, h: 4.75 })
  }
  const sources = [...new Set([...(doc.jeux || []), ...(doc.refs || []).map((r) => (r.group ? r.label : r.layer)).filter(Boolean)])].slice(0, 12)
  if (!doc.limites && !sources.length) return
  const s = p.addSlide({ masterName: 'contenu' })
  titre(s, doc.limites ? 'Ce que ces données ne permettent pas d’établir' : 'Les données lues pour ce document')
  // Les sources se posent au pied de la diapositive, les limites prennent le reste en aussi grand qu'elles tiennent.
  const bas = sources.length ? Math.min(3.2, 0.5 + 0.27 * sources.length) : 0, y = 6.75 - bas
  if (doc.limites) {
    const limites = texteSimple(doc.limites), h = (sources.length ? y - 0.3 : 6.75) - 1.95
    s.addText(limites, { x: X, y: 1.95, w: LARGE, h, fontFace: POLICE, fontSize: tailleQuiTient([limites], LARGE, h, 24), color: ENCRE, valign: 'top', margin: 0 })
  }
  if (sources.length) {
    const debut = doc.limites ? y : 1.95
    s.addShape('line', { x: X, y: debut - 0.12, w: LARGE, h: 0, line: { color: FILET, width: 0.75 } })
    s.addText('Sources', { x: X, y: debut, w: LARGE, h: 0.35, fontFace: POLICE, fontSize: 13, bold: true, color: ENCRE, margin: 0 })
    s.addText(sources.map((x) => ({ text: x, options: { breakLine: true } })), { x: X, y: debut + 0.4, w: LARGE, h: 6.75 - debut - 0.4, fontFace: POLICE, fontSize: 12, color: GRIS, valign: 'top', margin: 0, paraSpaceAfter: 4 })
  }
}

/**
 * Le diaporama, prêt à écrire. `cartes` : clé de carte => { image, legende,
 * titre } (cartesDuDocument) ; `dessins` : la partie => les figures des
 * dessins de la réponse, leurs images en PNG (figuresEnImages). Rend l'objet
 * pptxgenjs.
 */
export function composerDiaporama(PptxGenJS, doc, { territoire, date, cartes = new Map(), dessins = new Map() }) {
  const p = new PptxGenJS()
  p.layout = 'LAYOUT_WIDE'
  Object.assign(p, { title: doc.titre, subject: doc.objet ? texteSimple(doc.objet) : '', author: 'Diagnostic terrain, Open Projets', company: 'Open Projets' })
  p.defineSlideMaster({
    title: 'contenu', background: { color: 'FFFFFF' },
    objects: [{ text: { text: `${territoire} · ${date}`, options: { x: X, y: 7.0, w: 9, h: 0.3, fontFace: POLICE, fontSize: 9, color: '8A93A1', margin: 0 } } }],
    slideNumber: { x: L - X - 0.6, y: 7.0, w: 0.6, h: 0.3, fontFace: POLICE, fontSize: 9, color: '8A93A1', align: 'right' },
  })
  // La couverture prend la première carte citée, celle du lieu étudié.
  const premiere = doc.sections.map((s) => cartes.get(carteDeLaPartie(s))).find(Boolean)
  couverture(p, doc, { territoire, date, carte: premiere })
  essentiel(p, doc)
  for (const sec of doc.sections) {
    partie(p, sec, cartes)
    for (const f of dessins.get(sec) || []) dessin(p, f)
  }
  fin(p, doc)
  return p
}

/** Ce que contient le diaporama, en quelques mots (`dessins` : le nombre des dessins de la réponse, une diapositive chacun). */
export const resumeDiaporama = (doc, dessins = 0) => {
  const n = 1 + Number(Boolean(doc.chiffres_cles?.length || doc.en_bref?.length)) + doc.sections.reduce((a, s) => a + Math.max(1, [s.carte != null, s.graphique?.barres?.length, s.tableau?.colonnes?.length].filter(Boolean).length), 0)
    + dessins + Number(Boolean(doc.suites?.length)) + Number(Boolean(doc.limites || doc.jeux?.length || doc.refs?.length))
  return `${nombre(n)} diapositives`
}

/** Prépare le diaporama : { fichier (Blob), nom }. */
export async function preparerDiaporama(doc, { territoire, date, carteDe, dessins = [] }) {
  const [{ default: PptxGenJS }, cartes, figures] = await Promise.all([import('pptxgenjs'), cartesDuDocument(doc, carteDe), avecLesPhotos(figuresDuDocument(dessins, DESSIN_DIAPO), doc).then((f) => figuresEnImages(f, 4))])
  const fichier = await composerDiaporama(PptxGenJS, doc, { territoire, date, cartes, dessins: figures }).write({ outputType: 'blob' })
  return { fichier: new Blob([fichier], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }), nom: nomDuFichier(doc.titre, 'pptx') }
}
