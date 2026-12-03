/**
 * Les tableaux CSV déposés dans les données de l'espace : lus en flux (un
 * export de plusieurs dizaines de mégaoctets ne se charge jamais entier), dans
 * leur encodage réel (UTF-8, ou Windows-1252 pour un tableau enregistré par
 * Excel), séparateur , ou ; reconnu sur la première ligne, retours à la ligne
 * dans les champs entre guillemets. Fonctions pures, sans interface.
 */

/** Lecteur de CSV par morceaux : `onRow` reçoit chaque ligne non vide (cellules sans espaces autour). */
export class CsvParser {
  constructor(onRow) {
    Object.assign(this, { onRow, sep: null, head: '', row: [], cell: '', quoted: false, quoteSeen: false, skipLF: false })
  }

  push(chunk) {
    if (this.sep !== null) return this.consume(String(chunk))
    // Le séparateur se décide sur la première ligne complète, quel que soit le découpage des morceaux.
    this.head += String(chunk)
    const nl = this.head.search(/[\r\n]/)
    if (nl === -1) return
    this.detect(this.head.slice(0, nl))
    const tout = this.head
    this.head = ''
    this.consume(tout)
  }

  end() {
    if (this.sep === null) {
      if (!this.head) return
      this.detect(this.head)
      this.consume(this.head)
      this.head = ''
    }
    this.quoteSeen = this.quoted = false
    if (this.cell !== '' || this.row.length) this.endRow()
  }

  detect(ligne) { this.sep = (ligne.match(/;/g) || []).length >= (ligne.match(/,/g) || []).length ? ';' : ',' }

  endRow() {
    this.row.push(this.cell.trim())
    if (this.row.some((v) => v !== '')) this.onRow(this.row)
    this.row = []
    this.cell = ''
  }

  consume(src) {
    for (const c of src) {
      if (this.skipLF) { this.skipLF = false; if (c === '\n') continue }
      if (this.quoted) {
        if (this.quoteSeen) {
          this.quoteSeen = false
          if (c === '"') { this.cell += '"'; continue } // guillemet doublé : un guillemet dans le texte
          this.quoted = false
        } else if (c === '"') { this.quoteSeen = true; continue } else { this.cell += c; continue }
      }
      if (c === '"') this.quoted = true
      else if (c === this.sep) { this.row.push(this.cell.trim()); this.cell = '' } else if (c === '\r') { this.skipLF = true; this.endRow() } else if (c === '\n') this.endRow()
      else this.cell += c
    }
  }
}

/** Un CSV entier en { headers, records } (records : objets colonne → texte). */
export function parseCsv(texte) {
  const rows = []
  const p = new CsvParser((r) => rows.push(r))
  p.push(texte)
  p.end()
  const headers = rows[0] || []
  return { headers, records: rows.slice(1).map((v) => Object.fromEntries(headers.map((h, i) => [h, v[i] ?? '']))) }
}

/** Le texte d'un fichier entier : UTF-8, sinon Windows-1252. */
export function decodeText(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes) } catch { return new TextDecoder('windows-1252').decode(bytes) }
}
export const readTextFile = async (file) => decodeText(await file.arrayBuffer())

/**
 * Flux d'octets en flux de texte : UTF-8 tant que le texte l'est ; au premier
 * octet invalide, un fichier resté ASCII jusque-là est relu en Windows-1252,
 * un fichier qui contenait déjà de l'UTF-8 valide reste en UTF-8.
 */
export function textDecoderStream() {
  let decoder = new TextDecoder('utf-8', { fatal: true }), strict = true, accents = false, attente = new Uint8Array(0)
  const joindre = (a, b) => { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o }
  // Les octets d'un caractère UTF-8 commencé à la fin d'un morceau, que le décodeur garde pour le suivant.
  const enCours = (bytes) => {
    const fin = joindre(attente, bytes).slice(-3)
    for (let i = fin.length - 1; i >= 0; i--) {
      if (fin[i] < 0x80) return new Uint8Array(0)
      if (fin[i] >= 0xC0) return fin.length - i < (fin[i] >= 0xF0 ? 4 : fin[i] >= 0xE0 ? 3 : 2) ? fin.slice(i) : new Uint8Array(0)
    }
    return new Uint8Array(0)
  }
  return new TransformStream({
    transform(chunk, controller) {
      const bytes = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk)
      let texte
      if (strict) {
        try {
          texte = decoder.decode(bytes, { stream: true })
          if (!accents) for (let i = 0; i < texte.length && !accents; i++) accents = texte.charCodeAt(i) > 127
          attente = enCours(bytes)
        } catch {
          decoder = new TextDecoder(accents ? 'utf-8' : 'windows-1252')
          strict = false
          texte = decoder.decode(joindre(attente, bytes), { stream: true })
        }
      } else texte = decoder.decode(bytes, { stream: true })
      if (texte) controller.enqueue(texte)
    },
    flush(controller) {
      let texte
      try { texte = decoder.decode() } catch { texte = new TextDecoder(accents ? 'utf-8' : 'windows-1252').decode(attente) }
      if (texte) controller.enqueue(texte)
    },
  })
}

/**
 * Lit un CSV en flux : `onRow(cellules, entetes)` pour chaque ligne de
 * données, `false` en retour arrête la lecture. Rend les en-têtes.
 */
export async function streamCsv(file, onRow) {
  let headers = null, stop = false
  const p = new CsvParser((row) => {
    if (stop) return
    if (!headers) { headers = row; return }
    if (onRow(row, headers) === false) stop = true
  })
  const reader = file.stream().pipeThrough(textDecoderStream()).getReader()
  try {
    while (!stop) {
      const { done, value } = await reader.read()
      if (done) break
      p.push(value)
    }
  } finally {
    if (stop) await reader.cancel().catch(() => {})
  }
  if (!stop) p.end()
  return headers || []
}

/** Les en-têtes d'un CSV et ses premières lignes. */
export async function csvHead(file, limite = 50) {
  const sample = []
  const headers = await streamCsv(file, (cells, h) => { sample.push(Object.fromEntries(h.map((x, i) => [x, cells[i] ?? '']))); return sample.length < limite })
  return { headers, sample }
}

/** Les valeurs d'une colonne, de la plus fréquente à la moins fréquente : [[valeur, n], …]. */
export async function csvDistinct(file, colonne, plafond = 200) {
  const n = new Map()
  await streamCsv(file, (cells, h) => {
    const v = cells[h.indexOf(colonne)] ?? ''
    if (v !== '' && (n.has(v) || n.size < plafond)) n.set(v, (n.get(v) || 0) + 1)
  })
  return [...n].sort((a, b) => b[1] - a[1])
}

/** Un nombre écrit « 12,5 » ou « 12.5 », NaN sinon. */
export function toNumber(v) {
  if (typeof v === 'number') return v
  return typeof v === 'string' && v.trim() ? Number(v.trim().replace(',', '.')) : NaN
}
/** Une cellule : nombre si elle n'est qu'un nombre, sinon le texte ; vide : null. */
export const typedValue = (s) => (s === '' || s == null ? null : typeof s === 'string' && /^-?\d+([.,]\d+)?$/.test(s.trim()) ? toNumber(s) : s)
/** Clé de jointure : « 0012 » et 12 désignent la même ligne, la casse ne compte pas. */
export function joinKey(v) {
  const s = v == null ? '' : String(v).trim()
  return /^-?\d+$/.test(s) ? String(Number(s)) : s.toLowerCase()
}

/**
 * L'index d'un tableau à rattacher : clé → colonnes reprises (typées). Un
 * filtre (colonne = valeur) ne garde qu'une partie des lignes ; pour une clé
 * en double, la dernière ligne l'emporte.
 */
export async function buildJoinIndex(file, { keyColumn, keepColumns = null, filterColumn = '', filterValue = '' }) {
  const index = new Map()
  let rows = 0
  await streamCsv(file, (cells, h) => {
    rows++
    const at = (c) => cells[h.indexOf(c)] ?? ''
    if (filterColumn && at(filterColumn) !== filterValue) return
    const key = joinKey(at(keyColumn))
    if (!key) return
    index.set(key, Object.fromEntries(h.flatMap((c, i) => (c === keyColumn || (keepColumns && !keepColumns.includes(c)) ? [] : [[c, typedValue(cells[i] ?? '')]]))))
  })
  return { index, rows }
}

/** Rattache l'index aux objets par leur champ `layerKey` ; un objet sans ligne est retiré. */
export function applyJoin(features, index, layerKey) {
  const out = []
  for (const f of features) {
    const props = index.get(joinKey(f.properties?.[layerKey]))
    if (props) out.push({ ...f, properties: { ...f.properties, ...props } })
  }
  return { features: out, matched: out.length, unmatched: features.length - out.length }
}
