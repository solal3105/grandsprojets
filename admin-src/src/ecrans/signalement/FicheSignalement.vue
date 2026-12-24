<script setup>
import { computed, inject, reactive, ref, watch } from 'vue'
import { Delete02Icon, Location01Icon, Mail01Icon, ViewIcon, ViewOffSlashIcon, ZoomInAreaIcon } from '@hugeicons/core-free-icons'
import { AspectRatio } from '@/components/ui/aspect-ratio'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import BoutonAttente from '@/components/BoutonAttente.vue'
import Icone from '@/components/Icone.vue'
import MiniCarte from '@/components/MiniCarte.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import { duree, joursDepuis } from './apercu.js'
import { brouillonDe, garderBrouillon, oublierBrouillon } from './brouillons.js'
import ParcoursSignalement from './ParcoursSignalement.vue'
import {
  AVANT_PUBLICATION, EVENEMENTS, couleurCategorieSignalement, couleurStatut, libelleCategorie, libelleStatut, statutDe,
} from './referentiel.js'
import { store } from '@/lib/store.js'
import * as api from '@/lib/api.js'
import { toast, confirm } from '@/lib/messages.js'
import { formatDate, formatDateTime } from '@/lib/dates.js'

/* Un signalement ouvert en panneau : son parcours (reçu, pris en compte, en
 * cours, clos), ce que l'habitant a écrit et photographié (la photo
 * s'agrandit), où, la réponse qu'on lui fait, ce qui lui est arrivé depuis.
 * Toute l'équipe change son statut (le rejet est réservé aux
 * administrateurs) ; les administrateurs le publient sur la carte, l'en
 * retirent ou le suppriment. Le serveur revérifie chacun de ces droits. La
 * fiche s'ouvre sur son titre ; pendant un envoi et après, ses boutons
 * gardent le focus (Publier devient Retirer de la carte sur place). */
const props = defineProps({ signalement: { type: Object, default: null } })
const emit = defineEmits(['fermer', 'change', 'supprime'])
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
/* Les envois en cours, par signalement (son identifiant et l'action) : l'attente
 * n'appartient qu'au signalement envoyé, les autres fiches restent utilisables. */
const envois = reactive(new Map())
const occupe = computed(() => envois.has(s.value?.id))
const envoiStatut = computed(() => envois.get(s.value?.id) === 'set_statut')
const agrandie = ref(false)

const statuts = computed(() => referentiel.statuts.filter((x) => store.isAdmin || x.statut_key !== 'rejete' || x.statut_key === s.value?.statut_key))
const notifie = computed(() => !!statutDe(referentiel, statut.value)?.notify)
// Le même statut sans message ne changerait rien : le bouton attend. Avec un message, seul le message part
const memeStatut = computed(() => statut.value === s.value?.statut_key)
const rienAEnvoyer = computed(() => memeStatut.value && !message.value.trim())
const libelleEnvoi = computed(() => (!memeStatut.value ? 'Appliquer le statut' : notifie.value ? 'Envoyer le message' : 'Ajouter le message'))
const point = computed(() => (s.value?.lat == null || s.value?.lng == null ? null : {
  type: 'FeatureCollection',
  features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [s.value.lng, s.value.lat] }, properties: {} }],
}))
const dates = computed(() => [
  `Déposé le ${formatDate(s.value.created_at)}, il y a ${duree(joursDepuis(s.value.created_at))}`,
  s.value.closed_at && `clos le ${formatDate(s.value.closed_at)}`,
  s.value.anonymized_at && 'données personnelles effacées',
].filter(Boolean).join(', '))

watch(() => props.signalement, (nouveau) => {
  if (!nouveau) return
  // La fiche fermée garde le dernier signalement montré : le rouvrir n'est pas en ouvrir un autre
  const autre = nouveau.id !== s.value?.id
  s.value = nouveau
  if (autre) {
    const brouillon = brouillonDe(nouveau.id)
    statut.value = brouillon?.statut ?? nouveau.statut_key
    message.value = brouillon?.message ?? ''
    erreurMessage.value = ''
    lirePhoto(nouveau)
  }
  lireHistorique(nouveau)
}, { immediate: true })
watch([statut, message], () => { erreurMessage.value = '' })
// La réponse commencée est gardée à chaque frappe, pour son seul signalement ; sans rien à envoyer, il n'y a pas de brouillon
watch([statut, message, () => s.value?.statut_key], () => {
  if (!s.value) return
  if (rienAEnvoyer.value) oublierBrouillon(s.value.id)
  else garderBrouillon(s.value.id, { statut: statut.value, message: message.value })
})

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

/** Une action sur un signalement par la fonction serveur, qui attend pour lui seul. */
async function agir(ligne, action, extra) {
  envois.set(ligne.id, action)
  try {
    return await api.participerAction(action, ligne.id, extra)
  } finally {
    envois.delete(ligne.id)
  }
}

/* La réponse du serveur peut arriver quand la fiche montre un autre signalement :
 * elle ne touche qu'au sien, et son message dit duquel il s'agit. */
function aChange(ligne) {
  if (ligne && s.value?.id === ligne.id) s.value = ligne
  emit('change', ligne)
}

// Seul le serveur sait si le courriel est parti (adresse confirmée, statut qui prévient, données déjà effacées)
function reussite(reference, envoi, r) {
  if (r.deja) return `Le signalement ${reference} avait déjà ce statut${envoi.texte ? ' et ce message' : ''} : rien n'a été envoyé une seconde fois à l'habitant.`
  if (envoi.memeStatut) {
    return r.notifie
      ? `Message envoyé pour le signalement ${reference} : l'habitant le reçoit par courriel.`
      : `Message ajouté au signalement ${reference} : l'habitant le lit sur sa page de suivi.`
  }
  return r.notifie ? `Statut appliqué au signalement ${reference} : l'habitant est prévenu par courriel.` : `Statut appliqué au signalement ${reference}.`
}

/** L'envoi a abouti : la réponse envoyée quitte le brouillon de son signalement, et de lui seul ; ce qui a changé depuis reste. */
function oublierEnvoye(id, envoi) {
  if (s.value?.id === id) {
    if (message.value.trim() === envoi.texte) message.value = ''
    return
  }
  const brouillon = brouillonDe(id)
  if (brouillon?.statut === envoi.statut && brouillon.message.trim() === envoi.texte) oublierBrouillon(id)
}

async function appliquer() {
  const texte = message.value.trim()
  if (statut.value === 'rejete' && !texte) { erreurMessage.value = 'Dites à l\'habitant pourquoi son signalement n\'est pas retenu.'; return }
  // Ce qui part, figé au moment de l'envoi
  const ligne = s.value
  const envoi = { statut: statut.value, texte, memeStatut: memeStatut.value }
  try {
    const r = await agir(ligne, 'set_statut', { statut_key: envoi.statut, message_public: texte || null })
    toast(reussite(ligne.reference, envoi, r), 'success')
    oublierEnvoye(ligne.id, envoi)
    aChange(r.signalement)
  } catch (e) {
    const echec = envoi.memeStatut ? `Le message pour le signalement ${ligne.reference} n'est pas parti` : `Le statut du signalement ${ligne.reference} n'a pas été appliqué`
    toast(`${echec} : ${e.message}`, 'error')
  }
}

async function publier() {
  const ligne = s.value
  const oui = await confirm({ title: 'Publier ce signalement sur la carte ?', message: AVANT_PUBLICATION, confirmLabel: 'Publier' })
  if (!oui) return
  await moderer(ligne, 'publish', 'publié sur la carte.')
}
const retirer = () => moderer(s.value, 'unpublish', 'retiré de la carte.')
async function moderer(ligne, action, fait) {
  try {
    const r = await agir(ligne, action)
    toast(`Signalement ${ligne.reference} ${fait}`, 'success')
    aChange(r.signalement)
  } catch (e) {
    toast(`Le signalement ${ligne.reference} n'a pas changé : ${e.message}`, 'error')
  }
}

async function supprimer() {
  const ligne = s.value
  const oui = await confirm({
    title: 'Supprimer ce signalement ?',
    message: `Le signalement ${ligne.reference}, sa photo et son historique seront effacés. L'habitant n'en sera pas informé.`,
    confirmLabel: 'Supprimer',
    danger: true,
  })
  if (!oui) return
  try {
    await agir(ligne, 'delete')
    toast(`Signalement ${ligne.reference} supprimé.`, 'success')
    oublierBrouillon(ligne.id)
    emit('supprime', ligne.id)
  } catch (e) {
    toast(`Le signalement ${ligne.reference} n'a pas été supprimé : ${e.message}`, 'error')
  }
}
</script>

<template>
  <PanneauLateral
    id="pt-detail"
    v-model="ouvert"
    large
    lecture
    :titre="s ? libelleCategorie(referentiel, s.category_key) : ''"
    :sous-titre="s ? `Référence ${s.reference}` : ''"
  >
    <div v-if="s" class="space-y-7">
      <!-- Où il en est -->
      <section aria-label="Parcours du signalement" class="space-y-5 rounded-3xl bg-muted/50 px-3 pt-5 pb-4">
        <ParcoursSignalement :statut="s.statut_key" />
        <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-foreground/5 px-2 pt-4 text-xs text-muted-foreground">
          <Badge v-if="s.published" variant="success"><Icone :icone="ViewIcon" /> Publié sur la carte</Badge>
          <Badge v-else variant="outline" class="bg-background text-muted-foreground"><Icone :icone="ViewOffSlashIcon" /> Visible de l'équipe seulement</Badge>
          <span>{{ dates }}.</span>
        </div>
      </section>

      <!-- Ce que l'habitant a déposé -->
      <section aria-labelledby="pt-detail-depot" class="space-y-4">
        <h3 id="pt-detail-depot" class="text-sm font-semibold">Ce que l'habitant a signalé</h3>
        <Skeleton v-if="photo.etat === 'lecture'" class="aspect-[16/10] w-full rounded-3xl" />
        <button
          v-else-if="photo.etat === 'lue'"
          type="button"
          class="group relative block w-full overflow-hidden rounded-3xl bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label="Agrandir la photo"
          @click="agrandie = true"
        >
          <AspectRatio :ratio="16 / 10">
            <img id="pt-photo" :src="photo.adresse" alt="Photo jointe au signalement" class="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]">
          </AspectRatio>
          <span class="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-background/85 px-2.5 py-1 text-xs font-medium shadow-sm backdrop-blur [&_svg]:size-3.5">
            <Icone :icone="ZoomInAreaIcon" /> Agrandir
          </span>
        </button>
        <p v-else-if="photo.etat === 'echec'" class="rounded-3xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">La photo jointe n'a pas pu être chargée. Rouvrez le signalement pour réessayer.</p>
        <blockquote v-if="s.description" class="border-l-2 border-foreground/15 pl-4 text-[0.95rem] leading-relaxed whitespace-pre-line text-pretty">{{ s.description }}</blockquote>
        <p v-else class="text-sm text-muted-foreground">L'habitant n'a pas écrit de description.</p>
      </section>

      <!-- Où -->
      <section v-if="s.adresse || point" aria-labelledby="pt-detail-lieu" class="space-y-3">
        <h3 id="pt-detail-lieu" class="text-sm font-semibold">Lieu</h3>
        <div class="overflow-hidden rounded-3xl ring-1 ring-foreground/5">
          <MiniCarte v-if="point" :key="s.id" :geojson="point" :centre="[s.lng, s.lat]" :zoom="16.5" aplat :couleur="couleurCategorieSignalement(referentiel, s.category_key)" etiquette="Emplacement du signalement" class="h-52" />
          <p v-if="s.adresse" class="flex items-start gap-2 bg-muted/40 px-4 py-3 text-sm"><Icone :icone="Location01Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />{{ s.adresse }}</p>
        </div>
      </section>

      <!-- Faire avancer -->
      <section aria-labelledby="pt-detail-statut" class="space-y-4 rounded-3xl p-4 ring-1 ring-foreground/8 sm:p-5">
        <h3 id="pt-detail-statut" class="text-sm font-semibold">Répondre à l'habitant</h3>
        <FieldGroup class="gap-5">
          <FieldSet class="gap-3">
            <FieldLegend variant="label" class="mb-0">Nouveau statut</FieldLegend>
            <RadioGroup id="ptadm-statut" v-model="statut" class="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Nouveau statut">
              <FieldLabel
                v-for="x in statuts"
                :key="x.statut_key"
                :data-statut="x.statut_key"
                class="w-full cursor-pointer items-center gap-3 rounded-2xl bg-input/40 px-3.5 py-3 font-normal ring-1 ring-transparent transition-all hover:bg-input/60 has-data-[state=checked]:bg-primary/5 has-data-[state=checked]:ring-primary/40"
              >
                <RadioGroupItem :value="x.statut_key" :aria-label="x.label" />
                <span class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: couleurStatut(referentiel, x.statut_key) }" aria-hidden="true" />
                <span class="min-w-0 flex-1 text-sm font-medium">{{ x.label }}</span>
                <Icone v-if="x.notify" :icone="Mail01Icon" class="size-3.5 shrink-0 text-muted-foreground" title="Prévient l'habitant par courriel" />
              </FieldLabel>
            </RadioGroup>
          </FieldSet>
          <Field :data-invalid="erreurMessage ? true : undefined">
            <FieldLabel for="ptadm-message">Message à l'habitant</FieldLabel>
            <Textarea
              id="ptadm-message"
              v-model="message"
              rows="3"
              maxlength="1000"
              :aria-invalid="!!erreurMessage"
              placeholder="Ce qui va être fait, et sous quel délai."
            />
            <FieldError v-if="erreurMessage">{{ erreurMessage }}</FieldError>
            <FieldDescription v-else>{{ notifie ? 'L\'habitant le reçoit par courriel et le lit sur sa page de suivi.' : 'L\'habitant le lit sur sa page de suivi. Ce statut n\'envoie pas de courriel.' }}</FieldDescription>
          </Field>
        </FieldGroup>
        <BoutonAttente id="ptadm-apply" :indisponible="occupe || rienAEnvoyer" @click="appliquer">{{ envoiStatut ? 'Envoi en cours…' : libelleEnvoi }}</BoutonAttente>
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
              <p v-if="ev.message_public" class="mt-1.5 rounded-2xl rounded-tl-md bg-muted/60 px-3 py-2 text-sm whitespace-pre-line">{{ ev.message_public }}</p>
            </div>
          </li>
        </ol>
      </section>

      <!-- Modération, aux administrateurs -->
      <section v-if="store.isAdmin" aria-labelledby="pt-detail-moderation" class="space-y-3 border-t pt-6">
        <h3 id="pt-detail-moderation" class="text-sm font-semibold">Publication</h3>
        <p class="text-sm text-muted-foreground">{{ s.published ? 'Le texte et la photo sont visibles de tous sur la carte publique.' : 'Le texte et la photo ne sont visibles que de votre équipe tant que vous ne les publiez pas.' }}</p>
        <div class="flex flex-wrap gap-2">
          <!-- Un seul bouton qui change de geste : il garde le focus quand le signalement change d'état -->
          <BoutonAttente :id="s.published ? 'ptadm-unpublish' : 'ptadm-publish'" :variant="s.published ? 'outline' : 'default'" :indisponible="occupe" @click="s.published ? retirer() : publier()">
            <Icone :icone="s.published ? ViewOffSlashIcon : ViewIcon" /> {{ s.published ? 'Retirer de la carte' : 'Publier sur la carte' }}
          </BoutonAttente>
          <BoutonAttente id="ptadm-delete" variant="ghost" class="text-destructive hover:bg-destructive/10 hover:text-destructive" :indisponible="occupe" @click="supprimer"><Icone :icone="Delete02Icon" /> Supprimer</BoutonAttente>
        </div>
      </section>
    </div>

    <!-- La photo en grand -->
    <Dialog v-model:open="agrandie">
      <DialogContent class="max-w-[min(92vw,64rem)] gap-3 p-3 sm:max-w-[min(92vw,64rem)]">
        <DialogTitle class="sr-only">Photo du signalement {{ s?.reference }}</DialogTitle>
        <DialogDescription class="sr-only">La photo jointe par l'habitant, en grand.</DialogDescription>
        <img v-if="photo.etat === 'lue'" :src="photo.adresse" alt="Photo jointe au signalement, en grand" class="max-h-[80vh] w-full rounded-2xl object-contain">
      </DialogContent>
    </Dialog>
  </PanneauLateral>
</template>
