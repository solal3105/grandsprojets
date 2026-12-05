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
 * La source d'une époque (sourceIgn) demande donc la tuile au WMTS, rapide ;
 * si la réponse est une erreur autre qu'une absence (404), ou si le réseau a
 * flanché, elle demande la même emprise au WMS, jusqu'à trois fois, sans le
 * cache après la première. Une tuile absente reste absente, sans bruit : la
 * carte passe alors au niveau voisin, comme pour toute tuile manquante.
 *
 * Les réponses sont lues par fetch, en CORS (l'IGN l'autorise) : le canvas de
 * la carte reste relisible pour composer l'image d'impression. Le module ne
 * charge pas la carte elle-même : ses calculs se vérifient sans navigateur. */

const ESSAIS_WMS = 3
const PAUSES = [250, 700]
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

async function demanderUneFois(demander, adresse, options) {
  try {
    return await demander(adresse, options)
  } catch (e) {
    if (options.signal.aborted) throw e
    return null
  }
}

/** La tuile : au WMTS d'abord, puis au WMS jusqu'à trois fois ; une absence (404) ne se redemande pas. */
export async function chargerTuile(adresse, signal, demander = fetch) {
  const premiere = await demanderUneFois(demander, adresse, { signal })
  if (estImage(premiere)) return premiere.arrayBuffer()
  if (premiere?.status === 404) throw erreur('Tuile absente', 404)
  const secours = adresseWms(adresse)
  for (let essai = 1; ; essai++) {
    const reponse = await demanderUneFois(demander, secours, essai === 1 ? { signal } : { signal, cache: 'reload' })
    if (estImage(reponse)) return reponse.arrayBuffer()
    if (essai >= ESSAIS_WMS) throw erreur(`Tuile refusée (${reponse?.status ?? 'réseau'})`, reponse?.status)
    await pause(PAUSES[essai - 1], signal)
  }
}

/** L'adresse d'une tuile d'après le modèle de l'époque ({z}, {x}, {y}). */
export const adresseTuile = (modele, { z, x, y }) => modele.replace('{z}', z).replace('{x}', x).replace('{y}', y)

/**
 * La source d'une époque pour la carte : chaque tuile passe par chargerTuile.
 * Une tuile absente rend `undefined`, et la carte agrandit alors sa voisine
 * du niveau au-dessus.
 */
export function sourceIgn(id, e) {
  return {
    id,
    type: 'custom',
    tileSize: 256,
    maxzoom: e.zoomMax,
    async loadTile(tuile, { signal }) {
      try {
        const donnees = await chargerTuile(adresseTuile(e.tiles[0], tuile), signal)
        return await createImageBitmap(new Blob([donnees]))
      } catch (erreurTuile) {
        if (erreurTuile.status === 404) return undefined
        throw erreurTuile
      }
    },
  }
}
