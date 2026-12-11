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
  // Le trophée en verre modélisé dans Blender (sources : /mnt/project-files/trophee-idealco/3d/) :
  // le modèle glTF que montre three.js, et son rendu détouré en attendant.
  modele3d: 'img/distinctions/trophee-idealco.glb',
  affiche3d: 'img/distinctions/trophee-idealco-3d.webp',
  blocMarque: 'img/distinctions/trophees-idealco-bloc-marque.png',
  lien: 'https://trophees.idealco.fr/projet-2026/chantiers-de-voirie-un-seul-dossier-pour-7-communes/',
  ancre: 'trophee-idealco',
}
