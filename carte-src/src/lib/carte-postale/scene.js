/* La scène de la carte postale : deux cartes Mapbox. La première vit dans la
 * carte postale et porte le fond IGN d'une époque. La seconde,
 * derrière, montre le même paysage un cran plus large, floutée par la page :
 * la carte postale devient une fenêtre de netteté découpée dans le territoire.
 * Elle suit la première par saut instantané (pas d'écart, pas de boucle) et
 * reste facultative : sans second contexte WebGL, l'outil marche pareil.
 *
 * Avant le choix d'un lieu, Paris dessiné par Cassini tourne lentement ; le
 * choix d'un lieu plonge de là jusqu'à la commune. Une époque se pose en fondu sur la
 * précédente, sur les deux cartes à la fois : sinon la fenêtre et le paysage
 * raconteraient deux histoires.
 *
 * Pas de relief, et c'est une décision : l'aperçu doit être exactement ce qui
 * sort de l'imprimante, fait des seules cartes de l'IGN. La vue rasante
 * suffit à donner la profondeur. */
import { LOCALE, mapboxgl } from '@admin/carte/nouvelle.js'
import { PAPIER } from './composer.js'
import { epoque } from './epoques.js'
import { sourceIgn } from './tuiles.js'

/* En attente d'un lieu, la carte tourne lentement au-dessus de Paris dessiné
 * par Cassini : à ce zoom, on lit à la plume les forêts, les rivières et la
 * ville ; plus haut, la France entière n'était qu'une grisaille. */
const ATTENTE = { center: [2.35, 48.85], zoom: 9.6 }
const FONDU = 900
/* Au-delà de son niveau le plus fin, une époque n'est plus qu'agrandie : un
 * demi-cran passe encore pour une photographie ; une carte dessinée s'arrête
 * là où son trait reste net (`nette`, epoques.js). */
const zoomLisible = (e, zoom) => Math.min(zoom, e.nette ?? e.zoomMax + 0.5)
const TOUR = 360 / 600 // degrés par seconde avant le choix d'un lieu : un tour en dix minutes
/* Les mouvements que la scène fait elle-même portent cette marque sur leurs
 * événements : tout autre changement de zoom vient de la personne (molette,
 * pincement, double clic, clavier). La fin d'un zoom à la molette ne porte
 * pas toujours `originalEvent` : on ne peut pas s'y fier. */
const SCENE = Object.freeze({ scene: true })

/* Le ciel des vues rasantes : un blanc voilé, comme sur les cartes postales
 * aériennes d'autrefois, où l'horizon se perd dans la brume. Aucun fond
 * Mapbox : la carte n'est faite que des tuiles de l'IGN. */
const STYLE = {
  version: 8,
  projection: { name: 'mercator' },
  sources: {},
  fog: {
    range: [0.8, 8],
    color: '#e7e9e6',
    'high-color': '#c9d3dc',
    'space-color': '#c9d3dc',
    'horizon-blend': 0.12,
    'star-intensity': 0,
  },
  layers: [{ id: 'fond', type: 'background', paint: { 'background-color': PAPIER.nuit } }],
}
// Mapbox réclame son logo sur toute carte qu'il dessine, même sans ses données :
// en haut, sur le paysage, loin de l'inscription du recto
const CARTE = { style: STYLE, ...ATTENTE, attributionControl: false, logoPosition: 'top-right', locale: LOCALE }

/** Les points de vue proposés : à plat (celui de départ, la carte telle
 * qu'on la lit) et rasant, la vue d'avion des cartes postales anciennes. */
export const VUES = Object.freeze({
  plat: { pitch: 0, bearing: 0 },
  rasant: { pitch: 77, bearing: 24 },
})

const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms))

export class Scene {
  /** @param {HTMLElement} conteneur la carte postale @param {HTMLElement | null} conteneurFond le paysage */
  constructor(conteneur, conteneurFond, { calme = false } = {}) {
    this.calme = calme
    this.compteur = 0
    this.active = null
    this.pose = 0
    this.image = 0
    // Le zoom du lieu, puis celui que la personne choisit ; une époque trop grossière le plafonne
    // le temps qu'on la regarde, et la suivante plus fine y revient
    this.zoomVoulu = null

    this.map = new mapboxgl.Map({
      ...CARTE,
      container: conteneur,
      pitch: calme ? 0 : 40,
      bearing: calme ? 0 : -12,
      maxPitch: 80,
      dragRotate: false,
      touchPitch: false,
    })
    this.map.touchZoomRotate.disableRotation()
    this.map.on('zoomend', (ev) => {
      if (!ev.scene) this.zoomVoulu = this.map.getZoom()
    })
    /* Un geste pendant la plongée la termine d'un coup : la personne reprend
     * la main au-dessus de sa commune, jamais au milieu du trajet. */
    this.arrivee = null
    this.epoque = null
    for (const geste of ['wheel', 'mousedown', 'touchstart']) this.map.on(geste, () => this.#arriver())
    // Arrivée au bout de la plongée : l'époque a pu changer en route
    this.map.on('moveend', (ev) => {
      if (!ev.scene || !this.arrivee) return
      this.arrivee = null
      this.#caler()
    })
    this.prete = new Promise((ok) => this.map.once('load', ok))

    try {
      this.fond = conteneurFond && new mapboxgl.Map({ ...CARTE, container: conteneurFond, interactive: false })
    } catch {
      this.fond = null
    }
    const suivre = () => {
      try {
        // Un cran plus large : on voit ce que la carte postale laisse hors cadre
        this.fond?.jumpTo({ center: this.map.getCenter(), zoom: this.map.getZoom() - 0.85, pitch: this.map.getPitch(), bearing: this.map.getBearing() })
      } catch { /* carte de fond retirée */ }
    }
    this.map.on('move', suivre)
    // La carte postale change de taille (fenêtre, bandeau) : les deux canvas suivent
    this.observateur = new ResizeObserver(() => {
      try {
        this.map.resize()
        this.fond?.resize()
      } catch { /* retirées */ }
    })
    this.observateur.observe(conteneur)
    if (conteneurFond) this.observateur.observe(conteneurFond)
  }

  /** La vue d'attente, qui tourne lentement tant qu'aucun lieu n'est choisi et
   * que personne ne touche la carte : une animation ne dispute jamais la main
   * à la personne (chaque pas de rotation arrêterait son geste). */
  async accueillir(depart) {
    await this.poser(epoque(depart))
    if (this.calme) return
    const gestes = ['wheel', 'mousedown', 'touchstart']
    const lacher = () => {
      cancelAnimationFrame(this.image)
      this.image = 0
      for (const g of gestes) this.map.off(g, lacher)
    }
    for (const g of gestes) this.map.on(g, lacher)
    let avant = performance.now()
    const pas = (maintenant) => {
      this.map.setBearing(this.map.getBearing() + ((maintenant - avant) / 1000) * TOUR)
      avant = maintenant
      this.image = requestAnimationFrame(pas)
    }
    this.image = requestAnimationFrame(pas)
  }

  #ajouter(map, id, e, peinture = {}) {
    map.addSource(id, sourceIgn(id, e))
    map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-opacity': 0, 'raster-opacity-transition': { duration: this.calme ? 0 : FONDU, delay: 0 }, ...peinture } })
    // La trame monte, l'ancienne descend puis disparaît
    requestAnimationFrame(() => { try { map.setPaintProperty(id, 'raster-opacity', 1) } catch { /* retirée */ } })
  }

  #retirer(map, id) {
    setTimeout(() => {
      try { if (map.getLayer(id)) map.removeLayer(id) } catch { /* déjà retirée */ }
      try { if (map.getSource(id)) map.removeSource(id) } catch { /* déjà retirée */ }
    }, this.calme ? 0 : FONDU + 100)
  }

  /** Pose une époque en fondu sur la précédente, sur la carte postale et sur
   * le paysage. La caméra recule si l'époque est trop grossière pour le zoom
   * voulu, et y revient avec une époque plus fine. */
  async poser(e) {
    await this.prete
    this.epoque = e
    if (!this.arrivee && !this.map.isMoving()) this.#caler()
    const id = `ign-${this.compteur++}`
    const ancienne = this.active
    this.active = id
    this.pose = performance.now()
    // Les dessins anciens gagnent en présence avec un léger contraste ; les photographies restent fidèles
    this.#ajouter(this.map, id, e, e.nature === 'dessin' ? { 'raster-contrast': 0.06, 'raster-saturation': -0.08 } : {})
    try { if (this.fond) this.#ajouter(this.fond, id, e) } catch { /* un agrément, jamais une dépendance */ }
    if (ancienne) {
      this.#retirer(this.map, ancienne)
      if (this.fond) this.#retirer(this.fond, ancienne)
    }
  }

  /** Attend la fin du chargement, avec une borne : sur un réseau de salon, `idle` peut ne jamais venir. */
  reposee(borne = 8000) {
    return new Promise((ok) => {
      let fini = false
      const stop = (valeur) => {
        if (fini) return
        fini = true
        this.map.off('idle', surIdle)
        ok(valeur)
      }
      const surIdle = () => stop(true)
      this.map.on('idle', surIdle)
      setTimeout(() => stop(false), borne)
    })
  }

  /* Le canvas se lit PENDANT un rendu, pas après (sans `preserveDrawingBuffer`,
   * qui coûterait à chaque image) : une fois la trame composée,
   * le tampon peut être vidé, et la lecture rend une image noire sans erreur
   * (mesuré : 48 Ko de pixels noirs). On demande un dessin et on lit dans la
   * foulée, depuis l'événement `render`. */
  #lire(lecture, borne = 6000) {
    return new Promise((ok) => {
      const lire = () => {
        clearTimeout(minuteur)
        try {
          ok(lecture(this.map.getCanvas()))
        } catch (e) {
          // Une source sans en-tête CORS interdit la relecture
          console.error('[carte-postale] relecture du canvas refusée :', e?.message)
          ok(null)
        }
      }
      const minuteur = setTimeout(() => {
        this.map.off('render', lire)
        ok(null)
      }, borne)
      this.map.once('render', lire)
      this.map.triggerRepaint()
    })
  }

  /** L'époque posée montre-t-elle quelque chose ici, une fois la carte arrêtée,
   * le fondu fini et les tuiles arrivées ? Une époque que l'IGN ne couvre pas
   * à cet endroit laisse un aplat : le fond de la carte (tuile absente ou
   * transparente) ou le blanc d'une tuile vide. On réduit la moitié basse de
   * la trame, toujours au sol même sous le ciel d'une vue rasante, à 48 x 48
   * points et on regarde la part de la couleur la plus fréquente. */
  async montreQuelqueChose() {
    if (this.map.isMoving()) await new Promise((ok) => this.map.once('moveend', ok))
    const reste = FONDU + 100 - (performance.now() - this.pose)
    if (reste > 0) await attendre(reste)
    await this.reposee(6000)
    const part = await this.#lire((canvas) => {
      const c = document.createElement('canvas')
      c.width = 48
      c.height = 48
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(canvas, 0, canvas.height / 2, canvas.width, canvas.height / 2, 0, 0, 48, 48)
      const { data } = ctx.getImageData(0, 0, 48, 48)
      const comptes = new Map()
      for (let i = 0; i < data.length; i += 4) {
        const cle = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4)
        comptes.set(cle, (comptes.get(cle) || 0) + 1)
      }
      return Math.max(...comptes.values()) / (48 * 48)
    })
    return part === null || part < 0.8
  }

  /** Dans une page qui défile (écran étroit), un doigt fait défiler la page, deux déplacent la carte. */
  gestesDansLaPage(oui) {
    this.map.setCooperativeGestures(oui)
  }

  /** Le point de vue : à plat ou rasant. */
  angle(vue) {
    this.#arriver()
    this.map.easeTo({ ...VUES[vue], duration: this.calme ? 0 : FONDU, essential: true }, SCENE)
  }

  /** Plonge sur le lieu, au zoom que permet l'époque ; la première fois,
   * depuis la vue d'attente et avec le point de vue choisi. */
  aller({ lng, lat, zoom, epoque: e, vue = null }) {
    cancelAnimationFrame(this.image)
    this.image = 0
    this.arrivee = null
    this.map.stop()
    this.epoque = e
    this.zoomVoulu = zoom
    this.arrivee = { center: [lng, lat], ...(vue ? VUES[vue] : {}) }
    this.map.flyTo({ ...this.arrivee, zoom: zoomLisible(e, zoom), duration: this.calme ? 0 : vue ? 4600 : 1600, curve: 1.5, essential: true }, SCENE)
  }

  /** Termine la plongée en cours, d'un saut jusqu'à son arrivée. */
  #arriver() {
    if (!this.arrivee) return
    const arrivee = this.arrivee
    this.arrivee = null
    this.map.jumpTo({ ...arrivee, zoom: zoomLisible(this.epoque, this.zoomVoulu) }, SCENE)
  }

  /** Le zoom voulu, plafonné par l'époque posée. */
  #caler() {
    if (this.zoomVoulu === null || !this.epoque) return
    const zoom = zoomLisible(this.epoque, this.zoomVoulu)
    if (Math.abs(zoom - this.map.getZoom()) > 0.05) this.map.easeTo({ zoom, duration: this.calme ? 0 : 1400, essential: true }, SCENE)
  }

  /* Seule la densité de pixels monte pour l'impression : agrandir le conteneur
   * à zoom constant élargirait le territoire visible, surtout en vue rasante.
   * Mapbox dessine à la densité de l'écran (`devicePixelRatio`) : elle est
   * relevée le temps de la capture, puis rendue, même en cas d'échec. */
  async capturer({ largeur, hauteur }) {
    const el = this.map.getContainer()
    if (!el.clientWidth || !el.clientHeight) return null
    this.#arriver()
    this.map.stop()
    const ecran = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio')
    const densite = Math.max(window.devicePixelRatio || 1, largeur / el.clientWidth, hauteur / el.clientHeight)
    try {
      Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => densite })
      this.map.resize()
      await this.reposee(9000)
      return await this.#lire((canvas) => canvas.toDataURL('image/png'))
    } finally {
      if (ecran) Object.defineProperty(window, 'devicePixelRatio', ecran)
      else delete window.devicePixelRatio
      this.map.resize()
    }
  }

  detruire() {
    cancelAnimationFrame(this.image)
    this.observateur.disconnect()
    this.map.remove()
    this.fond?.remove()
  }
}

/** Le navigateur sait-il dessiner une carte ? Sans WebGL, l'outil le dit. */
export function webglDisponible() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
