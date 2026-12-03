/** Un texte comparable à un autre : sans accents ni majuscules, pour chercher comme on tape. */
export const comparable = (texte) => String(texte ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** « camille.durand@ville.fr » se lit « Camille Durand ». */
export function nomLisible(email) {
  return String(email || '').split('@')[0].replace(/\+.*/, '').split(/[._-]+/).filter(Boolean)
    .map((m) => m.charAt(0).toUpperCase() + m.slice(1)).join(' ')
}

/** Les initiales d'un compte tirées de son adresse : « prenom.nom@… » donne « PN ». */
export function initiales(email) {
  const nom = String(email || '?').split('@')[0].replace(/\+.*/, '')
  const morceaux = nom.split(/[._-]+/).filter(Boolean)
  return ((morceaux[0]?.[0] || '?') + (morceaux[1]?.[0] || '')).toUpperCase()
}

/** Les initiales d'un nom d'espace : « Ville exemple » donne « VE », « Besançon » donne « BE ». */
export function initialesNom(nom) {
  const mots = String(nom || '?').split(/[\s'’-]+/).filter((m) => /^\p{L}/u.test(m) && m.length > 2)
  if (mots.length > 1) return (mots[0][0] + mots[1][0]).toUpperCase()
  return (mots[0] || String(nom || '?')).slice(0, 2).toUpperCase()
}
