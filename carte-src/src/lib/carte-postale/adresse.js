/* La recherche d'un lieu pour la carte postale : une adresse, une rue, un lieu
 * nommé ou une commune, partout en France, par le géocodage de la
 * Géoplateforme IGN (Base Adresse Nationale et lieux nommés de la BD TOPO).
 * Chaque résultat porte sa commune ; quand elle manque ou qu'un lieu en
 * couvre plusieurs, geo.api.gouv.fr la retrouve par les coordonnées. */

const GEOCODAGE = 'https://data.geopf.fr/geocodage/search'
const COMMUNES = 'https://geo.api.gouv.fr/communes'
const CODE_INSEE = /^[0-9A-Z]{5}$/i
const MAX = 6

// Les lieux nommés rendent des tableaux là où les adresses rendent des chaînes
const premier = (valeur) => (Array.isArray(valeur) ? valeur[0] : valeur)

/** Un résultat du géocodage, lisible ; `null` sans libellé ou avec des coordonnées fausses. */
function lire(feature) {
  const point = feature?.geometry
  const p = feature?.properties || {}
  const nom = p.toponym || premier(p.name) || p.label
  const estCommune = p.type === 'municipality' || p.category?.includes?.('commune')
  const nomCommune = premier(p.city) || (estCommune ? nom : '')
  // Une commune se situe par son département : le contexte de la Base Adresse Nationale, ou à défaut son numéro
  const departement = p.context || (premier(p.depcode) ? `département ${premier(p.depcode)}` : '')
  const contexte = estCommune
    ? [premier(p.postcode), departement].filter(Boolean).join(' · ')
    : [premier(p.postcode), nomCommune].filter(Boolean).join(' ')
  const libelle = p.label || [nom, contexte].filter(Boolean).join(' ')
  if (point?.type !== 'Point' || !Array.isArray(point.coordinates) || typeof libelle !== 'string' || !libelle) return null
  const [lng, lat] = point.coordinates
  if (!Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lng) > 180 || Math.abs(lat) > 90) return null
  return {
    lng, lat, libelle, nom: String(nom || libelle), contexte,
    type: estCommune ? 'municipality' : p.type || p._type,
    plusieursCommunes: Array.isArray(p.citycode) && p.citycode.length > 1,
    commune: { nom: nomCommune, code: premier(p.citycode) || '', population: Number(p.population || p.extrafields?.population) || 0 },
    // La Base Adresse Nationale situe une commune là où sont ses adresses, la BD TOPO à son centre géométrique
    adresses: p._type === 'address' || !p._type,
    situee: Boolean(p.context),
  }
}

/* Une commune n'est proposée qu'une fois, qu'elle vienne des deux index ou que
 * le lieu habité qui porte son nom (son bourg) soit proposé à côté d'elle :
 * elle prend la place du premier, le point où vivent les gens (le bourg, à
 * défaut celui de ses adresses, plutôt que son centre géométrique, souvent
 * dans les champs) et le contexte qui la situe le mieux. */
function uneFoisParCommune(lus) {
  const estBourg = (l, c) => l.type !== 'municipality' && !l.plusieursCommunes && l.commune.code === c.commune.code && l.nom === c.commune.nom
  const communes = new Map()
  for (const l of lus) if (l.type === 'municipality' && l.commune.code) communes.set(l.commune.code, [...(communes.get(l.commune.code) || []), l])
  const sortie = []
  for (const l of lus) {
    const memes = l.type === 'municipality' ? communes.get(l.commune.code) : null
    if (memes && memes[0] !== l) continue
    if (!memes && [...communes.values()].some(([c]) => estBourg(l, c))) continue
    if (!memes) {
      sortie.push(l)
      continue
    }
    const bourg = lus.find((b) => estBourg(b, l))
    const point = bourg || memes.find((c) => c.adresses) || l
    const situee = memes.find((c) => c.situee) || l
    sortie.push({
      ...situee, lng: point.lng, lat: point.lat,
      commune: { ...situee.commune, population: Math.max(...memes.map((c) => c.commune.population)) },
    })
  }
  return sortie
}

/** Les résultats lisibles d'une réponse du géocodage : un lieu par commune, sans doublon ni coordonnées fausses. */
export function lireResultats(features) {
  const lus = (Array.isArray(features) ? features : []).map(lire).filter(Boolean)
  const vus = new Set()
  return uneFoisParCommune(lus).filter((l) => {
    const cle = `${l.type}:${l.libelle}:${l.lng}:${l.lat}`
    if (vus.has(cle)) return false
    vus.add(cle)
    return true
  }).slice(0, MAX).map(({ adresses: _a, situee: _s, ...l }) => l)
}

/** Les lieux qui répondent à la saisie (trois caractères au moins). */
export async function chercher(saisie, signal) {
  const params = new URLSearchParams({ q: saisie, index: 'address,poi', limit: String(MAX), autocomplete: '1' })
  const reponse = await fetch(`${GEOCODAGE}?${params}`, { signal })
  if (!reponse.ok) throw new Error('Le service de recherche est indisponible.')
  const donnees = await reponse.json()
  return lireResultats(donnees?.features)
}

/** Le lieu avec sa commune certaine, retrouvée par ses coordonnées s'il le faut. */
export async function avecSaCommune(lieu, signal) {
  if (lieu.commune.nom && CODE_INSEE.test(lieu.commune.code) && !lieu.plusieursCommunes) return lieu
  const params = new URLSearchParams({ lat: lieu.lat, lon: lieu.lng, fields: 'nom,code,population' })
  const reponse = await fetch(`${COMMUNES}?${params}`, { signal })
  if (!reponse.ok) throw new Error('La commune ne peut pas être identifiée.')
  const communes = await reponse.json()
  const commune = Array.isArray(communes) && communes.find((c) => c.nom && CODE_INSEE.test(c.code))
  if (!commune) throw new Error('Aucune commune ne correspond à ce lieu.')
  return { ...lieu, commune: { nom: commune.nom, code: commune.code, population: Number(commune.population) || 0 } }
}

/** Le zoom qui cadre le lieu : une commune selon sa taille, une adresse de près. */
export function zoomDuLieu({ type, commune }) {
  if (type === 'housenumber') return 17
  if (type !== 'municipality') return 16
  const n = commune?.population || 0
  return !n || n > 100000 ? 13.4 : n > 20000 ? 14.2 : n > 5000 ? 14.8 : 15.4
}
