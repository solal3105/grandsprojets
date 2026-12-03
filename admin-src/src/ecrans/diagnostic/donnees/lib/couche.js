/**
 * Les données de l'espace telles que l'onglet Données les montre et les
 * enregistre : ce qu'on dit d'une couche, le réglage proposé pour un fichier
 * déposé, et la couche qu'on en tire (diagnostic_layers + son GeoJSON).
 * Fonctions pures.
 */

// Le moteur garde au plus douze champs par couche (netlify/lib/administration.mjs du moteur).
export const CHAMPS_MAX = 12
export const AGREGATS = [{ valeur: 'sum', libelle: 'Total' }, { valeur: 'mean', libelle: 'Moyenne' }]

/** Ce qu'une couche apporte : des témoignages lus un à un, ou des mesures dont l'assistant calcule les chiffres. */
export const natureDeCouche = (row) => (row?.popup?.kind === 'reference' ? 'reference' : 'temoignages')

/** D'où vient une couche de l'espace, en quelques mots. */
export function provenance(row, formatDate) {
  const source = row?.popup?.source
  if (source === 'waze') return 'Flux Waze for Cities, lu à chaque question'
  const date = row?.created_at ? formatDate(row.created_at) : ''
  if (source === 'strava') return date ? `Export Strava Metro déposé le ${date}` : 'Export Strava Metro'
  return date ? `Fichier déposé le ${date}` : 'Fichier déposé'
}

/** La phrase sous le nom d'une couche de l'espace : sa nature et sa provenance, ou pourquoi l'assistant ne la lit pas. */
export function descriptionCouche(row, formatDate) {
  if (row.enabled === false) return 'Éteinte : l\'assistant ne la lit pas.'
  if (!row.lue) return 'L\'assistant ne sait pas lire cette source. Déposez le fichier lui-même pour qu\'il la lise.'
  return `${natureDeCouche(row) === 'reference' ? 'Mesures' : 'Témoignages'}, ${provenance(row, formatDate).replace(/^./, (c) => c.toLowerCase())}.`
}

const TITRES = /^(titre|title|nom|name|libelle|label|objet|categor|type|theme)/i

/**
 * Le réglage proposé pour un fichier lu (lireDepot) : celui d'un export
 * reconnu, sinon tous ses champs (douze au plus), un champ de titre deviné et
 * aucune mesure.
 */
export function reglageInitial(lecture) {
  const r = lecture.recette?.couche
  if (r) {
    const champs = r.champs.filter((c) => lecture.champs.includes(c))
    return { nom: lecture.nom, nature: r.nature, titre: r.titre, champs, mesures: r.mesures.filter((m) => lecture.champs.includes(m.field)).map((m) => ({ ...m })), description: r.description }
  }
  return {
    nom: lecture.nom,
    nature: lecture.nature,
    titre: lecture.champs.find((c) => TITRES.test(c) && !lecture.nombres.includes(c)) || '',
    champs: lecture.champs.slice(0, CHAMPS_MAX),
    mesures: [],
    description: '',
  }
}

/**
 * La couche à enregistrer et le GeoJSON à déposer : chaque objet ne garde que
 * les champs choisis (et ceux du titre et des mesures). `ref` est l'adresse du
 * fichier déposé, connue après l'envoi.
 */
export function coucheDuReglage(lecture, reglage) {
  const mesures = reglage.nature === 'reference' ? reglage.mesures.filter((m) => m.field && AGREGATS.some((a) => a.valeur === m.agg)) : []
  const gardes = new Set([...reglage.champs, reglage.titre, ...mesures.map((m) => m.field)].filter(Boolean))
  const geojson = {
    type: 'FeatureCollection',
    features: lecture.features.map((f) => ({ type: 'Feature', geometry: f.geometry, properties: Object.fromEntries(Object.entries(f.properties || {}).filter(([k]) => gardes.has(k))) })),
  }
  const recette = lecture.recette
  return {
    geojson,
    couche: (ref) => ({
      label: reglage.nom.trim(),
      group_label: recette?.couche.groupe || '',
      source_type: 'storage',
      source_ref: ref,
      ai_context: reglage.description.trim(),
      popup: { kind: reglage.nature, title_field: reglage.titre, fields: reglage.champs.slice(0, CHAMPS_MAX), metrics: mesures, ...(recette ? { source: recette.source } : {}) },
    }),
  }
}
