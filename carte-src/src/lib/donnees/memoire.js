/* Une lecture faite une fois par visite : les appels suivants reçoivent la
 * même promesse. Une lecture en échec est oubliée, la suivante retente. */
const memoire = new Map()

export function unefois(cle, lecture) {
  if (!memoire.has(cle)) {
    const promesse = lecture()
    promesse.catch(() => memoire.delete(cle))
    memoire.set(cle, promesse)
  }
  return memoire.get(cle)
}

/** Le résultat d'une requête Supabase, ou l'erreur levée. */
export async function lire(requete) {
  const { data, error } = await requete
  if (error) throw error
  return data || []
}
