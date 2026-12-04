import {
  City03Icon, CraneIcon, HardHatIcon, MapsLocation01Icon, Megaphone02Icon, PaintBoardIcon, PuzzleIcon, SearchVisualIcon, UserGroupIcon, ScanIcon,
} from '@hugeicons/core-free-icons'

/* Les pages de l'administration, rangées comme dans le menu : celles d'un
 * espace, puis celles de toute la plateforme. `module` donne la
 * couleur du module du site que la page sert ; `aide`, la rubrique du centre
 * d'aide qui la décrit (home-src/src/v2/data/aide.js) ; `role` réserve la page aux
 * administrateurs (`admin`) ou aux super administrateurs (`global`). Une
 * entrée qui porte `lien` n'est pas une page : elle ouvre une autre
 * application dans un nouvel onglet (Chantiers, montré à tous). La page
 * Carte (section `contributions`) porte le nom du module : ses projets et,
 * en onglet, ses catégories. */
// L'application Chantiers, la même adresse que sur le site (CHANTIERS_APP_URL
// de home-src/src/v2/data/modules.js)
const CHANTIERS_APP_URL = 'https://openprojets-chantiers.com/app/'

const GROUPES = [
  {
    titre: 'Modules',
    pages: [
      { section: 'contributions', aide: 'carte', libelle: 'Carte', icone: MapsLocation01Icon, module: 'carte' },
      { section: 'participer', aide: 'signalement', libelle: 'Signalement', icone: Megaphone02Icon, module: 'participer' },
      { section: 'travaux', aide: 'travaux', libelle: 'Travaux', icone: HardHatIcon, module: 'travaux', role: 'admin' },
      { section: 'diagnostic', aide: 'diagnostic', libelle: 'Diagnostic terrain', icone: ScanIcon, module: 'diagnostic', role: 'admin' },
      { lien: CHANTIERS_APP_URL, libelle: 'Chantiers', icone: CraneIcon, module: 'chantiers' },
    ],
  },
  {
    titre: 'Espace',
    pages: [
      { section: 'utilisateurs', aide: 'espace', libelle: 'Utilisateurs', icone: UserGroupIcon, role: 'admin' },
      { section: 'structure', aide: 'espace', libelle: 'Structure', icone: PaintBoardIcon, role: 'admin' },
      { section: 'modules', aide: 'plateforme', libelle: 'Modules', icone: PuzzleIcon, role: 'global' },
    ],
  },
  {
    titre: 'Toutes les villes',
    pages: [
      { section: 'villes', aide: 'plateforme', libelle: 'Villes', icone: City03Icon, role: 'global' },
      { section: 'referencement', aide: 'plateforme', libelle: 'Référencement', icone: SearchVisualIcon, role: 'global' },
    ],
  },
]

/* Les teintes de chaque module, écrites en entier pour que Tailwind les trouve */
export const TEINTES = {
  carte: 'bg-mod-carte/10 text-mod-carte',
  participer: 'bg-mod-participer/10 text-mod-participer',
  travaux: 'bg-mod-travaux/10 text-mod-travaux',
  diagnostic: 'bg-mod-diagnostic/10 text-mod-diagnostic',
  chantiers: 'bg-mod-chantiers/10 text-mod-chantiers',
}

/** Les groupes et les pages que ce compte peut ouvrir. */
export function groupesVisibles(store) {
  const permis = (p) => !p.role || (p.role === 'admin' ? store.isAdmin : store.isGlobalAdmin)
  return GROUPES
    .map((g) => ({ ...g, pages: g.pages.filter(permis) }))
    .filter((g) => g.pages.length)
}

/** La page du menu qui sert un module du site (`carte`, `participer`…). */
export function pageDuModule(cle) {
  return GROUPES.flatMap((g) => g.pages).find((p) => p.section && p.module === cle) || null
}

/** La page du menu qui correspond à une section ouverte (les catégories vivent dans Carte). */
export function pageDe(section) {
  const cherchee = section === 'categories' ? 'contributions' : section
  return GROUPES.flatMap((g) => g.pages).find((p) => p.section && p.section === cherchee) || null
}

/** La rubrique du centre d'aide qui décrit une section, l'accueil de l'aide sinon. */
export const adresseAide = (section) => {
  const rubrique = pageDe(section)?.aide
  return rubrique ? `/aide#${rubrique}` : '/aide'
}

/** Le rôle du compte, en toutes lettres. */
export function libelleRole(store) {
  if (store.isGlobalAdmin) return 'Super administrateur'
  if (store.isAdmin) return 'Administrateur'
  return 'Contributeur'
}
