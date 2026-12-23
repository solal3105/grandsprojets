/* Le lien de confirmation d'un signalement qui n'a pas mené à son suivi
 * (participer-confirm) arrive sur la carte de la commune avec un avis
 * (?participer=) : il dit ce qui s'est passé et quoi faire, sur le module où
 * l'on arrive (la carte, quand le Signalement a été fermé), puis quitte
 * l'adresse. */
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

const AVIS = {
  'lien-invalide': {
    ton: 'warning',
    titre: 'Ce lien de confirmation ne mène à aucun signalement',
    texte: 'S\'il a été copié, vérifiez qu\'il est complet. Sinon, le signalement n\'existe plus, par exemple faute d\'avoir été confirmé à temps : déposez-le de nouveau.',
  },
  'module-inactif': {
    ton: 'warning',
    titre: 'Les signalements sont fermés sur cette carte',
    texte: 'Votre signalement n\'a pas été transmis. Pour faire connaître le problème, contactez directement votre mairie.',
  },
  erreur: {
    ton: 'error',
    titre: 'La confirmation n\'a pas abouti',
    texte: 'Réessayez dans un instant avec le lien reçu par e-mail.',
  },
}

export function useAvisConfirmation() {
  const route = useRoute()
  const router = useRouter()
  if (route.query.participer == null) return
  const avis = AVIS[route.query.participer]
  const requete = { ...route.query }
  delete requete.participer
  router.replace({ query: requete })
  if (avis) toast[avis.ton](avis.titre, { description: avis.texte })
}
