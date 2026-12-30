/* Les titres et descriptions des pages de la carte et des fiches. Les edge
 * functions les posent pour les robots (carte-seo, fiche-ssr, ville-hub),
 * l'application de la carte (carte-src) les reprend quand on navigue d'une
 * page à l'autre sans recharger : les deux écrivent le même titre parce
 * qu'ils lisent ce seul fichier. Calculs purs, sans réseau. */

/* Les modules qui ont une page sur la carte d'une ville (/ville/{ville}/{module}).
   Un module de l'administration seule, comme le Diagnostic terrain, a sa ligne
   dans city_modules sans rien montrer au public : la carte, ses adresses et le
   plan du site ne prennent que ceux-ci. */
export const MODULES_CARTE = ['carte', 'travaux', 'participer'];

/**
 * Assemble un titre de page. Google n'affiche qu'une soixantaine de
 * caractères : au-delà, on sacrifie le suffixe (marque ou nom de la
 * collectivité) plutôt que le nom du projet ou de la ville, qui est ce que
 * l'internaute a cherché.
 */
export function fitTitle(head, suffix, maxLen = 60) {
  const name = String(head || '').trim();
  const brand = String(suffix || '').trim();
  if (!brand) return name;
  const full = `${name} | ${brand}`;
  return full.length <= maxLen ? full : name;
}

/* Le grand titre de la page d'une ville (/ville/{ville}) : il dit ce que la
   page liste, dans les mots qu'on cherche (« projet » et le nom de la ville).
   Le nom seul, dans l'application, l'avait fait reculer dans Google. */
export const titreVille = (nom) => `${nom} : les projets urbains`;

/* Titre (60 caractères au plus) et description (160 au plus) de la carte
   d'une ville, par module. Le nom de la ville ouvre la phrase : « Métropole de
   Lyon : la carte… », pour ne jamais avoir à accorder un article devant un nom
   venu de la base. Chaque page dit ce qu'elle montre : la carte, les projets ;
   les chantiers ont leur page, sous Travaux, quand l'espace a ce module. Ce
   texte part dans les aperçus de partage : apostrophe courbe. */
export function metaCarte(module, brand) {
  const nom = String(brand || '').trim();
  switch (module) {
    case 'travaux':
      return {
        title: fitTitle(`${nom} : les travaux en cours sur une carte`, 'Open Projets'),
        description: `${nom} : les chantiers en cours et à venir, avec leurs dates et leur emprise, sur une carte. Les riverains savent ce qui se passe dans leur rue.`,
        name: `Travaux en cours, ${nom}`,
      };
    case 'participer':
      return {
        title: fitTitle(`${nom} : signaler un problème sur la voie publique`, 'Open Projets'),
        description: `${nom} : signalez un problème sur l’espace public et suivez le traitement de votre signalement sur une carte, sans compte ni application.`,
        name: `Signalement, ${nom}`,
      };
    default:
      return {
        title: fitTitle(`${nom} : la carte des projets`, 'Open Projets'),
        description: `${nom} : consultez les projets d’aménagement sur une carte. Chaque projet a sa fiche, son avancement et ses liens.`,
        name: `Carte des projets, ${nom}`,
      };
  }
}

/** Le titre de la fiche d'un projet : celui que la base lui donne pour la recherche
    (search_title), sinon son nom, puis celui de la collectivité s'il tient. */
export const titreFiche = (nomProjet, nomStructure, titreRecherche) => titreRecherche || fitTitle(nomProjet, nomStructure);

/* Une page qui n'existe pas, sous le titre que dit son écran : une ville
   inconnue, sur sa carte comme sur la page de ses projets (EspaceIntrouvable),
   ou un projet qui n'est pas en ligne (PageFiche). */
export const PAGE_INCONNUE = {
  ville: 'Cette carte n’existe pas',
  projet: 'Ce projet n’est pas en ligne',
};
