/** Un texte comparable à un autre : sans accents ni majuscules, pour chercher comme on tape. */
export const comparable = (texte) => String(texte ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Les initiales d'un compte tirées de son adresse : « prenom.nom@… » donne « PN ». */
export function initiales(email) {
  const nom = String(email || '?').split('@')[0].replace(/\+.*/, '')
  const morceaux = nom.split(/[._-]+/).filter(Boolean)
  return ((morceaux[0]?.[0] || '?') + (morceaux[1]?.[0] || '')).toUpperCase()
}
