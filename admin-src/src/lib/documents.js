/* Les documents de concertation d'un projet (table consultation_dossiers),
 * retrouvés de la même façon par l'administration et par la fiche publique.
 *
 * Un document porte l'identifiant de son projet (contribution_id) : il se
 * retrouve par lui, quel que soit le nom qu'il porte encore, et aucun
 * homonyme ne le voit. Les plus anciens n'ont que le nom et la catégorie de
 * leur projet, parfois dans une autre casse, et ce nom peut être aussi celui
 * de projets d'autres espaces : chacun va aux projets de son nom et de sa
 * catégorie (en base, ce sont presque toujours des copies du même projet sur
 * une autre carte, celle d'une intercommunalité par exemple), sinon au plus
 * ancien de son nom. Un homonyme d'une autre catégorie ne le voit pas. */

const COLONNES = 'id, title, pdf_url'

// Un nom cherché tel quel par ilike : ses % et ses _ y restent des caractères
const motifExact = (nom) => nom.replace(/[\\%_]/g, '\\$&')
const memeNom = (a, b) => String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase()

/**
 * Les documents d'un projet, par titre : [{ id, title, pdf_url, partage }].
 * `partage` : un ancien document que montre aussi un autre projet, qui le
 * garde quand celui-ci est supprimé.
 * @param {{ id: number|string, nom: string }} projet
 * @param {{ base: object, lire: (requete: object) => Promise<object[]> }} acces le client
 *   Supabase, et la lecture de l'application, qui rend les lignes d'une requête ou lève son erreur
 */
export async function documentsDuProjet({ id, nom }, { base, lire }) {
  const [rattaches, anciens] = await Promise.all([
    lire(base.from('consultation_dossiers').select(COLONNES).eq('contribution_id', id)),
    nom ? lire(base.from('consultation_dossiers').select(`${COLONNES}, project_name, category`).is('contribution_id', null).ilike('project_name', motifExact(nom))) : [],
  ])
  const duNom = anciens.filter((d) => memeNom(d.project_name, nom))
  let siens = []
  if (duNom.length) {
    const projets = (await lire(base.from('contribution_uploads').select('id, project_name, category').ilike('project_name', motifExact(nom)).order('created_at').order('id')))
      .filter((p) => memeNom(p.project_name, nom))
    const porteurs = (d) => {
      const memeCategorie = projets.filter((p) => p.category === d.category)
      return memeCategorie.length ? memeCategorie : projets.slice(0, 1)
    }
    siens = duNom.map((d) => ({ ...d, porteurs: porteurs(d) }))
      .filter((d) => d.porteurs.some((p) => String(p.id) === String(id)))
      .map((d) => ({ ...d, partage: d.porteurs.length > 1 }))
  }
  return [...rattaches, ...siens]
    .map((d) => ({ id: d.id, title: d.title, pdf_url: d.pdf_url, partage: Boolean(d.partage) }))
    .sort((a, b) => String(a.title ?? '').localeCompare(String(b.title ?? ''), 'fr'))
}
