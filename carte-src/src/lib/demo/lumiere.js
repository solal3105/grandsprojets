/* Les heures du jour sur la scène. Pendant que la commune se lit, la ville
 * passe par des journées de vingt-quatre heures, de quarante secondes
 * chacune : le soleil se lève à l'est, passe au sud, se couche à l'ouest, les
 * ombres des bâtiments tournent avec lui, puis la nuit tombe. Quand l'attente
 * finit, l'horloge court jusqu'à l'heure du thème (le jour en clair, le
 * crépuscule en sombre) et rend la main aux lumières du plan.
 *
 * Les heures reprennent les quatre lumières du plan Standard de Mapbox
 * (aube, jour, crépuscule, nuit, aux valeurs de son style), complétées des
 * heures qui les relient : le soleil du matin et de l'après-midi, plus franc
 * que celui de midi pour que les ombres se lisent, et l'heure dorée. Une
 * heure ne règle que la lumière : le plan calcule lui-même ses couleurs de
 * nuit (eau, routes, noms des rues) d'après elle. */

const hsl = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100)
  return [0, 8, 4].map((n) => l / 100 - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))
}

/* `duree` : les secondes passées à aller de cette heure à la suivante.
 * `soleil.direction` : [azimut depuis le nord, angle depuis le zénith],
 * l'azimut compté sans retour à zéro pour que le soleil tourne toujours dans
 * le même sens. `clarte` : ce qu'il reste du jour, de 0 (nuit) à 1. */
export const HEURES = [
  { h: 0, duree: 5.5, clarte: 0, ambiant: [hsl(217, 100, 11), 0.5], soleil: { direction: [300, 30], couleur: hsl(225, 15, 29), intensite: 0.5, ombre: 0.5 } },
  { h: 5, duree: 4, clarte: 0.15, ambiant: [hsl(228, 27, 29), 0.7], soleil: { direction: [440, 86], couleur: hsl(255, 30, 55), intensite: 0.25, ombre: 0.6 } },
  { h: 6.5, duree: 5, clarte: 0.65, ambiant: [hsl(28, 98, 93), 0.75], soleil: { direction: [470, 78], couleur: hsl(33, 98, 77), intensite: 0.55, ombre: 1 } },
  { h: 9, duree: 6, clarte: 0.9, ambiant: [hsl(32, 70, 97), 0.78], soleil: { direction: [502, 50], couleur: hsl(38, 70, 90), intensite: 0.42, ombre: 1 } },
  { h: 13, duree: 5, clarte: 1, ambiant: [hsl(0, 0, 100), 0.8], soleil: { direction: [540, 20], couleur: hsl(0, 0, 100), intensite: 0.2, ombre: 1 } },
  { h: 16, duree: 3.5, clarte: 0.95, ambiant: [hsl(0, 0, 100), 0.8], soleil: { direction: [566, 50], couleur: hsl(35, 70, 90), intensite: 0.42, ombre: 1 } },
  { h: 18.3, duree: 3, clarte: 0.6, ambiant: [hsl(230, 18, 68), 0.8], soleil: { direction: [584, 70], couleur: hsl(30, 98, 72), intensite: 0.5, ombre: 0.95 } },
  { h: 19.5, duree: 4, clarte: 0.3, ambiant: [hsl(228, 27, 29), 0.8], soleil: { direction: [600, 80], couleur: hsl(30, 98, 76), intensite: 0.2, ombre: 0.85 } },
  { h: 21, duree: 3.5, clarte: 0, ambiant: [hsl(217, 100, 11), 0.5], soleil: { direction: [630, 20], couleur: hsl(225, 15, 29), intensite: 0.5, ombre: 0.5 } },
]

/** L'heure à laquelle le thème rend la main : le jour en clair, le crépuscule en sombre (fonds-mapbox.js). */
export const heureDuTheme = (theme) => (theme === 'dark' ? 19.5 : 13)

/** Une journée entière, en secondes de scène. */
export const JOURNEE_S = HEURES.reduce((s, k) => s + k.duree, 0)

const modulo = (h) => {
  const r = h % 24
  return r < 0 ? r + 24 : r
}

/* Le segment où tombe l'heure `h` : l'indice de l'heure posée à son début
 * et `h` compté depuis ce début (le dernier segment passe minuit). */
function position(h) {
  const x = modulo(h)
  let i = HEURES.length - 1
  while (HEURES[i].h > x) i--
  return { i, x }
}

function bornes(i) {
  const a = HEURES[i]
  const b = HEURES[(i + 1) % HEURES.length]
  return { a, b, fin: b.h > a.h ? b.h : b.h + 24 }
}

/** L'heure qu'il sera `secondes` de scène plus tard. */
export function avancer(heure, secondes) {
  let { i, x } = position(heure)
  let reste = secondes
  for (;;) {
    const { a, fin } = bornes(i)
    const restant = ((fin - x) / (fin - a.h)) * a.duree
    if (reste < restant) return modulo(x + (reste / a.duree) * (fin - a.h))
    reste -= restant
    i = (i + 1) % HEURES.length
    x = HEURES[i].h
  }
}

/** Les secondes de scène qu'il faut pour aller de l'heure `de` à l'heure `vers`, en avançant. */
export function secondesJusqua(de, vers) {
  let { i, x } = position(de)
  const v = modulo(vers)
  let total = 0
  for (let n = 0; n <= HEURES.length; n++) {
    const { a, fin } = bornes(i)
    const cible = v < a.h ? v + 24 : v
    if (cible >= x && cible <= fin) return total + ((cible - x) / (fin - a.h)) * a.duree
    total += ((fin - x) / (fin - a.h)) * a.duree
    i = (i + 1) % HEURES.length
    x = HEURES[i].h
  }
  return total
}

/** L'horloge a-t-elle passé l'heure `cible` en allant de `avant` à `apres` ? */
export function franchi(avant, apres, cible) {
  const parcouru = modulo(apres - avant)
  const ecart = modulo(cible - avant)
  return parcouru > 0 && ecart > 0 && ecart <= parcouru
}

const melanger = (x, y, k) => x + (y - x) * k
const enCss = (c) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255)).join(', ')})`

// Le temps gris : une couleur perd sa teinte au profit de sa propre clarté
function griser(c, k) {
  const gris = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
  return c.map((v) => melanger(v, gris, k))
}

/**
 * Les lumières d'une heure, prêtes pour `map.setLights`. `couvert` (de 0 à
 * 1) voile le ciel pendant la pluie ou la neige : moins de soleil, des
 * ombres plus douces, des couleurs plus grises. `clarte` dit ce qu'il reste
 * du jour.
 */
export function lumiereA(heure, couvert = 0) {
  const { i, x } = position(heure)
  const { a, b, fin } = bornes(i)
  const k = (x - a.h) / (fin - a.h)
  const c = Math.max(0, Math.min(1, couvert))
  const ambiant = griser(a.ambiant[0].map((v, n) => melanger(v, b.ambiant[0][n], k)), 0.5 * c)
  const soleil = griser(a.soleil.couleur.map((v, n) => melanger(v, b.soleil.couleur[n], k)), 0.6 * c)
  const azimutSuivant = b.soleil.direction[0] + (b.soleil.direction[0] < a.soleil.direction[0] ? 360 : 0)
  return {
    clarte: melanger(a.clarte, b.clarte, k) * (1 - 0.25 * c),
    lumieres: [
      { id: 'ambient', type: 'ambient', properties: { color: enCss(ambiant), intensity: melanger(a.ambiant[1], b.ambiant[1], k) * (1 - 0.1 * c) } },
      {
        id: 'directional',
        type: 'directional',
        properties: {
          direction: [melanger(a.soleil.direction[0], azimutSuivant, k) % 360, melanger(a.soleil.direction[1], b.soleil.direction[1], k)],
          color: enCss(soleil),
          intensity: melanger(a.soleil.intensite, b.soleil.intensite, k) * (1 - 0.65 * c),
          'cast-shadows': true,
          'shadow-intensity': melanger(a.soleil.ombre, b.soleil.ombre, k) * (1 - 0.6 * c),
        },
      },
    ],
  }
}

// La lumière se pose dix fois par seconde : la transition du style (300 ms) lisse le reste
const PAS_MS = 100
// En fin d'attente, l'horloge court à six fois sa vitesse jusqu'à l'heure du thème
const RETOUR = 6

/**
 * L'horloge de la scène, posée sur la carte. `pas(dt)` l'avance de `dt`
 * secondes (la boucle d'images de la scène l'appelle) ; `ramener` la fait
 * courir jusqu'à une heure, puis rend au plan ses propres lumières.
 * `surClarte` reçoit ce qu'il reste du jour à chaque pose, `null` au retour.
 */
export function creerHorloge(map, { surClarte = () => {} } = {}) {
  let heure = 13
  let actif = false
  let couvert = 0
  let sauvees = null
  let retour = null
  let depuis = 0

  function poser() {
    const { lumieres, clarte } = lumiereA(heure, couvert)
    try { map.setLights(lumieres) } catch { return }
    surClarte(clarte)
  }

  function rendre() {
    actif = false
    const fini = retour?.fini
    retour = null
    if (sauvees) {
      try { map.setLights(sauvees) } catch { /* carte détruite */ }
      sauvees = null
    }
    surClarte(null)
    fini?.()
  }

  return {
    get heure() { return heure },
    get actif() { return actif },

    /** Les journées commencent à l'heure `h` ; les lumières du plan sont gardées pour la fin. */
    demarrer(h) {
      if (!sauvees) {
        try { sauvees = map.getLights() } catch { return }
      }
      heure = modulo(h)
      actif = true
      retour = null
      depuis = 0
      poser()
    },

    /** Le temps gris des averses, de 0 à 1. */
    couvrir(k) { couvert = k },

    pas(dt) {
      if (!actif) return
      if (retour) {
        const reste = secondesJusqua(heure, retour.vers)
        if (dt * RETOUR >= reste) {
          heure = modulo(retour.vers)
          couvert = 0
          poser()
          rendre()
          return
        }
        heure = avancer(heure, dt * RETOUR)
      } else {
        heure = avancer(heure, dt)
      }
      depuis += dt * 1000
      if (depuis >= PAS_MS) { depuis = 0; poser() }
    },

    /** Court jusqu'à l'heure `vers`, rend la lumière du plan, puis appelle `fini`. */
    ramener(vers, fini) {
      if (!actif) { fini?.(); return }
      retour = { vers, fini }
    },

    /** Rend tout de suite la lumière du plan, sans courir. */
    arreter() {
      retour = null
      if (actif || sauvees) rendre()
    },
  }
}
