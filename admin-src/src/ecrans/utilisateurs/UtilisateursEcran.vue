<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Alert02Icon, Mail01Icon, RefreshIcon, Search01Icon, UserAdd01Icon, UserGroupIcon, UserIcon, UserShield01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { TooltipProvider } from '@/components/ui/tooltip'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import Onglets from '@/components/Onglets.vue'
import PageReservee from '@/components/PageReservee.vue'
import { comparable } from '@/lib/texte.js'
import { ROLES, annoncerInvitation, jamaisConnecte, texteRetrait } from './equipe.js'
import InviterPersonne from './InviterPersonne.vue'
import LigneUtilisateur from './LigneUtilisateur.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { premierAtteignable, rendreFocus } from '@/lib/focus.js'
import { toast, confirm } from '@/lib/messages.js'

/* L'équipe d'un espace : qui y a accès, avec quel rôle, qui n'a jamais
 * ouvert son invitation. On y invite une personne, on lui renvoie son
 * invitation, on change son rôle, on lui retire son accès. La page est celle
 * des administrateurs : un contributeur qui l'ouvre par son adresse lit
 * qu'elle leur est réservée. L'écran ne propose un changement que là où la
 * base l'accepte (garde profiles_rights_guard) : la protection reste en base. */

// Le nom public de l'espace (« Ville exemple ») plutôt que son code, dès que la base l'a rendu
const nomEspace = ref(store.city)
api.getBranding?.().then((b) => { if (b?.brand_name) nomEspace.value = b.brand_name }).catch(() => {})

const comptes = ref([])
const chargement = ref(true)
const erreur = ref('')
const filtre = ref('all')
const recherche = ref('')
const enCours = ref(new Set())
const invitation = ref(false)

async function charger() {
  try {
    comptes.value = await api.getUsers()
    erreur.value = ''
  } catch (e) {
    console.error('[administration] équipe', e)
    erreur.value = e.message
  } finally {
    chargement.value = false
  }
}
if (store.isAdmin) charger()

const nombre = computed(() => ({
  all: comptes.value.length,
  admin: comptes.value.filter((u) => u.role === 'admin').length,
  invited: comptes.value.filter((u) => u.role === 'invited').length,
  jamais: comptes.value.filter(jamaisConnecte).length,
}))
const filtres = computed(() => [
  { valeur: 'all', libelle: 'Tous', compte: nombre.value.all, attrs: { 'data-role': 'all' } },
  { valeur: 'admin', libelle: 'Administrateurs', icone: UserShield01Icon, compte: nombre.value.admin, attrs: { 'data-role': 'admin' } },
  { valeur: 'invited', libelle: 'Contributeurs', icone: UserIcon, compte: nombre.value.invited, attrs: { 'data-role': 'invited' } },
  // Le filtre des invitations restées sans suite n'apparaît que s'il en reste
  ...(nombre.value.jamais ? [{ valeur: 'jamais', libelle: 'Jamais connectés', icone: Mail01Icon, compte: nombre.value.jamais, ton: 'attention', attrs: { 'data-role': 'never' } }] : []),
])
watch(() => nombre.value.jamais, (n) => { if (!n && filtre.value === 'jamais') filtre.value = 'all' })

const visibles = computed(() => {
  const q = comparable(recherche.value.trim())
  return comptes.value.filter((u) =>
    (filtre.value === 'all' || (filtre.value === 'jamais' ? jamaisConnecte(u) : u.role === filtre.value)) &&
    (!q || comparable(u.email).includes(q)))
})

function toutVoir() { filtre.value = 'all'; recherche.value = '' }
function recharger() { chargement.value = true; charger() }

async function pendant(id, action) {
  enCours.value = new Set(enCours.value).add(id)
  try { await action() } catch (e) { toast(e.message, 'error') }
  const suite = new Set(enCours.value); suite.delete(id); enCours.value = suite
}

function renvoyer(u) {
  return pendant(u.id, async () => {
    annoncerInvitation(await api.inviteUser(u.email, u.role), { toast, nomEspace: nomEspace.value })
    await charger()
  })
}

async function changerRole(u, nouveau) {
  if (nouveau === u.role) return
  const promotion = nouveau === 'admin'
  const geste = promotion ? 'Passer en administrateur' : 'Passer en contributeur'
  const oui = await confirm({
    title: geste,
    message: promotion
      ? `${u.email} pourra publier les projets et gérer les travaux, le diagnostic terrain, l'équipe et la structure de l'espace.`
      : `${u.email} pourra toujours proposer des projets, mais plus les publier ni gérer l'espace. Ses projets restent en place.`,
    confirmLabel: geste,
    danger: !promotion,
  })
  if (!oui) return
  await pendant(u.id, async () => {
    await api.updateUserRole(u.id, nouveau)
    toast(`${u.email} est maintenant ${ROLES[nouveau].libelle.toLowerCase()}.`, 'success')
    await charger()
  })
}

const corpsListe = ref(null)

async function retirer(u) {
  // Un espace sans Signalement n'a pas de réglages, et leur lecture ne retient pas le geste
  const reglages = await api.getParticiperSettings().catch(() => null)
  const oui = await confirm({
    title: 'Retirer l\'accès',
    message: texteRetrait(u, { nomEspace: nomEspace.value, ville: store.city, adresseAvis: reglages?.notify_email }),
    confirmLabel: 'Retirer l\'accès',
    danger: true,
  })
  if (!oui) return
  const rang = visibles.value.findIndex((x) => x.id === u.id)
  await pendant(u.id, async () => {
    await api.removeUserAccess(u.id)
    toast(`${u.email} n'a plus accès à l'espace ${nomEspace.value}.`, 'success')
    await charger()
  })
  // La ligne partie, le focus va à celle qui a pris sa place, sinon à la dernière
  await nextTick()
  const restantes = corpsListe.value?.querySelectorAll('li[data-user-id]') || []
  rendreFocus(premierAtteignable(restantes[Math.min(rang, restantes.length - 1)]))
}
</script>

<template>
  <PageReservee
    v-if="!store.isAdmin"
    role="admin"
    titre="Utilisateurs"
    texte="L'équipe de l'espace est gérée par ses administrateurs : pour inviter une personne ou changer un rôle, demandez-le à l'un d'eux."
  />
  <div v-else class="mx-auto max-w-6xl">
    <EnTete titre="Utilisateurs">
      <Button id="users-invite-btn" @click="invitation = true">
        <Icone :icone="UserAdd01Icon" /> Inviter une personne
      </Button>
    </EnTete>

    <Onglets id="users-role-filter" v-model="filtre" :options="filtres" etiquette="Filtrer l'équipe par rôle" class="mt-8">
      <template #outils>
        <ChampRecherche id="users-search" v-model="recherche" etiquette="Rechercher une personne par son adresse" indication="Rechercher une adresse" class="lg:w-64" />
      </template>

      <div id="users-list-body" ref="corpsListe" class="overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10" :aria-busy="chargement">
        <ul v-if="chargement" class="divide-y" aria-hidden="true">
          <li v-for="n in 4" :key="n" class="flex items-center gap-4 px-4 py-4 sm:px-6">
            <Skeleton class="size-11 shrink-0 rounded-full" />
            <div class="flex-1 space-y-2">
              <Skeleton class="h-4 w-1/3" />
              <Skeleton class="h-3 w-1/4" />
            </div>
            <Skeleton class="hidden h-9 w-44 rounded-full sm:block" />
          </li>
        </ul>

        <EtatVide v-else-if="erreur" :icone="Alert02Icon" titre="La liste ne s'est pas chargée" :texte="`${erreur}.`">
          <Button variant="outline" @click="recharger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
        </EtatVide>

        <EtatVide v-else-if="!comptes.length" :icone="UserGroupIcon" titre="Personne dans l'équipe" texte="Invitez une première personne : elle reçoit un lien pour se connecter à l'espace.">
          <Button @click="invitation = true"><Icone :icone="UserAdd01Icon" /> Inviter une personne</Button>
        </EtatVide>

        <EtatVide v-else-if="!visibles.length" :icone="Search01Icon" titre="Personne ne correspond" texte="Aucune adresse de ce groupe ne contient ce que vous avez saisi.">
          <Button variant="outline" @click="toutVoir">Revoir toute l'équipe</Button>
        </EtatVide>

        <TooltipProvider v-else :delay-duration="200">
          <ul class="divide-y">
            <LigneUtilisateur
              v-for="u in visibles"
              :key="u.id"
              :utilisateur="u"
              :occupe="enCours.has(u.id)"
              @renvoyer="renvoyer(u)"
              @role="changerRole(u, $event)"
              @retirer="retirer(u)"
            />
          </ul>
        </TooltipProvider>
      </div>
    </Onglets>

    <InviterPersonne v-model="invitation" :nom-espace="nomEspace" @invitee="charger" />
  </div>
</template>
