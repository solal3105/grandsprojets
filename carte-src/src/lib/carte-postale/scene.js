/* La scène de la carte postale : une carte Mapbox, deux quand on compare
 * deux époques. La première vit dans la carte postale et porte le fond IGN
 * d'une époque.
 *
 * La seconde porte la seconde époque d'une comparaison. Posée exactement sur
 * la première, à la même taille, elle la suit par saut instantané et la page
 * n'en montre que la part voulue (à droite du curseur, dans le cercle) : une
 * seule carte à cadrer, deux époques au pixel près. Elle n'est créée qu'à la
 * première comparaison, chaque carte créée étant un chargement facturé.
 *
 * Le paysage flou derrière la carte postale n'est pas une carte de plus : c'est
 * son reflet, recopié image par image dans un petit canvas que la page agrandit
 * et floute. Une carte de plus serait un chargement de plus, et Mapbox veut son
 * logo lisible sur toute carte qu'il dessine, ce qu'un paysage flou et débordant
 * ne permet pas. Le reflet suit la plongée, le tour et les fondus sans rien
 * charger, et ne raconte jamais une autre histoire que la fenêtre.
 *
 * Avant le choix d'un lieu, Paris dessiné par Cassini tourne lentement ; le
 * choix d'un lieu plonge de là jusqu'à la commune. Une époque se pose en fondu
 * sur la précédente.
 *
 * Pas de relief, et c'est une décision : l'aperçu doit être exactement ce qui
 * sort de l'imprimante, fait des seules cartes de l'IGN. La vue rasante
 * suffit à donner la profondeur. */
import { LOCALE, mapboxgl } from '@admin/carte/nouvelle.js'
import { PAPIER } from './format.js'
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
const zoomLisible = (epoques, zoom) => Math.min(zoom, ...epoques.filter(Boolean).map((e) => e.nette ?? e.zoomMax + 0.5))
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

/* Les dessins anciens gagnent en présence avec un léger contraste ; les
 * photographies restent fidèles. */
const peinture = (e) => (e.nature === 'dessin' ? { 'raster-contrast': 0.06, 'raster-saturation': -0.08 } : {})

/* Le reflet : le plus grand côté de son canvas, en points, et son rythme. Le
 * flou de la page n'en demande pas plus ; plus petit, un canvas risque d'être
 * tenu par le processeur, qui relirait toute la carte à chaque copie. Quinze
 * copies par seconde suffisent à un paysage flou. */
const REFLET = 256
const REFLET_PAUSE = 66

/* Mapbox ne refait son canvas que si son conteneur change de taille, jamais
 * pour une autre densité de pixels (mesuré le 05/12/2026 : l'image imprimée
 * sortait à la définition de l'écran, 376 points de large agrandis à 1181).
 * Le conteneur gagne donc un point le temps d'un premier redimensionnement,
 * puis reprend sa taille : le canvas suit la densité du moment. */
function redimensionner(map) {
  const el = map.getContainer()
  el.style.width = `${el.offsetWidth + 1}px`
  map.resize()
  el.style.width = ''
  map.resize()
}

/* Safari montre une trame vide après un changement de taille de la carte
 * quand plus rien ne bouge ensuite, et nos cartes, faites de tuiles déjà
 * arrivées, ne redessinent rien d'elles-mêmes (mesuré le 06/12/2026 dans
 * WebKit : bandeau retiré, comparaison ouverte ou refermée). Une image de
 * plus, à la trame suivante, la rend. */
function redessinerApresTaille(map) {
  map.on('resize', () => requestAnimationFrame(() => map.triggerRepaint()))
}

export class Scene {
  /** @param {HTMLElement} conteneur la carte postale @param {HTMLCanvasElement | null} reflet le paysage */
  constructor(conteneur, reflet, { calme = false } = {}) {
    this.calme = calme
    this.compteur = 0
    this.image = 0
    // La couche posée sur chaque carte, et le moment de sa pose (le fondu en cours)
    this.couches = new Map()
    this.poses = new Map()
    // La carte de la seconde époque et son époque, à la première comparaison
    this.dessus = null
    this.epoqueDessus = null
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
    redessinerApresTaille(this.map)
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

    // Le canvas se relit pendant son rendu (voir #lire) : à chaque image au
    // plus quinze fois par seconde, et toujours à la dernière, celle du repos
    this.reflet = reflet
    this.dernierReflet = 0
    if (reflet) {
      this.map.on('render', () => {
        if (performance.now() - this.dernierReflet >= REFLET_PAUSE) this.#refleter()
      })
      this.map.on('idle', () => this.#refleter())
    }
    this.map.on('move', () => this.#suivre())
    // La carte postale change de taille (fenêtre, bandeau) : les deux canvas suivent
    this.observateur = new ResizeObserver(() => {
      for (const map of this.#cartes()) {
        try { map.resize() } catch { /* retirée */ }
      }
    })
    this.observateur.observe(conteneur)
  }

  /** Recopie la carte postale dans le paysage : sa part centrale, à la forme de la page. */
  #refleter() {
    this.dernierReflet = performance.now()
    const toile = this.reflet
    const source = this.map.getCanvas()
    const { clientWidth: l, clientHeight: h } = toile
    if (!l || !h || !source.width || !source.height) return
    const forme = l / h
    const largeur = Math.round(forme >= 1 ? REFLET : REFLET * forme)
    const hauteur = Math.round(forme >= 1 ? REFLET / forme : REFLET)
    if (toile.width !== largeur) toile.width = largeur
    if (toile.height !== hauteur) toile.height = hauteur
    const sh = Math.min(source.height, source.width / forme)
    const sl = sh * forme
    try {
      this.contexteReflet ??= toile.getContext('2d')
      this.contexteReflet.drawImage(source, (source.width - sl) / 2, (source.height - sh) / 2, sl, sh, 0, 0, largeur, hauteur)
    } catch { /* un agrément, jamais une dépendance */ }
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

  #cartes() {
    return [this.map, this.dessus].filter(Boolean)
  }

  /** La carte de la seconde époque prend la caméra de la carte postale, au même point. */
  #suivre() {
    if (!this.dessus) return
    const camera = { center: this.map.getCenter(), zoom: this.map.getZoom(), pitch: this.map.getPitch(), bearing: this.map.getBearing() }
    try { this.dessus.jumpTo(camera) } catch { /* retirée */ }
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

  /** Remplace l'époque d'une carte par une autre en fondu (aucune avec `null`). */
  #remplacer(map, e) {
    const ancienne = this.couches.get(map)
    const id = e ? `ign-${this.compteur++}` : null
    this.couches.set(map, id)
    this.poses.set(map, performance.now())
    if (id) this.#ajouter(map, id, e, peinture(e))
    if (ancienne) this.#retirer(map, ancienne)
  }

  /** Pose une époque en fondu sur la précédente (le paysage, reflet de la
   * carte postale, suit de lui-même). La caméra recule si l'époque est trop
   * grossière pour le zoom voulu, et y revient avec une époque plus fine. */
  async poser(e) {
    await this.prete
    this.epoque = e
    if (!this.arrivee && !this.map.isMoving()) this.#caler()
    this.#remplacer(this.map, e)
  }

  /** Pose la seconde époque sur la carte du dessus, créée dans `conteneur` à la
   * première comparaison ; `null` la retire (la carte reste, pour la suivante).
   * Rend la main quand ses premières tuiles sont là, ou au bout d'une seconde
   * et demie : la page peut alors ouvrir sa part sur une image, pas sur un aplat. */
  async comparer(conteneur, e) {
    if (e && !this.dessus) {
      this.dessus = new mapboxgl.Map({ ...CARTE, container: conteneur, interactive: false, maxPitch: 80 })
      redessinerApresTaille(this.dessus)
      this.dessusPrete = new Promise((ok) => this.dessus.once('load', ok))
      this.observateur.observe(conteneur)
      this.#suivre()
    }
    if (!this.dessus || e === this.epoqueDessus) return
    await this.dessusPrete
    this.epoqueDessus = e
    if (!this.arrivee && !this.map.isMoving()) this.#caler()
    this.#remplacer(this.dessus, e)
    if (e) await this.#reposee(this.dessus, 1500)
  }

  /** Une molette tournée au-dessus d'une poignée posée sur la carte zoome la carte, comme ailleurs.
   * Rend `false` quand la carte l'a prise : la page ne doit pas défiler en plus. */
  molette(evenement) {
    return this.map.getCanvas().dispatchEvent(new WheelEvent(evenement.type, evenement))
  }

  /** Attend la fin du chargement d'une carte, avec une borne : sur un réseau de salon, `idle` peut ne jamais venir.
   * Rend `true` quand la carte est au repos, `false` à la borne. Mapbox ne dit `idle` qu'au bout d'un
   * rendu : on en demande un, pour qu'une carte déjà au repos le dise tout de suite. */
  #reposee(map, borne) {
    return new Promise((ok) => {
      let fini = false
      const stop = (valeur) => {
        if (fini) return
        fini = true
        map.off('idle', surIdle)
        ok(valeur)
      }
      const surIdle = () => stop(true)
      map.on('idle', surIdle)
      map.triggerRepaint()
      setTimeout(() => stop(false), borne)
    })
  }

  /* Le canvas se lit PENDANT un rendu, pas après (sans `preserveDrawingBuffer`,
   * qui coûterait à chaque image) : une fois la trame composée,
   * le tampon peut être vidé, et la lecture rend une image noire sans erreur
   * (mesuré : 48 Ko de pixels noirs). On demande un dessin et on lit dans la
   * foulée, depuis l'événement `render`. */
  #lire(map, lecture, borne = 6000) {
    return new Promise((ok) => {
      const lire = () => {
        clearTimeout(minuteur)
        try {
          ok(lecture(map.getCanvas()))
        } catch (e) {
          // Une source sans en-tête CORS interdit la relecture
          console.error('[carte-postale] relecture du canvas refusée :', e?.message)
          ok(null)
        }
      }
      const minuteur = setTimeout(() => {
        map.off('render', lire)
        ok(null)
      }, borne)
      map.once('render', lire)
      map.triggerRepaint()
    })
  }

  /** L'époque posée montre-t-elle quelque chose ici, une fois la carte arrêtée,
   * le fondu fini et les tuiles arrivées ? Une époque que l'IGN ne couvre pas
   * à cet endroit laisse un aplat : le fond de la carte (tuile absente ou
   * transparente) ou le blanc d'une tuile vide. On réduit la moitié basse de
   * la trame, toujours au sol même sous le ciel d'une vue rasante, à 48 x 48
   * points et on regarde la part de la couleur la plus fréquente. La seconde
   * époque se juge sur sa carte entière, pas sur la part que la page en montre. */
  async montreQuelqueChose(seconde = false) {
    const map = seconde ? this.dessus : this.map
    if (!map) return true
    if (this.map.isMoving()) await new Promise((ok) => this.map.once('moveend', ok))
    const reste = FONDU + 100 - (performance.now() - (this.poses.get(map) ?? 0))
    if (reste > 0) await attendre(reste)
    // Une carte qui charge encore (l'IGN freine, le réseau traîne) ne dit rien
    // de ce que l'époque couvre : pas d'alerte sans preuve
    if (!(await this.#reposee(map, 20000))) return true
    const part = await this.#lire(map, (canvas) => {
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
    this.map.flyTo({ ...this.arrivee, zoom: zoomLisible([e, this.epoqueDessus], zoom), duration: this.calme ? 0 : vue ? 4600 : 1600, curve: 1.5, essential: true }, SCENE)
  }

  /** Termine la plongée en cours, d'un saut jusqu'à son arrivée. */
  #arriver() {
    if (!this.arrivee) return
    const arrivee = this.arrivee
    this.arrivee = null
    this.map.jumpTo({ ...arrivee, zoom: zoomLisible([this.epoque, this.epoqueDessus], this.zoomVoulu) }, SCENE)
  }

  /** Le zoom voulu, plafonné par les époques posées : comparées, elles se lisent à la même échelle. */
  #caler() {
    if (this.zoomVoulu === null || !this.epoque) return
    const zoom = zoomLisible([this.epoque, this.epoqueDessus], this.zoomVoulu)
    if (Math.abs(zoom - this.map.getZoom()) > 0.05) this.map.easeTo({ zoom, duration: this.calme ? 0 : 1400, essential: true }, SCENE)
  }

  /* Le détail du papier. Une tuile de l'écran, agrandie à la densité de
   * l'impression, n'aurait que le détail de l'écran : trois fois moins de
   * points qu'il n'en faut sur un ordinateur. Le temps de la capture, la carte
   * reçoit par-dessus la même époque en tuiles plus petites, donc d'un zoom
   * plus fin, chacune à peu près au point près sur le papier. Une tuile fine
   * qui manque laisse voir celle de l'écran, jamais un trou. */
  #affiner(map, e, densite) {
    const finesse = Math.min(3, Math.round(Math.log2(densite)))
    if (!e || finesse < 1) return null
    const id = `ign-${this.compteur++}`
    map.addSource(id, sourceIgn(id, e, 256 >> finesse))
    map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 0, ...peinture(e) } })
    return id
  }

  /* Seule la densité de pixels monte pour l'impression : agrandir le conteneur
   * à zoom constant élargirait le territoire visible, surtout en vue rasante.
   * Mapbox dessine à la densité de l'écran (`devicePixelRatio`) : elle est
   * relevée le temps de la capture, puis rendue, même en cas d'échec, comme
   * les couches fines sont retirées. Rend l'image de chaque époque montrée :
   * la première, puis la seconde quand on compare, prises au même instant,
   * au même cadrage. */
  async capturer({ largeur, hauteur }) {
    const el = this.map.getContainer()
    if (!el.clientWidth || !el.clientHeight) return []
    this.#arriver()
    this.map.stop()
    const cartes = this.epoqueDessus ? [this.map, this.dessus] : [this.map]
    const epoques = [this.epoque, this.epoqueDessus]
    const fines = []
    const ecran = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio')
    const densite = Math.max(window.devicePixelRatio || 1, largeur / el.clientWidth, hauteur / el.clientHeight)
    try {
      Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => densite })
      for (const map of cartes) redimensionner(map)
      cartes.forEach((map, i) => fines.push(this.#affiner(map, epoques[i], densite)))
      this.#suivre()
      await Promise.all(cartes.map((map) => this.#reposee(map, 15000)))
      const images = []
      for (const map of cartes) images.push(await this.#lire(map, (canvas) => canvas.toDataURL('image/png')))
      return images
    } finally {
      cartes.forEach((map, i) => {
        if (!fines[i]) return
        try {
          map.removeLayer(fines[i])
          map.removeSource(fines[i])
        } catch { /* carte retirée */ }
      })
      if (ecran) Object.defineProperty(window, 'devicePixelRatio', ecran)
      else delete window.devicePixelRatio
      for (const map of cartes) redimensionner(map)
    }
  }

  detruire() {
    cancelAnimationFrame(this.image)
    this.observateur.disconnect()
    for (const map of this.#cartes()) map.remove()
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
