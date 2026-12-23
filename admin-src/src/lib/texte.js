/**
 * Un texte comparable à un autre, pour chercher comme on tape : sans accents ni
 * majuscules, « œ » et « æ » en deux lettres, sans apostrophe (« l’arbresle »,
 * « l'arbresle » et « larbresle » se valent), et tout autre signe, le tiret
 * compris, lu comme une espace (« saint etienne » trouve Saint-Étienne).
 */
export const comparable = (texte) => String(texte ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
  .replace(/['‘’ʼ]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim()

/** « camille.durand@ville.fr » se lit « Camille Durand ». */
export function nomLisible(email) {
  return String(email || '').split('@')[0].replace(/\+.*/, '').split(/[._-]+/).filter(Boolean)
    .map((m) => m.charAt(0).toUpperCase() + m.slice(1)).join(' ')
}

/** Le nom d'un compte de l'équipe : « vous » (le compte `store.user`), son nom lisible, ou rien. */
export function nomDuCompte(id, store, equipe) {
  if (!id) return ''
  if (id === store.user?.id) return 'vous'
  return nomLisible(equipe?.get(id))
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

/**
 * « de » devant le nom d'une commune, à la française : du Mans, des Ulis, d’Annecy,
 * d’Hyères, de La Rochelle. Devant un h, la préposition s'élide pour deux communes sur
 * trois (428 sur 661 dans le code officiel géographique de l'Insee, 2025) : le h compte
 * comme une voyelle. Rend la préposition et le nom à part, pour qu'un écran puisse
 * colorer le nom seul ; `.join('')` les rassemble.
 */
export function deLaCommune(nom) {
  const texte = String(nom || '').trim()
  const article = /^(Le|Les) (.+)$/.exec(texte)
  if (article) return [article[1] === 'Le' ? 'du ' : 'des ', article[2]]
  return [/^[aeiouyh]/.test(comparable(texte)) ? 'd’' : 'de ', texte]
}
