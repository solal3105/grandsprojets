<script setup>
import { computed, inject, ref, watch } from 'vue'
import { Delete02Icon, Location01Icon, ViewIcon, ViewOffSlashIcon } from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import Icone from '@/components/Icone.vue'
import MiniCarte from '@/components/MiniCarte.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import PastilleEtat from '@/components/PastilleEtat.vue'
import {
  AVANT_PUBLICATION, EVENEMENTS, couleurCategorieSignalement, couleurStatut, libelleCategorie, libelleStatut, statutDe,
} from './referentiel.js'

/* Un signalement ouvert en panneau : ce que l'habitant a écrit et
 * photographié, où, ce qui lui est arrivé depuis, et ce qu'on en fait.
 * Toute l'équipe change son statut (le rejet est réservé aux
 * administrateurs) ; les administrateurs le publient sur la carte, l'en
 * retirent ou le suppriment. Le serveur revérifie chacun de ces droits. */
const props = defineProps({ signalement: { type: Object, default: null } })
const emit = defineEmits(['fermer', 'change', 'supprime'])
const { store, api, toast, confirm, formatDate, formatDateTime } = inject('contexte')
const referentiel = inject('referentiel')

const ouvert = computed({
  get: () => !!props.signalement,
  set: (v) => { if (!v) emit('fermer') },
})
// Le contenu reste affiché pendant que le panneau se referme
const s = ref(null)
const photo = ref({ etat: 'aucune', adresse: '' })
const historique = ref({ etat: 'lecture', evenements: [] })
const statut = ref('')
const message = ref('')
const erreurMessage = ref('')
const occupe = ref(false)

const statuts = computed(() => referentiel.statuts.filter((x) => store.isAdmin || x.statut_key !== 'rejete' || x.statut_key === s.value?.statut_key))
const notifie = computed(() => !!statutDe(referentiel, statut.value)?.notify)
const point = computed(() => (s.value?.lat == null || s.value?.lng == null ? null : {
  type: 'FeatureCollection',
  features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [s.value.lng, s.value.lat] }, properties: {} }],
}))
const dates = computed(() => [
  `Déposé le ${formatDate(s.value.created_at)}`,
  s.value.closed_at && `clos le ${formatDate(s.value.closed_at)}`,
  s.value.anonymized_at && 'données personnelles effacées',
].filter(Boolean).join(', '))

watch(() => props.signalement, (nouveau, avant) => {
  if (!nouveau) return
  const autre = nouveau.id !== avant?.id
  s.value = nouveau
  if (autre) {
    statut.value = nouveau.statut_key
    message.value = ''
    erreurMessage.value = ''
    lirePhoto(nouveau)
  }
  lireHistorique(nouveau)
}, { immediate: true })
watch([statut, message], () => { erreurMessage.value = '' })

// Tant qu'il n'est pas publié, la photo n'a qu'une adresse signée de courte durée
async function lirePhoto(ligne) {
  if (!ligne.photo_path && !ligne.photo_url) { photo.value = { etat: 'aucune', adresse: '' }; return }
  photo.value = { etat: 'lecture', adresse: '' }
  try {
    const adresse = ligne.photo_url || (await api.participerAction('photo_url', ligne.id)).url
    if (s.value?.id === ligne.id) photo.value = adresse ? { etat: 'lue', adresse } : { etat: 'echec', adresse: '' }
  } catch (e) {
    console.warn('[administration] photo du signalement', e)
    if (s.value?.id === ligne.id) photo.value = { etat: 'echec', adresse: '' }
  }
}

async function lireHistorique(ligne) {
  if (historique.value.etat !== 'lu' || historique.value.id !== ligne.id) historique.value = { etat: 'lecture', evenements: [] }
  try {
    const evenements = await api.getParticiperEvents(ligne.id)
    if (s.value?.id === ligne.id) historique.value = { etat: 'lu', id: ligne.id, evenements: evenements || [] }
  } catch (e) {
    console.warn('[administration] historique du signalement', e)
    if (s.value?.id === ligne.id) historique.value = { etat: 'echec', evenements: [] }
  }
}
const libelleEvenement = (ev) => (ev.type === 'statut' ? libelleStatut(referentiel, ev.new_statut) : EVENEMENTS[ev.type] || ev.type)

async function appliquer() {
  const texte = message.value.trim()
  if (statut.value === 'rejete' && !texte) { erreurMessage.value = 'Dites à l\'habitant pourquoi son signalement n\'est pas retenu.'; return }
  occupe.value = true
  try {
    const r = await api.participerAction('set_statut', s.value.id, { statut_key: statut.value, message_public: texte || null })
    // Seul le serveur sait si le courriel est parti (adresse confirmée, statut qui prévient, données déjà effacées)
    toast(r.notifie ? 'Statut appliqué : l\'habitant est prévenu par courriel.' : 'Statut appliqué.', 'success')
    message.value = ''
    emit('change', r.signalement)
  } catch (e) {
    toast(`Le statut n'a pas été appliqué : ${e.message}`, 'error')
  } finally {
    occupe.value = false
  }
}

async function publier() {
  const oui = await confirm({ title: 'Publier ce signalement sur la carte ?', message: AVANT_PUBLICATION, confirmLabel: 'Publier' })
  if (!oui) return
  await moderer('publish', 'Signalement publié sur la carte.')
}
const retirer = () => moderer('unpublish', 'Signalement retiré de la carte.')
async function moderer(action, reussite) {
  occupe.value = true
  try {
    const r = await api.participerAction(action, s.value.id)
    toast(reussite, 'success')
    emit('change', r.signalement)
  } catch (e) {
    toast(`Le signalement n'a pas changé : ${e.message}`, 'error')
  } finally {
    occupe.value = false
  }
}

async function supprimer() {
  const oui = await confirm({
    title: 'Supprimer ce signalement ?',
    message: `Le signalement ${s.value.reference}, sa photo et son historique seront effacés. L'habitant n'en sera pas informé.`,
    confirmLabel: 'Supprimer',
    danger: true,
  })
  if (!oui) return
  occupe.value = true
  try {
    await api.participerAction('delete', s.value.id)
    toast('Signalement supprimé.', 'success')
    emit('supprime')
  } catch (e) {
    toast(`Le signalement n'a pas été supprimé : ${e.message}`, 'error')
  } finally {
    occupe.value = false
  }
}
</script>

<template>
  <PanneauLateral
    id="pt-detail"
    v-model="ouvert"
    large
    :titre="s ? libelleCategorie(referentiel, s.category_key) : ''"
    :sous-titre="s ? `Référence ${s.reference}` : ''"
  >
    <div v-if="s" class="space-y-8">
      <!-- Où il en est -->
      <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-2">
          <PastilleEtat :libelle="libelleStatut(referentiel, s.statut_key)" :couleur="couleurStatut(referentiel, s.statut_key)" />
          <Badge v-if="s.published" variant="success"><Icone :icone="ViewIcon" /> Publié sur la carte</Badge>
          <Badge v-else variant="outline" class="text-muted-foreground"><Icone :icone="ViewOffSlashIcon" /> Visible de l'équipe seulement</Badge>
        </div>
        <p class="text-sm text-muted-foreground">{{ dates }}.</p>
      </div>

      <!-- Ce que l'habitant a déposé -->
      <section aria-labelledby="pt-detail-depot" class="space-y-4">
        <h3 id="pt-detail-depot" class="sr-only">Ce que l'habitant a déposé</h3>
        <p v-if="s.description" class="text-[0.95rem] leading-relaxed whitespace-pre-line text-pretty">{{ s.description }}</p>
        <p v-else class="text-sm text-muted-foreground">L'habitant n'a pas écrit de description.</p>
        <Skeleton v-if="photo.etat === 'lecture'" class="aspect-[4/3] w-full rounded-3xl" />
        <img v-else-if="photo.etat === 'lue'" id="pt-photo" :src="photo.adresse" alt="Photo jointe au signalement" class="max-h-72 w-full rounded-3xl bg-muted object-cover">
        <p v-else-if="photo.etat === 'echec'" class="rounded-3xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">La photo jointe n'a pas pu être chargée. Rouvrez le signalement pour réessayer.</p>
      </section>

      <!-- Où -->
      <section v-if="s.adresse || point" aria-labelledby="pt-detail-lieu" class="space-y-3">
        <h3 id="pt-detail-lieu" class="text-sm font-semibold">Lieu</h3>
        <p v-if="s.adresse" class="flex items-start gap-2 text-sm"><Icone :icone="Location01Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />{{ s.adresse }}</p>
        <div v-if="point" class="overflow-hidden rounded-3xl ring-1 ring-foreground/5">
          <MiniCarte :key="s.id" :geojson="point" :centre="[s.lng, s.lat]" :zoom="16.5" aplat :couleur="couleurCategorieSignalement(referentiel, s.category_key)" etiquette="Emplacement du signalement" class="h-56" />
        </div>
      </section>

      <!-- Faire avancer -->
      <section aria-labelledby="pt-detail-statut" class="space-y-4 rounded-3xl bg-muted/50 p-4 sm:p-5">
        <h3 id="pt-detail-statut" class="text-sm font-semibold">Faire avancer</h3>
        <FieldGroup class="gap-4">
          <Field>
            <FieldLabel for="ptadm-statut">Statut</FieldLabel>
            <Select v-model="statut">
              <SelectTrigger id="ptadm-statut" class="w-full bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="x in statuts" :key="x.statut_key" :value="x.statut_key">
                  <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: couleurStatut(referentiel, x.statut_key) }" aria-hidden="true" />
                  {{ x.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field :data-invalid="erreurMessage ? true : undefined">
            <FieldLabel for="ptadm-message">Message à l'habitant</FieldLabel>
            <Textarea
              id="ptadm-message"
              v-model="message"
              rows="3"
              maxlength="1000"
              class="bg-background"
              :aria-invalid="!!erreurMessage"
              placeholder="Ce qui va être fait, et sous quel délai."
            />
            <FieldError v-if="erreurMessage">{{ erreurMessage }}</FieldError>
            <FieldDescription v-else>{{ notifie ? 'L\'habitant le reçoit par courriel et le lit sur sa page de suivi.' : 'L\'habitant le lit sur sa page de suivi. Ce statut n\'envoie pas de courriel.' }}</FieldDescription>
          </Field>
        </FieldGroup>
        <Button id="ptadm-apply" :disabled="occupe" @click="appliquer">Appliquer le statut</Button>
      </section>

      <!-- Historique -->
      <section aria-labelledby="pt-detail-historique" class="space-y-3">
        <h3 id="pt-detail-historique" class="text-sm font-semibold">Historique</h3>
        <div v-if="historique.etat === 'lecture'" class="space-y-3" aria-busy="true">
          <Skeleton v-for="n in 3" :key="n" class="h-10 w-full rounded-2xl" />
        </div>
        <p v-else-if="historique.etat === 'echec'" class="text-sm text-muted-foreground">L'historique ne s'est pas chargé. Rouvrez le signalement pour réessayer.</p>
        <p v-else-if="!historique.evenements.length" class="text-sm text-muted-foreground">Aucun événement pour l'instant.</p>
        <ol v-else id="ptadm-events" class="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[0.3125rem] before:w-px before:bg-border">
          <li v-for="(ev, i) in historique.evenements" :key="i" class="relative flex gap-3.5">
            <span
              :class="['relative mt-1.5 size-2.5 shrink-0 rounded-full ring-4 ring-background', ev.type === 'retrait_demande' ? 'bg-destructive' : 'bg-muted-foreground/50']"
              :style="ev.type === 'statut' ? { backgroundColor: couleurStatut(referentiel, ev.new_statut) } : null"
              aria-hidden="true"
            />
            <div class="min-w-0 flex-1">
              <p class="flex flex-wrap items-baseline gap-x-2 text-sm">
                <span :class="['font-medium', ev.type === 'retrait_demande' && 'text-destructive']">{{ libelleEvenement(ev) }}</span>
                <time :datetime="ev.created_at" class="text-xs text-muted-foreground">{{ formatDateTime(ev.created_at) }}</time>
              </p>
              <p v-if="ev.message_public" class="mt-1 text-sm whitespace-pre-line text-muted-foreground">{{ ev.message_public }}</p>
            </div>
          </li>
        </ol>
      </section>

      <!-- Modération, aux administrateurs -->
      <section v-if="store.isAdmin" aria-labelledby="pt-detail-moderation" class="space-y-3 border-t pt-6">
        <h3 id="pt-detail-moderation" class="text-sm font-semibold">Publication</h3>
        <p class="text-sm text-muted-foreground">{{ s.published ? 'Le texte et la photo sont visibles de tous sur la carte publique.' : 'Le texte et la photo ne sont visibles que de votre équipe tant que vous ne les publiez pas.' }}</p>
        <div class="flex flex-wrap gap-2">
          <Button v-if="s.published" id="ptadm-unpublish" variant="outline" :disabled="occupe" @click="retirer"><Icone :icone="ViewOffSlashIcon" /> Retirer de la carte</Button>
          <Button v-else id="ptadm-publish" :disabled="occupe" @click="publier"><Icone :icone="ViewIcon" /> Publier sur la carte</Button>
          <Button id="ptadm-delete" variant="ghost" class="text-destructive hover:bg-destructive/10 hover:text-destructive" :disabled="occupe" @click="supprimer"><Icone :icone="Delete02Icon" /> Supprimer</Button>
        </div>
      </section>
    </div>
  </PanneauLateral>
</template>
