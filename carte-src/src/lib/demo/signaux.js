/* Les signaux de la scène, dessinés sur la carte :
 * - le sonar de la mairie, des ondes posées au sol pendant la lecture des
 *   sources : elles passent derrière les bâtiments en volume, comme une onde
 *   qui court dans les rues ;
 * - les arcs de collecte, des comètes qui montent du lieu d'une source et
 *   retombent sur leur cible (la mairie, ou la punaise du projet qu'elle
 *   atteste) en passant au-dessus des toits. Deux ou trois arcs de couleurs
 *   différentes qui convergent sur la même punaise, c'est le recoupement des
 *   sources rendu visible. */
import { AU_SOL, poserCouche, poserSource } from '@admin/carte/outils.js'
import { distanceM, metresParPixel } from './cadrage.js'

const ONDES = 3
const ONDE_MS = 3200
const ONDE_RAYON_M = 260
// Les arcs montent au tiers de leur longueur, dans ces limites (mètres)
const ARC_HAUTEUR_M = [90, 520]
const ARC_MS = 1500
const QUEUE = 0.4

const sortie = (t) => 1 - (1 - t) ** 3

// La carte refuse deux arrêts au même endroit d'un dégradé
function dedoublonner(arrets) {
  const propres = []
  let dernier = -1
  for (let i = 0; i < arrets.length; i += 2) {
    const position = Math.min(1, Math.max(dernier + 0.00001, arrets[i]))
    if (position > 1 || position <= dernier) continue
    propres.push(position, arrets[i + 1])
    dernier = position
  }
  return propres
}

// Le dégradé d'une comète : rien derrière la queue, la couleur, une tête blanche
function comete(couleur, k) {
  const tete = Math.min(1, k)
  const fin = Math.max(0, k - QUEUE)
  const arrets = [0, 'rgba(0,0,0,0)']
  if (fin > 0) arrets.push(fin, 'rgba(0,0,0,0)')
  arrets.push(Math.max(fin + 0.0001, tete - 0.06), couleur)
  arrets.push(Math.max(fin + 0.0002, tete - 0.0001), '#ffffff')
  arrets.push(tete < 1 ? tete : 1, tete < 1 ? 'rgba(0,0,0,0)' : '#ffffff')
  return ['interpolate', ['linear'], ['line-progress'], ...dedoublonner(arrets)]
}

export function creerSignaux(map, { sansAnimation = () => false } = {}) {
  let sonar = null // { centre, debut }
  let compteur = 0
  const enVol = new Set()

  const retirer = (ids, source) => {
    for (const id of ids) { try { if (map.getLayer(id)) map.removeLayer(id) } catch { /* déjà retirée */ } }
    try { if (source && map.getSource(source)) map.removeSource(source) } catch { /* déjà retirée */ }
  }
  const ONDES_IDS = Array.from({ length: ONDES }, (_, i) => `op-sonar-${i}`)

  function poserSonar(couleur) {
    poserSource(map, 'op-sonar', { type: 'Feature', geometry: { type: 'Point', coordinates: sonar.centre }, properties: {} })
    for (const id of ONDES_IDS) {
      poserCouche(map, {
        id, type: 'circle', source: 'op-sonar', metadata: AU_SOL,
        paint: {
          'circle-pitch-alignment': 'map', 'circle-pitch-scale': 'map',
          'circle-color': couleur, 'circle-opacity': 0,
          'circle-stroke-color': couleur, 'circle-stroke-width': 3, 'circle-stroke-opacity': 0,
          'circle-radius': 0,
        },
      })
    }
  }

  return {
    /** Le sonar part de `centre` [lng, lat], dans la couleur donnée ; `null` l'arrête. */
    sonar(centre, couleur) {
      if (!centre || sansAnimation()) {
        sonar = null
        retirer(ONDES_IDS, 'op-sonar')
        return
      }
      sonar = { centre, debut: performance.now() }
      try { poserSonar(couleur) } catch { sonar = null }
    },

    deplacerSonar(centre) {
      if (!sonar) return
      sonar.centre = centre
      try { poserSource(map, 'op-sonar', { type: 'Feature', geometry: { type: 'Point', coordinates: centre }, properties: {} }) } catch { /* style occupé */ }
    },

    teinter(couleur) {
      for (const id of ONDES_IDS) {
        try {
          if (!map.getLayer(id)) continue
          map.setPaintProperty(id, 'circle-color', couleur)
          map.setPaintProperty(id, 'circle-stroke-color', couleur)
        } catch { /* absente */ }
      }
    },

    /** Une image de la boucle de la scène : les ondes s'élargissent et s'effacent. */
    animer(t) {
      if (!sonar || !map.getLayer(ONDES_IDS[0])) return
      const mpp = metresParPixel(map.getZoom(), sonar.centre[1])
      ONDES_IDS.forEach((id, i) => {
        const phase = (((t - sonar.debut) / ONDE_MS + i / ONDES) % 1 + 1) % 1
        const rayon = (sortie(phase) * ONDE_RAYON_M) / mpp
        const force = (1 - phase) ** 1.6
        map.setPaintProperty(id, 'circle-radius', Math.max(0.1, rayon))
        map.setPaintProperty(id, 'circle-stroke-opacity', force)
        map.setPaintProperty(id, 'circle-opacity', 0.16 * force)
      })
    },

    /** Un arc de collecte, de `depart` à `arrivee` ([lng, lat]), qui file comme une comète au-dessus des toits. */
    arc(couleur, depart, arrivee) {
      if (sansAnimation()) return
      const id = `op-arc-${compteur++}`
      const longueur = distanceM(depart, arrivee)
      const hauteur = Math.max(ARC_HAUTEUR_M[0], Math.min(ARC_HAUTEUR_M[1], longueur / 3))
      const points = Array.from({ length: 49 }, (_, i) => {
        const k = i / 48
        return [depart[0] + (arrivee[0] - depart[0]) * k, depart[1] + (arrivee[1] - depart[1]) * k]
      })
      poserSource(map, id, { type: 'Feature', geometry: { type: 'LineString', coordinates: points }, properties: {} }, { lineMetrics: true })
      const layout = {
        'line-cap': 'round',
        'line-z-offset': ['*', ['sin', ['*', ['line-progress'], Math.PI]], hauteur],
        'line-elevation-reference': 'ground',
      }
      // Sous la comète, sa lueur : un trait large et flou qui la fait briller sur les toits
      const ids = [`${id}-lueur`, id]
      poserCouche(map, { id: ids[0], type: 'line', source: id, layout, paint: { 'line-width': 12, 'line-blur': 8, 'line-opacity': 0.5, 'line-occlusion-opacity': 0.15, 'line-gradient': comete(couleur, 0) } })
      poserCouche(map, { id, type: 'line', source: id, layout, paint: { 'line-width': 3.5, 'line-blur': 0.4, 'line-occlusion-opacity': 0.3, 'line-gradient': comete(couleur, 0) } })
      enVol.add(id)
      const debut = performance.now()
      const pas = (t) => {
        if (!enVol.has(id) || !map.getLayer(id)) return
        const k = Math.min(1 + QUEUE, (t - debut) / ARC_MS)
        if (k >= 1 + QUEUE) {
          enVol.delete(id)
          retirer(ids, id)
          return
        }
        const degrade = comete(couleur, sortie(Math.min(1, k)) + Math.max(0, k - 1))
        try { for (const c of ids) map.setPaintProperty(c, 'line-gradient', degrade) } catch { return }
        requestAnimationFrame(pas)
      }
      requestAnimationFrame(pas)
    },

    vider() {
      sonar = null
      retirer(ONDES_IDS, 'op-sonar')
      for (const id of enVol) retirer([`${id}-lueur`, id], id)
      enVol.clear()
    },
  }
}
