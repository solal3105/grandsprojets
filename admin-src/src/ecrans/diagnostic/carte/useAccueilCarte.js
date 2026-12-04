import { onBeforeUnmount, ref, watch } from 'vue'
import { emprise } from '@/lib/geo.js'
import { montrerPart, poserAccueil, poserApercu, retirerAccueil } from '../lib/accueil.js'

/* La carte d'accueil : les communes du territoire et l'aperçu de ses données,
 * qui apparaissent au rythme où le moteur les lit. `mode` : attente (le
 * moteur n'a encore rien dit), charge (les données arrivent), pret (le bilan,
 * quatre secondes) puis repos (tout est affiché, sauf les couches retirées
 * dans la légende, gardées dans ce navigateur ; les voies d'OpenStreetMap,
 * déjà sur le fond, n'y sont montrées que pendant leur lecture). */

const CLE_MASQUEES = 'dg-accueil-couches-masquees'
const PRET = 4000

function lireMasquees() {
  try {
    const v = JSON.parse(localStorage.getItem(CLE_MASQUEES))
    if (Array.isArray(v)) return new Set(v)
  } catch { /* réglage par défaut */ }
  return new Set(['voies'])
}

export function useAccueilCarte(map, { territoire, actif, sombre }) {
  const mode = ref('attente')
  const masquees = ref(lireMasquees())
  const montrees = new Map()
  let pretDepuis = 0, minuterie = null, cadree = false

  function modeDe(et) {
    if (!et || et.phase === 'echec') return 'repos'
    if (et.phase === 'attente') return 'attente'
    if (et.phase === 'charge') { pretDepuis = 0; return 'charge' }
    if (!et.deja && (mode.value === 'charge' || mode.value === 'pret')) {
      pretDepuis ||= Date.now()
      if (Date.now() - pretDepuis < PRET) {
        clearTimeout(minuterie)
        minuterie = setTimeout(appliquer, PRET - (Date.now() - pretDepuis) + 20)
        return 'pret'
      }
    }
    return 'repos'
  }

  // Une couche ne change qu'à partir d'un écart visible, et pas plus d'une fois tous les 120 ms : la carte suit.
  function montrer(m, k, part, visible, force) {
    const avant = montrees.get(k), maintenant = performance.now()
    if (!force && avant && avant.visible === visible && (Math.abs(part - avant.part) < 0.004 || (part < 1 && maintenant - avant.t < 120))) return
    montrees.set(k, { part, visible, t: maintenant })
    montrerPart(m, k, part, visible)
  }

  function appliquer(force = false) {
    const m = map.value
    if (!actif.value || !m?.getLayer('acc-communes')) return
    const md = modeDe(territoire.chargement.value), av = territoire.avance.value
    const change = md !== mode.value
    mode.value = md
    for (const k of [...territoire.cles.value, 'voies']) {
      const part = md === 'charge' ? av?.parts[k === 'voies' ? 'voies' : `couche:${k}`] ?? (av?.global >= 0.99 ? 1 : 0) : md === 'attente' ? 0 : 1
      montrer(m, k, part, !(md === 'repos' && masquees.value.has(k)), force || change)
    }
  }

  function cadrer(m) {
    const e = emprise(territoire.contour.value?.features || [])
    if (!e) return
    m.fitBounds(e, { padding: 40, duration: cadree ? 600 : 0 })
    cadree = true
  }

  /** Pose l'accueil sur la carte (à l'ouverture, au retour d'une réponse, après un changement de thème). */
  function poser(m) {
    poserAccueil(m, { contour: territoire.contour.value, sombre: sombre.value })
    const ap = territoire.apercu.value
    if (ap) poserApercu(m, ap, territoire.cles.value, territoire.couleurs.value, { sombre: sombre.value })
    montrees.clear()
    appliquer(true)
    if (!cadree) cadrer(m)
  }

  const retirer = (m) => retirerAccueil(m)

  function basculer(k) {
    const s = new Set(masquees.value)
    if (s.has(k)) s.delete(k)
    else s.add(k)
    masquees.value = s
    try { localStorage.setItem(CLE_MASQUEES, JSON.stringify([...s])) } catch { /* réglage pour cette page seulement */ }
    appliquer(true)
  }

  watch(() => territoire.avance.value, () => appliquer())
  // Un aperçu relu (les couches de l'espace arrivées au préchauffage) est reposé en entier : chaque couche y reprend sa couleur.
  watch([() => territoire.apercu.value, () => territoire.contour.value], () => {
    if (!actif.value || !map.value?.getLayer('acc-communes')) return
    retirerAccueil(map.value)
    poser(map.value)
  })
  onBeforeUnmount(() => clearTimeout(minuterie))

  return { mode, masquees, poser, retirer, basculer, cadrer }
}
