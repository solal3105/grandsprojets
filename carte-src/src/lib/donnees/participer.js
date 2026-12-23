/* Le module Signalement : rien ne s'écrit en base depuis le navigateur, tout
 * passe par les routes /api/participer/* de la carte actuelle (mêmes
 * contrôles, mêmes plafonds, même confirmation par e-mail). */
import { couleurDonnee, iconeDonnee } from '@admin/presentation.js'
import { lienSur } from '@admin/securite.js'
import { garder, lire } from '@admin/stockage.js'
import { unefois } from './memoire.js'

const API = '/api/participer'

async function appel(chemin, corps) {
  const r = await fetch(`${API}${chemin}`, corps === undefined ? undefined : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corps),
  })
  const reponse = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(reponse.error || 'Le service ne répond pas, réessayez dans un instant.')
  return reponse
}

const categorie = (c) => ({
  cle: c.category_key,
  nom: c.label,
  aide: c.help_text || '',
  icone: iconeDonnee(c.icon_class, 'fa-solid fa-circle-exclamation'),
  couleur: couleurDonnee(c.color, '#64748b'),
})
const statut = (s) => ({ cle: s.statut_key, nom: s.label, couleur: couleurDonnee(s.color, '#64748b') })

/** Le réglage du module pour la ville : catégories, statuts, textes, pause. */
export function lireReglage(ville) {
  return unefois(`participer:${ville}`, async () => {
    const r = await appel(`/config?ville=${encodeURIComponent(ville)}`)
    return {
      actif: Boolean(r.enabled),
      categories: (r.categories || []).filter((c) => c.enabled !== false).map(categorie),
      statuts: (r.statuts || []).map(statut),
      reglages: r.settings || {},
    }
  })
}

/* Un signalement publié, tel que la liste et la carte le lisent. L'identifiant
 * numérique sert à l'état des entités de Mapbox (survol, sélection). */
function signalement(f) {
  const p = f.properties
  return {
    id: p.id,
    reference: p.reference,
    categorie: p.category_key,
    statut: p.statut_key,
    description: p.description || '',
    photo: lienSur(p.photo_url),
    adresse: p.adresse || '',
    creeLe: p.created_at,
    position: f.geometry.coordinates,
  }
}

/** Les signalements publiés de la ville, du plus récent au plus ancien. */
export function lireSignalements(ville) {
  return unefois(`signalements:${ville}`, async () => {
    const geojson = await appel(`/geojson?ville=${encodeURIComponent(ville)}`)
    // Le rang dans la liste triée sert d'identifiant d'entité : liste[n] est l'entité n
    const liste = (geojson.features || []).map(signalement)
      .sort((a, b) => String(b.creeLe).localeCompare(String(a.creeLe)))
      .map((s, n) => ({ ...s, n }))
    return {
      liste,
      geojson: {
        type: 'FeatureCollection',
        features: liste.map((s) => ({
          type: 'Feature',
          id: s.n,
          geometry: { type: 'Point', coordinates: s.position },
          properties: { c: s.categorie, s: s.statut },
        })),
      },
    }
  })
}

/** Un signalement de la liste, tel que le détail le montre, depuis la réponse de /detail. */
function signalementDuDetail(d) {
  return {
    id: d.id,
    reference: d.reference,
    categorie: d.category_key,
    statut: d.statut_key,
    description: d.description || '',
    photo: lienSur(d.photo_url),
    adresse: d.adresse || '',
    creeLe: d.created_at,
    position: d.lng != null && d.lat != null ? [Number(d.lng), Number(d.lat)] : null,
  }
}

/* Le suivi personnel ouvert par le lien reçu par e-mail : le signalement de
 * son auteur, publié ou non, et où il en est (adresse confirmée, modération). */
export async function lireSuiviPersonnel(jeton) {
  const r = await appel(`/detail?token=${encodeURIComponent(jeton)}`)
  return {
    signalement: signalementDuDetail(r.signalement),
    etapes: r.events || [],
    emailConfirme: r.signalement.email_confirmed !== false,
    publie: r.signalement.published !== false,
  }
}

/** Un signalement et son suivi (dépôt, publication, changements de statut). */
export async function lireSuivi(ville, id) {
  const r = await appel(`/detail?ville=${encodeURIComponent(ville)}&id=${encodeURIComponent(id)}`)
  return { signalement: r.signalement, etapes: r.events || [] }
}

/** Dépose un signalement : la réponse dit s'il est parti ou s'il attend la confirmation. */
export const envoyerSignalement = (contenu) => appel('/submit', contenu)

/** Demande à la collectivité de retirer un contenu publié. */
export const demanderRetrait = (contenu) => appel('/retrait', contenu)

/* Un identifiant tiré au hasard et gardé par ce navigateur, joint à chaque
 * dépôt : une série de points part avec une seule confirmation (même clé que
 * la carte actuelle). Sans stockage, chaque dépôt demande sa confirmation. */
const CLE_APPAREIL = 'op.participer.appareil'
export function identifiantAppareil() {
  const v = lire(CLE_APPAREIL)
  if (v || !crypto?.randomUUID) return v
  const tire = crypto.randomUUID()
  return garder(CLE_APPAREIL, tire) ? tire : null
}

/** La photo ré-encodée en WebP : plus de métadonnées (position du domicile…), poids borné. */
export async function encoderPhoto(fichier) {
  if (!String(fichier?.type || '').startsWith('image/')) return null
  const image = await createImageBitmap(fichier, { imageOrientation: 'from-image' })
  try {
    const echelle = Math.min(1, 1600 / image.width)
    const toile = document.createElement('canvas')
    toile.width = Math.max(1, Math.round(image.width * echelle))
    toile.height = Math.max(1, Math.round(image.height * echelle))
    toile.getContext('2d').drawImage(image, 0, 0, toile.width, toile.height)
    const donnees = toile.toDataURL('image/webp', 0.82)
    return donnees.length > 5.5 * 1024 * 1024 ? null : donnees
  } finally {
    image.close?.()
  }
}
