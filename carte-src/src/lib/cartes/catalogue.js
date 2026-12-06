/* Le catalogue des communes qui ont déjà leur carte, côté écran du stand :
 * celui que l'edge function `cartes` a embarqué dans la page
 * (#cartes-catalogue), ou, s'il manque, le même relu dans la base. Et ce qu'on en dit :
 * la phrase d'une commune, la commune qui correspond à celle qu'on tape. */
import { chargerCatalogue, PREFIXE_ESSAI, VILLE_LYON } from '@catalogue'
import { accord, pluriel } from '@admin/nombres.js'

function lireEmbarque() {
  try {
    const texte = (document.getElementById('cartes-catalogue')?.textContent || '').trim()
    if (!texte.startsWith('{')) return null
    const c = JSON.parse(texte)
    return Array.isArray(c?.villes) ? c : null
  } catch {
    return null
  }
}

/** Le catalogue, embarqué ou relu ; un catalogue vide si la base ne répond pas. */
export async function lireCatalogue() {
  const embarque = lireEmbarque()
  if (embarque) return embarque
  try {
    return await chargerCatalogue()
  } catch {
    console.warn('[cartes] catalogue indisponible')
    return { villes: [], lyon: null, totaux: { communes: 0, projets: 0, illustrees: 0 } }
  }
}

/* Même construction de slug que la génération (netlify/functions/demo-generate),
 * pour retrouver la carte d'une commune déjà passée par là : « Vandœuvre-lès-Nancy »
 * donne « vandoeuvre-les-nancy ». */
export function slugDeCommune(nom) {
  return String(nom || '')
    .replace(/[œŒ]/g, 'oe')
    .replace(/[æÆ]/g, 'ae')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function distanceKm(lat1, lng1, lat2, lng2) {
  const r = Math.PI / 180
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(a))
}

/**
 * La carte d'une commune de l'annuaire existe-t-elle déjà ? Le nom donne le
 * slug, la position départage les homonymes (Saint-Denis en Seine-Saint-Denis
 * et Saint-Denis de La Réunion).
 * @param {Map<string, object>} parSlug - les communes du catalogue
 * @returns {(commune: object) => object|null}
 */
export function reconnaisseur(parSlug) {
  return (commune) => {
    const v = parSlug.get(PREFIXE_ESSAI + slugDeCommune(commune?.nom))
    if (!v) return null
    const c = commune?.centre?.coordinates
    if (v.lat != null && v.lng != null && Array.isArray(c) && c.length === 2 && distanceKm(v.lat, v.lng, Number(c[1]), Number(c[0])) > 25) return null
    return v
  }
}

export const estLyon = (v) => v?.slug === VILLE_LYON
export const projets = (n) => pluriel(n, 'projet', 'projets')

/* Ce qu'on a trouvé dans une commune : un ou deux titres de projets en
 * exemple, tant que la phrase reste courte. Elle doit tenir en trois lignes et
 * se lire en quelques secondes, jamais être coupée par des points de suspension. */
export function phraseDe(v) {
  if (estLyon(v)) return `${projets(v.total)} renseignés à la main, avec leurs tracés et leurs documents : la carte complète, celle que nous construisons avec vous.`
  const phrase = (titres) => {
    const dont = titres.length ? `, dont ${titres.map((t) => `« ${t} »`).join(' et ')}` : ''
    return `${projets(v.total)} ${accord(v.total, 'repéré', 'repérés')} sur le web public${dont}.`
  }
  let titres = v.fiches.slice(0, 2).map((f) => f.titre)
  while (titres.length && phrase(titres).length > 150) titres = titres.slice(0, -1)
  return phrase(titres)
}

/** D'où vient la carte : construite sans la commune, ou alimentée pour de vrai */
export function origineDe(v) {
  if (estLyon(v)) return 'L’espace de démonstration, alimenté pour de vrai'
  return v.genere ? `Carte construite en ${v.genere}, sans la commune` : 'Carte construite sans la commune'
}
