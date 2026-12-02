/* Comment chaque réponse se dessine sur la carte. Dans l'assistant, le metteur
 * en carte (compose.mjs) choisit les couches au premier plan d'après la
 * question et la réponse ; la maquette reprend ses choix pour ces trois
 * réponses, et la page garde les mêmes règles de lisibilité. */

export const VIOLET = '#7546CC'
// L'encre des objets neutres (traversées) : presque noire en clair, presque blanche en sombre.
export const ENCRE = 'encre'

// Couleurs des couches, reprises de l'assistant (chat.js COLORS), et des gravités d'accident.
export const COULEURS = {
  accidents: '#e07a00',
  barometre_points_noirs: '#d1495b',
  barometre_ameliorations: '#2a9d5c',
  barometre_stationnement: '#b45309',
  amenagements: '#2a9d5c',
  remontees: '#0b7fa8',
  compteurs: '#1d3557',
  etablissements_scolaires: VIOLET,
  arbres: '#2f855a',
  osm_poi: '#0f766e',
  transit_stops: '#2563eb',
  projets: '#14ae5c',
  travaux: '#f59e0b',
}
export const GRAVITE = { 'Tué': '#7f1d1d', 'Blessé hospitalisé': '#dc4a1d', 'Blessé léger': '#f2a93b', 'Indemne': '#a3a3a3' }

/**
 * Pour chaque réponse : les zones dessinées (les principales en plein, les
 * autres en pointillé), celle qui cadre la carte, celle qui donne son titre, et
 * les couches au premier plan (avec leur libellé de légende et, au besoin, un
 * filtre).
 */
export const COMPOSITIONS = {
  'B.1': {
    // La réunion des abords (z14) arrive du moteur avec un contour faux (défaut
    // relevé le 2 décembre) : la carte dessine les dix cercles qui la forment.
    zones: ['z3', 'z4', 'z5', 'z6', 'z7', 'z8', 'z9', 'z10', 'z11', 'z12', 'z13'],
    principales: ['z4', 'z5', 'z6', 'z7', 'z8', 'z9', 'z10', 'z11', 'z12', 'z13'],
    cadre: 'z3',
    titre: 'z14',
    premierPlan: [
      { couche: 'accidents', legende: 'Accidents à moins de 150 m, toutes heures', par: 'gravite' },
      { couche: 'osm_poi', index: 1, legende: 'Traversées avec feux', couleur: ENCRE, forme: 'carre' },
      { couche: 'etablissements_scolaires', legende: 'Écoles, collèges et lycées', couleur: VIOLET },
    ],
    fond: ['named'],
  },
  'D.1': {
    zones: ['z1'],
    principales: ['z1'],
    cadre: 'z1',
    titre: 'z1',
    trajet: true,
    premierPlan: [
      { couche: 'arbres', index: 0, legende: 'Arbres à moins de 15 m du trajet', couleur: '#2f855a', petit: true },
      { couche: 'osm_poi', index: 0, legende: 'Traversées piétonnes', couleur: ENCRE, forme: 'carre' },
      { couche: 'accidents', legende: 'Accidents de piétons à moins de 200 m', par: 'gravite', filtre: (p) => p.pieton === 'oui', rayon: 200 },
    ],
    fond: ['named'],
  },
  'A.1': {
    zones: ['z1'],
    principales: ['z1'],
    cadre: 'z1',
    titre: 'z1',
    trajet: true,
    premierPlan: [
      { couche: 'osm_poi', index: 0, legende: 'Stationnement vélo', couleur: '#0f766e', taille: 'capacity' },
      { couche: 'barometre_stationnement', index: 0, legende: 'Stationnement demandé par les cyclistes', couleur: '#b45309' },
      { couche: 'accidents', index: 0, legende: 'Accident impliquant un vélo', par: 'gravite' },
    ],
    fond: ['named'],
  },
}
