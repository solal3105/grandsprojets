/* Les chantiers d'un espace. Deux sources, comme sur la carte actuelle : le
 * flux open data que la collectivité a branché (city_modules.config.url), ou
 * les chantiers saisis dans l'administration (fonction travaux-geojson).
 * Les deux ramènent des entités aux mêmes propriétés, lues ci-dessous. */
import { aujourdhuiAParis, jourCalendaire } from '@admin/dates.js'
import { emprise } from '@admin/geo.js'
import { iconeDonnee } from '@admin/presentation.js'
import { lienSur } from '@admin/securite.js'
import { unefois } from './memoire.js'

const JOUR = 86400000
// Un chantier sans icône réglée prend celle des travaux, partout (liste, détail, repère)
const ICONE_CHANTIER = 'fa-solid fa-person-digging'

/* Les dates d'un chantier sont des jours du calendrier (de Paris, `jourCalendaire`), comptés ici
 * en jours depuis le 1er janvier 1970 : la mesure de la liste, de la frise et du filtre de la
 * carte. Son premier et son dernier jour comptent en entier. */
const numero = (date) => {
  const jour = jourCalendaire(date)
  return jour ? Date.parse(jour) / JOUR : null
}
/** Aujourd'hui à Paris, en jours depuis 1970. */
export const jourDAujourdhui = () => numero(aujourdhuiAParis())
/** Le jour écrit (« 2026-12-23 ») d'un jour compté depuis 1970 : ce que lisent dateCourte et dateLongue. */
export const jourEcrit = (n) => new Date(n * JOUR).toISOString().slice(0, 10)

const texte = (...valeurs) => valeurs.map((v) => String(v ?? '').trim()).find(Boolean) || ''

/** Les mesures de police (« Circulation alternée, Stationnement interdit ») en liste. */
const mesures = (v) => String(v || '').split(',').map((m) => m.trim()).filter(Boolean)

/* Un chantier, quelle que soit sa source. La « famille » regroupe les natures
 * voisines (le flux de Lyon en compte 138 en 46 familles) : c'est elle que
 * filtre la liste. Les dates manquantes deviennent des bornes ouvertes. */
function chantier(f, index) {
  const p = f.properties || {}
  const nature = texte(p.nature_travaux, p.nature, p.nature_chantier)
  return {
    id: index,
    // L'identifiant de la source quand elle en a un : l'adresse d'un chantier se partage
    cle: String(p.chantier_id ?? p.gid ?? p.id ?? index),
    icone: iconeDonnee(p.icon, ICONE_CHANTIER),
    nom: texte(p.project_name, p.name, nature, 'Chantier'),
    nature,
    famille: texte(p.nature_chantier, p.nature_travaux, p.nature),
    etat: texte(p.etat),
    debut: numero(p.date_debut),
    fin: numero(p.date_fin),
    adresse: texte(p.adresse, p.localisation),
    commune: texte(p.commune),
    intervenant: texte(p.intervenant),
    mesures: mesures(p.mesures_police),
    description: texte(p.description),
    contact: lienSur(p.contact_url),
    majLe: jourCalendaire(p.last_update) || null,
  }
}

async function lireSource(ville, config) {
  const adresse = config?.source_type === 'url' && config.url
    ? config.url
    : `/.netlify/functions/travaux-geojson?ville=${encodeURIComponent(ville)}`
  const r = await fetch(adresse)
  if (!r.ok) throw new Error(`chantiers ${r.status}`)
  const geojson = await r.json()
  return Array.isArray(geojson?.features) ? geojson.features.filter((f) => f?.geometry) : []
}

/** Les chantiers de la ville : leur liste, et la collection que dessine la carte. */
export function lireChantiers(ville, config) {
  return unefois(`chantiers:${ville}`, async () => {
    const entites = await lireSource(ville, config)
    // L'emprise de chacun : la liste suit la zone que montre la carte
    const chantiers = entites.map((f, i) => ({ ...chantier(f, i), emprise: emprise([f]) }))
    const geojson = {
      type: 'FeatureCollection',
      features: entites.map((f, i) => ({
        type: 'Feature',
        id: i,
        geometry: f.geometry,
        // La carte filtre par date sans relire la liste : ses bornes, en jours
        properties: {
          d: chantiers[i].debut ?? -1e9,
          f: chantiers[i].fin ?? 1e9,
          i: chantiers[i].icone,
        },
      })),
    }
    return { chantiers, geojson }
  })
}

/** Un chantier est-il ouvert ce jour-là (en jours depuis 1970), de son premier jour au soir du dernier ? */
export const ouvertLe = (c, jour) => (c.debut == null || c.debut <= jour) && (c.fin == null || c.fin >= jour)

/** La part de ses jours déjà passée, de 0 (son premier jour) à 1 (le dernier) ; null sans ses deux dates ou sur un seul jour. */
export function avancement(c, jour = jourDAujourdhui()) {
  if (c.debut == null || c.fin == null || c.fin <= c.debut) return null
  return Math.min(1, Math.max(0, (jour - c.debut) / (c.fin - c.debut)))
}

export { JOUR }
