/**
 * Ce que partagent les formats d'un document de l'assistant (note PDF,
 * diaporama PowerPoint, document Word, classeur Excel) : ses formats, les
 * cartes qu'il cite, faites une fois chacune, les dessins des réponses qu'il
 * emporte (coupes de rue, profils en long), ses tableaux lus comme ceux
 * d'une réponse et les phrases qui portent une partie. Fonctions pures, sauf
 * la carte, que la page fournit (`carteDe`).
 */
import { blocs, texteSimple } from './texte.js'

/** Les formats proposés, dans l'ordre de la carte du document ; le moteur dit lequel a été demandé (doc.format).
 * `pret` : le bouton d'un fichier prêt qui attend un second geste (Safari sur iPhone, DocumentReponse.vue). */
export const FORMATS = {
  pdf: { nom: 'PDF', extension: 'pdf', objet: 'Note PDF', bouton: 'Télécharger la note', pret: 'Enregistrer le PDF' },
  powerpoint: { nom: 'PowerPoint', extension: 'pptx', objet: 'Présentation PowerPoint', bouton: 'Télécharger la présentation', pret: 'Enregistrer la présentation' },
  word: { nom: 'Word', extension: 'docx', objet: 'Document Word', bouton: 'Télécharger le document', pret: 'Enregistrer le document Word' },
  excel: { nom: 'Excel', extension: 'xlsx', objet: 'Classeur Excel', bouton: 'Télécharger le classeur', pret: 'Enregistrer le classeur' },
}

/** Le format demandé pour ce document : un rapport de zone ne se fait qu'en PDF. */
export const formatDe = (doc) => (!doc.rapport && FORMATS[doc.format] ? doc.format : 'pdf')

export const nomDuFichier = (titre, extension = 'pdf') => `${String(titre).replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Note'}.${extension}`

/**
 * Les cartes que cite le document, chacune faite une fois et l'une après
 * l'autre : une carte posée est un chargement facturé par Mapbox, et
 * plusieurs à la fois se disputent le processeur graphique. Rend une Map
 * clé de carte => { image, legende, titre }, sans les cartes qui n'ont pas pu
 * se faire.
 */
// La part de la largeur que prend une carte dans une note d'une page (doc.pages, la longueur demandée) : l'assistant
// compte sa place ainsi (longueur-document.mjs du moteur).
export const RESSERREE = 0.5

export async function cartesDuDocument(doc, carteDe) {
  const cartes = new Map()
  for (const s of doc.sections) {
    const k = carteDeLaPartie(s)
    if (k == null || cartes.has(k)) continue
    const f = await carteDe(s.carte, s.couches?.length ? s.couches : null)
    if (f) cartes.set(k, f)
  }
  return cartes
}

/**
 * La carte d'une partie : celle du tour qu'elle cite, réduite aux couches de ses sources quand le moteur les donne
 * (section.couches). Deux parties qui citent le même tour avec d'autres couches montrent deux cartes.
 */
export const carteDeLaPartie = (s) => (s.carte == null ? null : s.couches?.length ? `${s.carte}|${s.couches.join(',')}` : s.carte)

/**
 * Les dessins qu'emporte le document : les coupes de rue et les profils en long de sa réponse, et ceux des réponses
 * dont une de ses parties montre la carte (`reponseDe(k)` rend la réponse du tour `k`, « ici » pour la sienne). Le
 * moteur ne dit pas où poser un dessin : il suit la partie qui montre la carte de son tour, ceux de la réponse du
 * document la dernière partie quand aucune ne montre sa carte. Un même dessin ne part qu'une fois. Rend
 * [{ section, coupes, profils }], vide pour un rapport de zone, dont les parties ne citent aucun tour.
 */
export function dessinsDuDocument(doc, reponseDe) {
  if (!doc || doc.rapport || !doc.sections?.length) return []
  const vus = new Set(), neufs = (genre, liste) => (liste || []).filter((d) => { const cle = `${genre}|${d.ref}|${d.titre}`; return !vus.has(cle) && vus.add(cle) })
  const dessins = []
  for (const k of new Set([...doc.sections.map((s) => s.carte).filter((k) => k != null), 'ici'])) {
    const r = reponseDe(k), coupes = neufs('coupe', r?.coupes), profils = neufs('profil', r?.profilsEnLong)
    if (coupes.length || profils.length) dessins.push({ section: doc.sections.find((s) => s.carte === k) || doc.sections.at(-1), coupes, profils })
  }
  return dessins.sort((a, b) => doc.sections.indexOf(a.section) - doc.sections.indexOf(b.section))
}

/**
 * La légende et le titre d'une figure, sans dire deux fois la même chose : un titre d'échelle qui redit celui de la figure
 * s'efface, et une couche qui le redit garde sa couleur à la place du titre (Talant, nuit du 09/12/2026 : « Rues de Talant
 * avec accident impliquant un piéton » écrit deux fois sous la carte).
 */
export function sansRedite(entrees, titre) {
  const legende = entrees.filter((x) => !(x.titre && x.texte === titre))
  return { legende, titre: legende.some((x) => x.texte === titre) ? null : titre }
}

/** Le tableau d'une partie, lu comme un tableau de réponse (texte.js) : cellules en morceaux, colonnes de nombres repérées. */
export function tableauDe(t) {
  if (!t?.colonnes?.length) return null
  const ligne = (r) => `| ${r.map((c) => String(c ?? '').replace(/\|/g, '/')).join(' | ')} |`
  return blocs([ligne(t.colonnes), `|${t.colonnes.map(() => '---').join('|')}|`, ...(t.lignes || []).map(ligne)].join('\n')).blocs[0] || null
}

/** Le texte d'une cellule ou d'une ligne, ses morceaux mis bout à bout. */
export const texteDesMorceaux = (morceaux) => morceaux.map((m) => m.texte || '').join('').trim()

/**
 * Les phrases qui portent une partie sur une diapositive : tout son texte
 * quand `tient` dit qu'il s'y lit bien et qu'il en dit plus que les phrases
 * écrites pour elle (diapo), suivi des questions que celles-ci posent à la
 * salle, sinon ces phrases, sinon les trois premières de
 * son texte, hors tableaux et renvois.
 */
export function phrasesDe(section, tient = () => false) {
  const diapo = (section.diapo || []).map(texteSimple), ecrit = phrasesDuTexte(section), long = (l) => l.join(' ').length
  const texte = [...ecrit, ...diapo.filter((p) => p.endsWith('?') && !ecrit.includes(p))]
  if (ecrit.length && long(ecrit) > long(diapo) && tient(texte)) return texte
  return diapo.length ? diapo : ecrit.slice(0, 3)
}

// Les phrases d'un texte, ligne par ligne ; une parole citée entre guillemets reste entière, même en plusieurs phrases.
function phrasesDuTexte(section) {
  const lignes = String(section.texte || '').split('\n').filter((l) => l.trim() && !/^\s*\|/.test(l)).map((l) => texteSimple(l.replace(/^\s*([-•*]|\d+[.)])\s+/, '')))
  const ouverte = (p) => p.split('«').length > p.split('»').length
  return lignes.flatMap((l) => l.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý«])/).reduce((ps, p) => (ps.length && ouverte(ps.at(-1)) ? [...ps.slice(0, -1), `${ps.at(-1)} ${p}`] : [...ps, p]), [])).filter(Boolean)
}
