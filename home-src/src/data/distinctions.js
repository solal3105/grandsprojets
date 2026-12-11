// Les distinctions reçues, écrites une seule fois : l'écran du stand, la
// bannière de l'accueil et le pied de page les lisent. Le Trophée idealCO
// récompense Open Projets Chantiers, porté par la Communauté de communes du
// Pays de l'Ozon (cérémonie du 10 décembre 2026, Paris). La statuette et le
// bloc de marque sont ceux que publie idealCO ; le bloc de marque, en lettres
// blanches, ne se pose que sur un fond d'encre.
export const TROPHEE_IDEALCO = {
  titre: 'Lauréat des Trophées idealCO 2026',
  produit: 'Open Projets Chantiers',
  porteurCourt: "avec le Pays de l'Ozon",
  dossier: 'Chantiers de voirie : un seul dossier pour 7 communes',
  statuette: 'img/distinctions/trophee-idealco.svg',
  // Le trophée en verre lui-même, modélisé et calculé dans Blender d'après la
  // photo (sources : /mnt/project-files/trophee-idealco/3d/) : 49 vues sur fond
  // transparent, de 40° à gauche à 40° à droite, tous les 1,67°. La vue de
  // repos (la 13e, 20° à gauche) est celle qu'on voit avant tout mouvement.
  vues: { dossier: 'img/distinctions/trophee/', nombre: 49, repos: 13 },
  blocMarque: 'img/distinctions/trophees-idealco-bloc-marque.png',
  lien: 'https://trophees.idealco.fr/projet-2026/chantiers-de-voirie-un-seul-dossier-pour-7-communes/',
  ancre: 'trophee-idealco',
}
