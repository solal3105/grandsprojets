/**
 * Un fichier déposé dans les données de l'espace, jusqu'à la couche prête à
 * enregistrer : archive zip ouverte sans dépendance, shapefile lu et
 * reprojeté (shpjs, chargé au premier dépôt), GeoJSON, ou tableau avec des
 * colonnes de latitude et de longitude ; un tableau qui l'accompagne est
 * rattaché par une colonne commune, et un export connu (recettes.js) est
 * réglé d'office. Les messages disent quoi faire, jamais ce qui a planté.
 */
import { applyJoin, buildJoinIndex, csvDistinct, csvHead, parseCsv, readTextFile, toNumber } from './csv.js'
import { colonne, recetteDe } from './recettes.js'
import { nombre } from '../../../../lib/nombres.js'

const extension = (f) => (f.name.match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase()
const racine = (f) => f.name.replace(/\.[^.]+$/, '')

/** Les fichiers d'une archive zip (dossiers et métadonnées macOS écartés), décompressés par le navigateur. */
export async function readZipEntries(source) {
  const buf = source instanceof ArrayBuffer ? source : await source.arrayBuffer()
  const dv = new DataView(buf), u8 = new Uint8Array(buf)
  let fin = -1
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { fin = i; break }
  if (fin < 0) throw new Error('Cette archive zip est illisible : elle est peut-être incomplète. Téléchargez-la de nouveau, puis déposez-la.')
  const out = []
  let p = dv.getUint32(fin + 16, true)
  for (let n = dv.getUint16(fin + 10, true); n > 0 && dv.getUint32(p, true) === 0x02014b50; n--) {
    const methode = dv.getUint16(p + 10, true), taille = dv.getUint32(p + 20, true), lnom = dv.getUint16(p + 28, true)
    const local = dv.getUint32(p + 42, true), nom = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + lnom))
    p += 46 + lnom + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true)
    if (nom.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(nom)) continue
    const debut = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true)
    const donnees = u8.subarray(debut, debut + taille)
    if (methode !== 0 && methode !== 8) throw new Error(`Nous ne savons pas ouvrir le fichier « ${nom.split('/').pop()} » de cette archive. Décompressez-la sur votre ordinateur, puis déposez ses fichiers.`)
    const octets = methode === 0 ? donnees : new Uint8Array(await new Response(new Blob([donnees]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
    out.push(new File([octets], nom.split('/').pop()))
  }
  return out
}

/** Un lot de fichiers aplati : chaque archive est remplacée par son contenu, les fichiers cachés écartés. */
export async function expandFiles(files) {
  const out = []
  for (const f of files) {
    if (extension(f) === 'zip') out.push(...await readZipEntries(f))
    else if (!f.name.startsWith('.')) out.push(f)
  }
  return out
}

/**
 * Le fichier cartographique d'un lot (shapefile avec ses compagnons, sinon
 * GeoJSON, sinon un tableau seul de points) et les tableaux à rattacher.
 * Deux fichiers cartographiques sont refusés : en garder un sans le dire
 * ferait disparaître l'autre.
 */
export function classifyFiles(files) {
  const de = (ext) => files.filter((f) => extension(f) === ext)
  const shps = de('shp'), candidats = shps.length ? [...shps, ...de('geojson')] : de('geojson').length ? de('geojson') : de('json')
  if (candidats.length > 1) throw new Error(`Ce dépôt contient ${candidats.length} fichiers cartographiques (${candidats.slice(0, 4).map((f) => f.name).join(', ')}). Déposez-les un par un, chaque shapefile avec ses fichiers .dbf, .shx et .prj.`)
  const tables = de('csv')
  if (shps[0]) {
    const voisin = (ext) => de(ext).find((f) => racine(f) === racine(shps[0])) || de(ext)[0] || null
    return { geo: { kind: 'shapefile', name: racine(shps[0]), shp: shps[0], dbf: voisin('dbf'), prj: voisin('prj'), cpg: voisin('cpg') }, tables }
  }
  if (candidats[0]) return { geo: { kind: 'geojson', name: racine(candidats[0]), file: candidats[0] }, tables }
  return tables.length === 1 ? { geo: { kind: 'csv', name: racine(tables[0]), file: tables[0] }, tables: [] } : { geo: null, tables }
}

const enDegres = (b) => b && b[0] >= -180 && b[2] <= 180 && b[1] >= -90 && b[3] <= 90
export function emprise(geometry) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  const parcourir = (c) => {
    if (!Array.isArray(c)) return
    if (typeof c[0] !== 'number') { c.forEach(parcourir); return }
    if (!Number.isFinite(c[0]) || !Number.isFinite(c[1])) return
    x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1])
  }
  parcourir(geometry?.coordinates)
  return Number.isFinite(x0) ? [x0, y0, x1, y1] : null
}

const PROJECTION = 'Les positions de ce fichier ne sont pas en latitude et longitude : il utilise une autre projection, comme le Lambert 93. Demandez à votre service SIG un export en WGS 84 (EPSG:4326), ou déposez le shapefile d\'origine avec son fichier .prj : nous le convertirons nous-mêmes.'
/** Les objets lisibles d'une collection, en degrés ; un fichier entièrement dans une autre projection est refusé. */
export function objetsLisibles(fc) {
  const declare = fc?.crs?.properties?.name
  if (declare && !/crs84|epsg:{1,2}(4326|4979)\b|wgs[\s_-]?84/i.test(String(declare))) throw new Error(PROJECTION)
  const tous = (fc?.features || []).filter((f) => f?.geometry), lisibles = tous.filter((f) => enDegres(emprise(f.geometry)))
  if (!lisibles.length && tous.length) throw new Error(PROJECTION)
  if (!lisibles.length) throw new Error('Ce fichier ne contient aucun point, tracé ni zone que nous sachions lire. Vérifiez qu\'il s\'agit bien d\'un fichier cartographique, ou déposez un tableau avec des colonnes de latitude et de longitude.')
  return lisibles.map((f) => ({ type: 'Feature', geometry: f.geometry, properties: f.properties || {} }))
}

function enCollection(json) {
  if (json?.type === 'FeatureCollection' && Array.isArray(json.features)) return json
  if (json?.type === 'Feature' && json.geometry) return { type: 'FeatureCollection', features: [json] }
  throw new Error('Ce fichier ne contient pas de données cartographiques lisibles. Vérifiez qu\'il s\'agit bien d\'un export cartographique (.geojson), puis déposez-le de nouveau.')
}

/** Les colonnes de latitude et de longitude d'un tableau, jamais la même pour les deux. */
export function guessLatLng(headers) {
  const trouver = (mots, sauf = '') => {
    const bas = headers.map((h) => String(h).toLowerCase().trim())
    const i = bas.findIndex((h, j) => mots.includes(h) && headers[j] !== sauf)
    return i >= 0 ? headers[i] : headers.find((h, j) => h !== sauf && mots.some((m) => m.length >= 3 && bas[j].includes(m))) || ''
  }
  const lat = trouver(['lat', 'latitude', 'y'])
  return { lat, lng: trouver(['lon', 'lng', 'long', 'longitude', 'x'], lat) }
}

async function lireCarte(geo) {
  if (geo.kind === 'shapefile') {
    const shpjs = await import('shpjs').catch(() => { throw new Error('L\'outil qui lit les shapefiles n\'a pas pu être chargé. Vérifiez votre connexion, puis réessayez.') })
    const [shp, dbf, prj, cpg] = await Promise.all([geo.shp.arrayBuffer(), geo.dbf?.arrayBuffer(), geo.prj?.text(), geo.cpg?.text()])
    let fc
    try {
      const formes = shpjs.parseShp(shp, prj || undefined)
      fc = enCollection(shpjs.combine([formes, dbf ? shpjs.parseDbf(dbf, cpg || undefined) : formes.map(() => ({}))]))
    } catch {
      throw new Error('Ce shapefile est illisible. Vérifiez que ses fichiers .shp, .dbf et .shx viennent du même export, puis déposez-les de nouveau.')
    }
    return objetsLisibles(fc)
  }
  const texte = await readTextFile(geo.file)
  if (geo.kind === 'geojson') {
    let json
    try { json = JSON.parse(texte) } catch { throw new Error('Ce fichier est illisible : il est peut-être incomplet ou endommagé. Exportez-le de nouveau, puis déposez-le.') }
    return objetsLisibles(enCollection(json))
  }
  const { headers, records } = parseCsv(texte)
  const { lat, lng } = guessLatLng(headers)
  if (!lat || !lng) throw new Error('Nous ne trouvons pas de colonnes de latitude et de longitude dans ce tableau. Ajoutez-les (en degrés), ou déposez un fichier cartographique.')
  const points = records.flatMap((r) => {
    const y = toNumber(r[lat]), x = toNumber(r[lng])
    return Number.isFinite(x) && Number.isFinite(y) && (x || y) ? [{ type: 'Feature', geometry: { type: 'Point', coordinates: [x, y] }, properties: r }] : []
  })
  return objetsLisibles({ type: 'FeatureCollection', features: points })
}

/**
 * Les objets lisibles d'un seul fichier cartographique joint à une question (lib/fichiers.js) : GeoJSON, shapefile
 * zippé ou KML, lus et contrôlés comme un dépôt.
 */
export async function lireUneCouche(fichier) {
  if (extension(fichier) === 'kml') {
    const { kml } = await import('@tmcw/togeojson')
    return objetsLisibles(kml(new DOMParser().parseFromString(await fichier.text(), 'text/xml')))
  }
  const { geo } = classifyFiles(await expandFiles([fichier]))
  if (!geo) throw new Error('Cette archive ne contient aucun fichier cartographique : joignez un shapefile zippé avec ses fichiers .dbf, .shx et .prj.')
  return lireCarte(geo)
}

/** Les champs des objets (sur un échantillon), et ceux qui ne portent que des nombres. */
export function champsDe(features) {
  const ech = features.slice(0, 200), champs = [...new Set(ech.flatMap((f) => Object.keys(f.properties)))]
  const remplis = (c) => ech.map((f) => f.properties[c]).filter((v) => v !== null && v !== undefined && v !== '')
  return { champs, nombres: champs.filter((c) => { const v = remplis(c); return v.length && v.filter((x) => Number.isFinite(toNumber(x))).length >= v.length * 0.9 }) }
}

/** Témoignages si un champ porte un vrai texte sur la moitié des objets renseignés, sinon des mesures. */
export function natureDe(features) {
  const ech = features.slice(0, 200)
  return champsDe(ech).champs.some((c) => {
    const v = ech.map((f) => f.properties[c]).filter((x) => typeof x === 'string' && x.trim())
    return v.length && v.filter((x) => x.trim().length > 12 && !Number.isFinite(toNumber(x))).length >= v.length * 0.5
  }) ? 'temoignages' : 'reference'
}

/**
 * Lit un dépôt : { nom, features, champs, nombres, nature, recette,
 * rattache }. `rattache` dit le tableau rattaché et par quelle colonne.
 */
export async function lireDepot(fichiers) {
  const { geo, tables } = classifyFiles(await expandFiles(fichiers))
  if (!geo) throw new Error('Nous ne trouvons aucun fichier cartographique dans ce dépôt. Déposez un fichier .geojson, un shapefile avec ses fichiers .dbf, .shx et .prj, ou un tableau avec des colonnes de latitude et de longitude.')
  let features = await lireCarte(geo), recette = null, rattache = null, annee = ''
  const nom = fichiers.length === 1 && extension(fichiers[0]) === 'zip' ? racine(fichiers[0]) : geo.name
  if (tables.length) {
    const table = tables[0], { headers } = await csvHead(table, 1)
    const champs = champsDe(features).champs
    recette = recetteDe(champs, headers)
    const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '')
    const cleCarte = recette ? colonne(champs, recette.jointure.cleCarte) : champs.find((c) => headers.some((h) => norm(h) === norm(c))) || ''
    const cleTableau = recette ? colonne(headers, recette.jointure.cleTableau) : headers.find((h) => norm(h) === norm(cleCarte)) || ''
    if (!cleCarte || !cleTableau) throw new Error(`Le tableau « ${table.name} » n'a aucune colonne du même nom que le fichier cartographique : nous ne savons pas à quelle ligne rattacher chaque objet. Renommez la colonne commune des deux côtés, ou déposez le fichier cartographique seul.`)
    const filtre = recette ? colonne(headers, recette.jointure.filtre) : ''
    if (filtre) {
      const valeurs = await csvDistinct(table, filtre)
      annee = valeurs.map(([v]) => v).filter((v) => Number.isFinite(toNumber(v))).sort((a, b) => toNumber(b) - toNumber(a))[0] || ''
    }
    const reprises = recette ? recette.jointure.colonnes.map((c) => colonne(headers, c)).filter(Boolean) : null
    const { index, rows } = await buildJoinIndex(table, { keyColumn: cleTableau, keepColumns: reprises, filterColumn: filtre, filterValue: annee })
    const j = applyJoin(features, index, cleCarte)
    if (!j.features.length) throw new Error(`Aucun objet du fichier cartographique ne correspond aux ${nombre(rows)} lignes du tableau par la colonne « ${cleCarte} ». Vérifiez que les deux fichiers viennent du même export.`)
    features = j.features
    rattache = { tableau: table.name, colonne: cleCarte, rattaches: j.matched, ecartes: j.unmatched, annee }
  }
  const { champs, nombres } = champsDe(features)
  return { nom: recette ? recette.couche.nom(annee) : nom, features, champs, nombres, nature: recette?.couche.nature || natureDe(features), recette, rattache }
}
