/* L'enregistrement d'un projet, une étape après l'autre, chacune vérifiée
 * sur le vrai résultat de la base : la ligne du projet, son tracé, son image,
 * son article, ses documents, puis sa publication en dernier (un projet ne
 * paraît jamais sur la carte avant son tracé).
 *
 * Chaque étape réussie est annoncée par `fait(etape, valeur)` : le formulaire
 * met alors à jour ce qu'il sait déjà enregistré. Si une étape échoue, rien
 * n'est perdu et une nouvelle tentative ne renvoie que ce qui manque ; un
 * projet déjà créé n'est jamais créé deux fois. */

import * as api from '@/lib/api.js'
import { collection } from '@/lib/geo.js'
import { store } from '@/lib/store.js'
import { oublierTrace } from './traces.js'

const message = (e) => e?.message || (typeof e === 'string' ? e : 'erreur inconnue')

// Le service rend { error } au lieu de lever : on lève ici, avec la phrase de l'étape
async function etape(phrase, action) {
  try {
    const r = await action()
    if (r?.error) throw r.error
    return r
  } catch (e) {
    throw new Error(`${phrase} : ${message(e)}`)
  }
}

const slug = (nom) => window.SecurityUtils?.slugify?.(nom || 'projet') || 'projet'

/**
 * @param {object} fiche ce que montre le formulaire : nom, categorie, description, lien,
 *   entites + traceChange, couverture { fichier, retiree }, article + articleChange,
 *   documents { retires: [{ id, title }], nouveaux: [{ cle, fichier, titre }] }, publier
 * @param {object} base ce qui est déjà enregistré : id (null pour un nouveau projet), nom, approuve
 * @param {(etape: string, valeur?: any) => void} fait
 * @returns {Promise<number>} l'identifiant du projet
 */
export async function enregistrerProjet(fiche, base, fait) {
  const { nom, categorie } = fiche
  const champs = { description: fiche.description.trim() || null, official_url: fiche.lien.trim() || null }
  let id = base.id

  // 1. La ligne du projet
  if (!id) {
    id = await etape('Le projet n\'a pas pu être créé', async () => {
      const nouveau = await api.createContributionRow(nom, categorie, null, champs.description, champs.official_url, [])
      if (!nouveau) throw new Error('la base n\'a pas rendu le projet créé')
      return nouveau
    })
    fait('ligne', id)
  } else {
    await etape('Les informations du projet n\'ont pas pu être enregistrées', () =>
      api.updateContribution(id, { project_name: nom, category: categorie, ...champs }))
    // La fiche publique retrouve les documents par le nom du projet
    if (base.nom && base.nom !== nom) {
      await etape('Les documents n\'ont pas suivi le nouveau nom du projet', () => api.renameConsultationDossiers(id, nom))
    }
    fait('ligne', id)
  }

  // 2. Le tracé, s'il a changé
  if (fiche.traceChange) {
    await etape('Le tracé n\'a pas pu être enregistré', async () => {
      const texte = JSON.stringify(collection(fiche.entites))
      const fichier = new File([texte], `${slug(nom)}.geojson`, { type: 'application/geo+json' })
      const adresse = await api.uploadGeoJSON(fichier, categorie, nom, id)
      // Le fichier peut garder son adresse : la carte de la liste le relira
      oublierTrace(adresse)
      return api.updateContribution(id, { geojson_url: adresse })
    })
    fait('trace')
  }

  // 3. L'image de couverture, nouvelle ou retirée
  const { couverture } = fiche
  if (couverture.fichier || couverture.retiree) {
    const adresse = await etape('L\'image n\'a pas pu être enregistrée', async () => {
      const url = couverture.fichier ? await api.uploadCover(couverture.fichier, categorie, nom, id) : null
      const r = await api.updateContribution(id, { cover_url: url })
      if (r?.error) throw r.error
      return url
    })
    fait('couverture', adresse)
  }

  // 4. L'article, s'il a changé ; vidé, il est retiré de la fiche
  if (fiche.articleChange) {
    const texte = fiche.article.trim()
    const adresse = await etape('L\'article n\'a pas pu être enregistré', async () => {
      const url = texte ? await api.uploadMarkdown(new Blob([texte], { type: 'text/markdown' }), categorie, nom, id) : null
      const r = await api.updateContribution(id, { markdown_url: url })
      if (r?.error) throw r.error
      return url
    })
    fait('article', adresse)
  }

  // 5. Les documents : ceux qu'on retire, puis ceux qu'on ajoute
  for (const d of fiche.documents.retires) {
    await etape(`Le document « ${d.title || 'Document'} » n'a pas pu être retiré`, async () => {
      if (!(await api.deleteConsultationDossier(d.id))) throw new Error('la base l\'a refusé')
    })
    fait('retire', d.id)
  }
  for (const d of fiche.documents.nouveaux) {
    const titre = d.titre.trim() || d.fichier.name.replace(/\.pdf$/i, '')
    await etape(`Le document « ${titre} » n'a pas pu être ajouté`, async () => {
      const adresse = await api.uploadConsultationPdf(d.fichier, categorie, nom, id)
      return api.insertConsultationDossiers(nom, categorie, [{ title: titre, pdf_url: adresse }], id)
    })
    fait('document', d.cle)
  }

  // 6. La publication, en dernier, et seulement par un admin
  if (store.isAdmin && fiche.publier !== base.approuve) {
    await etape(fiche.publier ? 'Le projet est enregistré mais n\'a pas pu être publié' : 'Le projet est enregistré mais n\'a pas pu être retiré de la carte',
      () => api.approveContribution(id, fiche.publier))
    fait('publication', fiche.publier)
  }

  return id
}
