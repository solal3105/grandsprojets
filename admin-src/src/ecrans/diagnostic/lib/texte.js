/**
 * Le texte d'une réponse de l'assistant, tel que le moteur l'écrit : un
 * Markdown réduit (paragraphes, gras, listes, tableaux, liens vers le web) et
 * des renvois [[couche#id]] vers les objets qu'il a lus. Les renvois sont
 * numérotés dans l'ordre où ils apparaissent ; quand la réponse classe des
 * lieux, les chiffres sont gardés pour le classement et les renvois prennent
 * des lettres (A, B, C), pour que deux « 1 » ne se contredisent jamais.
 * Fonctions pures, sans Vue ni carte.
 */
import { csvCell } from '@/lib/securite.js'

const RENVOI = /\[\[([^\]]+)\]\]/g

/** Les références citées, dans l'ordre de leur première apparition. */
export function ordreDesRenvois(texte) {
  const ordre = []
  for (const [, ref] of String(texte || '').matchAll(RENVOI)) if (!ordre.includes(ref)) ordre.push(ref)
  return ordre
}

/** Le repère d'un renvoi : son numéro, ou sa lettre (A à Z, puis AA, AB…). */
export function repere(n, lettres = false) {
  if (!lettres) return String(n)
  if (n <= 26) return String.fromCharCode(64 + n)
  return String.fromCharCode(64 + Math.ceil(n / 26) - 1) + String.fromCharCode(64 + ((n - 1) % 26) + 1)
}

/**
 * Les renvois d'une réponse : { ref, numero, repere, objet } où `objet` est la
 * référence complète rendue par le moteur (final.refs : couche, texte,
 * position, membres d'un groupe), absente tant que la réponse s'écrit.
 */
export function renvoisDe(texte, refs = [], lettres = false) {
  const parRef = new Map(refs.map((r) => [r.ref, r]))
  const connus = refs.length ? ordreDesRenvois(texte).filter((r) => parRef.has(r)) : ordreDesRenvois(texte)
  return connus.map((ref, i) => ({ ref, numero: i + 1, repere: repere(i + 1, lettres), objet: parRef.get(ref) || null }))
}

/** Texte en cours d'écriture : un renvoi ou un gras incomplets restent cachés. */
export function brouillonPropre(texte) {
  let t = String(texte || '').replace(/\[\[[^\]]*\]?$/, '').replace(/\[$/, '')
  if ((t.match(/\*\*/g) || []).length % 2) t = t.replace(/\*\*(?!.*\*\*)/s, '')
  return t
}

// Un lien vers le web, tel que le moteur l'écrit : [son nom](son adresse).
export const LIEN = /\[([^[\]]+)\]\((https?:\/\/[^\s)]+)\)/g

/** Un texte sans ses renvois, son gras ni les adresses de ses liens, qui gardent leur nom : une diapositive, une cellule. */
export const texteSimple = (texte) => String(texte || '').replace(LIEN, '$1').replace(/\s*\[\[[^\]]+\]\]/g, '').replace(/\*\*/g, '').replace(/\n{3,}/g, '\n\n').trim()

const domaine = (url) => url.replace(/^https?:\/\/(www\.)?/, '').split(/[/?#]/)[0]

/** Les morceaux d'une ligne : texte, gras, liens vers le web et groupes de renvois. */
export function morceaux(ligne, parRef) {
  const out = []
  const motif = /(\*\*[^*]+\*\*)|\[([^[\]]+)\]\((https?:\/\/[^\s)]+)\)|((?:\s*\[\[[^\]]+\]\])+)/g
  let fin = 0
  for (const m of ligne.matchAll(motif)) {
    if (m.index > fin) out.push({ type: 'texte', texte: ligne.slice(fin, m.index) })
    if (m[1]) out.push({ type: 'gras', texte: m[1].slice(2, -2) })
    else if (m[2]) out.push({ type: 'lien', texte: m[2], url: m[3], domaine: domaine(m[3]) })
    else {
      const renvois = [...m[4].matchAll(RENVOI)].map(([, r]) => parRef.get(r)).filter(Boolean)
      if (renvois.length) out.push({ type: 'renvois', renvois })
    }
    fin = m.index + m[0].length
  }
  if (fin < ligne.length) out.push({ type: 'texte', texte: ligne.slice(fin) })
  return out
}

const cellules = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
const SEPARATION = /^\s*\|?\s*:?-{3,}/
// Une colonne de nombres (chiffres, unités, pourcentages, « aucun ») s'aligne à droite en chiffres de même largeur.
const NOMBRE = /^[-+]?\s*\d[\d\s.,]*\s*(%|km|m|c|€|ans?|h|min|passages?|accidents?|par km|‰)?[^a-zA-Zà-ÿ]*$|^(aucun|aucune|non renseigné|-)$/i
const nu = (c) => String(c || '').replace(/\*\*/g, '').replace(/\s*\[\[[^\]]+\]\]/g, '').trim()

function tableau(lignes, parRef) {
  const avecEntete = SEPARATION.test(lignes[1] || '')
  const rangees = lignes.filter((l) => !SEPARATION.test(l)).map(cellules)
  const entetes = avecEntete ? rangees.shift() : null
  const n = Math.max(entetes?.length || 0, ...rangees.map((r) => r.length))
  const colonne = (j) => rangees.map((r) => nu(r[j]))
  const numeriques = Array.from({ length: n }, (_, j) => rangees.length > 0 && colonne(j).every((c) => !c || NOMBRE.test(c)) && colonne(j).some((c) => /\d/.test(c)))
  // Une colonne de rang (« Rang », « N° ») prend les pastilles numérotées de la carte.
  const rangs = Array.from({ length: n }, (_, j) => Boolean(entetes) && /^(rang|n°|no|#)$/i.test(nu(entetes[j])) && colonne(j).every((c) => /^\d{1,2}$/.test(c)))
  return {
    type: 'tableau',
    entetes: entetes ? entetes.map((c) => morceaux(c, parRef)) : null,
    rangees: rangees.map((r) => Array.from({ length: n }, (_, j) => morceaux(r[j] || '', parRef))),
    brut: { entetes: entetes?.map(nu) || null, rangees: rangees.map((r) => Array.from({ length: n }, (_, j) => nu(r[j]))) },
    numeriques,
    rangs,
  }
}

/**
 * Les blocs de la réponse : paragraphes, listes et tableaux, renvois résolus.
 * Une ligne faite seulement de renvois s'accroche au bloc qui la précède.
 * @returns {{ blocs: object[], renvois: object[] }}
 */
export function blocs(texte, { refs = [], lettres = false } = {}) {
  const renvois = renvoisDe(texte, refs, lettres)
  const parRef = new Map(renvois.map((r) => [r.ref, r]))
  const sortie = []
  const lignes = String(texte || '').split('\n').filter((l) => l.trim())
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i]
    if (/^\s*\|.*\|\s*$/.test(l)) {
      const groupe = []
      while (i < lignes.length && /^\s*\|.*\|\s*$/.test(lignes[i])) groupe.push(lignes[i++])
      i--
      sortie.push(tableau(groupe, parRef))
      continue
    }
    const m = morceaux(l.trim(), parRef)
    if (l.replace(RENVOI, '').trim() === '' && sortie.length) {
      const prec = sortie.at(-1)
      prec.renvoisApres = [...(prec.renvoisApres || []), ...m.flatMap((x) => x.renvois || [])]
      continue
    }
    const puce = l.match(/^\s*[-•*]\s+(.*)$/), numero = l.match(/^\s*\d+[.)]\s+(.*)$/)
    if (puce || numero) {
      const ordonnee = Boolean(numero), item = morceaux((puce || numero)[1], parRef), prec = sortie.at(-1)
      if (prec?.type === 'liste' && prec.ordonnee === ordonnee && !prec.renvoisApres) prec.items.push(item)
      else sortie.push({ type: 'liste', ordonnee, items: [item] })
      continue
    }
    sortie.push({ type: 'paragraphe', morceaux: m })
  }
  return { blocs: sortie, renvois }
}

/** Un tableau en CSV pour un tableur (point-virgule, comme Excel en français). */
export function tableauCsv({ brut }) {
  // Une cellule qui commence comme une formule reste du texte dans le tableur
  const cell = csvCell
  return [...(brut.entetes ? [brut.entetes] : []), ...brut.rangees].map((r) => r.map(cell).join(';')).join('\r\n')
}

/** La valeur chiffrée d'une cellule (« 4, tous avec feux » vaut 4), ou null. */
export function valeur(cellule) {
  const m = String(cellule).replace(/\s/g, '').match(/^-?(\d+(?:[,.]\d+)?)/)
  return m ? Number(m[0].replace(',', '.')) : null
}

