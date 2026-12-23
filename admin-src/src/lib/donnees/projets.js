import { store } from '../store.js'
import { base, cheminDepose, deposer, espace, lignes, slug } from './client.js'
import { compressImage, formatDepose } from './images.js'
import { ilikeAny } from '../securite.js'

/* Les projets de la page Carte (contribution_uploads), leurs fichiers dans le
 * compartiment `uploads`, leurs documents de concertation et les catégories
 * de l'espace (category_icons). Une écriture refusée lève son erreur : un
 * écran ne dit jamais « fait » quand rien n'a changé. */

const COLONNES_LISTE = 'id, project_name, category, geojson_url, cover_url, markdown_url, meta, description, approved, created_at, created_by, ville'
const TRIS = ['created_at', 'project_name', 'category', 'id']

/**
 * Les projets de l'espace, filtrés, triés et par pages : { items, count }.
 * Un contributeur voit les siens et ceux qui sont publiés ; `mineOnly` ne
 * garde que les siens. Une lecture en échec lève son erreur : une base qui ne
 * répond pas n'est pas un espace sans projet.
 */
export async function listContributions({ search = '', category, page = 1, pageSize = 20, mineOnly = false, sortBy = 'created_at', sortDir = 'desc', approved, createdAfter } = {}) {
  let q = base().from('contribution_uploads').select(COLONNES_LISTE, { count: 'exact' }).eq('ville', espace())
  if (category) q = q.eq('category', category)
  if (typeof approved === 'boolean') q = q.eq('approved', approved)
  if (createdAfter) q = q.gte('created_at', createdAfter)
  const recherche = ilikeAny(['project_name', 'meta', 'description'], search)
  if (recherche) q = q.or(recherche)
  const moi = store.user?.id
  if (moi && mineOnly) q = q.eq('created_by', moi)
  else if (moi && !store.isAdmin) q = q.or(`created_by.eq.${moi},approved.eq.true`)
  const debut = Math.max(0, (page - 1) * pageSize)
  q = q.order(TRIS.includes(sortBy) ? sortBy : 'created_at', { ascending: sortDir === 'asc' }).range(debut, debut + Math.max(1, pageSize) - 1)
  const { data, error, count } = await q
  if (error) throw error
  return { items: data || [], count: count ?? data?.length ?? 0 }
}

/** Un projet entier, ou null s'il n'existe pas (ou plus) pour ce compte. */
export async function getContribution(id) {
  const { data, error } = await base().from('contribution_uploads').select('*').eq('id', id).maybeSingle()
  if (error) console.warn('[administration] lecture du projet', error)
  return data || null
}

/** Crée la ligne d'un projet dans l'espace et rend son identifiant. */
export async function createContributionRow(nom, categorie, description, lien) {
  const ligne = await lignes(base().from('contribution_uploads').insert({
    project_name: nom, category: categorie, ville: espace(), created_by: store.user?.id,
    description: description?.trim() || null, official_url: lien?.trim() || null, tags: [],
  }).select('id').single())
  // Un projet créé par le client lui-même : la métrique d'activation d'un compte
  window.OPAnalytics?.capture('contribution_created', { category: categorie || null })
  return ligne.id
}

const CHAMPS_PROJET = ['project_name', 'category', 'description', 'official_url', 'geojson_url', 'cover_url', 'markdown_url']

/** Change les champs d'un projet (ceux de CHAMPS_PROJET seulement). */
export async function updateContribution(id, patch) {
  const champs = Object.fromEntries(CHAMPS_PROJET.filter((k) => patch[k] !== undefined).map((k) => [k, patch[k]]))
  return lignes(base().from('contribution_uploads').update(champs).eq('id', id).select('id').single())
}

/** Publie un projet sur la carte, ou l'en retire (la base le réserve aux administrateurs de l'espace). */
export async function approveContribution(id, approved) {
  await lignes(base().from('contribution_uploads').update({ approved: !!approved }).eq('id', id).select('id').single())
  window.OPAnalytics?.capture('contribution_approved', { approved: !!approved })
}

/**
 * Supprime un projet : ses fichiers d'abord (la base ne laisse retirer un
 * fichier qu'à qui peut écrire le projet qui le désigne), ses documents, puis
 * sa ligne. Les documents se trouvent par le nom du projet (les plus anciens
 * ne portent pas son identifiant) : un autre projet du même nom les garde.
 * Un fichier resté en place n'empêche pas la suppression.
 */
export async function deleteContribution(id) {
  const projet = await getContribution(id)
  if (!projet) throw new Error('ce projet n\'existe plus')
  const c = base()
  const homonymes = (await c.from('contribution_uploads').select('id').eq('project_name', projet.project_name).neq('id', id)).data || []
  const dossiers = homonymes.length ? [] : (await c.from('consultation_dossiers').select('id, pdf_url').eq('project_name', projet.project_name)).data || []
  const fichiers = [projet.geojson_url, projet.cover_url, projet.markdown_url, ...dossiers.map((d) => d.pdf_url)].map(cheminDepose).filter(Boolean)
  if (fichiers.length) {
    const { error } = await c.storage.from('uploads').remove(fichiers)
    if (error) console.warn('[administration] fichiers du projet restés en place', error)
  }
  if (dossiers.length) await lignes(c.from('consultation_dossiers').delete().eq('project_name', projet.project_name))
  await lignes(c.from('contribution_uploads').delete().eq('id', id))
}

/* ── Fichiers d'un projet, rangés par catégorie et par nom ── */

const chemin = (dossier, categorie, nom, ext) => `${dossier}/${slug(categorie)}/${slug(nom)}-${Date.now()}${ext}`

export const uploadGeoJSON = (fichier, categorie, nom) =>
  deposer('uploads', chemin('geojson/projects', categorie, nom, '.geojson'), fichier, 'application/geo+json')

export const uploadMarkdown = (texte, categorie, nom) =>
  deposer('uploads', chemin('md/projects', categorie, nom, '.md'), texte, 'text/markdown')

export const uploadConsultationPdf = (fichier, categorie, nom) =>
  deposer('uploads', chemin('pdfs/projects', categorie, nom, '.pdf'), fichier, 'application/pdf')

export async function uploadCover(fichier, categorie, nom) {
  const reduite = await compressImage(fichier, { maxWidth: 1920 })
  const { ext, type } = formatDepose(fichier, reduite)
  return deposer('uploads', chemin('img/cover', categorie, nom, `.${ext}`), reduite || fichier, type)
}

/** Une image posée dans l'article d'un projet. */
export async function uploadArticleImage(fichier, categorie, nom) {
  const reduite = await compressImage(fichier, { maxWidth: 1600 })
  const { ext, type } = formatDepose(fichier, reduite)
  const hasard = Math.random().toString(36).slice(2, 8)
  return deposer('uploads', chemin('img/articles', categorie, nom, `-${hasard}.${ext}`), reduite || fichier, type)
}

/* ── Documents de concertation (consultation_dossiers) ── */

/** Les documents d'un projet, par son nom : c'est ainsi que la fiche publique les retrouve. */
export async function getConsultationDossiers(nom) {
  const { data, error } = await base().from('consultation_dossiers').select('id, title, pdf_url, project_name').eq('project_name', nom).order('title')
  if (error) console.warn('[administration] documents du projet', error)
  return data || []
}

export const insertConsultationDossiers = (nom, categorie, documents, id) =>
  lignes(base().from('consultation_dossiers').insert(documents.map((d) => ({ project_name: nom, category: categorie, title: d.title, pdf_url: d.pdf_url, contribution_id: id }))))

/** Un projet renommé emmène ses documents (ceux qui portent son identifiant). */
export const renameConsultationDossiers = (id, nom) =>
  lignes(base().from('consultation_dossiers').update({ project_name: nom }).eq('contribution_id', id))

export const deleteConsultationDossier = (id) =>
  lignes(base().from('consultation_dossiers').delete().eq('id', id))

/* ── Catégories de l'espace (category_icons, clé : ville et nom) ── */

export async function getCategories() {
  const { data, error } = await base().from('category_icons').select('*').eq('ville', espace()).order('display_order')
  if (error) console.warn('[administration] catégories', error)
  return data || []
}

const nomCategorie = (nom) => String(nom).toLowerCase().trim()
const CHAMPS_CATEGORIE = ['icon_class', 'display_order', 'layers_to_display', 'category_styles', 'available_tags']
const champsCategorie = (d) => Object.fromEntries(CHAMPS_CATEGORIE.filter((k) => d[k] !== undefined).map((k) => [k, d[k]]))

export const createCategory = (d) =>
  lignes(base().from('category_icons').insert({ ...champsCategorie(d), category: nomCategorie(d.category), ville: espace() }).select().single())

/**
 * Change une catégorie. Son nom est sa clé : la renommer la crée d'abord sous
 * le nouveau nom (un nom déjà pris, même entre-temps ailleurs, est refusé
 * avant que rien ne bouge), y range ses projets, puis retire l'ancienne ; rend
 * le nombre de projets qui la suivent. Un échec remet tout en place, et ne
 * déplace jamais que ses projets à elle.
 */
export async function updateCategory(nom, changements) {
  const c = base(), ville = espace(), ancien = nomCategorie(nom)
  const neuf = changements.category !== undefined ? nomCategorie(changements.category) : ancien
  const champs = champsCategorie(changements)
  if (neuf === ancien) {
    const maj = await lignes(c.from('category_icons').update({ ...champs, updated_at: new Date().toISOString() }).eq('ville', ville).eq('category', ancien).select('category'))
    if (!maj.length) throw new Error('aucune catégorie modifiée, vérifiez vos droits sur cet espace')
    return 0
  }
  const avant = await lignes(c.from('category_icons').select('*').eq('ville', ville).eq('category', ancien).single())
  await lignes(c.from('category_icons').insert({ ...avant, ...champs, category: neuf, updated_at: new Date().toISOString() }))
  const retirerNeuve = () => c.from('category_icons').delete().eq('ville', ville).eq('category', neuf)
  let projets
  try {
    projets = await lignes(c.from('contribution_uploads').update({ category: neuf }).eq('ville', ville).eq('category', ancien).select('id'))
  } catch (e) {
    await retirerNeuve()
    throw e
  }
  try {
    await lignes(c.from('category_icons').delete().eq('ville', ville).eq('category', ancien))
  } catch (e) {
    if (projets.length) await c.from('contribution_uploads').update({ category: ancien }).in('id', projets.map((p) => p.id))
    await retirerNeuve()
    throw e
  }
  return projets.length
}

export async function deleteCategory(nom) {
  const retirees = await lignes(base().from('category_icons').delete().eq('ville', espace()).eq('category', nomCategorie(nom)).select('category'))
  // Une suppression refusée par les règles de la base ne lève rien : elle ne supprime rien
  if (!retirees.length) throw new Error('aucune catégorie supprimée, vérifiez vos droits sur cet espace')
}

/** Les couches de données de l'espace (table layers), que montre une catégorie. */
export async function getLayers() {
  const { data, error } = await base().from('layers').select('name, url, is_default, icon, icon_color').eq('ville', espace()).order('name')
  if (error) console.warn('[administration] couches de l\'espace', error)
  return data || []
}
