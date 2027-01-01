<script setup>
import { computed, ref } from 'vue'
import { Add01Icon, Alert02Icon, PuzzleIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { MODULE_TEMPLATES, reserveAdministration } from './modeles.js'
import CarteListe from '@/components/CarteListe.vue'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import PageReservee from '@/components/PageReservee.vue'
import AjoutModule from './AjoutModule.vue'
import LigneModule from './LigneModule.vue'
import ReglageModule from './ReglageModule.vue'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { toast, confirm } from '@/lib/messages.js'

/* Les modules de l'espace : ceux que sa carte publique propose (carte,
 * signalement, travaux), dans l'ordre de ses boutons, et ceux qui servent ses
 * administrateurs (Diagnostic terrain). On en allume ou éteint un,
 * on change son nom, son icône ou sa place, on en ajoute ou on en supprime.
 * Réservé aux super administrateurs.
 * Chaque écriture ne porte que ce qu'elle change : les réglages propres du
 * module (config), et ce qu'une autre page a réglé entre-temps, restent. */

const modules = ref([])
const chargement = ref(true)
const erreur = ref('')
const occupes = ref(new Set())
const ajout = ref(false)
const regle = ref(null)
const panneau = ref(false)

const ordre = (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
// Un administrateur de l'espace règle Travaux dans sa page ; un contributeur n'y a pas accès
const reservee = computed(() => `Ajouter, retirer ou renommer un module de la carte publique se demande à un super administrateur.${
  store.isAdmin ? ' Les réglages propres à chaque module restent dans sa page, comme Travaux.' : ''}`)

async function charger() {
  chargement.value = true
  try {
    modules.value = (await api.getCityModules()).sort(ordre)
    erreur.value = ''
  } catch (e) {
    // Lire en échec n'est pas « aucun module » : rien ne s'écrit sur une liste illisible
    console.error('[administration] modules', e)
    erreur.value = e.message || 'erreur inconnue'
  } finally {
    chargement.value = false
  }
}
if (store.isGlobalAdmin) charger()

const modeles = computed(() => Object.entries(MODULE_TEMPLATES)
  .filter(([cle]) => !modules.value.some((m) => m.module_key === cle))
  .map(([cle, t]) => ({ cle, ...t })))
const descriptionDe = (m) => MODULE_TEMPLATES[m.module_key]?.description || ''
const nomDe = (m) => m.label || m.module_key
// Ce que change le module allumé : la carte publique, ou l'administration de l'espace
const effet = (cle, oui) => (reserveAdministration(cle)
  ? (oui ? 'les administrateurs de l\'espace y ont accès' : 'les administrateurs de l\'espace n\'y ont plus accès')
  : (oui ? 'la carte publique le propose' : 'la carte publique ne le propose plus'))

/* Signalement ouvert sans adresse : personne n'est prévenu, et la carte le dit aux habitants */
async function annoncerAllume(cle, debut) {
  const sansAdresse = cle === 'participer' && await api.getParticiperSettings().then((r) => !r?.notify_email, () => false)
  if (sansAdresse) {
    toast(`${debut}, mais aucune adresse ne reçoit ses signalements. Réglez-la dans la page Signalement, onglet Réglages.`, 'warning')
  } else toast(`${debut} : ${effet(cle, true)}.`, 'success')
}

/** Écrit les seuls champs donnés d'un module ; rend la ligne enregistrée, ou lève l'erreur. */
const ecrire = (m, champs) => api.updateCityModule(m.module_key, champs)
function remplacer(ligne) {
  modules.value = modules.value.map((x) => (x.module_key === ligne.module_key ? ligne : x)).sort(ordre)
}
async function occuper(cles, action) {
  occupes.value = new Set([...occupes.value, ...cles])
  try {
    await action()
  } finally {
    const reste = new Set(occupes.value)
    cles.forEach((c) => reste.delete(c))
    occupes.value = reste
  }
}

function allumer(m, oui) {
  return occuper([m.module_key], async () => {
    try {
      remplacer(await ecrire(m, { enabled: oui }))
      if (oui) await annoncerAllume(m.module_key, `Module ${nomDe(m)} allumé`)
      else toast(`Module ${nomDe(m)} éteint : ${effet(m.module_key, false)}.`, 'success')
    } catch (e) {
      toast(`Le module ${nomDe(m)} n'a pas été ${oui ? 'allumé' : 'éteint'} : ${e.message || 'erreur inconnue'}`, 'error')
    }
  })
}

/* Changer de place récrit le rang de chaque module, de 0 à n - 1 */
function deplacer(m, sens) {
  const liste = [...modules.value]
  const i = liste.findIndex((x) => x.module_key === m.module_key)
  const j = i + sens
  if (j < 0 || j >= liste.length) return
  ;[liste[i], liste[j]] = [liste[j], liste[i]]
  const changes = liste.map((x, rang) => ({ x, rang })).filter(({ x, rang }) => x.sort_order !== rang)
  return occuper(changes.map(({ x }) => x.module_key), async () => {
    try {
      for (const { x, rang } of changes) remplacer(await ecrire(x, { sort_order: rang }))
      toast(`Module ${nomDe(m)} ${sens < 0 ? 'monté' : 'descendu'} d'un rang.`, 'success')
    } catch (e) {
      toast(`L'ordre des modules n'a pas été enregistré : ${e.message || 'erreur inconnue'}`, 'error')
      await charger()
    }
  })
}

function regler(m) {
  regle.value = m
  panneau.value = true
}
async function enregistrerReglage(champs) {
  const m = regle.value
  try {
    remplacer(await ecrire(m, champs))
    toast(`Module ${champs.label} enregistré.`, 'success')
    return true
  } catch (e) {
    toast(`Le module n'a pas été enregistré : ${e.message || 'erreur inconnue'}`, 'error')
    return false
  }
}

async function ajouter(t) {
  ajout.value = false
  try {
    const ligne = await api.addCityModule(t.cle, {
      label: t.label, icon_class: t.icon_class, sort_order: modules.value.length, enabled: true, config: {},
    })
    modules.value = [...modules.value, ligne].sort(ordre)
    // Le signalement arrive avec ses statuts et catégories de départ, réglables ensuite
    const depart = t.cle === 'participer' ? await api.seedParticiper().then(() => null, (e) => e) : null
    if (depart) toast(`Module ${t.label} ajouté, mais ses statuts et catégories de départ n'ont pas été créés : ${depart.message}`, 'warning')
    else await annoncerAllume(t.cle, `Module ${t.label} ajouté`)
  } catch (e) {
    // Ajouté entre-temps depuis une autre page : il n'est pas écrasé, la liste relue le montre
    if (e.code === '23505') {
      await charger()
      toast(`Le module ${t.label} était déjà dans l'espace : la liste vient d'être relue.`, 'warning')
      return
    }
    toast(`Le module ${t.label} n'a pas été ajouté : ${e.message || 'erreur inconnue'}`, 'error')
  }
}

async function supprimer(m) {
  const oui = await confirm({
    title: `Supprimer le module ${nomDe(m)} ?`,
    message: reserveAdministration(m.module_key)
      ? 'Les administrateurs de l\'espace n\'y ont plus accès et ses réglages sont effacés. Ses données (questions posées, fichiers déposés) restent en base. Pour le fermer seulement, éteignez-le.'
      : 'Son bouton quitte la carte publique et ses réglages sont effacés. Ses données (projets, chantiers, signalements) restent en base. Pour le masquer seulement, éteignez-le.',
    confirmLabel: 'Supprimer le module',
    danger: true,
  })
  if (!oui) return
  await occuper([m.module_key], async () => {
    try {
      await api.deleteCityModule(m.module_key)
    } catch (e) {
      toast(`Le module ${nomDe(m)} n'a pas été supprimé : ${e.message || 'erreur inconnue'}`, 'error')
      return
    }
    modules.value = modules.value.filter((x) => x.module_key !== m.module_key)
    toast(`Module ${nomDe(m)} supprimé.`, 'success')
  })
}
</script>

<template>
  <PageReservee
    v-if="!store.isGlobalAdmin"
    titre="Modules"
    :texte="reservee"
  />
  <div v-else class="mx-auto max-w-6xl">
    <EnTete titre="Modules">
      <Button v-if="!chargement && !erreur && modeles.length" id="mod-add-btn" @click="ajout = true">
        <Icone :icone="Add01Icon" /> Ajouter un module
      </Button>
    </EnTete>

    <CarteListe id="mod-list-body" :chargement="chargement" :lignes="3" etiquette="Modules de l'espace" class="mt-8">
      <template v-if="erreur || !modules.length" #etat>
        <EtatVide v-if="erreur" :icone="Alert02Icon" titre="Les modules ne se sont pas chargés" :texte="`${erreur}.`">
          <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
        </EtatVide>
        <EtatVide v-else :icone="PuzzleIcon" titre="Aucun module" texte="La carte publique de l'espace ne propose encore rien. Ajoutez la carte des projets pour commencer.">
          <Button @click="ajout = true"><Icone :icone="Add01Icon" /> Ajouter un module</Button>
        </EtatVide>
      </template>
      <LigneModule
        v-for="(m, i) in modules"
        :key="m.module_key"
        :module="m"
        :description="descriptionDe(m)"
        :premier="i === 0"
        :dernier="i === modules.length - 1"
        :occupe="occupes.has(m.module_key)"
        @allumer="allumer(m, $event)"
        @regler="regler(m)"
        @monter="deplacer(m, -1)"
        @descendre="deplacer(m, 1)"
        @supprimer="supprimer(m)"
      />
    </CarteListe>

    <AjoutModule v-model="ajout" :modeles="modeles" @choisir="ajouter" />
    <ReglageModule v-model="panneau" :module="regle" :enregistrer="enregistrerReglage" />
  </div>
</template>
