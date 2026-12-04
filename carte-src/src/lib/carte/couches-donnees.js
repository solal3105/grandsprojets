/* Les couches de contexte d'un espace (table layers) : un fichier GeoJSON et
 * son style (couleur, épaisseur, pointillés, remplissage). Un tracé qui porte
 * `properties._color` garde sa propre couleur (lignes de transport générées
 * depuis OpenStreetMap) : jamais de table de couleurs dans le code. */
import { couleurDonnee } from '@admin/presentation.js'
import { unefois } from '@/lib/donnees/memoire.js'
import { SOUS_LES_NOMS, pointilles, poserCouche, poserSource } from '@admin/carte/outils.js'

const lireCouche = (adresse) => unefois(`couche:${adresse}`, async () => {
  const r = await fetch(adresse)
  if (!r.ok) throw new Error(`couche ${r.status}`)
  return r.json()
})

const identifiant = (couche) => `op-couche-${String(couche.nom).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

// Les identifiants (source et couches) qu'une couche de contexte occupe sur la carte
const idsCouche = (couche) => {
  const id = identifiant(couche)
  return [`${id}-zone`, `${id}-ligne`, `${id}-point`, id]
}

/**
 * Pose une couche de contexte ; `toujours()` dit si la vue qui la demande est encore là.
 * @returns {Promise<string[]|null>} les couches posées, rien si elle n'a pas pu l'être
 */
export async function poserCoucheDonnees(map, couche, toujours = () => true) {
  if (!couche.url) return null
  const donnees = await lireCouche(couche.url).catch(() => null)
  if (!donnees || !toujours() || !map.style) return null
  const id = identifiant(couche)
  const s = couche.style || {}
  const couleur = ['coalesce', ['get', '_color'], couleurDonnee(s.color, '#64748b')]
  const opacite = Number(s.opacity) || 0.7
  poserSource(map, id, donnees)
  if (s.fill) {
    poserCouche(map, {
      id: `${id}-zone`, type: 'fill', source: id, metadata: SOUS_LES_NOMS,
      filter: ['==', ['geometry-type'], 'Polygon'],
      paint: { 'fill-color': ['coalesce', ['get', '_color'], couleurDonnee(s.fillColor || s.color, '#64748b')], 'fill-opacity': Number(s.fillOpacity) || 0.15 },
    })
  }
  const dash = pointilles(s.dashArray)
  poserCouche(map, {
    id: `${id}-ligne`, type: 'line', source: id, metadata: SOUS_LES_NOMS,
    filter: ['!=', ['geometry-type'], 'Point'],
    layout: { 'line-cap': dash ? 'butt' : 'round', 'line-join': 'round' },
    paint: {
      'line-color': couleur,
      'line-opacity': opacite,
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, Math.max(1, (Number(s.weight) || 2) * 0.6), 15, Number(s.weight) || 2, 18, (Number(s.weight) || 2) * 2],
      ...(dash ? { 'line-dasharray': dash } : {}),
    },
  })
  poserCouche(map, {
    id: `${id}-point`, type: 'circle', source: id, metadata: SOUS_LES_NOMS,
    filter: ['==', ['geometry-type'], 'Point'],
    paint: { 'circle-color': couleur, 'circle-radius': 4, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5, 'circle-opacity': opacite },
  })
  return idsCouche(couche).slice(0, 3)
}

/** Retire une couche de contexte. */
export function retirerCoucheDonnees(map, couche) {
  if (!map?.style) return
  const ids = idsCouche(couche)
  for (const id of ids.slice(0, 3)) if (map.getLayer(id)) map.removeLayer(id)
  if (map.getSource(ids[3])) map.removeSource(ids[3])
}
