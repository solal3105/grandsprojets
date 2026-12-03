/**
 * Les fichiers joints à une question : une couche géographique (GeoJSON,
 * shapefile zippé, KML, tableau avec latitude et longitude), un tableau sans
 * position, un PDF ou une image. Ils sont lus dans le navigateur et partent
 * avec la question : une couche en GeoJSON, que le moteur interroge comme les
 * autres ; un tableau en texte ; un PDF en texte (et tel quel s'il est court) ;
 * une image telle quelle. Rien n'est enregistré : les fichiers restent joints à
 * la conversation tant que la page est ouverte.
 */
import { chargerScript } from '@/lib/scripts.js'
import { poidsFichier } from '@/lib/fichiers.js'
import { nombre } from './texte.js'

const BIBLIOTHEQUES = {
  shp: 'https://cdnjs.cloudflare.com/ajax/libs/shpjs/6.2.0/shp.min.js',
  kml: 'https://cdn.jsdelivr.net/npm/@tmcw/togeojson@5.8.1/dist/togeojson.umd.js',
  tableur: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  pdf: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
}
/** Le lecteur de shapefiles (shpjs, global `shp`), chargé au premier besoin : ici, et pour les données de l'espace. */
export const chargerShapefile = () => chargerScript(BIBLIOTHEQUES.shp)
export const FICHIERS_MAX = 6
export const ACCEPTES = '.geojson,.json,.zip,.kml,.csv,.tsv,.txt,.xlsx,.xls,.ods,.pdf,.png,.jpg,.jpeg,.webp'
const OBJETS_MAX = 20000, OCTETS_MAX = 15e6, LIGNES_MAX = 400
// Une question part avec 4 Mo de fichiers au plus (le relais refuse au-delà) : un PDF ou une image joints tels quels restent sous 2,5 Mo.
const JOINT_MAX = 2.5e6, ENVOI_MAX = 3.8e6

const enBase64 = (tampon) => {
  const b = new Uint8Array(tampon)
  let s = ''
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
  return btoa(s)
}
const colonne = (cols, motif) => cols.find((c) => motif.test(String(c).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()))

// Un tableau avec des colonnes de latitude et de longitude devient une couche de points.
function tableauEnCouche(lignes) {
  const cols = Object.keys(lignes[0] || {})
  const la = colonne(cols, /^(lat|latitude|y_?wgs84|lat_?wgs84|y)$/), lo = colonne(cols, /^(lon|lng|long|longitude|x_?wgs84|lon_?wgs84|x)$/)
  if (!la || !lo) return null
  const num = (v) => Number(String(v).replace(',', '.'))
  const features = lignes
    .map((r) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [num(r[lo]), num(r[la])] }, properties: Object.fromEntries(Object.entries(r).filter(([k]) => k !== la && k !== lo)) }))
    .filter((f) => f.geometry.coordinates.every(Number.isFinite))
  return features.length ? { type: 'FeatureCollection', features } : null
}

// Des coordonnées en degrés : un fichier en Lambert 93 sans projection déclarée ne se lit pas comme une carte.
function enDegres(gj) {
  let n = 0, hors = 0
  const visiter = (c) => { if (typeof c[0] === 'number') { n++; if (Math.abs(c[0]) > 180 || Math.abs(c[1]) > 90) hors++ } else c.forEach(visiter) }
  for (const f of gj.features.slice(0, 200)) if (f.geometry?.coordinates) visiter(f.geometry.coordinates)
  return n && hors / n < 0.01
}

async function lireCouche(fichier, ext) {
  if (ext === 'geojson' || ext === 'json') {
    const j = JSON.parse(await fichier.text())
    const gj = j.type === 'FeatureCollection' ? j : j.type === 'Feature' ? { type: 'FeatureCollection', features: [j] } : null
    if (!gj) throw new Error(`${fichier.name} n'est pas un GeoJSON.`)
    return gj
  }
  if (ext === 'zip') {
    await chargerShapefile()
    const r = await window.shp(await fichier.arrayBuffer())
    return Array.isArray(r) ? { type: 'FeatureCollection', features: r.flatMap((x) => x.features) } : r
  }
  await chargerScript(BIBLIOTHEQUES.kml)
  return window.toGeoJSON.kml(new DOMParser().parseFromString(await fichier.text(), 'text/xml'))
}

async function lireTableau(fichier) {
  await chargerScript(BIBLIOTHEQUES.tableur)
  const classeur = window.XLSX.read(await fichier.arrayBuffer(), { type: 'array' })
  const feuille = classeur.Sheets[classeur.SheetNames[0]]
  const lignes = window.XLSX.utils.sheet_to_json(feuille, { defval: '' })
  const couche = tableauEnCouche(lignes)
  if (couche) return { couche }
  const texte = window.XLSX.utils.sheet_to_csv(feuille, { FS: ';' }).split('\n').slice(0, LIGNES_MAX + 1).join('\n')
  return { joint: { nom: fichier.name, type: 'tableau', texte, lignes: lignes.length }, resume: `Tableau, ${nombre(lignes.length)} ligne${lignes.length > 1 ? 's' : ''}${lignes.length > LIGNES_MAX ? `, ${LIGNES_MAX} lues` : ''}` }
}

// Le texte du PDF est extrait dans la page : il sert de source vérifiable. Un PDF court part aussi tel quel, pour ses plans et ses tableaux.
async function lirePdf(fichier) {
  await chargerScript(BIBLIOTHEQUES.pdf)
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = BIBLIOTHEQUES.pdf.replace('pdf.min.js', 'pdf.worker.min.js')
  const tampon = await fichier.arrayBuffer()
  const pdf = await window.pdfjsLib.getDocument({ data: tampon.slice(0) }).promise
  const pages = []
  for (let i = 1; i <= Math.min(pdf.numPages, 120); i++) {
    const contenu = await (await pdf.getPage(i)).getTextContent()
    pages.push(`[page ${i}] ${contenu.items.map((x) => x.str).join(' ').replace(/\s+/g, ' ').trim()}`)
  }
  const texte = pages.join('\n'), court = pdf.numPages <= 10 && fichier.size < JOINT_MAX
  const illisible = texte.replace(/\[page \d+\]/g, '').trim().length < 50
  return {
    joint: { nom: fichier.name, type: 'pdf', texte, pages: pdf.numPages, ...(court ? { data: `data:application/pdf;base64,${enBase64(tampon)}` } : {}) },
    resume: `PDF, ${pdf.numPages} page${pdf.numPages > 1 ? 's' : ''}${illisible ? ', sans texte lisible' : ''}`,
  }
}

/**
 * Lit un fichier choisi : { joint, resume } où `joint` est ce qui part avec
 * la question et `resume` ce qu'on en dit (« Couche, 312 points »). Lève une
 * erreur au message lisible si le fichier ne convient pas.
 */
export async function lireFichier(fichier) {
  const nom = fichier.name, ext = nom.toLowerCase().split('.').pop()
  if (fichier.size > OCTETS_MAX) throw new Error(`${nom} pèse ${poidsFichier(fichier.size)} : la limite est de ${poidsFichier(OCTETS_MAX)}.`)
  let lu
  if (['geojson', 'json', 'zip', 'kml'].includes(ext)) lu = { couche: await lireCouche(fichier, ext) }
  else if (['csv', 'xlsx', 'xls', 'ods', 'tsv', 'txt'].includes(ext)) lu = await lireTableau(fichier)
  else if (ext === 'pdf') lu = await lirePdf(fichier)
  else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
    if (fichier.size > JOINT_MAX) throw new Error(`${nom} pèse ${poidsFichier(fichier.size)} : une image jointe pèse ${poidsFichier(JOINT_MAX)} au plus.`)
    lu = { joint: { nom, type: 'image', data: `data:${fichier.type || 'image/png'};base64,${enBase64(await fichier.arrayBuffer())}` }, resume: `Image, ${poidsFichier(fichier.size)}` }
  } else throw new Error(`${nom} n'est pas d'un format lu par l'assistant : GeoJSON, shapefile zippé, KML, CSV, Excel, PDF ou image.`)
  if (lu.couche) {
    const gj = lu.couche
    gj.features = (gj.features || []).filter((x) => x?.geometry)
    if (!gj.features.length) throw new Error(`${nom} ne contient aucun objet géographique.`)
    if (!enDegres(gj)) throw new Error(`${nom} n'est pas en coordonnées GPS (WGS84). Pour un shapefile, joignez le fichier .prj dans le zip.`)
    if (gj.features.length > OBJETS_MAX) throw new Error(`${nom} contient ${nombre(gj.features.length)} objets : la limite est de ${nombre(OBJETS_MAX)}.`)
    const formes = [...new Set(gj.features.map((x) => (/Point/.test(x.geometry.type) ? 'points' : /Line/.test(x.geometry.type) ? 'lignes' : 'surfaces')))].join(' et ')
    lu = { joint: { nom, type: 'couche', geojson: gj }, resume: `Couche, ${nombre(gj.features.length)} ${formes}` }
  }
  if (JSON.stringify(lu.joint).length > ENVOI_MAX) throw new Error(`${nom} est trop lourd pour partir avec une question. Allégez-le ou ajoutez-le aux données de l'espace.`)
  return lu
}

/** Vrai si ces fichiers, ensemble, peuvent partir avec une question. */
export const envoyables = (joints) => joints.length <= FICHIERS_MAX && JSON.stringify(joints).length <= ENVOI_MAX
