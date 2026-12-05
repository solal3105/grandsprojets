import { couleurDonnee } from '@/lib/presentation.js'
import { slugify } from '@/lib/securite.js'

/* Ce que la section lit d'un signalement : ses catégories et ses statuts
 * (tables participer_categories et participer_statuts de l'espace), les
 * files de traitement et les mots de son historique. */

// Statuts qui clôturent un signalement (miroir de participer-common.mjs côté serveur)
export const STATUTS_CLOS = ['resolu', 'rejete', 'hors_competence', 'doublon']

export const FILES = [
  { valeur: 'a-traiter', libelle: 'À traiter', statuts: ['nouveau'], vide: 'Rien à traiter', texteVide: 'Les nouveaux signalements confirmés par les habitants arrivent ici.' },
  { valeur: 'en-cours', libelle: 'En cours', statuts: ['pris_en_compte', 'en_cours'], vide: 'Aucun signalement en cours', texteVide: 'Un signalement pris en compte ou en cours de traitement attend ici sa réponse.' },
  { valeur: 'clos', libelle: 'Clos', statuts: STATUTS_CLOS, vide: 'Aucun signalement clos', texteVide: 'Un signalement résolu, non retenu ou hors compétence est rangé ici.' },
  { valeur: 'tous', libelle: 'Tous', statuts: null, vide: 'Aucun signalement pour l\'instant', texteVide: 'Les signalements que les habitants déposent sur la carte et confirment par courriel arrivent ici.' },
]

export const EVENEMENTS = {
  creation: 'Signalement déposé',
  publication: 'Publié sur la carte',
  depublication: 'Retiré de la carte',
  suppression: 'Signalement supprimé',
  retrait_demande: 'Demande de retrait reçue',
  anonymisation: 'Données personnelles effacées',
}

// La vérification que la collectivité fait avant toute publication : c'est elle qui publie
export const AVANT_PUBLICATION = 'Vérifiez qu\'aucun visage ni aucune plaque d\'immatriculation ne se lit sur la photo, '
  + 'et que le texte ne contient ni donnée personnelle ni propos visant une personne identifiable. '
  + 'Le contenu publié engage la collectivité.'

// Teinte de repli d'une ligne sans couleur : un gris neutre, jamais une couleur de marque
const NEUTRE = '#6B7280'

export const categorieDe = (ref, cle) => ref.categories.find((c) => c.category_key === cle) || null
export const statutDe = (ref, cle) => ref.statuts.find((s) => s.statut_key === cle) || null
export const libelleCategorie = (ref, cle) => categorieDe(ref, cle)?.label || cle
export const libelleStatut = (ref, cle) => statutDe(ref, cle)?.label || cle
export const couleurStatut = (ref, cle) => couleurDonnee(statutDe(ref, cle)?.color, NEUTRE)
export const couleurCategorieSignalement = (ref, cle) => couleurDonnee(categorieDe(ref, cle)?.color, NEUTRE)
export const ICONE_CATEGORIE = 'fa-solid fa-circle-exclamation'

/* La clé technique d'une catégorie, tirée de son libellé par la slugification
 * du projet (« Cœur » donne « coeur »), alignée sur la fonction Postgres du
 * même nom, et plafonnée à 40 caractères comme son champ. */
export const cleDe = (texte) => slugify(String(texte || '')).slice(0, 40)
