/**
 * L'image de la carte d'une réponse, pour un document PDF : une carte
 * MapLibre posée hors de l'écran, sur le fond clair, dessinée et cadrée comme
 * à l'écran, puis photographiée une fois ses tuiles chargées (quinze secondes
 * au plus). Avec `couches`, la carte ne montre que ces couches, toutes au
 * premier plan, cadrée sur la zone étudiée (la carte d'un thème du rapport ;
 * une liste vide : la zone seule). Rend { image, legende, titre }, ou null si
 * la carte n'a pas pu se faire : le document part alors sans elle.
 */
import { maplibregl } from '@/lib/carte/nouvelle.js'
import { DENSE, legendeDe, nomDeZoneAffiche, planDeCarte } from './carte.js'
import { cadrer, dessiner, preparer } from './dessin.js'
import { fondDeCarte } from './fond.js'

const LARGEUR = 990, HAUTEUR = 620
const attendre = (map, evenement, ms) => new Promise((resolu) => {
  const t = setTimeout(resolu, ms)
  map.once(evenement, () => { clearTimeout(t); resolu() })
})

// La réponse réduite aux couches d'un thème, chacune montrée en entier, et cadrée sur la zone.
function reduite(r, T, couches) {
  const base = (k) => String(k).replace(/__ctx$/, '')
  const vue = { ...r, ov: r.ov.filter((f) => couches.includes(base(f.properties.layer))), pins: [], refs: [], composition: { cadrage: 'zone' }, reglages: {} }
  const toutes = planDeCarte(vue, T).couches
  vue.reglages = Object.fromEntries(Object.entries(toutes).map(([k, m]) => [k, { forme: m.ligne ? 'lignes' : m.n > DENSE ? 'chaleur' : 'pastilles', fond: false, mettre_en_avant: null }]))
  return vue
}

export async function imageDeCarte(r, plan, T, { couches = null } = {}) {
  if (couches) {
    r = reduite(r, T, couches)
    if (couches.length ? !r.ov.length : !r.zones.length) return null
    plan = planDeCarte(r, T)
  }
  const hote = document.createElement('div')
  Object.assign(hote.style, { position: 'fixed', left: '-20000px', top: '0', width: `${LARGEUR}px`, height: `${HAUTEUR}px` })
  document.body.appendChild(hote)
  let map = null
  try {
    map = new maplibregl.Map({
      container: hote, style: await fondDeCarte(false), interactive: false, attributionControl: false,
      canvasContextAttributes: { preserveDrawingBuffer: true }, fadeDuration: 0, pixelRatio: 2, center: [2.4, 46.6], zoom: 5,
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
