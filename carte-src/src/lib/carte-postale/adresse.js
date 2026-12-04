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

/** Les résultats lisibles d'une réponse du géocodage : sans doublon, sans coordonnées fausses. */
export function lireResultats(features) {
  const vus = new Set()
  const sortie = []
  for (const feature of Array.isArray(features) ? features : []) {
    const point = feature?.geometry
    const p = feature?.properties || {}
    const nom = p.toponym || premier(p.name) || p.label
    const estCommune = p.type === 'municipality' || p.category?.includes?.('commune')
    const nomCommune = premier(p.city) || (estCommune ? nom : '')
    const contexte = estCommune
      ? [premier(p.postcode), p.context].filter(Boolean).join(' · ')
      : [premier(p.postcode), nomCommune].filter(Boolean).join(' ')
    const libelle = p.label || [nom, contexte].filter(Boolean).join(' ')
    if (point?.type !== 'Point' || !Array.isArray(point.coordinates) || typeof libelle !== 'string' || !libelle) continue
    const [lng, lat] = point.coordinates
    if (!Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lng) > 180 || Math.abs(lat) > 90) continue
    const code = premier(p.citycode) || ''
    const type = estCommune ? 'municipality' : p.type || p._type
    // Une commune proposée par les deux index n'apparaît qu'une fois
    const cle = estCommune && code ? `commune:${code}` : `${type}:${libelle}:${lng}:${lat}`
    if (vus.has(cle)) continue
    vus.add(cle)
    sortie.push({
      lng, lat, libelle, nom: String(nom || libelle), contexte, type,
      plusieursCommunes: Array.isArray(p.citycode) && p.citycode.length > 1,
      commune: { nom: nomCommune, code, population: Number(p.population || p.extrafields?.population) || 0 },
    })
    if (sortie.length === MAX) break
  }
  return sortie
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
