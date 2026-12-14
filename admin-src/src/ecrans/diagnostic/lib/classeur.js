/**
 * Le classeur Excel d'un document de l'assistant, quand on lui demande un
 * tableur (doc.format « excel ») ou qu'on le prend dans ce format : une
 * feuille de synthèse (titre, objet, chiffres clés, l'essentiel, suites,
 * limites, sources), puis une feuille par tableau et par graphique des
 * parties, leurs nombres écrits en nombres pour qu'on les recalcule, et les
 * chiffres des dessins de la réponse : une feuille par rue (ses séquences et
 * leurs largeurs mesurées) et par profil en long (ses tronçons de pente). Fait dans
 * le navigateur avec SheetJS, déjà chargé par la page pour lire les fichiers
 * déposés ; `composerClasseur` le reçoit pour se faire aussi hors de la page.
 */
import { nomDuFichier, tableauDe, texteDesMorceaux } from './document.js'
import { tableauDeLaRue, tableauDuProfil } from './dessins-documents.js'
import { texteSimple } from './texte.js'

// Une cellule qui n'est qu'un nombre (« 1 941 », « 12,5 », « -3 ») s'écrit en nombre ; « 54 % » en fraction de 1.
const NOMBRE = /^-?\d{1,3}(?:[\s  ]?\d{3})*(?:[,.]\d+)?\s*%?$/
function enCellule(texte) {
  const t = String(texte ?? '').trim()
  if (!NOMBRE.test(t)) return t
  const n = Number(t.replace(/[\s  %]/g, '').replace(',', '.'))
  return t.endsWith('%') ? { v: n / 100, t: 'n', z: '0.0%' } : n
}

// Un nom de feuille : 31 caractères au plus, sans les signes qu'Excel refuse, jamais deux fois le même. Un nom
// trop long se coupe à la fin d'un mot, sans laisser en dernier un mot d'une ou deux lettres (« à », « de »), comme
// une ligne de texte bien composée, ni la ponctuation qui le suit : « 1. Six résidences ne dispose » (nuit du
// 09/12/2026).
function couper(texte, max) {
  if (texte.length <= max) return texte.replace(/[\s.,;:!’'-]+$/, '')
  const mots = texte.slice(0, max + 1).split(' ').slice(0, -1)
  if (mots.length > 2 && /^\p{L}{1,2}$/u.test(mots.at(-1))) mots.pop()
  const coupe = mots.join(' ').replace(/[\s.,;:!’'-]+$/, '')
  return coupe.length >= 12 ? coupe : texte.slice(0, max)
}
function nomDeFeuille(nom, pris) {
  const entier = String(nom).replace(/[[\]:*?/\\]/g, ' ').replace(/\s+/g, ' ').trim()
  let n = couper(entier, 31) || 'Feuille'
  for (let i = 2; pris.has(n.toLowerCase()); i++) n = `${couper(entier, 28)} ${i}`
  pris.add(n.toLowerCase())
  return n
}

// `tableau` : les lignes qui donnent leur largeur aux colonnes, quand un titre ou une note d'une seule cellule ne doit
// pas élargir la première.
function feuille(XLSX, lignes, tableau = lignes) {
  const f = XLSX.utils.aoa_to_sheet(lignes)
  const n = Math.max(...lignes.map((l) => l.length))
  f['!cols'] = Array.from({ length: n }, (_, j) => ({ wch: Math.min(70, Math.max(10, ...tableau.map((l) => String(l[j]?.v ?? l[j] ?? '').length + 2))) }))
  return f
}

/** Le classeur, prêt à écrire (XLSX.write). `dessins` : les coupes de rue et les profils en long que le document emporte (dessinsDuDocument). */
export function composerClasseur(XLSX, doc, { territoire, date, dessins = [] }) {
  const classeur = XLSX.utils.book_new(), pris = new Set()
  const ajouter = (nom, lignes, tableau) => XLSX.utils.book_append_sheet(classeur, feuille(XLSX, lignes, tableau), nomDeFeuille(nom, pris))
  const synthese = [['Titre', doc.titre], ['Objet', texteSimple(doc.objet)], ['Territoire', territoire], ['Date', date], []]
  if (doc.chiffres_cles?.length) synthese.push(['Chiffres clés'], ...doc.chiffres_cles.map((k) => [enCellule(k.valeur), texteSimple(k.libelle)]), [])
  if (doc.en_bref?.length) synthese.push(['Ce qu’il faut retenir'], ...doc.en_bref.map((t, i) => [i + 1, texteSimple(t)]), [])
  synthese.push(['Parties'], ...doc.sections.map((s, i) => [i + 1, s.titre]), [])
  if (doc.suites?.length) synthese.push(['Suites'], ...doc.suites.map((t, i) => [i + 1, texteSimple(t)]), [])
  if (doc.limites) synthese.push(['Limites', texteSimple(doc.limites)], [])
  const sources = [...new Set([...(doc.jeux || []), ...(doc.refs || []).map((r) => (r.group ? r.label : r.layer)).filter(Boolean)])]
  if (sources.length) synthese.push(['Sources'], ...sources.map((x) => ['', x]))
  ajouter('Synthèse', synthese)
  doc.sections.forEach((s, i) => {
    const t = tableauDe(s.tableau)
    if (t) ajouter(`${i + 1}. ${s.titre}`, [...(t.entetes ? [t.entetes.map(texteDesMorceaux)] : []), ...t.rangees.map((r) => r.map((c) => enCellule(texteDesMorceaux(c))))])
    const g = s.graphique
    if (g?.barres?.length) {
      const series = g.series?.length >= 2 ? g.series : null
      ajouter(`${i + 1}. ${g.titre || 'Graphique'}`, [
        [g.titre ? `${g.titre}${g.unite ? ` (${g.unite})` : ''}` : s.titre],
        ['', ...(series || [g.unite || 'Valeur'])],
        ...g.barres.map((b) => [b.libelle, ...(series ? b.valeurs : [b.valeur]).map(Number)]),
        ...(g.reference ? [[`Pour comparer : ${g.reference.libelle}`, Number(g.reference.valeur)]] : []),
      ])
    }
  })
  // Les chiffres des dessins : sous le nom de la rue ou de la voie, le tableau, puis ce qu'il faut en savoir.
  for (const d of dessins) {
    for (const t of d.coupes.map(tableauDeLaRue)) ajouter(t.feuille, [[t.titre], [], t.entetes, ...t.lignes, [], ...t.notes.map((n) => [n])], [t.entetes, ...t.lignes])
    for (const t of d.profils.map(tableauDuProfil)) ajouter(t.feuille, [[`Profil en long : ${t.titre}`], ...t.chiffres.map((c) => [c.libelle, c.valeur]), [], t.entetes, ...t.lignes, [], ...t.notes.map((n) => [n])], [t.entetes, ...t.lignes, ...t.chiffres.map((c) => [c.libelle, c.valeur])])
  }
  return classeur
}

/** Prépare le classeur : { fichier (Blob), nom }. */
export async function preparerClasseur(doc, { territoire, date, dessins = [] }) {
  const XLSX = await import('xlsx')
  const octets = XLSX.write(composerClasseur(XLSX, doc, { territoire, date, dessins }), { type: 'array', bookType: 'xlsx', compression: true })
  return { fichier: new Blob([octets], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), nom: nomDuFichier(doc.titre, 'xlsx') }
}
