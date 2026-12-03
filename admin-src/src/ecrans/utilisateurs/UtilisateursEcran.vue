<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { Mail01Icon, UserAdd01Icon, UserGroupIcon, UserIcon, UserShield01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { TooltipProvider } from '@/components/ui/tooltip'
import ChampRecherche from '@/components/ChampRecherche.vue'
import ChiffreCle from '@/components/ChiffreCle.vue'
import ChoixSegments from '@/components/ChoixSegments.vue'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import { comparable } from '@/lib/texte.js'
import { ROLES, annoncerInvitation, jamaisConnecte } from './equipe.js'
import InviterPersonne from './InviterPersonne.vue'
import LigneUtilisateur from './LigneUtilisateur.vue'

/* L'équipe d'un espace : combien de personnes y ont accès, avec quel rôle,
 * qui n'a jamais ouvert son invitation. On y invite une personne, on lui
 * renvoie son invitation, on change son rôle. Les repères des essais
 * automatiques de l'ancien écran (#users-*, #invite-*, data-role,
 * data-action, .adm-user-row) sont gardés. L'écran ne propose un changement
 * de rôle que là où la base l'accepte (garde profiles_rights_guard) : la
 * protection reste en base. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, toast, confirm } = props.contexte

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
const liste = ref(null)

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
onMounted(charger)

const nombre = computed(() => ({
  all: comptes.value.length,
  admin: comptes.value.filter((u) => u.role === 'admin').length,
  invited: comptes.value.filter((u) => u.role === 'invited').length,
  jamais: comptes.value.filter(jamaisConnecte).length,
}))
const filtres = computed(() => [
  { valeur: 'all', libelle: 'Tous', compte: nombre.value.all, attrs: { 'data-role': 'all', class: 'adm-tab' } },
  { valeur: 'admin', libelle: 'Administrateurs', icone: UserShield01Icon, compte: nombre.value.admin, attrs: { 'data-role': 'admin', class: 'adm-tab' } },
  { valeur: 'invited', libelle: 'Contributeurs', icone: UserIcon, compte: nombre.value.invited, attrs: { 'data-role': 'invited', class: 'adm-tab' } },
  // Le filtre des invitations restées sans suite n'apparaît que s'il en reste
  ...(nombre.value.jamais ? [{ valeur: 'jamais', libelle: 'Jamais connectés', icone: Mail01Icon, compte: nombre.value.jamais, attrs: { 'data-role': 'never' } }] : []),
])
watch(() => nombre.value.jamais, (n) => { if (!n && filtre.value === 'jamais') filtre.value = 'all' })

const visibles = computed(() => {
  const q = comparable(recherche.value.trim())
  return comptes.value.filter((u) =>
    (filtre.value === 'all' || (filtre.value === 'jamais' ? jamaisConnecte(u) : u.role === filtre.value)) &&
    (!q || comparable(u.email).includes(q)))
})

/** Montre les invitations restées sans suite, depuis leur chiffre en tête de page. */
function voirJamaisConnectes() {
  filtre.value = filtre.value === 'jamais' ? 'all' : 'jamais'
  liste.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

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
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <EnTete
      :surtitre="`Équipe de l'espace ${nomEspace}`"
      titre="Utilisateurs."
      suite="L'équipe et ses droits."
      texte="Les contributeurs proposent des projets. Les administrateurs les publient et gèrent aussi les travaux, le diagnostic terrain, l'équipe et la structure de l'espace."
    >
      <Button id="users-invite-btn" size="lg" @click="invitation = true">
        <Icone :icone="UserAdd01Icon" /> Inviter une personne
      </Button>
    </EnTete>

    <!-- Chiffres -->
    <div class="mt-10 grid grid-cols-3 gap-3 sm:gap-4">
      <ChiffreCle :icone="UserGroupIcon" :valeur="chargement ? null : nombre.all" :libelle="nombre.all === 1 ? 'personne dans l\'équipe' : 'personnes dans l\'équipe'" :rang="0" />
      <ChiffreCle :icone="UserShield01Icon" :valeur="chargement ? null : nombre.admin" :libelle="nombre.admin === 1 ? 'administrateur' : 'administrateurs'" ton="succes" :rang="1" />
      <ChiffreCle
        :icone="Mail01Icon"
        :valeur="chargement ? null : nombre.jamais"
        :libelle="nombre.jamais === 1 ? 'invitation jamais ouverte' : 'invitations jamais ouvertes'"
        :ton="nombre.jamais ? 'attention' : 'neutre'"
        :cliquable="nombre.jamais > 0"
        :actif="filtre === 'jamais'"
        :rang="2"
        @choisir="voirJamaisConnectes"
      />
    </div>

    <section ref="liste" aria-label="L'équipe" class="mt-12 scroll-mt-6">
      <h2 class="font-heading text-xl font-semibold tracking-tight">L'équipe</h2>
      <!-- Filtres -->
      <div class="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div id="users-role-filter" class="max-w-full">
          <ChoixSegments v-model="filtre" :options="filtres" etiquette="Filtrer l'équipe par rôle" />
        </div>
        <ChampRecherche id="users-search" v-model="recherche" etiquette="Rechercher une personne par son adresse" indication="Rechercher une adresse" class="md:w-64" />
      </div>

      <!-- Liste -->
      <div id="users-list-body" class="mt-5 overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10" :aria-busy="chargement">
        <ul v-if="chargement" class="divide-y" aria-hidden="true">
          <li v-for="n in 4" :key="n" class="adm-skeleton flex items-center gap-4 px-4 py-4 sm:px-6">
            <Skeleton class="size-11 shrink-0 rounded-full" />
            <div class="flex-1 space-y-2">
              <Skeleton class="h-4 w-1/3" />
              <Skeleton class="h-3 w-1/4" />
            </div>
            <Skeleton class="hidden h-9 w-44 rounded-full sm:block" />
          </li>
        </ul>

        <EtatVide
          v-else-if="erreur"
          :icone="UserGroupIcon"
          titre="La liste ne s'est pas chargée"
          :texte="`${erreur}. Rechargez la page pour réessayer.`"
        />

        <EtatVide
          v-else-if="visibles.length === 0"
          :icone="UserGroupIcon"
          :titre="comptes.length ? 'Personne ne correspond' : 'Personne dans l\'équipe'"
          :texte="comptes.length ? 'Changez de filtre ou effacez la recherche pour revoir toute l\'équipe.' : 'Invitez une première personne avec le bouton Inviter une personne.'"
        />

        <TooltipProvider v-else :delay-duration="200">
          <ul class="divide-y">
            <LigneUtilisateur
              v-for="u in visibles"
              :key="u.id"
              :utilisateur="u"
              :occupe="enCours.has(u.id)"
              @renvoyer="renvoyer(u)"
              @role="changerRole(u, $event)"
            />
          </ul>
        </TooltipProvider>
      </div>
    </section>

    <InviterPersonne v-model="invitation" :nom-espace="nomEspace" @invitee="charger" />
  </div>
</template>
