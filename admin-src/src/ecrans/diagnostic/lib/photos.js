/**
 * Les photos d'une rue sous une réponse : ce que le moteur a gardé de Panoramax (événement final, `photos`), remis en
 * forme pour l'écran (reponse/PhotosDeLaRue.vue). Rien n'y est inventé ni décrit : une photo sans image en https, sans
 * position ou sans licence n'est pas montrée, et le crédit reprend l'auteur et la licence de chaque photo, que sa
 * licence oblige à citer.
 */
import { dateLongue, formatDate } from '@/lib/dates.js'
import { lienSur } from '@/lib/securite.js'

const ENUMERATION = new Intl.ListFormat('fr', { style: 'long', type: 'conjunction' })
/** Une adresse en https, sinon rien : une image ou un lien de Panoramax ne part jamais ailleurs. */
const https = (adresse) => { const a = lienSur(adresse); return /^https:\/\//i.test(a) ? a : '' }
const nombreOuRien = (v) => (v != null && Number.isFinite(Number(v)) ? Number(v) : null)

/** Une photo telle que l'écran la montre, ou null quand il lui manque de quoi être montrée et créditée. */
function photo(x) {
  const vignette = https(x?.vignette), image = https(x?.image), lon = nombreOuRien(x?.lon), lat = nombreOuRien(x?.lat)
  if (!x?.id || !vignette || !image || lon == null || lat == null || !x.licence) return null
  return {
    id: String(x.id), date: String(x.date || ''), jour: dateLongue(x.date), jourCourt: x.date ? formatDate(x.date) : '', lon, lat, azimut: nombreOuRien(x.azimut), tourComplet: Boolean(x.tour_complet),
    auteur: x.auteur ? String(x.auteur) : '', fournisseur: x.fournisseur ? String(x.fournisseur) : '', licence: String(x.licence), licenceUrl: https(x.licence_url),
    presDe: x.pres_de ? String(x.pres_de) : '', vignette, image, lien: https(x.lien),
  }
}

/** Les jeux de photos d'une réponse, chacun avec son titre et ses photos montrables ; un jeu vide n'est pas rendu. */
export function photosDeLaReponse(jeux) {
  return (Array.isArray(jeux) ? jeux : []).map((j) => ({ ref: String(j?.ref || ''), titre: String(j?.titre || ''), source: String(j?.source || 'Panoramax'), images: (Array.isArray(j?.images) ? j.images : []).map(photo).filter(Boolean) }))
    .filter((j) => j.images.length)
}

/** « sous Licence Ouverte 2.0 », « sous licence CC BY-SA 4.0 » : le nom d'une licence dans une phrase. */
export const sousLicence = (licence) => (licence.startsWith('Licence') ? `sous ${licence}` : `sous licence ${licence}`)

/**
 * Qui créditer pour un ensemble de photos : chaque auteur (ou, faute d'auteur, l'instance qui publie) une fois, avec la
 * licence de ses photos et l'adresse de son texte.
 */
export function creditsDesPhotos(images) {
  const vus = new Map()
  for (const x of images) {
    const nom = x.auteur || x.fournisseur || 'un contributeur', cle = `${nom}|${x.licence}`
    if (!vus.has(cle)) vus.set(cle, { nom, licence: x.licence, licenceUrl: x.licenceUrl })
  }
  return [...vus.values()]
}

/** La ligne de crédit d'un jeu de photos, en une phrase, telle qu'on la lit sans ses liens. */
export function phraseDeCredit(images, source = 'Panoramax') {
  const credits = creditsDesPhotos(images)
  return `Photos partagées dans ${source} par ${ENUMERATION.format(credits.map((c) => `${c.nom} (${c.licence})`))}.`
}

/** Ce qu'on dit d'une photo agrandie : quand, par qui, publiée où, sous quelle licence. */
export function legendeDeLaPhoto(x) {
  const quand = x.jour ? `Photo prise le ${x.jour}` : 'Photo'
  return `${quand}${x.auteur ? ` par ${x.auteur}` : ''}${x.presDe ? `, près de ${x.presDe}` : ''}. Elle est publiée ${x.fournisseur ? `par ${x.fournisseur} ` : 'dans Panoramax '}${sousLicence(x.licence)}.`
}

/** Le texte de remplacement d'une vignette : ce qu'on sait de la photo sans l'avoir regardée. */
export const texteDeLaVignette = (x, titre) => `Photo de ${titre || 'la rue'}${x.presDe ? `, près de ${x.presDe}` : ''}${x.jour ? `, prise le ${x.jour}` : ''}`
