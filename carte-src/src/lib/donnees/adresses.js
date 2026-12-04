/* Les adresses, par le service de géocodage de la Géoplateforme (IGN), qui a
 * repris l'API Adresse de data.gouv.fr. Ouvert, sans clé. */
const API = 'https://data.geopf.fr/geocodage'

/** Les adresses qui répondent à ce qu'on tape, les plus proches du centre d'abord. */
export async function chercherAdresses(texte, [lng, lat], signal) {
  const q = String(texte || '').trim()
  if (q.length < 3) return []
  const params = new URLSearchParams({ q, limit: '5', lon: String(lng), lat: String(lat) })
  const r = await fetch(`${API}/search?${params}`, { signal })
  if (!r.ok) return []
  const { features = [] } = await r.json()
  return features.map((f) => ({
    id: f.properties.id,
    nom: f.properties.name,
    lieu: [f.properties.postcode, f.properties.city].filter(Boolean).join(' '),
    position: f.geometry.coordinates,
    type: f.properties.type,
  }))
}

/** L'adresse la plus proche d'un point, en une ligne, ou une chaîne vide. */
export async function adresseDuPoint([lng, lat], signal) {
  const params = new URLSearchParams({ lon: String(lng), lat: String(lat), limit: '1' })
  const r = await fetch(`${API}/reverse?${params}`, { signal })
  if (!r.ok) return ''
  const { features = [] } = await r.json()
  const a = features[0]?.properties
  if (!a) return ''
  // « 25 Place Bellecour, 69002 Lyon » : le libellé tout fait du service colle
  // parfois l'arrondissement à la commune (« Lyon,Lyon 2e Arrondissement »)
  return [a.name, [a.postcode, a.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')
}
