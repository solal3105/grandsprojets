/**
 * La note PDF qu'écrit l'assistant quand on la lui demande (événement
 * `document` du moteur) : titre, objet, chiffres clés, l'essentiel, puis une
 * partie par thème avec son texte, son graphique, son tableau, sa carte
 * telle que la page la montre et les dessins de la réponse qu'elle illustre
 * (coupe d'une rue, rue vue de haut, profil en long : en vecteurs), enfin les
 * suites, les limites et les sources.
 * Le rapport de zone (doc.rapport) a sa propre mise en page (rapport.js). Le
 * PDF est fait dans le navigateur : rien n'est calculé ni gardé ailleurs.
 */
import { ACCENT, ENCRE, GRIS, chargerPdf, dessin, enLigne, enPdf, figure, lisible, pages, tableau, texteRiche } from './pdf.js'
import { RESSERREE, carteDeLaPartie, cartesDuDocument, nomDuFichier } from './document.js'
import { figuresDuDocument } from './dessins.js'
import { avecLesPhotos } from './photos-documents.js'
import { definitionRapport } from './rapport.js'
import { geometrieDesBarres } from './graphique.js'
import { nombre, pluriel } from '@/lib/nombres.js'

// Graphique en barres horizontales, dessiné en vecteurs pour rester net à l'impression, sur la même géométrie que
// l'écran (lib/graphique.js) : l'axe part de zéro, une valeur négative va vers la gauche.
function barres(g) {
  const titre = g.titre ? [{ text: g.titre + (g.unite ? ` (${g.unite})` : ''), bold: true, fontSize: 10, margin: [0, 4, 0, 4] }] : []
  const bs = g.barres.slice(0, 12), L = 250
  const empile = Array.isArray(g.series) && g.series.length >= 2
  const geo = geometrieDesBarres({ ...g, barres: bs, reference: empile ? null : g.reference })
  const zero = geo.negatif ? [{ type: 'line', x1: L * geo.zero, y1: 0, x2: L * geo.zero, y2: 13, lineWidth: 0.5, lineColor: GRIS }] : []
  const rect = (debut, largeur, color) => ({ type: 'rect', x: L * debut, y: 2, w: Math.max(1, L * largeur), h: 9, color })
  if (empile) {
    const SERIES = ['#5b33a8', '#2f9e6e', '#e9a23b', '#c9485b', '#8e9aaf']
    return {
      stack: [...titre,
        { text: g.series.flatMap((n, i) => [{ text: '■ ', color: SERIES[i % SERIES.length] }, { text: `${n}   `, color: GRIS }]), fontSize: 8.5, margin: [0, 0, 0, 4] },
        ...bs.map((b, k) => {
          const x = geo.barres[k], rects = x.segments.map((s, i) => rect(x.debut + s.debut * x.largeur, s.largeur * x.largeur, SERIES[i % SERIES.length]))
          return { columns: [{ width: 150, text: b.libelle, fontSize: 9.5 }, { width: L + 6, canvas: [...rects, ...zero] }, { width: '*', text: b.valeurs.map((v) => lisible(nombre(v, 1))).join(' · '), fontSize: 8.5, color: GRIS }], margin: [0, 1.5, 0, 1.5] }
        })],
      unbreakable: true, margin: [0, 2, 0, 12],
    }
  }
  const ligne = (libelle, v, debut, largeur, couleur) => ({ columns: [{ width: 170, text: libelle, fontSize: 9.5 }, { width: L + 6, canvas: [rect(debut, largeur, couleur), ...zero] }, { width: '*', text: lisible(nombre(v, 1)), fontSize: 9.5 }], margin: [0, 1.5, 0, 1.5] })
  const accent = bs.some((x) => x.accent)
  const ref = g.reference && !bs.some((x) => x.valeur === g.reference.valeur) && geo.reference != null ? g.reference : null
  return {
    stack: [...titre,
      ...bs.map((b, k) => ligne(b.libelle, b.valeur, geo.barres[k].debut, geo.barres[k].largeur, accent && !b.accent ? '#c5cad3' : ACCENT)),
      ...(ref ? [ligne(`Pour comparer : ${ref.libelle}`, ref.valeur, Math.min(geo.zero, geo.reference), Math.abs(geo.reference - geo.zero), '#b9a8e3')] : [])],
    unbreakable: true, margin: [0, 2, 0, 12],
  }
}

/**
 * Le PDF d'une note. `carteDe(section.carte)` rend la figure de la carte
 * citée : { image, legende: [{ couleur, texte }], titre }, ou null ; chaque
 * carte se fait une fois, même citée par plusieurs parties. `dessins` : les
 * coupes de rue et les profils en long que le document emporte
 * (dessinsDuDocument).
 */
export async function definitionNote(doc, { territoire, date, carteDe, dessins = [] }) {
  const cartes = await cartesDuDocument(doc, carteDe), figures = await avecLesPhotos(figuresDuDocument(dessins), doc)
  const toutes = [doc.objet, ...doc.sections.map((s) => `${s.texte}\n${(s.tableau?.lignes || []).flat().join(' ')}`), doc.limites].join('\n')
  const connues = (doc.refs || []).map((r) => r.ref)
  const ordre = [...new Set([...toutes.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]))].filter((r) => connues.includes(r))
  // L'en-tête de la gamme, celui du document Word et du diaporama : la marque du module en capitales espacées, le titre,
  // l'objet en gris, un filet, puis les chiffres clés dans leurs cases et l'essentiel numéroté à la couleur du module.
  const content = [
    { text: [{ text: 'DIAGNOSTIC TERRAIN', color: ACCENT, bold: true, characterSpacing: 1.6 }, { text: `    ${territoire} · ${date}`, color: GRIS }], fontSize: 8, margin: [0, 0, 0, 8] },
    { text: doc.titre, style: 'titre', fontSize: 21 },
  ]
  if (doc.objet) content.push({ text: enLigne(doc.objet, ordre), style: 'objet', color: GRIS, margin: [0, 0, 0, 10] })
  content.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: 495, y2: 0, lineWidth: 0.8, lineColor: ENCRE }], margin: [0, 0, 0, 12] })
  if (doc.chiffres_cles?.length) {
    const cles = doc.chiffres_cles.slice(0, 4)
    content.push({
      table: { widths: cles.map(() => '*'), body: [cles.map((k) => ({ stack: [{ text: k.valeur, fontSize: 18, bold: true, color: ACCENT, lineHeight: 1.1 }, { text: k.libelle, fontSize: 8.5, color: GRIS, margin: [0, 3, 0, 0] }], fillColor: '#f4f1fb' }))] },
      layout: { hLineWidth: () => 0, vLineWidth: (i, n) => (i === 0 || i === n.table.widths.length ? 0 : 5), vLineColor: () => '#ffffff', paddingLeft: () => 9, paddingRight: () => 9, paddingTop: () => 8, paddingBottom: () => 9 },
      margin: [0, 0, 0, 14],
    })
  }
  if (doc.en_bref?.length) content.push({ text: 'Ce qu’il faut retenir', style: 'section' }, { ol: doc.en_bref.map((t) => ({ text: t, margin: [0, 0, 0, 5] })), markerColor: ACCENT, margin: [0, 0, 0, 8] })
  for (const s of doc.sections) {
    content.push({ text: s.titre, style: 'section' }, ...texteRiche(s.texte, ordre))
    if (s.graphique?.barres?.length) content.push(barres(s.graphique))
    if (s.tableau?.colonnes?.length) content.push(tableau(s.tableau.colonnes, s.tableau.lignes || [], ordre))
    const f = cartes.get(carteDeLaPartie(s))
    if (f) content.push(doc.pages === 1 ? figure(f, Math.round(495 * RESSERREE)) : figure(f))
    for (const d of figures.get(s) || []) content.push(dessin(d))
  }
  if (doc.suites?.length) content.push({ text: 'Ces constats appellent les suites suivantes', style: 'section' }, { ol: doc.suites.map((t) => ({ text: t, margin: [0, 0, 0, 4] })), markerColor: ACCENT })
  if (doc.limites) content.push({ text: 'Ce que ces données ne permettent pas d’établir', style: 'section' }, ...texteRiche(doc.limites, ordre))
  const refs = ordre.map((r) => doc.refs.find((x) => x.ref === r)).filter(Boolean)
  if (refs.length) {
    content.push({ text: 'Les objets cités viennent de ces sources', style: 'section' })
    content.push({ ol: refs.map((r) => ({ text: [{ text: lisible(r.group ? r.label : r.text || r.ref) }, { text: `  ${r.group ? '' : r.layer || ''}`, color: GRIS }], fontSize: 9, margin: [0, 0, 0, 3] })) })
  }
  return pages({ titre: doc.titre, content, pied: `Note établie par l’assistant du Diagnostic terrain d’Open Projets le ${date}, à partir des données lues pour ${territoire}.` })
}

/**
 * Prépare la note ou le rapport en PDF : { fichier (Blob), nom }. `carteDe(k,
 * couches)` rend la figure d'une carte de la conversation, ou null : c'est
 * elle qui borne le temps des cartes, le document part sans celles qu'elle
 * n'a pas pu faire.
 */
export async function preparerNote(doc, options) {
  const pdfMake = await chargerPdf()
  const def = await (doc.rapport ? definitionRapport : definitionNote)(doc, options)
  return { fichier: await enPdf(pdfMake, def, doc.pages), nom: nomDuFichier(doc.titre) }
}

/**
 * Ce que le document contient, en quelques mots : parties, cartes, dessins (`dessins` : leur nombre), enjeux, sources.
 * Un classeur n'a pas de dessin : il annonce ses feuilles de mesures (`feuilles`), une par rue et par profil en long.
 */
export function resumeNote(doc, dessins = 0, feuilles = 0) {
  if (doc.rapport) {
    const n = doc.sections.length, e = doc.enjeux?.length || 0
    return [`${pluriel(n, 'partie', 'parties')} avec leurs cartes`, e ? `${pluriel(e, 'enjeu', 'enjeux')} et leurs pistes d'action` : null].filter(Boolean).join(', ')
  }
  const cartes = doc.sections.filter((s) => s.carte != null).length
  return [
    pluriel(doc.sections.length, 'partie', 'parties'),
    cartes ? pluriel(cartes, 'carte', 'cartes') : null,
    dessins ? pluriel(dessins, 'dessin', 'dessins') : null,
    feuilles ? pluriel(feuilles, 'feuille de mesures', 'feuilles de mesures') : null,
    doc.refs?.length ? pluriel(doc.refs.length, 'source citée', 'sources citées') : null,
  ].filter(Boolean).join(', ')
}
