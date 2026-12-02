<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { ArrowDown, ArrowUp, Search, Send, ShieldCheck, User, UserPlus, Users, X } from 'lucide-vue-next'
import Bouton from '@/ui/Bouton.vue'
import Pastille from '@/ui/Pastille.vue'
import Segments from '@/ui/Segments.vue'

/* L'écran Utilisateurs, réécrit en Vue sur la grammaire de la refonte.
 * Il garde les identifiants et attributs de l'ancien écran (#users-*,
 * #invite-*, data-role, data-action, .adm-user-row…) : ce ne sont plus que
 * des repères pour les essais automatiques, aucune feuille ne les habille.
 * La console lui passe ce qu'elle partage : compte, appels, messages, dialogue. */
const props = defineProps({ contexte: { type: Object, required: true } })
const { store, api, toast, confirm, formatDate } = props.contexte

const ville = store.city
const comptes = ref([])
const chargement = ref(true)
const erreur = ref('')
const filtre = ref('all')
const recherche = ref('')

const invitationOuverte = ref(false)
const email = ref('')
const roleInvite = ref('invited')
const envoi = ref(false)
const champEmail = ref(null)
const carteInvitation = ref(null)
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

const nombre = computed(() => ({
  all: comptes.value.length,
  admin: comptes.value.filter((u) => u.role === 'admin').length,
  invited: comptes.value.filter((u) => u.role === 'invited').length,
}))

const filtres = computed(() => [
  { valeur: 'all', libelle: 'Tous', compte: nombre.value.all, attrs: { 'data-role': 'all', class: 'adm-tab' } },
  { valeur: 'admin', libelle: 'Admins', icone: ShieldCheck, compte: nombre.value.admin, attrs: { 'data-role': 'admin', class: 'adm-tab' } },
  { valeur: 'invited', libelle: 'Contributeurs', icone: User, compte: nombre.value.invited, attrs: { 'data-role': 'invited', class: 'adm-tab' } },
])
const roles = [
  { valeur: 'invited', libelle: 'Contributeur', icone: User, attrs: { 'data-invite-role': 'invited', class: 'adm-tab' } },
  { valeur: 'admin', libelle: 'Admin', icone: ShieldCheck, attrs: { 'data-invite-role': 'admin', class: 'adm-tab' } },
]

const visibles = computed(() => {
  const q = recherche.value.trim().toLowerCase()
  return comptes.value.filter((u) =>
    (filtre.value === 'all' || u.role === filtre.value) &&
    (!q || (u.email || '').toLowerCase().includes(q)))
})

function initiales(mail) {
  const nom = (mail || '?').split('@')[0].replace(/\+.*/, '')
  const morceaux = nom.split(/[._-]+/).filter(Boolean)
  return ((morceaux[0]?.[0] || '?') + (morceaux[1]?.[0] || '')).toUpperCase()
}
const espaces = (u) => (Array.isArray(u.ville) ? u.ville.filter((v) => v !== 'global') : [])
// null = aucune connexion ; undefined = état inconnu, on ne signale rien
const jamaisConnecte = (u) => u.last_sign_in_at === null

async function ouvrirInvitation() {
  invitationOuverte.value = true
  await nextTick()
  carteInvitation.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  champEmail.value?.focus()
}
function fermerInvitation() {
  invitationOuverte.value = false
  email.value = ''
  roleInvite.value = 'invited'
}

/** Ce que la console dit après une invitation : ce qui est réellement arrivé. */
function annoncer(resultat) {
  const mail = resultat.email
  if (resultat.statut === 'invite') {
    toast(`Invitation envoyée à ${mail}`, 'success')
  } else if (resultat.statut === 'relance') {
    toast(`${mail} n'avait jamais ouvert son accès : une nouvelle invitation vient de partir`, 'success')
    if (resultat.roleDemande && resultat.roleDemande !== resultat.role) {
      const actuel = resultat.role === 'admin' ? 'Admin' : 'Contributeur'
      toast(`${mail} garde son rôle ${actuel}. Pour le changer, utilisez le bouton Promouvoir ou Rétrograder de sa ligne.`, 'info')
    }
  } else if (resultat.statut === 'ajoute') {
    toast(`${mail} a maintenant accès à la structure ${ville}`, 'success')
  } else {
    toast(`${mail} a déjà accès à cette structure`, 'info')
  }
}

async function inviter() {
  envoi.value = true
  try {
    annoncer(await api.inviteUser(email.value.trim(), roleInvite.value))
    fermerInvitation()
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

async function changerRole(u) {
  const nouveau = u.role === 'admin' ? 'invited' : 'admin'
  const libelle = nouveau === 'admin' ? 'Promouvoir en Admin' : 'Rétrograder en Contributeur'
  const oui = await confirm({
    title: libelle,
    message: `Changer le rôle de ${u.email} en "${nouveau}" ?`,
    confirmLabel: libelle,
    danger: nouveau === 'invited',
  })
  if (!oui) return
  await pendant(u.id, async () => {
    await api.updateUserRole(u.id, nouveau)
    toast(`Rôle mis à jour : ${nouveau}`, 'success')
    await charger()
  })
}
</script>

<template>
  <div class="mx-auto max-w-[960px]">
    <!-- En-tête -->
    <header class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[13px] font-medium text-ink-muted dark:text-white/60">Équipe de l'espace {{ ville }}</p>
        <h1 class="adm-page-title mt-1.5 font-heading text-[34px] font-semibold leading-[1.05] tracking-display text-ink dark:text-white sm:text-[40px]">
          Utilisateurs
        </h1>
        <p class="mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft dark:text-white/65">
          Les personnes qui publient des projets ou administrent l'espace. Un admin gère aussi l'équipe, la structure et le diagnostic terrain.
        </p>
      </div>
      <Bouton id="users-invite-btn" class="self-start sm:self-auto" @click="ouvrirInvitation">
        <UserPlus class="h-4 w-4" aria-hidden="true" /> Inviter une personne
      </Bouton>
    </header>

    <!-- Invitation -->
    <section
      id="users-invite-card"
      ref="carteInvitation"
      :hidden="!invitationOuverte"
      class="mt-8 rounded-[20px] border border-black/[0.07] bg-white p-5 shadow-flottant dark:border-white/10 dark:bg-nuit-carte dark:shadow-none sm:p-7"
    >
      <form id="invite-form" @submit.prevent="inviter">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="font-heading text-[22px] font-semibold tracking-titre text-ink dark:text-white">Inviter une personne</h2>
            <p class="mt-1 text-[14px] text-ink-soft dark:text-white/65">Elle recevra par courriel un lien pour se connecter à l'espace {{ ville }}.</p>
          </div>
          <Bouton id="invite-cancel" variante="fantome" taille="sm" class="-mr-2 px-2.5" aria-label="Fermer l'invitation" @click="fermerInvitation">
            <X class="h-4 w-4" aria-hidden="true" />
          </Bouton>
        </div>

        <div class="mt-6 grid gap-6 sm:grid-cols-[1fr_auto]">
          <div>
            <label for="invite-email" class="text-[13px] font-medium text-ink dark:text-white">Adresse courriel</label>
            <input
              id="invite-email"
              ref="champEmail"
              v-model="email"
              type="email"
              required
              autocomplete="off"
              placeholder="prenom.nom@mairie.fr"
              class="mt-2 h-11 w-full rounded-xl border border-black/10 bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
            >
          </div>
          <div>
            <span id="invite-role-label" class="text-[13px] font-medium text-ink dark:text-white">Rôle</span>
            <div class="mt-2">
              <Segments v-model="roleInvite" :options="roles" etiquette="Rôle de la personne invitée" />
            </div>
            <input id="invite-role-value" type="hidden" :value="roleInvite">
          </div>
        </div>
        <p class="mt-4 text-[13px] leading-relaxed text-ink-muted dark:text-white/60">
          Un contributeur propose des projets. Un admin gère aussi l'équipe, la structure et le diagnostic terrain.
        </p>

        <div class="mt-6 flex flex-col-reverse gap-2 border-t border-black/[0.06] pt-5 dark:border-white/[0.08] sm:flex-row sm:justify-end">
          <Bouton id="invite-cancel-2" variante="fantome" @click="fermerInvitation">Annuler</Bouton>
          <Bouton id="invite-submit" type="submit" :disabled="envoi">
            <Send class="h-4 w-4" aria-hidden="true" /> Envoyer l'invitation
          </Bouton>
        </div>
      </form>
    </section>

    <!-- Filtres -->
    <div class="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div id="users-role-filter">
        <Segments v-model="filtre" :options="filtres" etiquette="Filtrer par rôle" />
      </div>
      <label class="relative block sm:w-72">
        <span class="sr-only">Rechercher une personne par son courriel</span>
        <Search class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-white/60" aria-hidden="true" />
        <input
          id="users-search"
          v-model="recherche"
          type="search"
          placeholder="Rechercher par courriel"
          class="h-10 w-full rounded-full border border-black/10 bg-white pl-10 pr-4 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10"
        >
      </label>
    </div>

    <!-- Liste -->
    <div
      id="users-list-body"
      class="mt-4 overflow-hidden rounded-[20px] border border-black/[0.07] bg-white dark:border-white/10 dark:bg-nuit-carte"
    >
      <template v-if="chargement">
        <div v-for="n in 4" :key="n" class="adm-skeleton flex items-center gap-4 border-b border-black/[0.05] px-5 py-4 last:border-0 dark:border-white/[0.06]">
          <div class="h-10 w-10 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" />
          <div class="flex-1 space-y-2">
            <div class="h-3.5 w-1/3 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" />
            <div class="h-3 w-1/4 animate-pulse rounded-full bg-black/[0.04] dark:bg-white/[0.06]" />
          </div>
        </div>
      </template>

      <p v-else-if="erreur" class="px-5 py-6 text-[14px] text-mod-carte dark:text-red-300">
        La liste n'a pas pu se charger : {{ erreur }}. Rechargez la page pour réessayer.
      </p>

      <div v-else-if="visibles.length === 0" class="adm-empty flex flex-col items-center px-6 py-16 text-center">
        <div class="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink-muted dark:bg-white/[0.06] dark:text-white/60">
          <Users class="h-5 w-5" aria-hidden="true" />
        </div>
        <p class="adm-empty__title mt-4 font-heading text-[18px] font-semibold text-ink dark:text-white">Aucun utilisateur</p>
        <p class="mt-1 max-w-xs text-[14px] text-ink-soft dark:text-white/60">
          {{ comptes.length ? 'Personne ne correspond à cette recherche. Changez de filtre ou effacez le texte.' : 'Invitez une première personne pour commencer.' }}
        </p>
      </div>

      <ul v-else class="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
        <li
          v-for="u in visibles"
          :key="u.id"
          class="adm-user-row flex flex-col gap-3 px-5 py-4 transition-colors duration-200 hover:bg-paper/70 dark:hover:bg-white/[0.02] sm:flex-row sm:items-center sm:gap-4"
        >
          <div class="flex min-w-0 flex-1 items-center gap-4">
            <div
              class="adm-user-row__avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-heading text-[14px] font-semibold"
              :class="u.role === 'admin' ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-paper text-ink-soft ring-1 ring-inset ring-black/[0.06] dark:bg-white/[0.06] dark:text-white/80 dark:ring-white/10'"
              aria-hidden="true"
            >
              {{ initiales(u.email) }}
            </div>
            <div class="min-w-0">
              <p class="adm-user-row__email truncate text-[15px] font-medium text-ink dark:text-white">{{ u.email }}</p>
              <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Pastille v-if="u.role === 'admin'" ton="encre" class="adm-badge adm-badge--info">
                  <ShieldCheck class="h-3 w-3" aria-hidden="true" /> Admin
                </Pastille>
                <Pastille v-else class="adm-badge adm-badge--neutral">
                  <User class="h-3 w-3" aria-hidden="true" /> Contributeur
                </Pastille>
                <Pastille v-for="v in espaces(u)" :key="v" class="adm-badge adm-badge--neutral">{{ v }}</Pastille>
                <Pastille v-if="jamaisConnecte(u)" ton="alerte" class="adm-badge adm-badge--warning" title="Cette personne n'a jamais ouvert le lien de son invitation">
                  Jamais connecté
                </Pastille>
                <span class="text-[12px] text-ink-muted dark:text-white/60">Invité le {{ formatDate(u.created_at) }}</span>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 pl-14 sm:pl-0">
            <Bouton
              v-if="jamaisConnecte(u)"
              variante="contour"
              taille="sm"
              data-action="resend-invite"
              :data-user-id="u.id"
              :disabled="enCours.has(u.id)"
              @click="renvoyer(u)"
            >
              <Send class="h-3.5 w-3.5" aria-hidden="true" /> Renvoyer l'invitation
            </Bouton>
            <Bouton
              variante="contour"
              taille="sm"
              data-action="toggle-role"
              :data-user-id="u.id"
              :disabled="enCours.has(u.id)"
              @click="changerRole(u)"
            >
              <component :is="u.role === 'admin' ? ArrowDown : ArrowUp" class="h-3.5 w-3.5" aria-hidden="true" />
              {{ u.role === 'admin' ? 'Rétrograder' : 'Promouvoir' }}
            </Bouton>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
