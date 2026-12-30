/* Les projets d'un espace (table contribution_uploads) : la liste, les tracés,
 * une fiche, son article et ses dossiers de concertation. Seuls les projets
 * publiés sont lus, comme pour un visiteur de la carte actuelle. */
import { client } from './client.js'
import { lienSur } from '@admin/securite.js'
import { lire, unefois } from './memoire.js'
import { rendreMarkdown } from '@admin/markdown.js'
import { documentsDuProjet } from '@admin/documents.js'

const COLONNES = 'id,project_name,category,category_slug,slug,cover_url,meta,description,markdown_url,official_url,created_at'
// Le titre de recherche ne sert qu'à la fiche ouverte
const COLONNES_FICHE = `${COLONNES},search_title`

function projet(ligne) {
  return {
    id: String(ligne.id),
    nom: ligne.project_name || 'Projet sans nom',
    titreRecherche: ligne.search_title || '',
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
    client().from('contribution_uploads').select(COLONNES).eq('ville', ville).eq('approved', true).order('created_at', { ascending: false }),
  )).map(projet))
}

/** Les tracés de tous les projets, agrégés par la fonction de la carte actuelle. */
export function lireTraces(ville) {
  return unefois(`traces:${ville}`, async () => {
    const r = await fetch(`/.netlify/functions/contributions-geojson?ville=${encodeURIComponent(ville)}`)
    if (!r.ok) throw new Error(`tracés ${r.status}`)
    const geojson = await r.json()
    // L'identifiant du projet devient celui de l'entité : survol et sélection
    // passent par l'état des entités de Mapbox, sans recopier de géométrie
    for (const f of geojson.features) f.properties.id = String(f.properties.id)
    return geojson
  })
}

/** Une fiche par son adresse publique (/fiche/{ville}/{catégorie}/{projet}). */
export async function lireProjet(ville, slugCategorie, slug) {
  const lignes = await lire(
    client().from('contribution_uploads').select(COLONNES_FICHE).eq('ville', ville).eq('approved', true)
      .eq('category_slug', slugCategorie).eq('slug', slug).order('created_at').limit(1),
  )
  return lignes[0] ? projet(lignes[0]) : null
}

/* Les titres d'un article prennent la suite du h1 de la page, le nom du
 * projet : le plus haut devient un h2 et les autres gardent leur rang par
 * rapport à lui, comme dans le rendu serveur (fiche-ssr). */
function decalerTitres(html) {
  const modele = document.createElement('template')
  modele.innerHTML = html
  const titres = [...modele.content.querySelectorAll('h1, h2, h3, h4, h5, h6')]
  const ecart = 2 - Math.min(6, ...titres.map((t) => Number(t.tagName[1])))
  for (const titre of titres) {
    const niveau = Math.min(Number(titre.tagName[1]) + ecart, 6)
    if (niveau === Number(titre.tagName[1])) continue
    const autre = document.createElement(`h${niveau}`)
    if (titre.id) autre.id = titre.id
    autre.append(...titre.childNodes)
    titre.replaceWith(autre)
  }
  return modele.innerHTML
}

/* L'article Markdown du projet, rendu par @admin/markdown.js comme dans
 * l'administration : mêmes directives (::content-image, ::banner), même
 * nettoyage (ni script, ni style, ni formulaire, ni accroche de nos écrans). */
export function lireArticle(adresse) {
  if (!adresse) return Promise.resolve('')
  return unefois(`article:${adresse}`, async () => {
    const r = await fetch(adresse)
    if (!r.ok) return ''
    return decalerTitres((await rendreMarkdown(await r.text())).html)
  })
}

/** Les documents de concertation du projet, retrouvés comme dans l'administration (@admin/documents.js). */
export async function lireDossiers(p) {
  const lignes = await documentsDuProjet({ id: p.id, nom: p.nom }, { base: client(), lire })
  return lignes.map((d) => ({ id: d.id, titre: d.title, adresse: lienSur(d.pdf_url) })).filter((d) => d.adresse)
}

/** L'adresse publique de la fiche d'un projet. */
export const adresseFiche = (ville, p) => `/fiche/${ville}/${p.slugCategorie}/${p.slug}`
