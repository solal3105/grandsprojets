/**
 * L'image de la carte d'une réponse, pour la note PDF : une carte MapLibre
 * posée hors de l'écran, sur le fond clair, dessinée et cadrée comme à
 * l'écran, puis photographiée une fois ses tuiles chargées (quinze secondes
 * au plus). Rend { image, legende, titre }, ou null si la carte n'a pas pu se
 * faire : la note part alors sans elle.
 */
import { legendeDe, nomDeZoneAffiche } from './carte.js'
import { cadrer, dessiner, preparer } from './dessin.js'
import { fondDeCarte } from './fond.js'

const LARGEUR = 990, HAUTEUR = 620
const attendre = (map, evenement, ms) => new Promise((resolu) => {
  const t = setTimeout(resolu, ms)
  map.once(evenement, () => { clearTimeout(t); resolu() })
})

export async function imageDeCarte(r, plan, T) {
  const hote = document.createElement('div')
  Object.assign(hote.style, { position: 'fixed', left: '-20000px', top: '0', width: `${LARGEUR}px`, height: `${HAUTEUR}px` })
  document.body.appendChild(hote)
  let map = null
  try {
    map = new window.maplibregl.Map({
      container: hote, style: await fondDeCarte(false), interactive: false, attributionControl: false,
      preserveDrawingBuffer: true, fadeDuration: 0, pixelRatio: 2, center: [2.4, 46.6], zoom: 5,
    })
    await attendre(map, 'load', 15000)
    if (!map.isStyleLoaded()) return null
    preparer(map, { sombre: false })
    dessiner(map, r, plan)
    cadrer(map, r, plan, { marges: { top: 40, bottom: 40, left: 40, right: 40 } })
    await attendre(map, 'idle', 15000)
    const legende = legendeDe(r, plan, T).filter((x) => x.forme !== 'titre').map((x) => ({ couleur: x.couleur || x.degrade?.at(-1) || '#8c8c99', texte: x.texte }))
    return { image: map.getCanvas().toDataURL('image/jpeg', 0.86), legende, titre: r.composition?.pourquoi || nomDeZoneAffiche(r.zoneLabel) || r.question }
  } catch (e) {
    console.warn('[diagnostic] image de carte', e)
    return null
  } finally {
    map?.remove()
    hote.remove()
  }
}
