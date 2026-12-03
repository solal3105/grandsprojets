/**
 * Les exports que l'on reconnaît à leurs colonnes, et ce qu'on en fait
 * d'office : le tableau à rattacher, l'année à retenir, les colonnes utiles,
 * la nature de la couche, ses chiffres et sa description pour l'assistant.
 * Le catalogue est technique et n'est propre à aucun client : ajouter un
 * format, c'est ajouter une entrée.
 */
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '')

export const RECETTES = [
  {
    id: 'strava-metro',
    // Lu dans une phrase : « Nous avons reconnu un export Strava Metro par tronçon. »
    nom: 'Strava Metro par tronçon',
    source: 'strava',
    champsCarte: ['edgeUID'],
    colonnesTableau: ['edge_uid', 'year', 'total_trip_count'],
    jointure: { cleCarte: 'edgeUID', cleTableau: 'edge_uid', filtre: 'year', colonnes: ['total_trip_count', 'forward_trip_count', 'reverse_trip_count', 'forward_commute_trip_count', 'reverse_commute_trip_count', 'ebike_ride_count'] },
    couche: {
      nom: (annee) => `Flux Strava ${annee}`.trim(),
      groupe: 'Mobilité',
      nature: 'reference',
      titre: '',
      champs: ['total_trip_count', 'forward_trip_count', 'reverse_trip_count', 'ebike_ride_count'],
      mesures: [{ field: 'total_trip_count', agg: 'sum' }, { field: 'ebike_ride_count', agg: 'sum' }],
      description: 'Passages par tronçon de rue sur une année, comptés par Strava Metro à partir des déplacements enregistrés par les utilisateurs de l\'application (échantillon de pratiquants, pas un comptage exhaustif)',
    },
  },
]

/** La recette dont toute la signature est présente, à la casse et aux séparateurs près. */
export function recetteDe(champsCarte, entetesTableau) {
  const g = new Set(champsCarte.map(norm)), t = new Set(entetesTableau.map(norm))
  return RECETTES.find((r) => r.champsCarte.every((c) => g.has(norm(c))) && r.colonnesTableau.every((c) => t.has(norm(c)))) || null
}

/** Le nom réel d'une colonne, à la casse et aux séparateurs près. */
export const colonne = (noms, voulu) => noms.find((h) => norm(h) === norm(voulu)) || ''
