import { computed, provide, ref, watch } from 'vue'
import { useTheme } from '@/lib/theme.js'
import * as mesure from './lib/mesure.js'
import { decrireCarteAffichee } from './lib/carte-affichee.js'
import { useConversation } from './useConversation.js'
import { useTerritoire } from './useTerritoire.js'
import { useZone } from './useZone.js'

/**
 * La conversation de l'assistant posée dans une page : l'administration
 * (EcranDiagnostic.vue) ou l'essai public (essai/EcranEssai.vue), chacune avec
 * son relais `api`, son compte et ce qu'elle partage en plus (`partage` : mots,
 * équipe, garde). Crée le territoire, la conversation et la zone, les donne aux
 * écrans par provide('diagnostic', …), et tient l'adresse de la conversation :
 * rouverte au chargement (une conversation inconnue ramène à une nouvelle
 * question), suivie au retour arrière sans remonter la page, donnée à la
 * première question.
 * `idLu()` : la conversation que montre l'adresse, null pour une nouvelle
 * question, undefined quand la page montre autre chose. `aller(id, { remplacer })` :
 * mène à l'adresse de la conversation `id` (null : une nouvelle question).
 * `actif` faux (un compte qui n'a pas la section) : rien n'est créé.
 */
export function useSessionDiagnostic({ api, compte, idLu, aller, actif = true, partage = {} }) {
  const { theme } = useTheme()
  const territoire = actif ? useTerritoire(api) : null
  const conversation = actif ? useConversation(api, { store: compte, noms: territoire.noms, carteAffichee: decrireCarteAffichee }) : null
  const zone = actif ? useZone(api) : null
  const historique = ref(false)
  provide('diagnostic', { api, compte, territoire, conversation, zone, sombre: computed(() => theme.value === 'dark'), ...partage })

  if (actif) {
    watch(idLu, (id) => {
      if (id === undefined) return
      if (id && id !== conversation.conversation.value) conversation.ouvrir(id, 'navigation').catch(() => {})
      else if (!id && conversation.echanges.length) { conversation.nouvelle(); zone.effacer() }
    })
    const id = idLu()
    if (id) conversation.ouvrir(id, 'address').then((trouvee) => { if (!trouvee) aller(null, { remplacer: true }) }).catch(() => aller(null, { remplacer: true }))
  }
  watch(historique, (o) => { if (o) mesure.historiqueOuvert() })

  function nouvelle() {
    conversation.nouvelle()
    zone.effacer()
    aller(null)
  }
  // `depuis` : la liste des questions posées (history), ou les dernières conversations de l'accueil (recent).
  function rouvrir(id, depuis) {
    historique.value = false
    conversation.ouvrir(id, depuis)
    aller(id)
  }
  const posee = () => { if (idLu() === null) aller(conversation.conversation.value, { remplacer: true }) }

  return { territoire, conversation, zone, historique, nouvelle, rouvrir, posee }
}
