/**
 * L'image de la carte d'une réponse, pour un document PDF : une carte posée
 * hors de l'écran, sur le Plan IGN en gris (jamais le plan Mapbox, voir
 * FOND_DOCUMENT), dessinée et cadrée comme à l'écran, puis photographiée une
 * fois ses tuiles chargées (quinze secondes au plus), son crédit écrit dans le
 * coin comme sous une photo. Avec `couches`, la carte ne montre que ces
 * couches, toutes au premier plan, cadrée sur la zone étudiée (la carte d'un
 * thème du rapport ; une liste vide : la zone seule). Ce que Mapbox a calculé
 * (zones atteintes en N minutes, itinéraires, temps de trajet : `mapbox: true`)
 * n'y figure pas non plus : ses conditions interdisent d'en garder le résultat.
 * Chaque image est { image, legende, titre }, ou null si la carte n'a pas pu
 * se faire ou n'a plus rien à montrer : le document part alors sans elle.
 */
import { nouvelleCarte } from '@/lib/carte/nouvelle.js'
import { legendeDe, pointsDe, nomDeZoneAffiche, planDeCarte, sujetDeLaCarte } from './carte.js'
import { cadrer, dessiner, preparer } from './dessin.js'
import { pastillesIllisibles } from './chevauchement.js'
import { CREDIT, FOND_DOCUMENT, GRIS_DOCUMENT } from './fond.js'
import { sansRedite } from './document.js'

const LARGEUR = 990, HAUTEUR = 620, MARGES = { top: 40, bottom: 40, left: 40, right: 40 }
// La carte de l'image, pour savoir si ses pastilles s'y recouvrent (chevauchement.js).
const VUE = { largeur: LARGEUR, hauteur: HAUTEUR, marges: MARGES }
const attendre = (map, evenement, ms) => new Promise((resolu) => {
  if (!ms) return resolu()
  const t = setTimeout(resolu, ms)
  map.once(evenement, () => { clearTimeout(t); resolu() })
})

// La réponse réduite aux couches d'un thème, chacune montrée en entier, et cadrée sur la zone.
function reduite(r, T, couches) {
  const base = (k) => String(k).replace(/__ctx$/, '')
  const vue = { ...r, ov: r.ov.filter((f) => couches.includes(base(f.properties.layer))), pins: [], refs: [], cadrage: 'zone', reglages: {} }
  const toutes = planDeCarte(vue, T, VUE).couches
  vue.reglages = Object.fromEntries(Object.entries(toutes).map(([k, m]) => [k, { forme: m.ligne ? 'lignes' : pastillesIllisibles(pointsDe(vue, k), VUE) ? 'chaleur' : 'pastilles', fond: false, mettre_en_avant: null }]))
  return vue
}

// La réponse sans ce que Mapbox a calculé, ni la zone qui attend encore son tracé.
function sansMapbox(r) {
  const zones = r.zones.filter((z) => z.geometry && !z.properties.mapbox), ov = r.ov.filter((f) => !f.properties.mapbox)
  return zones.length === r.zones.length && ov.length === r.ov.length ? r : { ...r, zones, ov, echelleTemps: null }
}

// La carte et son crédit dans le coin bas droit, en JPEG
function photographier(carte) {
  const image = document.createElement('canvas')
  Object.assign(image, { width: carte.width, height: carte.height })
  const ctx = image.getContext('2d')
  ctx.drawImage(carte, 0, 0)
  const k = carte.width / LARGEUR
  ctx.font = `500 ${Math.round(11 * k)}px system-ui, sans-serif`
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.lineWidth = 3 * k
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.fillStyle = '#3f3f46'
  const [x, y] = [carte.width - 8 * k, carte.height - 6 * k]
  ctx.strokeText(CREDIT, x, y)
  ctx.fillText(CREDIT, x, y)
  return image.toDataURL('image/jpeg', 0.86)
}

/**
 * L'atelier des cartes d'un document : une seule carte hors de l'écran, créée
 * à la première image et reprise pour chacune des suivantes, puis retirée par
 * `fermer()`. Un rapport compte une carte par thème : en créer une par image
 * coûtait un chargement facturé chaque fois, et sur un téléphone jusqu'à
 * trente secondes chacune (Salon des maires, 10/12/2026 : un rapport de six
 * cartes dépassait la minute et ne se téléchargeait jamais). Passé `limite`
 * (une heure en millisecondes), plus aucune carte ne se fait : le document part
 * sans celles qui restent, plutôt que pas du tout.
 */
export function atelierDeCartes({ limite = Infinity } = {}) {
  const reste = (ms) => Math.max(0, Math.min(ms, limite - Date.now()))
  let hote = null, map = null, prete = null

  async function ouvrir() {
    hote = document.createElement('div')
    Object.assign(hote.style, { position: 'fixed', left: '-20000px', top: '0', width: `${LARGEUR}px`, height: `${HAUTEUR}px` })
    document.body.appendChild(hote)
    map = nouvelleCarte(hote, FOND_DOCUMENT, {
      navigation: false, interactive: false, preserveDrawingBuffer: true, fadeDuration: 0, pixelRatio: 2, center: [2.4, 46.6], zoom: 5,
    })
    await attendre(map, 'load', reste(15000))
    if (!map.isStyleLoaded()) return false
    for (const [propriete, valeur] of Object.entries(GRIS_DOCUMENT)) map.setPaintProperty('fond', propriete, valeur)
    preparer(map, { sombre: false })
    // Vue d'en haut, même pour des aires dressées en volume : sur le papier, la carte se lit en entier.
    map.__plate = true
    return true
  }

  async function image(r, plan, T, { couches = null } = {}) {
    const imprimable = sansMapbox(r)
    if (imprimable !== r) {
      r = imprimable
      if (!r.zones.length && !r.ov.length) return null
      plan = planDeCarte(r, T, VUE)
    }
    if (couches) {
      r = reduite(r, T, couches)
      if (couches.length ? !r.ov.length : !r.zones.length) return null
      plan = planDeCarte(r, T, VUE)
    }
    if (!reste(1)) return null
    try {
      prete ??= ouvrir()
      if (!(await prete)) return null
      // Une même réponse se dessine plusieurs fois, réduite à un thème chaque fois : ses objets repartent toujours.
      map.__signature = null
      dessiner(map, r, plan)
      cadrer(map, r, plan, { marges: MARGES })
      await attendre(map, 'idle', reste(15000))
      // Le titre d'une échelle (« Résidences, bancs à moins de 400 m ») reste devant ses valeurs : « 0 » et « 1 » seuls ne disent rien.
      // Une entrée sans pastille (des minutes écrites sur la carte) s'écrit comme un titre, sans carré de couleur.
      const entrees = legendeDe(r, plan, T).map((x) => (['titre', 'texte'].includes(x.forme) ? { texte: x.texte, titre: true } : { couleur: x.couleur || x.degrade?.at(-1) || '#8c8c99', texte: x.texte }))
      return { image: photographier(map.getCanvas()), ...sansRedite(entrees, sujetDeLaCarte(plan) || nomDeZoneAffiche(r.zoneLabel) || r.labels?.temps_trajet || r.question) }
    } catch (e) {
      console.warn('[diagnostic] image de carte', e)
      return null
    }
  }

  function fermer() {
    map?.remove()
    hote?.remove()
  }

  return { image, fermer }
}
