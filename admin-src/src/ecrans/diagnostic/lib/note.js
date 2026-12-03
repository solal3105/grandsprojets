/**
 * La note PDF qu'écrit l'assistant quand on la lui demande (événement
 * `document` du moteur) : titre, objet, chiffres clés, l'essentiel, puis une
 * partie par thème avec son texte, son graphique, son tableau et sa carte
 * telle que la page la montre, enfin les suites, les limites et les sources.
 * Le PDF est fait dans le navigateur (pdfmake, chargé au premier usage) : rien
 * n'est calculé ni gardé ailleurs.
 */
import { chargerScript } from '@/lib/scripts.js'

const PDFMAKE = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/'
const ENCRE = '#1c2430', GRIS = '#5a6472', ACCENT = '#5b33a8'

const charger = () => chargerScript(`${PDFMAKE}pdfmake.min.js`).then(() => chargerScript(`${PDFMAKE}vfs_fonts.min.js`))

// Texte de l'assistant en blocs pdfmake : paragraphes, listes, tableaux, gras ; un renvoi devient un exposant numéroté.
function enLigne(texte, ordre) {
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

function tableau(colonnes, lignes, ordre) {
  const n = Math.max(colonnes.length, ...lignes.map((r) => r.length))
  const cellule = (c, entete) => ({ text: enLigne(c, ordre), bold: entete, fontSize: 9, margin: [3, 3, 3, 3] })
  const completer = (r) => [...r, ...Array(n - r.length).fill('')]
  return {
    table: { headerRows: 1, widths: Array(n).fill('*'), body: [completer(colonnes).map((c) => cellule(c, true)), ...lignes.map((r) => completer(r).map((c) => cellule(c, false)))] },
    layout: { hLineWidth: () => 0.5, vLineWidth: () => 0, hLineColor: () => '#d5dae1', fillColor: (i) => (i === 0 ? '#f3f5f8' : null) },
    margin: [0, 2, 0, 12],
  }
}

function texteRiche(texte, ordre) {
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

// Graphique en barres horizontales, dessiné en vecteurs pour rester net à l'impression.
function barres(g) {
  const nf = (v) => Number(v).toLocaleString('fr-FR', { maximumFractionDigits: 1 })
  const titre = g.titre ? [{ text: g.titre + (g.unite ? ` (${g.unite})` : ''), bold: true, fontSize: 10, margin: [0, 4, 0, 4] }] : []
  const bs = g.barres.slice(0, 12), L = 250
  if (Array.isArray(g.series) && g.series.length >= 2) {
    const SERIES = ['#5b33a8', '#2f9e6e', '#e9a23b', '#c9485b', '#8e9aaf']
    const max = Math.max(...bs.map((b) => b.valeurs.reduce((a, v) => a + Math.abs(v), 0))) || 1
    return {
      stack: [...titre,
        { text: g.series.flatMap((n, i) => [{ text: '■ ', color: SERIES[i % SERIES.length] }, { text: `${n}   `, color: GRIS }]), fontSize: 8.5, margin: [0, 0, 0, 4] },
        ...bs.map((b) => {
          let x = 0
          const rects = b.valeurs.map((v, i) => { const w = (L * Math.abs(v)) / max, r = { type: 'rect', x, y: 2, w: Math.max(0, w), h: 9, color: SERIES[i % SERIES.length] }; x += w; return r })
          return { columns: [{ width: 150, text: b.libelle, fontSize: 9.5 }, { width: L + 6, canvas: rects }, { width: '*', text: b.valeurs.map(nf).join(' · '), fontSize: 8.5, color: GRIS }], margin: [0, 1.5, 0, 1.5] }
        })],
      unbreakable: true, margin: [0, 2, 0, 12],
    }
  }
  const max = Math.max(...bs.map((b) => Math.abs(b.valeur)), g.reference ? Math.abs(g.reference.valeur) : 0) || 1
  const ligne = (libelle, v, couleur) => ({ columns: [{ width: 170, text: libelle, fontSize: 9.5 }, { width: L + 6, canvas: [{ type: 'rect', x: 0, y: 2, w: Math.max(1, (L * Math.abs(v)) / max), h: 9, color: couleur }] }, { width: '*', text: nf(v), fontSize: 9.5 }], margin: [0, 1.5, 0, 1.5] })
  const accent = bs.some((x) => x.accent)
  return {
    stack: [...titre,
      ...bs.map((b) => ligne(b.libelle, b.valeur, accent && !b.accent ? '#c5cad3' : ACCENT)),
      ...(g.reference && !bs.some((x) => x.valeur === g.reference.valeur) ? [ligne(`Pour comparer : ${g.reference.libelle}`, g.reference.valeur, '#b9a8e3')] : [])],
    unbreakable: true, margin: [0, 2, 0, 12],
  }
}

/**
 * Le PDF d'une note. `carteDe(section.carte)` rend la figure de la carte
 * citée : { image, legende: [{ couleur, texte }], titre }, ou null.
 */
async function definition(doc, { territoire, date, carteDe }) {
  const toutes = [doc.objet, ...doc.sections.map((s) => `${s.texte}\n${(s.tableau?.lignes || []).flat().join(' ')}`), doc.limites].join('\n')
  const connues = (doc.refs || []).map((r) => r.ref)
  const ordre = [...new Set([...toutes.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]))].filter((r) => connues.includes(r))
  const content = [{ text: `${territoire} · ${date}`, style: 'meta' }, { text: doc.titre, style: 'titre' }]
  if (doc.objet) content.push({ text: enLigne(doc.objet, ordre), style: 'objet' })
  if (doc.chiffres_cles?.length) {
    content.push({ columns: doc.chiffres_cles.slice(0, 4).map((k) => ({ width: '*', stack: [{ text: k.valeur, fontSize: 19, bold: true, color: ACCENT }, { text: k.libelle, fontSize: 9, margin: [0, 2, 0, 0] }] })), columnGap: 14, margin: [0, 2, 0, 14] })
  }
  if (doc.en_bref?.length) content.push({ text: 'Ce qu’il faut retenir', style: 'section' }, { ol: doc.en_bref.map((t) => ({ text: t, margin: [0, 0, 0, 5] })), margin: [0, 0, 0, 8] })
  for (const s of doc.sections) {
    content.push({ text: s.titre, style: 'section' }, ...texteRiche(s.texte, ordre))
    if (s.graphique?.barres?.length) content.push(barres(s.graphique))
    if (s.tableau?.colonnes?.length) content.push(tableau(s.tableau.colonnes, s.tableau.lignes || [], ordre))
    const figure = s.carte != null ? await carteDe(s.carte) : null
    if (figure) {
      content.push({
        stack: [
          { image: figure.image, width: 495, margin: [0, 4, 0, 6] },
          { text: figure.titre, style: 'legende' },
          ...figure.legende.map((x) => ({ columns: [{ width: 14, canvas: [{ type: 'rect', x: 0, y: 3, w: 9, h: 6, color: x.couleur }] }, { text: x.texte, style: 'legende' }], margin: [0, 1, 0, 0] })),
        ],
        unbreakable: true, margin: [0, 2, 0, 14],
      })
    }
  }
  if (doc.suites?.length) content.push({ text: 'Ces constats appellent les suites suivantes', style: 'section' }, { ul: doc.suites.map((t) => ({ text: t, margin: [0, 0, 0, 4] })) })
  if (doc.limites) content.push({ text: 'Ce que ces données ne permettent pas d’établir', style: 'section' }, ...texteRiche(doc.limites, ordre))
  const refs = ordre.map((r) => doc.refs.find((x) => x.ref === r)).filter(Boolean)
  if (refs.length) {
    content.push({ text: 'Les objets cités viennent de ces sources', style: 'section' })
    content.push({ ol: refs.map((r) => ({ text: [{ text: r.group ? r.label : r.text || r.ref }, { text: `  ${r.group ? '' : r.layer || ''}`, color: GRIS }], fontSize: 9, margin: [0, 0, 0, 3] })) })
  }
  return {
    pageSize: 'A4', pageMargins: [50, 50, 50, 56],
    // Un intertitre ne reste jamais seul en bas de page.
    pageBreakBefore: (n) => n.style === 'section' && n.startPosition?.verticalRatio > 0.82,
    info: { title: doc.titre, author: 'Diagnostic terrain, Open Projets' },
    content,
    footer: (page, pages) => ({ columns: [{ text: `Note établie par l’assistant du Diagnostic terrain d’Open Projets le ${date}, à partir des données lues pour ${territoire}.`, width: '*' }, { text: `Page ${page} sur ${pages}`, width: 70, alignment: 'right' }], margin: [50, 18, 50, 0], fontSize: 7.5, color: '#7a8492' }),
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

const nomDuFichier = (titre) => `${String(titre).replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Note'}.pdf`

/** Prépare et télécharge la note. Lève une erreur au message lisible si elle n'a pas pu être faite. */
export async function telechargerNote(doc, options) {
  await charger()
  const def = await Promise.race([definition(doc, options), new Promise((resolu) => setTimeout(resolu, 60000))])
  if (!def) throw new Error('La note a pris plus d\'une minute à préparer. Réessayez.')
  window.pdfMake.createPdf(def).download(nomDuFichier(doc.titre))
}

/** Ce que la carte de la note résume : nombre de parties, de cartes et de sources. */
export function resumeNote(doc) {
  const cartes = doc.sections.filter((s) => s.carte != null).length
  return [
    `${doc.sections.length} partie${doc.sections.length > 1 ? 's' : ''}`,
    cartes ? `${cartes} carte${cartes > 1 ? 's' : ''}` : null,
    doc.refs?.length ? `${doc.refs.length} source${doc.refs.length > 1 ? 's' : ''} citée${doc.refs.length > 1 ? 's' : ''}` : null,
  ].filter(Boolean).join(', ')
}
