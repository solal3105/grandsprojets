/* Le territoire de la maquette, tel que le moteur le décrit aujourd'hui
 * (GET /api/territories de l'assistant, lu le 2 décembre 2026). Dans
 * l'administration, ces données viendront de l'espace de la ville. */

export const territoire = {
  ville: 'grenoble',
  nom: 'Grenoble-Alpes-Métropole',
  communeCentre: 'Grenoble',
  centre: [5.7155, 45.1842],
  communes: 49,
  couches: {
    barometre_points_noirs: { libelle: 'Points à améliorer en priorité', court: 'Points à améliorer', source: 'Baromètre vélo FUB', nombre: 9769, periode: '2025', nature: 'temoignages' },
    barometre_ameliorations: { libelle: 'Améliorations constatées', court: 'Améliorations', source: 'Baromètre vélo FUB', nombre: 3741, periode: '2025', nature: 'temoignages' },
    barometre_stationnement: { libelle: 'Souhaits de stationnement vélo', court: 'Stationnement souhaité', source: 'Baromètre vélo FUB', nombre: 4911, periode: '2025', nature: 'temoignages' },
    accidents: { libelle: 'Accidents corporels 2020 à 2024', court: 'Accidents', source: 'Fichier national des accidents (BAAC)', nombre: 967, periode: '2020-2024', nature: 'reference' },
    amenagements: { libelle: 'Aménagements cyclables', court: 'Aménagements cyclables', source: 'OpenStreetMap', nombre: 4961, nature: 'reference' },
    compteurs: { libelle: 'Compteurs vélo', court: 'Compteurs', source: 'Données de la collectivité', nombre: 24, nature: 'reference' },
    etablissements_scolaires: { libelle: 'Écoles, collèges et lycées', court: 'Écoles, collèges et lycées', source: "Annuaire de l'éducation", nombre: 381, nature: 'reference' },
    projets: { libelle: 'Projets publiés sur Open Projets', court: 'Projets', source: 'Open Projets', nombre: 6, nature: 'reference' },
    travaux: { libelle: 'Travaux publiés sur Open Projets', court: 'Travaux', source: 'Open Projets', nombre: 5, nature: 'reference' },
    remontees: { libelle: 'Remontées terrain (extrait)', court: 'Remontées terrain', source: 'Remontées terrain de la collectivité', nombre: 703, nature: 'temoignages', importee: true },
    strava: { libelle: 'Flux Strava 2024', court: 'Flux Strava', source: 'Strava Metro', nombre: 181522, periode: '2024', nature: 'reference', importee: true },
    michelin_boulevards: { libelle: 'Michelin DDI, Grands Boulevards', court: 'Michelin DDI, Grands Boulevards', source: 'Michelin DDI', nombre: 52, nature: 'reference', importee: true },
    michelin_sappey: { libelle: 'Michelin DDI, Sappey', court: 'Michelin DDI, Sappey', source: 'Michelin DDI', nombre: 803, nature: 'reference', importee: true },
    schema_cyclable: { libelle: 'Schéma directeur des itinéraires cyclables (2023)', court: 'Schéma directeur cyclable', source: 'SMMAG', nombre: 825, periode: '2023', nature: 'reference', importee: true },
    arbres: { libelle: 'Arbres de voirie et des espaces ouverts', court: 'Arbres', source: 'Ville de Grenoble (données ouvertes)', nombre: 31660, nature: 'reference' },
    bruit: { libelle: 'Cartes de bruit des grands axes (2022)', court: 'Bruit', source: 'Cerema', nombre: 2640, periode: '2022', nature: 'reference' },
    transit_stops: { libelle: 'Arrêts de transport en commun', court: 'Arrêts', source: 'Horaires théoriques GTFS', nature: 'reference' },
    osm_poi: { libelle: 'Objets OpenStreetMap', court: 'Équipements', source: 'OpenStreetMap', nature: 'reference' },
  },
  // Les jeux nationaux que le moteur lit pour tout territoire (donnees de /api/territories)
  nationaux: [
    { libelle: 'Équipements et services', source: 'INSEE, base permanente des équipements', nombre: 18677 },
    { libelle: 'Entreprises', source: 'INSEE, Sirene', nombre: 111106 },
    { libelle: 'Ventes immobilières', source: 'DGFiP, DVF', nombre: 47440 },
    { libelle: 'Bornes de recharge', source: 'IRVE (data.gouv.fr)', nombre: 260 },
    { libelle: 'Aires de covoiturage', source: 'Base nationale des lieux de covoiturage', nombre: 115 },
    { libelle: 'Lieux accessibles', source: 'Acceslibre', nombre: 3264 },
    { libelle: 'Population, revenus et logement', source: 'INSEE, recensement et Filosofi', nombre: 201, unite: 'quartiers IRIS' },
  ],
}

/* Les thèmes de l'accueil et leurs questions, rédigés par le moteur pour ce
 * territoire (categories() de l'assistant, avec la gare, le cours Berriat et
 * l'Esplanade comme lieux connus). */
export const themes = [
  {
    cle: 'velo', titre: 'Cyclabilité', texte: 'Aménagements, stationnement, remarques et comptages des cyclistes.',
    questions: [
      "Combien de kilomètres d'aménagements cyclables compte Grenoble, et de quels types ?",
      'Que reprochent les cyclistes sur le cours Berriat ?',
      'Où les gens demandent-ils du stationnement vélo autour de la gare de Grenoble ?',
    ],
  },
  {
    cle: 'marche', titre: 'Marche et accessibilité', texte: 'Accès à pied aux écoles, aux soins et aux commerces.',
    questions: [
      "Combien d'habitants de Grenoble vivent à moins de 300 m d'une école élémentaire ?",
      'Quels carrefours de Grenoble cumulent le plus d’accidents de piétons ?',
      "Combien de commerces à moins de 300 m de l'Esplanade ?",
    ],
  },
  {
    cle: 'tc', titre: 'Transports en commun', texte: 'Desserte des quartiers, lignes et fréquences.',
    questions: [
      'Quels quartiers de Grenoble sont les moins bien desservis par les transports en commun le matin ?',
      'Quelles lignes passent près de la gare de Grenoble, et à quelle fréquence le matin ?',
    ],
  },
  {
    cle: 'securite', titre: 'Sécurité routière', texte: 'Accidents corporels de 2020 à 2024 : où, quelle gravité, quelles victimes.',
    questions: [
      'Les accidents graves baissent-ils à Grenoble depuis 2020 ?',
      "Quelles écoles de Grenoble ont le plus d'accidents à moins de 150 m ?",
      'Quelles rues de Grenoble concentrent les accidents impliquant un vélo ?',
    ],
  },
  {
    cle: 'habitants', titre: 'Habitants et logement', texte: 'Population, revenus, logement social et prix.',
    questions: [
      'Quels quartiers de Grenoble ont la plus forte part de ménages sans voiture ?',
      'Quel est le prix médian des appartements à Grenoble depuis 2021 ?',
    ],
  },
  {
    cle: 'energie', titre: 'Énergie et circulation', texte: 'Bornes de recharge et zone à faibles émissions.',
    questions: [
      'Dans quelles communes du territoire trouve-t-on une borne de recharge publique ?',
      'Une zone à faibles émissions s’applique-t-elle à Grenoble, et pour quels véhicules ?',
    ],
  },
]
