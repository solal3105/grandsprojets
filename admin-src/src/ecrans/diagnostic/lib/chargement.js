/**
 * Le chargement du territoire par le moteur, vu par la page. À l'ouverture,
 * la page demande au moteur de charger le territoire (préchauffage) ; le moteur
 * annonce chaque étape (téléchargement, chaque couche, voies, calculs, outils,
 * puis « pret ») par des événements `chargement`. On en tire l'étape en cours,
 * la part lue de chaque étape et l'avancement global, pour faire apparaître les
 * données sur la carte d'accueil au rythme de leur lecture.
 *
 * Une étape dont la fin n'est pas encore annoncée est supposée durer ce
 * qu'elle a duré au chargement précédent (prevu), sinon une durée estimée
 * d'après son nombre d'objets. Fonctions pures, sans Vue ni carte.
 */
import { nombre, pluriel } from '@/lib/nombres.js'

/** L'état d'un chargement, avant toute nouvelle du moteur. */
export const nouveauChargement = (ville, nom) => ({ ville, nom, phase: 'attente', debut: Date.now(), t0: null, plan: null, prevu: null, max: {}, duree: null, deja: false })

const cleEtape = (e) => (e.etape === 'couche' ? `couche:${e.cle}` : e.etape)

/** Range un événement du moteur. Rend vrai quand le chargement est fini (prêt ou en échec). */
export function recevoir(et, e) {
  if (e.type !== 'chargement') return false
  if (e.ms != null) et.t0 = Math.min(et.t0 ?? Infinity, Date.now() - e.ms)
  if (e.etape === 'debut') {
    et.phase = 'charge'
    et.prevu = e.prevu?.etapes || null
    et.plan = [{ k: 'telechargement' }, { k: 'territoire' }, ...(e.couches || []).map((c) => ({ k: `couche:${c.cle}`, cle: c.cle, nom: c.nom })), { k: 'voies' }, { k: 'calculs' }, { k: 'outils' }]
    return false
  }
  if (e.etape === 'pret') {
    et.phase = 'pret'
    et.deja = Boolean(e.deja)
    et.duree = e.total_ms ?? (et.t0 != null ? Date.now() - et.t0 : null)
    return true
  }
  if (e.etape === 'echec') {
    et.phase = 'echec'
    return true
  }
  if (!et.plan) return false
  let s = et.plan.find((x) => x.k === cleEtape(e))
  if (!s) { s = { k: cleEtape(e), cle: e.cle, nom: e.nom }; et.plan.splice(et.plan.length - 1, 0, s) }
  if (e.etat === 'debut') s.debut = e.ms ?? 0
  if (e.etat === 'fin') { s.fin = e.ms ?? 0; s.debut ??= s.fin; if (e.n != null) s.n = e.n }
  // Une étape qui commence ou finit : celles d'avant sont passées (un téléchargement jamais commencé est retiré).
  const i = et.plan.indexOf(s)
  for (const x of et.plan.slice(0, i)) if (x.fin == null) { if (x.k === 'telechargement' && x.debut == null) x.saute = true; else x.fin = s.debut }
  et.plan = et.plan.filter((x) => !x.saute)
  return false
}

/** Le nombre d'objets d'une étape : annoncé par le moteur, sinon celui de l'aperçu ou de la description du territoire. */
export const objetsDe = (s, apercu, layers) => s.n ?? apercu?.couches[s.cle]?.n ?? layers?.[s.cle]?.count ?? null

function dureeAttendue(et, s, apercu, layers) {
  const p = et.prevu?.[s.k]
  if (p > 0) return p
  if (s.cle) return 150 + (objetsDe(s, apercu, layers) ?? 1000) * 0.035
  if (s.k === 'voies') return 400 + (apercu?.voies?.n ?? 8000) * 0.3
  return { telechargement: 3000, territoire: 500, calculs: 2500, outils: 1500 }[s.k] || 1000
}

/**
 * L'avancement à l'instant `maintenant` : la part lue de chaque étape (0 à 1,
 * jamais en recul), l'étape en cours, l'avancement global, le temps écoulé et
 * la durée totale attendue (en ms).
 */
export function avancement(et, { apercu = null, layers = null, maintenant = Date.now() } = {}) {
  const parts = {}
  if (et.phase !== 'charge' || !et.plan || et.t0 == null) {
    const fini = et.phase === 'pret' || et.phase === 'echec'
    for (const s of et.plan || []) parts[s.k] = fini ? 1 : 0
    return { parts, global: fini ? 1 : Math.min(0.04, (maintenant - et.debut) / 60000), courant: null, ecoule: maintenant - et.debut, total: null }
  }
  const ici = maintenant - et.t0
  let t = 0, courant = null, fait = 0, total = 0
  et.plan.forEach((s, i) => {
    const d = dureeAttendue(et, s, apercu, layers), dernier = i === et.plan.length - 1
    total += d
    let f
    if (s.fin != null) { f = 1; t = s.fin }
    else {
      const debut = s.debut ?? t, ecoule = ici - debut
      if (ecoule <= 0) f = 0
      else if (ecoule < d || dernier) { f = Math.min(0.97, ecoule / d); courant ||= s }
      else { f = 1; t = debut + d }
      if (f < 1) t = Infinity
    }
    f = Math.max(f, et.max[s.k] || 0)
    et.max[s.k] = f
    parts[s.k] = f
    fait += f * d
  })
  courant ||= et.plan.find((s) => parts[s.k] < 1) || et.plan.at(-1)
  return { parts, global: total ? Math.min(0.99, fait / total) : 0, courant, ecoule: ici, total }
}

/** La phrase de l'étape en cours, à la première personne comme les étapes d'une réponse. */
export function texteChargement(et, av, { apercu = null, layers = null } = {}) {
  const s = av?.courant
  if (!s) return 'Je démarre l\'assistant'
  if (s.k === 'telechargement') return `Je télécharge les données de ${et.nom}`
  if (s.k === 'territoire') return `Je situe les communes de ${et.nom}`
  if (s.cle) {
    const n = objetsDe(s, apercu, layers)
    return `Je lis « ${layers?.[s.cle]?.short || s.nom || s.cle} »${n ? `, ${pluriel(n, 'objet', 'objets')}` : ''}`
  }
  if (s.k === 'voies') return 'Je lis les voies d\'OpenStreetMap'
  if (s.k === 'calculs') return 'Je prépare les itinéraires et les lieux connus'
  if (s.k === 'outils') return 'Je prépare les outils d\'analyse'
  return `Je charge les données de ${et.nom}`
}

/** Le bilan d'un chargement fini : « 49 communes, 20 925 voies et 213 000 données lues en 21 s. » */
export function bilanChargement(et, { communes = 0, apercu = null, layers = null } = {}) {
  const couches = (et.plan || []).filter((s) => s.cle)
  const objets = couches.reduce((a, s) => a + (objetsDe(s, apercu, layers) || 0), 0)
  const voies = et.plan?.find((s) => s.k === 'voies')?.n
  const parts = [communes > 1 ? `${nombre(communes)} communes` : '', voies ? `${nombre(voies)} voies` : '', objets ? `${nombre(objets)} données` : ''].filter(Boolean)
  const duree = et.duree ? ` en ${nombre(Math.max(1, Math.round(et.duree / 1000)))} s` : ''
  if (!parts.length) return ''
  return `${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} et ${parts.at(-1)}` : parts[0]} lues${duree}.`
}

/** « 12 s » */
export const duree = (ms) => `${nombre(Math.max(0, Math.floor(ms / 1000)))} s`
