/* Les données fictives de la maquette : une commune inventée, des projets,
 * des chantiers et des signalements plausibles. Aucune n'est réelle. */
// Copies allégées des photos du site (home-src/src/assets/ressources), servies à part
// pour ne pas gonfler le paquet de la maquette.
const photo = (nom) => `/admin/apercu/photos/${nom}.webp`
const mairie = photo('mairie-et-arret-de-bus')
const bourg = photo('bourg-et-ses-toits')
const maisons = photo('maisons-de-pierre')
const ruelle = photo('ruelle-de-village')
const coteau = photo('village-a-flanc-de-coteau')
const ciel = photo('commune-vue-du-ciel')

export const VILLE = 'Ville exemple'
export const photos = { mairie, bourg, maisons, ruelle, coteau, ciel }

export const categories = [
  { nom: 'Mobilité', couleur: '#1B5FA8' },
  { nom: 'Équipements', couleur: '#B45309' },
  { nom: 'Espaces verts', couleur: '#0B7A4A' },
  { nom: 'Urbanisme', couleur: '#7546CC' },
]

export const projets = [
  { id: 1, nom: 'Réaménagement de la place de la Mairie', categorie: 'Urbanisme', auteur: 'Service urbanisme', quand: 'il y a 2 heures', statut: 'attente', photo: mairie },
  { id: 2, nom: 'Végétalisation de la ruelle du Moulin', categorie: 'Espaces verts', auteur: 'Camille Durand', quand: 'hier', statut: 'attente', photo: ruelle },
  { id: 3, nom: 'Réhabilitation des maisons de la rue des Remparts', categorie: 'Urbanisme', auteur: 'Service habitat', quand: 'il y a 3 jours', statut: 'attente', photo: maisons },
  { id: 4, nom: 'Parc des Coteaux : plantation de 120 arbres', categorie: 'Espaces verts', auteur: 'Julien Martin', quand: 'il y a 1 semaine', statut: 'publie', photo: coteau },
  { id: 5, nom: 'Nouveau quartier des Tanneries', categorie: 'Urbanisme', auteur: 'Service urbanisme', quand: 'il y a 2 semaines', statut: 'publie', photo: ciel },
  { id: 6, nom: 'Toitures de la halle du marché', categorie: 'Équipements', auteur: 'Service bâtiments', quand: 'il y a 3 semaines', statut: 'publie', photo: bourg },
]

export const chantiers = [
  { id: 1, nom: 'Réfection de la chaussée, rue Victor-Hugo', lieu: 'Rue Victor-Hugo, du n° 2 au n° 48', debut: 6, fin: 19, etat: 'cours', gene: 'circulation alternée' },
  { id: 2, nom: 'Raccordement au réseau de chaleur', lieu: 'Avenue du Stade', debut: 1, fin: 24, etat: 'cours', gene: 'stationnement interdit' },
  { id: 3, nom: 'Remplacement des conduites d’eau', lieu: 'Place de la Mairie', debut: 9, fin: 14, etat: 'cours', gene: 'rue barrée' },
  { id: 4, nom: 'Plantations du parc des Coteaux', lieu: 'Parc des Coteaux', debut: 16, fin: 28, etat: 'venir', gene: 'aucune gêne' },
  { id: 5, nom: 'Éclairage public à LED', lieu: 'Quartier des Tanneries', debut: 20, fin: 30, etat: 'venir', gene: 'trottoir réduit' },
  { id: 6, nom: 'Marquage du carrefour du Lycée', lieu: 'Carrefour du Lycée', debut: 3, fin: 8, etat: 'fini', gene: 'aucune gêne' },
]

// Une photo seulement quand l'habitant en a joint une qui montre bien la chose signalée.
export const signalements = [
  { id: 1, titre: 'La végétation déborde dans la ruelle', categorie: 'Espaces verts', lieu: 'Ruelle du Moulin', quand: '09:42', statut: 'nouveau', photo: ruelle, texte: 'Le lierre et les arbustes ont gagné la moitié de la ruelle. On passe difficilement avec une poussette, et plus du tout avec un fauteuil.', auteur: 'Une habitante' },
  { id: 2, titre: 'Lampadaire éteint depuis une semaine', categorie: 'Éclairage', lieu: 'Allée des Tilleuls', quand: '08:15', statut: 'nouveau', photo: null, texte: 'Le lampadaire à l’angle de l’allée ne s’allume plus le soir.', auteur: 'Un habitant' },
  { id: 3, titre: 'Dépôt sauvage près du parc', categorie: 'Propreté', lieu: 'Parc des Coteaux', quand: 'hier', statut: 'cours', photo: null, texte: 'Des encombrants ont été déposés à l’entrée nord du parc.', auteur: 'Un habitant' },
  { id: 4, titre: 'Pas de banc à l’arrêt de bus de la mairie', categorie: 'Mobilier', lieu: 'Place de la Mairie', quand: 'lundi', statut: 'cours', photo: mairie, texte: 'L’arrêt devant la mairie n’a ni banc ni appui. Les personnes âgées attendent debout.', auteur: 'Une habitante' },
  { id: 5, titre: 'Marquage effacé au passage piéton', categorie: 'Voirie', lieu: 'Carrefour du Lycée', quand: '28 nov.', statut: 'resolu', photo: null, texte: 'Les bandes du passage piéton ne se voient presque plus.', auteur: 'Un habitant' },
]

export const comptes = [
  { id: 'u1', email: 'camille.durand@ville-exemple.fr', role: 'admin', ville: ['ville-exemple'], created_at: '2026-03-14T09:00:00Z', last_sign_in_at: '2026-12-01T08:00:00Z' },
  { id: 'u2', email: 'julien.martin@ville-exemple.fr', role: 'admin', ville: ['ville-exemple'], created_at: '2026-05-02T09:00:00Z', last_sign_in_at: '2026-11-28T08:00:00Z' },
  { id: 'u3', email: 'service.voirie@ville-exemple.fr', role: 'invited', ville: ['ville-exemple'], created_at: '2026-09-21T09:00:00Z', last_sign_in_at: '2026-11-30T08:00:00Z' },
  { id: 'u4', email: 'agent.urbanisme@ville-exemple.fr', role: 'invited', ville: ['ville-exemple'], created_at: '2026-11-17T09:00:00Z', last_sign_in_at: null },
  { id: 'u5', email: 'communication@agglo-exemple.fr', role: 'invited', ville: ['ville-exemple', 'agglo-exemple'], created_at: '2026-10-08T09:00:00Z', last_sign_in_at: '2026-11-25T08:00:00Z' },
]
