import { ICONES_DE_DEPART } from '@/lib/icone-choisie.js'

/**
 * Les modules qu'un super administrateur peut ajouter à une ville : leur
 * libellé et leur icône de départ, et ce qu'ils apportent. Lu par la page
 * Modules. Un nouveau module de la carte s'ajoute ici (voir carte-src/CLAUDE.md,
 * « Ajouter un module »). `administration` : le module sert les
 * administrateurs de l'espace et n'a pas de bouton sur la carte publique.
 */
export const MODULE_TEMPLATES = {
  carte: {
    label: 'Carte',
    icon_class: ICONES_DE_DEPART.carte,
    description: 'La carte des projets de l\'espace, rangés par catégories.',
  },
  travaux: {
    label: 'Travaux',
    icon_class: ICONES_DE_DEPART.travaux,
    description: 'Les chantiers en cours et à venir, avec leurs dates.',
  },
  participer: {
    label: 'Signalement',
    icon_class: ICONES_DE_DEPART.participer,
    description: 'Les habitants signalent un problème sans compte, et suivent son traitement par courriel.',
  },
  diagnostic: {
    label: 'Diagnostic terrain',
    icon_class: ICONES_DE_DEPART.diagnostic,
    description: 'L\'assistant qui répond aux administrateurs sur leur territoire, chiffres et carte à l\'appui.',
    administration: true,
  },
}

/** Le module sert-il les seuls administrateurs (pas de bouton sur la carte publique) ? */
export const reserveAdministration = (cle) => Boolean(MODULE_TEMPLATES[cle]?.administration)
