<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { Check, ChevronDown, MailWarning, Send, ShieldCheck, User, UserPlus, Users } from 'lucide-vue-next'
import { Avatar, AvatarFallback } from '@console/components/ui/avatar'
import { Badge } from '@console/components/ui/badge'
import { Button } from '@console/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@console/components/ui/dialog'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from '@console/components/ui/dropdown-menu'
import { Input } from '@console/components/ui/input'
import { Label } from '@console/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@console/components/ui/radio-group'
import { Skeleton } from '@console/components/ui/skeleton'
import ChampRecherche from '@console/components/ChampRecherche.vue'
import ChoixSegments from '@console/components/ChoixSegments.vue'
import EnTetePage from '@console/components/EnTetePage.vue'
import EtatVide from '@console/components/EtatVide.vue'
import { ilYA } from '@console/lib/dates.js'
import { comparable, initiales } from '@console/lib/texte.js'

/* L'équipe d'un espace : qui y a accès, avec quel rôle, qui n'a jamais ouvert
 * son invitation. On y invite une personne, on lui renvoie son invitation, on
 * change son rôle. Les repères des essais automatiques de l'ancien écran
 * (#users-*, #invite-*, data-role, data-action, .adm-user-row) sont gardés.
 * L'écran ne propose un changement de rôle que là où la base l'accepte
 * (garde profiles_rights_guard) : la protection reste en base. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, toast, confirm, formatDate } = props.contexte

const NBSP = ' '
const ROLES = {
  invited: { libelle: 'Contributeur', icone: User, texte: 'Propose des projets, publiés après validation par un administrateur.' },
  admin: { libelle: 'Administrateur', icone: ShieldCheck, texte: 'Publie les projets et gère aussi les travaux, le diagnostic terrain, l\'équipe et la structure de l\'espace.' },
}

const ville = store.city
// Le nom public de l'espace (« Ville exemple ») plutôt que son code, dès que la base l'a rendu
const nomEspace = ref(ville)
api.getBranding?.().then((b) => { if (b?.brand_name) nomEspace.value = b.brand_name }).catch(() => {})

const comptes = ref([])
const chargement = ref(true)
const erreur = ref('')
const filtre = ref('all')
const recherche = ref('')
const enCours = ref(new Set())

async function charger() {
  try {
    comptes.value = await api.getUsers()
    erreur.value = ''
  } catch (e) {
    console.error('[admin/vue/utilisateurs]', e)
    erreur.value = e.message
  } finally {
    chargement.value = false
  }
}
onMounted(charger)

// null = aucune connexion ; undefined = état inconnu, on ne signale rien
const jamaisConnecte = (u) => u.last_sign_in_at === null
const villes = (u) => (Array.isArray(u.ville) ? u.ville : [])
const superAdmin = (u) => u.role === 'admin' && villes(u).includes('global')
const autresEspaces = (u) => villes(u).filter((v) => v !== 'global' && v !== ville)
const moi = (u) => u.id === store.user?.id

const nombre = computed(() => ({
  all: comptes.value.length,
  admin: comptes.value.filter((u) => u.role === 'admin').length,
  invited: comptes.value.filter((u) => u.role === 'invited').length,
  jamais: comptes.value.filter(jamaisConnecte).length,
}))
const filtres = computed(() => [
  { valeur: 'all', libelle: 'Tous', compte: nombre.value.all, attrs: { 'data-role': 'all', class: 'adm-tab' } },
  { valeur: 'admin', libelle: 'Administrateurs', icone: ShieldCheck, compte: nombre.value.admin, attrs: { 'data-role': 'admin', class: 'adm-tab' } },
  { valeur: 'invited', libelle: 'Contributeurs', icone: User, compte: nombre.value.invited, attrs: { 'data-role': 'invited', class: 'adm-tab' } },
  // Le filtre des invitations restées sans suite n'apparaît que s'il en reste
  ...(nombre.value.jamais ? [{ valeur: 'jamais', libelle: 'Jamais connectés', icone: MailWarning, compte: nombre.value.jamais, attrs: { 'data-role': 'never' } }] : []),
])
watch(() => nombre.value.jamais, (n) => { if (!n && filtre.value === 'jamais') filtre.value = 'all' })

const visibles = computed(() => {
  const q = comparable(recherche.value.trim())
  return comptes.value.filter((u) =>
    (filtre.value === 'all' || (filtre.value === 'jamais' ? jamaisConnecte(u) : u.role === filtre.value)) &&
    (!q || comparable(u.email).includes(q)))
})

function libelleRole(u) {
  return superAdmin(u) ? 'Super administrateur' : ROLES[u.role]?.libelle || u.role
}
function activite(u) {
  if (jamaisConnecte(u)) return `Invité le ${formatDate(u.created_at)}`
  if (u.last_sign_in_at) return `Dernière connexion ${ilYA(u.last_sign_in_at, formatDate)}`
  return `Invité le ${formatDate(u.created_at)}`
}
/** Pourquoi le rôle d'un compte ne se change pas d'ici (miroir de la garde en base), ou rien. */
function roleFige(u) {
  if (moi(u)) return 'Personne ne change son propre rôle. Demandez-le à un autre administrateur.'
  if (store.isGlobalAdmin) return ''
  if (villes(u).some((v) => !store.villes.includes(v))) {
    return 'Ce compte a aussi accès à d\'autres espaces que les vôtres. Seul un super administrateur peut changer son rôle.'
  }
  return ''
}

/* Invitation */
const invitation = ref(false)
const email = ref('')
const roleInvite = ref('invited')
const envoi = ref(false)
watch(invitation, (ouverte) => { if (!ouverte) { email.value = ''; roleInvite.value = 'invited' } })

/** Ce que l'administration dit après une invitation : ce qui est réellement arrivé. */
function annoncer(resultat) {
  const mail = resultat.email
  if (resultat.statut === 'invite') {
    toast(`Invitation envoyée à ${mail}.`, 'success')
  } else if (resultat.statut === 'relance') {
    toast(`Nouvelle invitation envoyée à ${mail}${NBSP}: son premier lien n'avait jamais été ouvert.`, 'success')
    if (resultat.roleDemande && resultat.roleDemande !== resultat.role) {
      toast(`${mail} garde son rôle de ${ROLES[resultat.role]?.libelle.toLowerCase()}. Pour le changer, utilisez le bouton de rôle de sa ligne.`, 'info')
    }
  } else if (resultat.statut === 'ajoute') {
    toast(`${mail} a maintenant accès à l'espace ${nomEspace.value}.`, 'success')
  } else {
    toast(`${mail} a déjà accès à cet espace.`, 'info')
  }
}

async function inviter() {
  envoi.value = true
  try {
    annoncer(await api.inviteUser(email.value.trim(), roleInvite.value))
    invitation.value = false
    await charger()
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    envoi.value = false
  }
}

async function pendant(id, action) {
  enCours.value = new Set(enCours.value).add(id)
  try { await action() } catch (e) { toast(e.message, 'error') }
  const suite = new Set(enCours.value); suite.delete(id); enCours.value = suite
}

function renvoyer(u) {
  return pendant(u.id, async () => {
    annoncer(await api.inviteUser(u.email, u.role))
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
</script>

<template>
  <div class="mx-auto max-w-[980px]">
    <EnTetePage
      titre="Utilisateurs"
      :texte="`L'équipe de l'espace ${nomEspace}. Les contributeurs proposent des projets, les administrateurs les publient et gèrent le reste de l'espace.`"
    >
      <Button id="users-invite-btn" @click="invitation = true">
        <UserPlus /> Inviter une personne
      </Button>
    </EnTetePage>

    <!-- Filtres -->
    <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div id="users-role-filter" class="max-w-full">
        <ChoixSegments v-model="filtre" :options="filtres" etiquette="Filtrer l'équipe par rôle" a-la-ligne />
      </div>
      <ChampRecherche id="users-search" v-model="recherche" etiquette="Rechercher une personne par son adresse" indication="Rechercher une adresse" class="sm:w-64" />
    </div>

    <!-- Liste -->
    <div id="users-list-body" class="mt-4 overflow-hidden rounded-lg border" :aria-busy="chargement">
      <template v-if="chargement">
        <div v-for="n in 4" :key="n" class="adm-skeleton flex items-center gap-3 border-b px-4 py-3 last:border-0">
          <Skeleton class="size-9 shrink-0 rounded-full" />
          <div class="flex-1 space-y-2">
            <Skeleton class="h-4 w-1/3" />
            <Skeleton class="h-3 w-1/4" />
          </div>
          <Skeleton class="h-8 w-32" />
        </div>
      </template>

      <EtatVide
        v-else-if="erreur"
        :icone="Users"
        titre="La liste ne s'est pas chargée"
        :texte="`${erreur}. Rechargez la page pour réessayer.`"
      />

      <EtatVide
        v-else-if="visibles.length === 0"
        :icone="Users"
        :titre="comptes.length ? 'Personne ne correspond' : 'Personne dans l\'équipe'"
        :texte="comptes.length ? 'Changez de filtre ou effacez la recherche pour revoir toute l\'équipe.' : 'Invitez une première personne avec le bouton Inviter une personne.'"
      />

      <ul v-else class="divide-y">
        <li
          v-for="u in visibles"
          :key="u.id"
          :data-user-id="u.id"
          class="adm-user-row flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
        >
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <Avatar class="adm-user-row__avatar size-9">
              <AvatarFallback :class="u.role === 'admin' ? 'bg-primary text-primary-foreground' : ''">{{ initiales(u.email) }}</AvatarFallback>
            </Avatar>
            <div class="min-w-0">
              <p class="flex items-center gap-2">
                <span class="adm-user-row__email truncate text-sm font-medium">{{ u.email }}</span>
                <Badge v-if="moi(u)" variant="outline" class="shrink-0">Vous</Badge>
              </p>
              <div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                <Badge v-if="jamaisConnecte(u)" variant="warning" class="adm-badge adm-badge--warning" title="Cette personne n'a jamais ouvert le lien de son invitation">
                  <MailWarning aria-hidden="true" /> Jamais connecté
                </Badge>
                <span>{{ activite(u) }}</span>
                <span v-if="autresEspaces(u).length" class="truncate">Aussi dans {{ autresEspaces(u).join(', ') }}</span>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pl-12 sm:shrink-0 sm:pl-0">
            <Button
              v-if="jamaisConnecte(u)"
              variant="outline"
              size="sm"
              data-action="resend-invite"
              :data-user-id="u.id"
              :disabled="enCours.has(u.id)"
              :aria-label="`Renvoyer l'invitation à ${u.email}`"
              @click="renvoyer(u)"
            >
              <Send /> <span>Renvoyer<span class="hidden sm:inline"> l'invitation</span></span>
            </Button>

            <span
              v-if="roleFige(u)"
              class="inline-flex h-8 items-center gap-2 px-3 text-xs font-medium text-muted-foreground sm:w-44"
              :title="roleFige(u)"
            >
              <component :is="ROLES[u.role]?.icone || User" class="size-4" aria-hidden="true" />
              {{ libelleRole(u) }}
              <span class="sr-only">. {{ roleFige(u) }}</span>
            </span>
            <DropdownMenu v-else>
              <DropdownMenuTrigger as-child>
                <Button
                  variant="outline"
                  size="sm"
                  class="justify-between gap-3 sm:w-44"
                  :disabled="enCours.has(u.id)"
                  :aria-label="`Rôle de ${u.email}${NBSP}: ${libelleRole(u)}. Changer le rôle`"
                >
                  <span class="inline-flex items-center gap-2">
                    <component :is="ROLES[u.role]?.icone || User" aria-hidden="true" />
                    {{ libelleRole(u) }}
                  </span>
                  <ChevronDown class="text-muted-foreground" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" class="w-72">
                <DropdownMenuLabel>Rôle dans l'espace</DropdownMenuLabel>
                <DropdownMenuItem
                  v-for="(r, cle) in ROLES"
                  :key="cle"
                  class="items-start py-2"
                  :data-action="cle === u.role ? undefined : 'toggle-role'"
                  :data-user-id="u.id"
                  @select="changerRole(u, cle)"
                >
                  <component :is="r.icone" class="mt-0.5" aria-hidden="true" />
                  <span class="grid flex-1 gap-0.5">
                    <span class="font-medium">{{ r.libelle }}</span>
                    <span class="text-xs text-muted-foreground">{{ r.texte }}</span>
                  </span>
                  <Check v-if="cle === u.role" class="mt-0.5" aria-label="Rôle actuel" />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </li>
      </ul>
    </div>

    <!-- Invitation -->
    <Dialog v-model:open="invitation">
      <DialogContent id="users-invite-card" class="sm:max-w-md">
        <form id="invite-form" class="grid gap-6" @submit.prevent="inviter">
          <DialogHeader>
            <DialogTitle>Inviter une personne</DialogTitle>
            <DialogDescription>Elle recevra par courriel un lien pour se connecter à l'espace {{ nomEspace }}.</DialogDescription>
          </DialogHeader>

          <div class="grid gap-2">
            <Label for="invite-email">Adresse courriel</Label>
            <Input id="invite-email" v-model="email" type="email" required autocomplete="off" placeholder="prenom.nom@mairie.fr" />
          </div>

          <fieldset class="grid gap-3">
            <legend class="mb-3 text-sm font-medium">Rôle</legend>
            <RadioGroup v-model="roleInvite" class="grid gap-2">
              <Label
                v-for="(r, cle) in ROLES"
                :key="cle"
                :data-invite-role="cle"
                class="flex cursor-pointer items-start gap-3 rounded-md border p-3 font-normal transition-colors hover:bg-accent/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent/50"
              >
                <RadioGroupItem :value="cle" class="mt-0.5" />
                <span class="grid gap-1">
                  <span class="text-sm font-medium leading-none">{{ r.libelle }}</span>
                  <span class="text-xs leading-snug text-muted-foreground">{{ r.texte }}</span>
                </span>
              </Label>
            </RadioGroup>
            <input id="invite-role-value" type="hidden" :value="roleInvite">
          </fieldset>

          <DialogFooter>
            <Button id="invite-cancel" type="button" variant="outline" @click="invitation = false">Annuler</Button>
            <Button id="invite-submit" type="submit" :disabled="envoi">
              <Send /> Envoyer l'invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>
