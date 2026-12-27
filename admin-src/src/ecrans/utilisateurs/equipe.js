import { UserIcon, UserShield01Icon } from '@hugeicons/core-free-icons'

/* Ce que l'écran Utilisateurs lit d'un compte de l'équipe, et ce qu'il dit
 * d'une invitation ou d'un retrait. Les droits restent tenus par la base
 * (garde profiles_rights_guard) : `roleFige` et `retirable` n'en sont que le
 * miroir. */

export const ROLES = {
  invited: { libelle: 'Contributeur', icone: UserIcon, texte: 'Propose des projets, publiés après validation par un administrateur.' },
  admin: { libelle: 'Administrateur', icone: UserShield01Icon, texte: 'Publie les projets et gère aussi les travaux, le diagnostic terrain, l\'équipe et la structure de l\'espace.' },
}

/** Le compte n'a jamais ouvert son invitation (null) ; undefined : état inconnu, on ne signale rien. */
export const jamaisConnecte = (u) => u.last_sign_in_at === null

const villes = (u) => (Array.isArray(u.ville) ? u.ville : [])
const superAdmin = (u) => u.role === 'admin' && villes(u).includes('global')

/** Les autres espaces auxquels le compte a accès. */
export const autresEspaces = (u, ville) => villes(u).filter((v) => v !== 'global' && v !== ville)

export function libelleRole(u) {
  return superAdmin(u) ? 'Super administrateur' : ROLES[u.role]?.libelle || u.role
}

/** Pourquoi le rôle d'un compte ne se change pas d'ici (miroir de la garde en base), ou rien. */
export function roleFige(u, store) {
  if (!store.isAdmin) return 'Seul un administrateur peut changer le rôle d\'un compte.'
  if (u.id === store.user?.id) return 'Personne ne change son propre rôle. Demandez-le à un autre administrateur.'
  if (store.isGlobalAdmin) return ''
  if (villes(u).some((v) => !store.villes.includes(v))) {
    return 'Ce compte a aussi accès à d\'autres espaces que les vôtres. Seul un super administrateur peut changer son rôle.'
  }
  return ''
}

/** L'accès d'un compte à l'espace se retire d'ici (miroir de la garde en base) : ni le sien, ni celui d'un super administrateur. */
export const retirable = (u, store) => store.isAdmin && u.id !== store.user?.id && !superAdmin(u)

/** Ce que la confirmation d'un retrait annonce. `adresseAvis` : l'adresse qui reçoit les nouveaux signalements de l'espace. */
export function texteRetrait(u, { nomEspace, ville, adresseAvis }) {
  const ailleurs = autresEspaces(u, ville)
  const recoitLesAvis = String(adresseAvis || '').trim().toLowerCase() === u.email.toLowerCase()
  return [
    `${u.email} ne pourra plus ouvrir l'administration de ${nomEspace}, même si sa session est encore ouverte.`,
    !jamaisConnecte(u) && 'Ses projets restent en place.',
    ailleurs.length && `Son accès à ${ailleurs.join(', ')} ne change pas.`,
    recoitLesAvis && 'Les avis de nouveaux signalements arrivent encore à cette adresse : changez-la dans les réglages du Signalement.',
    'Pour lui rendre l\'accès, il suffira de l\'inviter de nouveau.',
  ].filter(Boolean).join(' ')
}

/** Ce que l'administration dit après une invitation : ce qui est réellement arrivé. */
export function annoncerInvitation(resultat, { toast, nomEspace }) {
  const mail = resultat.email
  if (resultat.statut === 'invite') {
    toast(`Invitation envoyée à ${mail}.`, 'success')
  } else if (resultat.statut === 'relance') {
    toast(`Nouvelle invitation envoyée à ${mail} : son premier lien n'avait jamais été ouvert.`, 'success')
    if (resultat.roleDemande && resultat.roleDemande !== resultat.role) {
      toast(`${mail} garde son rôle de ${ROLES[resultat.role]?.libelle.toLowerCase()}. Pour le changer, utilisez le bouton de rôle de sa ligne.`, 'info')
    }
  } else if (resultat.statut === 'ajoute') {
    toast(`${mail} a maintenant accès à l'espace ${nomEspace}.`, 'success')
  } else {
    toast(`${mail} a déjà accès à cet espace.`, 'info')
  }
}
