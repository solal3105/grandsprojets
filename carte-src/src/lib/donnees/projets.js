/* Les projets d'un espace (table contribution_uploads) : la liste, les tracés,
 * une fiche, son article et ses dossiers de concertation. Seuls les projets
 * publiés sont lus, comme pour un visiteur de la carte actuelle. */
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import { supabase } from '@site/supabase.js'
import { lienSur } from '@admin/securite.js'
import { lire, unefois } from './memoire.js'

const COLONNES = 'id,project_name,category,category_slug,slug,cover_url,meta,description,markdown_url,official_url,created_at'

function projet(ligne) {
  return {
    id: String(ligne.id),
    nom: ligne.project_name || 'Projet sans nom',
    categorie: ligne.category,
    slugCategorie: ligne.category_slug,
    slug: ligne.slug,
    couverture: lienSur(ligne.cover_url),
    resume: ligne.meta || '',
    description: ligne.description || '',
    article: ligne.markdown_url || '',
    siteOfficiel: lienSur(ligne.official_url),
    creeLe: ligne.created_at,
  }
}

/** Tous les projets publiés de la ville, du plus récent au plus ancien. */
export function lireProjets(ville) {
  return unefois(`projets:${ville}`, async () => (await lire(
    supabase.from('contribution_uploads').select(COLONNES).eq('ville', ville).eq('approved', true).order('created_at', { ascending: false }),
  )).map(projet))
}

/** Les tracés de tous les projets, agrégés par la fonction de la carte actuelle. */
export function lireTraces(ville) {
  return unefois(`traces:${ville}`, async () => {
    const r = await fetch(`/.netlify/functions/contributions-geojson?ville=${encodeURIComponent(ville)}`)
    if (!r.ok) throw new Error(`tracés ${r.status}`)
    const geojson = await r.json()
    // L'identifiant du projet devient celui de l'entité : survol et sélection
    // passent par l'état des entités de MapLibre, sans recopier de géométrie
    for (const f of geojson.features) f.properties.id = String(f.properties.id)
    return geojson
  })
}

/** Une fiche par son adresse publique (/fiche/{ville}/{catégorie}/{projet}). */
export async function lireProjet(ville, slugCategorie, slug) {
  const lignes = await lire(
    supabase.from('contribution_uploads').select(COLONNES).eq('ville', ville).eq('approved', true)
      .eq('category_slug', slugCategorie).eq('slug', slug).order('created_at').limit(1),
  )
  return lignes[0] ? projet(lignes[0]) : null
}

/** L'article Markdown du projet, nettoyé : ni script, ni style, ni formulaire. */
export function lireArticle(adresse) {
  if (!adresse) return Promise.resolve('')
  return unefois(`article:${adresse}`, async () => {
    const r = await fetch(adresse)
    if (!r.ok) return ''
    const html = marked.parse(await r.text(), { gfm: true, breaks: false })
    return DOMPurify.sanitize(html, {
      FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe'],
      FORBID_ATTR: ['style', 'class'],
    })
  })
}

/** Les documents de concertation rattachés au projet. */
export async function lireDossiers(nomProjet) {
  const lignes = await lire(
    supabase.from('consultation_dossiers').select('id,title,pdf_url').eq('project_name', nomProjet).order('title'),
  )
  return lignes.map((d) => ({ id: d.id, titre: d.title, adresse: lienSur(d.pdf_url) })).filter((d) => d.adresse)
}

/** L'adresse publique de la fiche d'un projet. */
export const adresseFiche = (ville, p) => `/fiche/${ville}/${p.slugCategorie}/${p.slug}`
