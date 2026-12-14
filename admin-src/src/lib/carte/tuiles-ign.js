/* Les tuiles de l'IGN, sans trou quand un serveur les refuse à tort.
 *
 * Mesuré le 04/12/2026 : derrière le WMTS de data.geopf.fr, une partie des
 * serveurs ne connaissait pas les vues aériennes 1950-1965 et 1965-1980 et
 * répondait 400 « Layer unknown » (de 15 % à 70 % des demandes selon
 * l'heure). Ce refus arrive avec `Cache-Control: max-age=1814400` : le
 * navigateur le garde trois semaines, et la même tuile restait un trou noir à
 * chaque visite. Le WMS de la Géoplateforme (wms-r) sert les mêmes couches,
 * au pixel près, depuis d'autres serveurs, sans un seul refus sur la même
 * mesure, mais deux fois plus lentement.
 *
 * Les tuiles d'une époque passent donc par chargerTuile, que chaque carte
 * branche à sa façon (le protocole `ign://` de la carte postale sous MapLibre,
 * une source « custom » sous Mapbox, qui n'a pas de protocole : sourceEpoque).
 * Il demande la tuile au WMTS, rapide ; si la réponse est une erreur autre
 * qu'une absence (404), ou si le réseau a flanché, il demande la même emprise
 * au WMS, jusqu'à trois fois, sans le cache après la première. Une tuile absente reste absente, sans bruit : la
 * carte passe alors au niveau voisin, comme pour toute tuile manquante.
 *
 * Une couche dont le WMTS a refusé ainsi la moitié des dix dernières tuiles
 * passe directement au WMS (le 05/12/2026, il refusait encore huit tuiles sur
 * dix de 1950-1965) : chaque tuile y gagne un aller-retour, et l'IGN la
 * moitié des demandes. Une tuile sur dix retente le WMTS, qui reprend la main
 * quand il répond de nouveau.
 *
 * Le débit, mesuré le 05/12/2026 : une plongée vers une commune envoyait
 * plus de cent demandes par seconde, davantage quand deux époques se
 * comparent, et le WMS en refusait une partie (429) en demandant d'attendre
 * quatre secondes (Retry-After) : autant de trous dans la photo. Toutes les
 * demandes passent donc par une file commune, huit à la fois au plus ; une
 * tuile que la carte abandonne (elle a bougé) quitte la file sans avoir été
 * demandée. Un refus pour débit suspend la file le temps demandé, puis la
 * même tuile est redemandée.
 *
 * Les réponses sont lues par fetch, en CORS (l'IGN l'autorise) : le canvas de
 * la carte reste relisible pour composer l'image d'impression. Le module ne
 * charge aucune carte et ne lit aucun alias : ses calculs se vérifient sans
 * navigateur. */
import { CREDIT_IGN } from './epoques.js'

const ESSAIS_WMS = 3
const PAUSES = [250, 700]
const EN_MEME_TEMPS = 8
// Les refus pour débit qu'une tuile attend avant de passer outre, et l'attente la plus longue (en secondes)
const ESSAIS_DEBIT = 3
const ATTENTE_MAX = 10
const REFUS_AVANT_WMS = 5
// Demi-tour de la Terre en mètres, dans la projection des tuiles (EPSG:3857)
const DEMI_TOUR = 20037508.342789244

const pause = (ms, signal) => new Promise((ok, refus) => {
  const minuteur = setTimeout(ok, ms)
  signal.addEventListener('abort', () => {
    clearTimeout(minuteur)
    refus(new DOMException('Tuile abandonnée', 'AbortError'))
  }, { once: true })
})

const erreur = (message, status) => Object.assign(new Error(message), { status })
const abandon = () => new DOMException('Tuile abandonnée', 'AbortError')

// La file commune : les demandes en cours, celles qui attendent leur tour, et l'heure de reprise après un refus pour débit
let enCours = 0
const attente = []
let reprise = 0
let reveil = 0

function liberer() {
  const reste = reprise - Date.now()
  if (reste > 0) {
    if (!reveil) reveil = setTimeout(() => { reveil = 0; liberer() }, reste)
    return
  }
  while (enCours < EN_MEME_TEMPS && attente.length) attente.shift()()
}

/** La demande part à son tour ; abandonnée avant, elle ne part pas. */
function enFile(demander, adresse, options) {
  if (options.signal.aborted) return Promise.reject(abandon())
  return new Promise((ok, ko) => {
    const partir = () => {
      enCours++
      demander(adresse, options).then(ok, ko).finally(() => {
        enCours--
        liberer()
      })
    }
    attente.push(partir)
    options.signal.addEventListener('abort', () => {
      const rang = attente.indexOf(partir)
      if (rang < 0) return
      attente.splice(rang, 1)
      ko(abandon())
    }, { once: true })
    liberer()
  })
}

/** Un refus pour débit suspend toute la file le temps que l'IGN demande (Retry-After, en secondes). */
function suspendre(reponse) {
  const secondes = Number(reponse.headers.get('retry-after'))
  const attendre = Number.isFinite(secondes) && secondes >= 0 ? Math.min(secondes, ATTENTE_MAX) : 2
  reprise = Math.max(reprise, Date.now() + attendre * 1000)
}

// La santé du WMTS, couche par couche : ses dix dernières réponses (une image ou un refus à tort),
// et les tuiles passées au WMS depuis son dernier essai
const sante = new Map()
function parLeWmts(couche) {
  const s = sante.get(couche)
  if (!s || s.reponses.filter((image) => !image).length < REFUS_AVANT_WMS) return true
  s.sautees = (s.sautees + 1) % 10
  return s.sautees === 0
}
function noterLeWmts(couche, reponse) {
  // Une absence, un refus pour débit ou une panne du réseau ne disent rien de la couche
  if (!reponse || reponse.status === 404 || reponse.status === 429) return
  const s = sante.get(couche) || { reponses: [], sautees: 0 }
  s.reponses = [...s.reponses.slice(-9), estImage(reponse)]
  sante.set(couche, s)
}

/** L'adresse WMS de la tuile qu'une adresse WMTS désigne : même couche, même emprise, même format. */
export function adresseWms(adresseWmts) {
  const p = new URL(adresseWmts).searchParams
  const [z, x, y] = ['TILEMATRIX', 'TILECOL', 'TILEROW'].map((cle) => Number(p.get(cle)))
  const pas = (2 * DEMI_TOUR) / 2 ** z
  const emprise = [-DEMI_TOUR + x * pas, DEMI_TOUR - (y + 1) * pas, -DEMI_TOUR + (x + 1) * pas, DEMI_TOUR - y * pas]
  const requete = new URLSearchParams({
    SERVICE: 'WMS', VERSION: '1.3.0', REQUEST: 'GetMap', LAYERS: p.get('LAYER'), STYLES: '',
    CRS: 'EPSG:3857', WIDTH: '256', HEIGHT: '256', FORMAT: p.get('FORMAT'), BBOX: emprise.join(','),
  })
  return `https://data.geopf.fr/wms-r/wms?${requete}`
}

// Une réponse d'erreur du WMS peut arriver en 200, avec un texte XML au lieu d'une image
const estImage = (reponse) => Boolean(reponse?.ok && reponse.headers.get('content-type')?.startsWith('image/'))

/** Une demande passée par la file, redemandée après un refus pour débit ; `null` si le réseau a flanché. */
async function demanderUneFois(demander, adresse, options) {
  for (let refus = 1; ; refus++) {
    let reponse
    try {
      reponse = await enFile(demander, adresse, options)
    } catch (e) {
      if (options.signal.aborted) throw e
      return null
    }
    if (reponse.status !== 429 || refus >= ESSAIS_DEBIT) return reponse
    suspendre(reponse)
  }
}

/** La tuile : au WMTS d'abord (sauf pour une couche qu'il refuse à tort), puis au WMS jusqu'à trois
 * fois ; une absence (404) ne se redemande pas. */
export async function chargerTuile(adresse, signal, demander = fetch) {
  const couche = new URL(adresse).searchParams.get('LAYER')
  if (parLeWmts(couche)) {
    const premiere = await demanderUneFois(demander, adresse, { signal })
    noterLeWmts(couche, premiere)
    if (estImage(premiere)) return premiere.arrayBuffer()
    if (premiere?.status === 404) throw erreur('Tuile absente', 404)
  }
  const secours = adresseWms(adresse)
  for (let essai = 1; ; essai++) {
    const reponse = await demanderUneFois(demander, secours, essai === 1 ? { signal } : { signal, cache: 'reload' })
    if (estImage(reponse)) return reponse.arrayBuffer()
    if (essai >= ESSAIS_WMS) throw erreur(`Tuile refusée (${reponse?.status ?? 'réseau'})`, reponse?.status)
    await pause(PAUSES[essai - 1], signal)
  }
}

const adresseDe = (modele, { z, x, y }) => modele.replace('{z}', z).replace('{x}', x).replace('{y}', y)

/**
 * La source d'une époque pour une carte Mapbox : une source « custom », dont
 * chaque tuile est demandée par chargerTuile. Une tuile que l'IGN n'a pas (404)
 * ou refuse encore après ses essais ne rend rien : Mapbox agrandit alors sa
 * voisine du niveau au-dessus, sans trou ni erreur.
 */
export const sourceEpoque = (e) => ({
  type: 'custom',
  tileSize: 256,
  maxzoom: e.zoomMax,
  attribution: CREDIT_IGN,
  async loadTile(tuile, { signal }) {
    try {
      return await createImageBitmap(new Blob([await chargerTuile(adresseDe(e.tiles[0], tuile), signal)]))
    } catch (refus) {
      if (signal.aborted) throw refus
      return undefined
    }
  },
})
