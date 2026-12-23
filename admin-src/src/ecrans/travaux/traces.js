import { shallowRef, watch } from 'vue'
import { entitesDe } from '@/lib/geo.js'
import { etatDuChantier } from './etat.js'

/* Les tracés des chantiers saisis dans l'administration, pour la carte de la
 * liste : chacun a son fichier GeoJSON dans le stockage (`geojson_url`), lu
 * une fois par adresse et par visite, six à la fois. Un fichier illisible
 * laisse simplement le chantier hors de la carte. */

const lus = new Map()
function lire(url) {
  if (!lus.has(url)) {
    lus.set(url, fetch(url).then((r) => (r.ok ? r.json() : null)).then(entitesDe).catch(() => []))
  }
  return lus.get(url)
}

/** Les géométries des chantiers par identifiant, complétées à mesure que les fichiers arrivent. */
export function useTraces(chantiers) {
  const traces = shallowRef(new Map())
  let tour = 0
  watch(chantiers, async (liste) => {
    const moi = ++tour
    const aLire = liste.filter((c) => c.geojson_url && !traces.value.has(c.id))
    for (let i = 0; i < aLire.length; i += 6) {
      const lot = aLire.slice(i, i + 6)
      const entites = await Promise.all(lot.map((c) => lire(c.geojson_url)))
      if (moi !== tour) return
      const suite = new Map(traces.value)
      lot.forEach((c, j) => suite.set(c.id, entites[j]))
      traces.value = suite
    }
  }, { immediate: true })
  return traces
}

/**
 * La collection que dessine la carte de la liste : une entité par morceau de
 * tracé, marquée de l'identifiant du chantier (`_id`) et de son avancement
 * (`_etat`), qui donnent sa couleur et relient la carte à la liste.
 */
export function collectionDe(chantiers, traces) {
  const features = []
  for (const c of chantiers) {
    const morceaux = c.geometrie ? [{ geometry: c.geometrie }] : traces?.get(c.id) || []
    for (const m of morceaux) {
      if (m.geometry) features.push({ type: 'Feature', geometry: m.geometry, properties: { _id: String(c.id), _etat: etatDuChantier(c).valeur } })
    }
  }
  return { type: 'FeatureCollection', features }
}
