import { FILES } from './referentiel.js'

/* Ce que la page tire de l'aperçu de tous les signalements de l'espace
 * (getParticiperApercu : sans texte ni photo) : la file de chacun, ce que
 * chaque file contient, depuis quand le plus ancien attend, les arrivées mois
 * par mois et la part de chaque catégorie. Des calculs purs, sans réseau. */

const JOUR = 86400000

/** La file (hors « Tous ») où se range un statut. */
export const fileDe = (statut) => FILES.find((f) => f.statuts?.includes(statut))?.valeur || null

/** Les signalements qu'une file et des catégories retiennent (mêmes règles que la base). */
export function filtrer(apercu, { file = 'tous', categories = [] } = {}) {
  const statuts = FILES.find((f) => f.valeur === file)?.statuts
  return apercu.filter((s) => (!statuts || statuts.includes(s.statut_key)) && (!categories.length || categories.includes(s.category_key)))
}

/** Le nombre de jours écoulés depuis une date. */
export const joursDepuis = (date, maintenant = Date.now()) => Math.max(0, Math.floor((maintenant - new Date(date).getTime()) / JOUR))

/** Une durée en jours dite en mots : « 3 jours », « 5 semaines », « 4 mois ». */
export function duree(jours) {
  if (jours < 1) return 'moins d\'un jour'
  if (jours < 14) return jours === 1 ? '1 jour' : `${jours} jours`
  if (jours < 60) return `${Math.round(jours / 7)} semaines`
  if (jours < 730) return `${Math.round(jours / 30.4)} mois`
  return `${Math.round(jours / 365)} ans`
}

/**
 * Les chiffres de la page :
 * - `parFile` : le nombre de chaque file ;
 * - `plusAncien` : les jours d'attente du plus ancien signalement à traiter ;
 * - `enRetard` : les signalements à traiter depuis plus de `alerte` jours ;
 * - `resolus` : les signalements clos comme résolus ;
 * - `delaiMedian` : en jours, de l'arrivée à la clôture, sur les signalements clos ;
 * - `parCategorie` : le nombre de chaque catégorie (clé → nombre) ;
 * - `mois` : les arrivées des douze derniers mois, du plus ancien au plus récent.
 */
export function chiffres(apercu, { alerte = 7, maintenant = Date.now() } = {}) {
  const parFile = Object.fromEntries(FILES.map((f) => [f.valeur, 0]))
  const parCategorie = {}
  const attentes = []
  const delais = []
  let resolus = 0
  for (const s of apercu) {
    parFile.tous++
    const file = fileDe(s.statut_key)
    if (file) parFile[file]++
    parCategorie[s.category_key] = (parCategorie[s.category_key] || 0) + 1
    if (file === 'a-traiter') attentes.push(joursDepuis(s.created_at, maintenant))
    if (s.statut_key === 'resolu') resolus++
    if (file === 'clos' && s.closed_at) delais.push((new Date(s.closed_at) - new Date(s.created_at)) / JOUR)
  }
  delais.sort((a, b) => a - b)
  return {
    parFile,
    parCategorie,
    plusAncien: attentes.length ? Math.max(...attentes) : null,
    enRetard: attentes.filter((j) => j > alerte).length,
    resolus,
    delaiMedian: delais.length ? Math.round(delais[Math.floor(delais.length / 2)]) : null,
    mois: arriveesParMois(apercu, maintenant),
  }
}

/** Les arrivées des douze derniers mois : `{ cle: '2026-07', libelle: 'juil.', nombre }`. */
export function arriveesParMois(apercu, maintenant = Date.now()) {
  const fin = new Date(maintenant)
  const mois = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(fin.getFullYear(), fin.getMonth() - 11 + i, 1)
    return {
      cle: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      libelle: d.toLocaleDateString('fr-FR', { month: 'short' }),
      annee: d.getFullYear(),
      nombre: 0,
    }
  })
  const index = Object.fromEntries(mois.map((m, i) => [m.cle, i]))
  for (const s of apercu) {
    const i = index[String(s.created_at).slice(0, 7)]
    if (i != null) mois[i].nombre++
  }
  return mois
}
