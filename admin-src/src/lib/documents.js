/* Les documents de concertation d'un projet (table consultation_dossiers),
 * retrouvés de la même façon par l'administration et par la fiche publique.
 *
 * Un document porte l'identifiant de son projet (contribution_id) : il se
 * retrouve par lui, quel que soit le nom qu'il porte encore. Les plus anciens
 * n'ont que le nom de leur projet, parfois dans une autre casse, et ce nom
 * peut être aussi celui de projets d'autres espaces : chacun ne va qu'à un
 * seul d'entre eux, celui de sa catégorie s'il y en a un, le plus ancien
 * d'abord. Un homonyme, du même espace ou d'un autre, ne montre donc jamais
 * les documents d'un autre projet. */

const COLONNES = 'id, title, pdf_url'

// Un nom cherché tel quel par ilike : ses % et ses _ y restent des caractères
const motifExact = (nom) => nom.replace(/[\\%_]/g, '\\$&')
const memeNom = (a, b) => String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase()

/**
 * Les documents d'un projet, par titre : [{ id, title, pdf_url }].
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
    const projetDe = (d) => projets.find((p) => p.category === d.category) || projets[0]
    siens = duNom.filter((d) => String(projetDe(d)?.id) === String(id))
  }
  return [...rattaches, ...siens]
    .map((d) => ({ id: d.id, title: d.title, pdf_url: d.pdf_url }))
    .sort((a, b) => String(a.title ?? '').localeCompare(String(b.title ?? ''), 'fr'))
}
