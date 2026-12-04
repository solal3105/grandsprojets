import { store } from '../store.js'

/* Ce que toutes les lectures et écritures de l'administration partagent : le
 * client Supabase de la session (ouvert par modules/auth.js, le même que sur
 * la carte et le site), l'espace administré, le dépôt d'un fichier. Les
 * droits ne se décident pas ici : la base les tient (règles par ville,
 * gardes), ce code ne fait que lui demander. */

export function base() {
  const client = window.AuthModule?.getClient()
  if (!client) throw new Error('La connexion à la base n\'est pas prête : rechargez la page.')
  return client
}

/**
 * L'espace administré ; une page sans espace choisi ne lit ni n'écrit rien.
 * Son code entre dans les requêtes et les chemins du stockage : il passe par
 * le validateur partagé (le choix gardé d'une visite à l'autre se modifie).
 */
export function espace() {
  const ville = store.city
  if (!ville) throw new Error('Aucune structure sélectionnée')
  if (!window.SecurityUtils.isValidCityCode(ville)) throw new Error(`Code d'espace invalide : ${ville}`)
  return ville
}

/** Rend les lignes d'une réponse, ou lève son erreur. */
export async function lignes(requete) {
  const { data, error } = await requete
  if (error) throw error
  return data
}

/** Le jeton de la session, pour les fonctions serveur qui revérifient le compte. */
export function jeton() {
  const t = store.session?.access_token
  if (!t) throw new Error('Session expirée : reconnectez-vous.')
  return t
}

/** Un nom de fichier lisible tiré d'un nom saisi : la même règle que la colonne `slug` de la base. */
export const slug = (texte) => window.SecurityUtils.slugify(texte)

/** Dépose un fichier dans un compartiment public et rend son adresse. */
export async function deposer(compartiment, chemin, contenu, contentType) {
  const stockage = base().storage.from(compartiment)
  const { error } = await stockage.upload(chemin, contenu, { upsert: false, contentType })
  if (error) throw error
  return stockage.getPublicUrl(chemin).data.publicUrl
}

/** Le chemin, dans le compartiment `uploads`, d'une de ses adresses publiques. */
export function cheminDepose(adresse) {
  const marque = '/object/public/uploads/'
  const i = String(adresse || '').indexOf(marque)
  return i === -1 ? null : adresse.slice(i + marque.length)
}

/** Pour un écran qui traite le refus sur place : { data, error } au lieu d'une erreur levée. */
export const resultat = (promesse) => promesse.then((data) => ({ data, error: null }), (error) => ({ data: null, error }))
