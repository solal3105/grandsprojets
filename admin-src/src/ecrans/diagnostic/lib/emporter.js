/**
 * Ce qu'on emporte d'une réponse : son texte pour le coller ailleurs, ses
 * tableaux pour un tableur, et sa zone avec les objets qu'elle place sur la
 * carte pour un logiciel de SIG.
 */
import { SPECIALES } from './reponse.js'
import { blocs, tableauCsv, texteSimple } from './texte.js'

/** Donne un fichier à enregistrer au navigateur. */
export function telecharger(nom, contenu, type) {
  const adresse = URL.createObjectURL(new Blob([contenu], { type }))
  Object.assign(document.createElement('a'), { href: adresse, download: nom }).click()
  setTimeout(() => URL.revokeObjectURL(adresse), 1000)
}

const nomDe = (r, extension) => `${String(r.question).replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) || 'reponse'}.${extension}`

/** Le texte de la réponse, sans renvois ni gras. */
export const texteACopier = (r) => texteSimple(r.answer || r.brouillon)

/** Les tableaux de la réponse. */
export const tableauxDe = (r) => blocs(r.answer || '').blocs.filter((b) => b.type === 'tableau')

/** Les tableaux de la réponse en un CSV pour un tableur (Excel en français l'ouvre tel quel). */
export function emporterTableaux(r) {
  telecharger(nomDe(r, 'csv'), `﻿${tableauxDe(r).map(tableauCsv).join('\r\n\r\n')}`, 'text/csv')
}

/** La zone étudiée et les objets de la carte, en GeoJSON, chaque objet avec le nom de sa couche. */
export function emporterGeojson(r, nom) {
  const zones = r.zones.map((z) => ({ ...z, properties: { couche: 'Zone étudiée', nom: z.properties.label } }))
  const objets = r.ov
    .filter((f) => !SPECIALES.includes(f.properties.layer) || ['hotspots', 'area_rank', 'named'].includes(f.properties.layer))
    .map((f) => {
      const { layer, _src, _ctx, ...proprietes } = f.properties
      return { type: 'Feature', geometry: f.geometry, properties: { couche: nom(layer), ...(_ctx ? { contexte: 'oui' } : {}), ...proprietes } }
    })
  telecharger(nomDe(r, 'geojson'), JSON.stringify({ type: 'FeatureCollection', features: [...zones, ...objets] }), 'application/geo+json')
}
