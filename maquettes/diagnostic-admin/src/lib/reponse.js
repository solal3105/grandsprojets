/* Lecture d'une réponse du moteur : le texte (Markdown réduit : paragraphes,
 * gras, tableaux) et ses renvois [[couche#id]], numérotés dans l'ordre où ils
 * apparaissent. Chaque renvoi désigne un objet lu par le moteur (final.refs). */

const RENVOI = /\[\[([^\]]+)\]\]/g

/** Les renvois de la réponse, numérotés à leur première apparition. */
export function numeroterRenvois(texte, refs = []) {
  const parRef = new Map(refs.map((r) => [r.ref, r]))
  const numeros = new Map()
  for (const [, ref] of texte.matchAll(RENVOI)) {
    if (!numeros.has(ref) && parRef.has(ref)) numeros.set(ref, numeros.size + 1)
  }
  return [...numeros].map(([ref, numero]) => ({ numero, ...parRef.get(ref) }))
}

/** Les morceaux d'une ligne : texte, gras et groupes de renvois. */
export function morceaux(ligne, numeros) {
  const out = []
  const motif = /(\*\*[^*]+\*\*)|((?:\s*\[\[[^\]]+\]\])+)/g
  let fin = 0
  for (const m of ligne.matchAll(motif)) {
    if (m.index > fin) out.push({ type: 'texte', texte: ligne.slice(fin, m.index) })
    if (m[1]) out.push({ type: 'gras', texte: m[1].slice(2, -2) })
    else {
      const refs = [...m[2].matchAll(RENVOI)].map(([, r]) => numeros.get(r)).filter(Boolean)
      if (refs.length) out.push({ type: 'renvois', refs })
    }
    fin = m.index + m[0].length
  }
  if (fin < ligne.length) out.push({ type: 'texte', texte: ligne.slice(fin) })
  return out
}

/** Les blocs de la réponse : paragraphes et tableaux, renvois résolus. */
export function blocs(texte, refs = []) {
  const liste = numeroterRenvois(texte, refs)
  const numeros = new Map(liste.map((r) => [r.ref, r]))
  const sortie = []
  const lignes = texte.split('\n')
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i].trim()
    if (!l) continue
    if (l.startsWith('|') && lignes[i + 1]?.trim().match(/^\|[\s:|-]+\|$/)) {
      const cellules = (s) => s.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
      const entetes = cellules(l)
      const alignes = cellules(lignes[i + 1]).map((c) => (c.endsWith(':') ? 'droite' : 'gauche'))
      const rangees = []
      i += 2
      while (i < lignes.length && lignes[i].trim().startsWith('|')) rangees.push(cellules(lignes[i++]))
      i--
      sortie.push({ type: 'tableau', entetes, alignes, rangees })
      continue
    }
    // Une ligne faite seulement de renvois s'accroche au bloc précédent.
    const seule = l.replace(RENVOI, '').trim() === ''
    const m = morceaux(l, numeros)
    if (seule && sortie.length) {
      const prec = sortie.at(-1)
      prec.renvoisApres = [...(prec.renvoisApres || []), ...m.flatMap((x) => x.refs || [])]
      continue
    }
    sortie.push({ type: 'paragraphe', morceaux: m })
  }
  return { blocs: sortie, renvois: liste }
}

/** Un tableau en CSV pour un tableur (séparateur point-virgule, comme Excel en français). */
export function tableauCsv({ entetes, rangees }) {
  const cell = (c) => `"${String(c).replace(/"/g, '""')}"`
  return [entetes, ...rangees].map((r) => r.map(cell).join(';')).join('\n')
}

/** La valeur chiffrée d'une cellule (« 4, tous avec feux » vaut 4), ou null. */
export function valeur(cellule) {
  const m = String(cellule).replace(/\s/g, '').match(/^(\d+(?:,\d+)?)/)
  return m ? Number(m[1].replace(',', '.')) : null
}

export const nombre = (n, d = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d })
