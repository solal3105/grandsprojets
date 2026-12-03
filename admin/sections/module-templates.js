/**
 * Les modules qu'un super administrateur peut ajouter à une ville : leur
 * libellé et leur icône de départ, et ce qu'ils apportent. Lu par la page
 * Modules, l'ancienne (modules.js) et celle en Vue (admin-src). Un nouveau
 * module de la carte s'ajoute ici (voir CLAUDE.md, « Ajouter un module »).
 */
export const MODULE_TEMPLATES = {
  carte: {
    label: 'Carte',
    icon_class: 'fa-solid fa-map',
    description: 'Module principal - carte interactive et catégories',
  },
  travaux: {
    label: 'Travaux',
    icon_class: 'fa-solid fa-helmet-safety',
    description: 'Chantiers, travaux en cours et informations voirie',
  },
  participer: {
    label: 'Signalement',
    icon_class: 'fa-solid fa-bullhorn',
    description: 'Signalements des habitants - dépôt sans compte, modération, suivi par email',
  },
};
