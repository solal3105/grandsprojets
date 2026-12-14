/* Les tuiles de l'IGN pour la carte postale, que MapLibre dessine : elles
 * passent par le protocole `ign://`, inscrit par la scène, qui les demande
 * comme toutes nos cartes (admin-src/src/lib/carte/tuiles-ign.js : WMTS
 * d'abord, WMS quand un serveur refuse à tort, une file commune). */

// Chemin relatif, pas l'alias @admin : les essais lisent ce module dans Node
import { adresseWms, chargerTuile } from '../../../../admin-src/src/lib/carte/tuiles-ign.js'

export { adresseWms, chargerTuile }

/** Le protocole des tuiles de l'IGN dans les sources de la carte (scene.js l'inscrit auprès de MapLibre). */
export const PROTOCOLE = 'ign'

/** Ce que le protocole rend à MapLibre : la tuile, demandée à l'IGN par chargerTuile. Une tuile
 * absente échoue en 404, que MapLibre ne tient pas pour une panne : il agrandit alors sa voisine
 * du niveau au-dessus. */
export const demanderAuProtocole = async (demande, abandon) => ({
  data: await chargerTuile(demande.url.replace(`${PROTOCOLE}:`, 'https:'), abandon.signal),
})

/**
 * La source d'une époque pour la carte, par le protocole. Une tuile affichée
 * plus petite (`taille`) se demande à un zoom plus fin : c'est le détail de
 * l'impression (scene.js).
 */
export const sourceIgn = (e, taille = 256) => ({
  type: 'raster',
  tiles: e.tiles.map((modele) => modele.replace('https:', `${PROTOCOLE}:`)),
  tileSize: taille,
  maxzoom: e.zoomMax,
})
