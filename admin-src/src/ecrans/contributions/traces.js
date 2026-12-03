import { entitesDe } from '@/lib/geo.js'

/* Les tracés des projets, lus à leur adresse publique une fois par session :
 * la carte de la liste les relit à chaque page, la page d'un projet aussi. Un
 * tracé illisible rend une liste vide, la carte montre les autres. */
const lus = new Map()

/** Les entités GeoJSON du tracé rangé à cette adresse. */
export function lireTrace(adresse) {
  if (!adresse) return Promise.resolve([])
  if (!lus.has(adresse)) {
    lus.set(adresse, fetch(adresse)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`tracé illisible (${r.status})`))))
      .then(entitesDe)
      .catch((e) => { console.warn('[administration] tracé', adresse, e); lus.delete(adresse); return [] }))
  }
  return lus.get(adresse)
}

/** Un tracé enregistré à nouveau (modification d'un projet) : la prochaine lecture repart de la base. */
export function oublierTrace(adresse) {
  lus.delete(adresse)
}
