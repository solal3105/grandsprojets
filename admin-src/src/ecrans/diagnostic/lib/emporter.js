/**
 * Ce qu'on emporte d'une réponse : son texte pour le coller ailleurs, ses
 * tableaux pour un tableur, et sa zone avec les objets qu'elle place sur la
 * carte pour un logiciel de SIG. Ce que Mapbox a calculé (une zone atteinte en
 * N minutes, un itinéraire, des temps de trajet : `mapbox: true`) ne part
 * jamais dans un fichier : ses conditions interdisent d'en garder le résultat.
 */
import { SPECIALES } from './reponse.js'
import { LIEN, blocs, tableauCsv, texteSimple } from './texte.js'

/**
 * Donne un fichier à enregistrer au navigateur (`contenu` : un texte ou un
 * Blob). Safari sur iPhone demande d'abord s'il faut le télécharger, et ne lit
 * le fichier qu'après la réponse : son adresse reste donc valable dix minutes,
 * pas une seconde (un téléchargement accepté après coup échouait).
 */
export function telecharger(nom, contenu, type) {
  const adresse = URL.createObjectURL(contenu instanceof Blob ? contenu : new Blob([contenu], { type }))
  Object.assign(document.createElement('a'), { href: adresse, download: nom }).click()
  setTimeout(() => URL.revokeObjectURL(adresse), 600000)
}

const nomDe = (r, extension) => `${String(r.question).replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) || 'reponse'}.${extension}`

/** Le texte de la réponse, sans renvois ni gras, l'adresse de chaque lien après son nom. */
export const texteACopier = (r) => texteSimple(String(r.answer || r.brouillon || '').replace(LIEN, '$1 ($2)'))

/** Les tableaux de la réponse. */
export const tableauxDe = (r) => blocs(r.answer || '').blocs.filter((b) => b.type === 'tableau')

/** Les tableaux de la réponse en un CSV pour un tableur (Excel en français l'ouvre tel quel). */
export function emporterTableaux(r) {
  telecharger(nomDe(r, 'csv'), `﻿${tableauxDe(r).map(tableauCsv).join('\r\n\r\n')}`, 'text/csv')
}

const zonesEmportables = (r) => r.zones.filter((z) => z.geometry && !z.properties.mapbox)
const objetsEmportables = (r) => r.ov.filter((f) => !f.properties.mapbox && (!SPECIALES.includes(f.properties.layer) || ['hotspots', 'area_rank', 'named'].includes(f.properties.layer)))

/** La réponse a-t-elle une zone ou des objets à emporter en GeoJSON. */
export const aEmporterEnGeojson = (r) => zonesEmportables(r).length > 0 || objetsEmportables(r).length > 0

/** La zone étudiée et les objets de la carte, en GeoJSON, chaque objet avec le nom de sa couche. */
export function emporterGeojson(r, nom) {
  const zones = zonesEmportables(r).map((z) => ({ ...z, properties: { couche: 'Zone étudiée', nom: z.properties.label } }))
  const objets = objetsEmportables(r)
    .map((f) => {
      const { layer, _src, _ctx, ...proprietes } = f.properties
      return { type: 'Feature', geometry: f.geometry, properties: { couche: nom(layer), ...(_ctx ? { contexte: 'oui' } : {}), ...proprietes } }
    })
  telecharger(nomDe(r, 'geojson'), JSON.stringify({ type: 'FeatureCollection', features: [...zones, ...objets] }), 'application/geo+json')
}
