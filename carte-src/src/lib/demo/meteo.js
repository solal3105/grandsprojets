/* Le temps qu'il fait pendant l'attente : une averse l'après-midi, de la
 * neige la nuit jusqu'au point du jour, l'une puis l'autre, jamais deux fois
 * la même de suite. En sombre, la journée part du crépuscule : la neige de la
 * première nuit vient dès que la ville s'est montrée. Les
 * épisodes suivent l'horloge de la scène (lumiere.js) : chacun a sa fenêtre
 * d'heures, s'annonce et s'en va par un fondu, et voile le ciel le temps qu'il
 * dure (moins de soleil, des ombres plus douces). La pluie et la neige sont
 * celles du moteur de Mapbox (`setRain`, `setSnow`), qui règlent seules leur
 * couleur sur la lumière du moment. */
import { secondesJusqua } from './lumiere.js'

export const EPISODES = {
  pluie: {
    fenetre: [14.5, 19.6],
    couvert: 0.85,
    effet: (k) => ({ density: 0.55 * k, intensity: 1, vignette: 0.4 * k, 'center-thinning': 0.45, 'distortion-strength': 0.3, 'droplet-size': [2.4, 16], direction: [0, 75] }),
  },
  neige: {
    fenetre: [21, 6.5],
    couvert: 0.45,
    effet: (k) => ({ density: 0.85 * k, intensity: 0.8, vignette: 0.2 * k, 'flake-size': 0.8, 'center-thinning': 0.3, direction: [0, 55] }),
  },
}

// Le premier épisode attend que la ville se soit montrée, puis un ciel clair les sépare
export const PREMIER_S = 10
export const ECART_S = 10
// Un épisode ne commence que s'il lui reste ce temps dans sa fenêtre
export const DUREE_MIN_S = 6
const FONDU_S = 2

/** L'heure `h` tombe-t-elle dans la fenêtre [début, fin] (qui peut passer minuit) ? */
export function dansFenetre(h, [debut, fin]) {
  return debut < fin ? h >= debut && h < fin : h >= debut || h < fin
}

/**
 * Le prochain épisode à ouvrir à l'heure `heure`, ou rien : `ecoule` est le
 * temps passé depuis le début de l'attente, `depuisFin` celui depuis la fin
 * du dernier épisode, `dernier` sa nature.
 */
export function episodeAOuvrir(heure, { ecoule, depuisFin, dernier }) {
  if (ecoule < PREMIER_S || depuisFin < ECART_S) return null
  for (const [nature, e] of Object.entries(EPISODES)) {
    if (nature === dernier || !dansFenetre(heure, e.fenetre)) continue
    if (secondesJusqua(heure, e.fenetre[1]) >= DUREE_MIN_S) return nature
  }
  return null
}

/**
 * Le temps de la scène, posé sur la carte. `pas(heure, dt)` l'avance (la
 * boucle d'images l'appelle avec l'heure de l'horloge) ; `surCouvert` reçoit
 * le voile du ciel, de 0 à 1, que l'horloge applique à sa lumière.
 */
export function creerMeteo(map, { surCouvert = () => {} } = {}) {
  let ecoule = 0
  let depuisFin = Infinity
  let dernier = null
  let episode = null // { nature, k (0 à 1), sens (+1 qui monte, -1 qui s'en va) }
  let ouvert = false

  const poserEffet = (nature, effet) => {
    try {
      if (nature === 'pluie') map.setRain(effet)
      else map.setSnow(effet)
    } catch { /* style en chargement */ }
  }

  function poser() {
    const e = EPISODES[episode.nature]
    poserEffet(episode.nature, e.effet(episode.k))
    surCouvert(e.couvert * episode.k)
  }

  function finir() {
    poserEffet(episode.nature, null)
    surCouvert(0)
    dernier = episode.nature
    episode = null
    depuisFin = 0
  }

  return {
    get episode() { return episode?.nature || null },

    /** L'attente commence : les épisodes peuvent venir. */
    demarrer() {
      ecoule = 0
      depuisFin = Infinity
      dernier = null
      ouvert = true
    },

    pas(heure, dt) {
      ecoule += dt
      if (!episode) {
        depuisFin += dt
        const nature = ouvert ? episodeAOuvrir(heure, { ecoule, depuisFin, dernier }) : null
        if (nature) episode = { nature, k: 0, sens: 1 }
        return
      }
      if (episode.sens > 0 && !dansFenetre(heure, EPISODES[episode.nature].fenetre)) episode.sens = -1
      const k = Math.max(0, Math.min(1, episode.k + (episode.sens * dt) / FONDU_S))
      // Un épisode qui s'en va finit, même rappelé à l'image où il venait de s'ouvrir
      if (episode.sens < 0 && k <= 0) { finir(); return }
      // Une averse établie ne change plus : on ne la repose que pendant ses fondus
      if (k === episode.k) return
      episode.k = k
      poser()
    },

    /** L'attente finit : l'épisode en cours s'en va par son fondu, aucun autre ne vient. */
    arreter() {
      ouvert = false
      if (episode) episode.sens = -1
    },

    /** Le ciel redevient clair d'un coup (retour à l'accueil, carte détruite). */
    couper() {
      ouvert = false
      if (episode) finir()
    },
  }
}

/**
 * Le temps d'une image de la scène : l'horloge avance, la météo la suit. Un
 * épisode qui s'en va finit son fondu même quand l'horloge a déjà rendu au
 * plan ses lumières : en fin d'attente, elle rejoint l'heure du thème parfois
 * en moins de temps que le fondu, et l'averse serait restée figée à mi-chemin.
 */
export function avancerLeTemps(horloge, meteo, dt) {
  if (horloge.actif) horloge.pas(dt)
  if (horloge.actif || meteo.episode) meteo.pas(horloge.heure, dt)
}
