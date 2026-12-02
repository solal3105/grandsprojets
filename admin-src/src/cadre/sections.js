import { Building2, FolderKanban, HardHat, MapPinned, Megaphone, Palette, Puzzle, Search, Users } from 'lucide-vue-next'

/* Les pages de l'administration, rangées comme dans le menu. `teinte` donne la
 * couleur du module du site que la page sert ; `role` réserve la page aux
 * administrateurs (`admin`) ou aux super administrateurs (`global`). Les
 * catégories n'y sont plus : elles sont un onglet de Contributions. */
export const GROUPES = [
  {
    titre: 'Modules',
    pages: [
      { section: 'contributions', libelle: 'Contributions', icone: FolderKanban, teinte: 'text-module-carte' },
      { section: 'participer', libelle: 'Signalement', icone: Megaphone, teinte: 'text-module-participer' },
      { section: 'travaux', libelle: 'Travaux', icone: HardHat, teinte: 'text-module-travaux', role: 'admin' },
      { section: 'diagnostic', libelle: 'Diagnostic terrain', icone: MapPinned, teinte: 'text-module-diagnostic', role: 'admin' },
    ],
  },
  {
    titre: 'Espace',
    pages: [
      { section: 'utilisateurs', libelle: 'Utilisateurs', icone: Users, role: 'admin' },
      { section: 'structure', libelle: 'Structure', icone: Palette, role: 'admin' },
    ],
  },
  {
    titre: 'Toutes les villes',
    pages: [
      { section: 'villes', libelle: 'Villes', icone: Building2, role: 'global' },
      { section: 'modules', libelle: 'Modules', icone: Puzzle, role: 'global' },
      { section: 'referencement', libelle: 'Référencement', icone: Search, role: 'global' },
    ],
  },
]

/** Les groupes et les pages que ce compte peut ouvrir. */
export function groupesVisibles(store) {
  const permis = (p) => !p.role || (p.role === 'admin' ? store.isAdmin : store.isGlobalAdmin)
  return GROUPES
    .map((g) => ({ ...g, pages: g.pages.filter(permis) }))
    .filter((g) => g.pages.length)
}

/** Le nom de la page ouverte, pour l'en-tête sur téléphone. */
export function libelleSection(section) {
  if (section === 'categories') return 'Contributions'
  for (const g of GROUPES) {
    const page = g.pages.find((p) => p.section === section)
    if (page) return page.libelle
  }
  return 'Administration'
}

/** Le rôle du compte, en toutes lettres. */
export function libelleRole(store) {
  if (store.isGlobalAdmin) return 'Super administrateur'
  if (store.isAdmin) return 'Administrateur'
  return 'Contributeur'
}
