<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { Alert02Icon, Message01Icon, Notification01Icon, PauseCircleIcon, RefreshIcon, RotateLeft01Icon, Shield01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import BarreEnregistrement from '@/components/BarreEnregistrement.vue'
import ChampInterrupteur from '@/components/ChampInterrupteur.vue'
import ChampNombre from '@/components/ChampNombre.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import SectionFormulaire from '@/components/SectionFormulaire.vue'
import { estAdresse } from '@/lib/coordonnees.js'
import { useGardeDepart } from '@/lib/garde.js'
import * as api from '@/lib/api.js'
import { toast, confirm } from '@/lib/messages.js'

/* Les réglages du module Signalement (onglet des administrateurs) : ce que
 * lit l'habitant, où l'équipe est prévenue, la pause des dépôts, les
 * garde-fous et les valeurs par défaut. Une lecture en échec ne montre pas
 * de formulaire : enregistré, il écraserait les vrais réglages de l'espace
 * par ceux par défaut. */
const relireReferentiel = inject('relireReferentiel')
const emit = defineEmits(['enregistres'])

// Les valeurs que prend l'espace tant qu'il n'a rien réglé (celles de la table)
const DEFAUTS = { intro_text: '', success_text: '', notify_email: '', alerte_jours: 7, paused: false, pause_message: '', quota_email_jour: 5, quota_ip_jour: 20, retention_mois: 12 }
const CHAMPS = Object.keys(DEFAUTS)

const etat = ref('lecture')
const erreur = ref('')
const f = ref({ ...DEFAUTS })
const enPlace = ref({ ...DEFAUTS })
const envoi = ref(false)
const restauration = ref(false)
const erreurEmail = ref('')
const modifie = computed(() => CHAMPS.some((k) => f.value[k] !== enPlace.value[k]))
useGardeDepart(() => modifie.value && !envoi.value, { title: 'Quitter sans enregistrer ?', message: 'Les réglages modifiés du module Signalement seront perdus.' })
watch(() => f.value.notify_email, () => { erreurEmail.value = '' })

async function lire() {
  etat.value = 'lecture'
  try {
    const lus = (await api.getParticiperSettings()) || {}
    enPlace.value = Object.fromEntries(CHAMPS.map((k) => [k, lus[k] ?? DEFAUTS[k]]))
    f.value = { ...enPlace.value }
    etat.value = 'lu'
  } catch (e) {
    erreur.value = e.message
    etat.value = 'echec'
  }
}
onMounted(lire)

async function enregistrer() {
  const texte = (k) => String(f.value[k] || '').trim() || null
  // Une adresse mal tapée couperait en silence les alertes et les rappels
  if (texte('notify_email') && !estAdresse(texte('notify_email'))) {
    erreurEmail.value = 'Cette adresse est incomplète ou mal écrite : écrivez-la en entier, par exemple participation@ma-commune.fr. Rien n\'a été enregistré.'
    document.getElementById('ptcfg-email')?.focus()
    return
  }
  envoi.value = true
  const { data, error } = await api.resultat(api.saveParticiperSettings({
    intro_text: texte('intro_text'),
    success_text: texte('success_text'),
    notify_email: texte('notify_email'),
    paused: f.value.paused,
    pause_message: texte('pause_message'),
    quota_email_jour: f.value.quota_email_jour,
    quota_ip_jour: f.value.quota_ip_jour,
    alerte_jours: f.value.alerte_jours,
    retention_mois: f.value.retention_mois,
  }))
  envoi.value = false
  if (error) { toast(`Les réglages n'ont pas été enregistrés : ${error.message}`, 'error'); return }
  enPlace.value = Object.fromEntries(CHAMPS.map((k) => [k, data?.[k] ?? DEFAUTS[k]]))
  f.value = { ...enPlace.value }
  emit('enregistres', enPlace.value)
  toast('Réglages enregistrés.', 'success')
}
function annuler() { f.value = { ...enPlace.value } }

async function restaurer() {
  const oui = await confirm({
    title: 'Recréer les valeurs par défaut ?',
    message: 'Les catégories et les statuts proposés au départ que vous avez supprimés reviennent. Ce que vous avez gardé ou modifié ne change pas.',
    confirmLabel: 'Recréer',
  })
  if (!oui) return
  restauration.value = true
  const { error } = await api.resultat(api.seedParticiper())
  restauration.value = false
  if (error) { toast(`Les valeurs par défaut n'ont pas été recréées : ${error.message}`, 'error'); return }
  toast('Valeurs par défaut recréées.', 'success')
  relireReferentiel()
}
</script>

<template>
  <div class="max-w-3xl">
    <div v-if="etat === 'lecture'" class="space-y-6" aria-busy="true">
      <Skeleton v-for="n in 3" :key="n" class="h-48 w-full rounded-4xl" />
    </div>

    <EtatVide v-else-if="etat === 'echec'" seul :icone="Alert02Icon" titre="Les réglages ne se sont pas chargés" :texte="`${erreur}. Rien n'a été modifié.`">
      <Button variant="outline" @click="lire"><Icone :icone="RefreshIcon" /> Réessayer</Button>
    </EtatVide>

    <div v-else class="space-y-6">
      <SectionFormulaire id="ptcfg-sect-habitant" :icone="Message01Icon" titre="Ce que lit l'habitant" description="Les textes du formulaire de signalement, sur la carte publique.">
        <FieldGroup>
          <Field>
            <FieldLabel for="ptcfg-intro">Introduction du formulaire</FieldLabel>
            <Textarea id="ptcfg-intro" v-model="f.intro_text" rows="2" maxlength="500" placeholder="Signalez un problème ou une idée à votre collectivité, sans créer de compte." />
            <FieldDescription>En tête du panneau « Signaler ». Laissée vide, la carte affiche un texte par défaut.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel for="ptcfg-success">Message après l'envoi</FieldLabel>
            <Textarea id="ptcfg-success" v-model="f.success_text" rows="2" maxlength="500" placeholder="Ouvrez le courriel que nous venons de vous envoyer et confirmez votre signalement." />
            <FieldDescription>Affiché juste après l'envoi, avant que l'habitant confirme son adresse.</FieldDescription>
          </Field>
        </FieldGroup>
      </SectionFormulaire>

      <SectionFormulaire id="ptcfg-sect-notif" :icone="Notification01Icon" titre="Vos notifications" description="Où arrivent les nouveaux signalements et les rappels.">
        <FieldGroup>
          <Field :data-invalid="erreurEmail ? true : undefined">
            <FieldLabel for="ptcfg-email">Adresse de la collectivité</FieldLabel>
            <Input id="ptcfg-email" v-model="f.notify_email" type="email" maxlength="180" autocomplete="off" :aria-invalid="!!erreurEmail" placeholder="participation@ma-commune.fr" />
            <FieldError v-if="erreurEmail">{{ erreurEmail }}</FieldError>
            <FieldDescription v-else>Elle reçoit chaque nouveau signalement, les rappels et les demandes de retrait. Quand un habitant répond à un message de l'équipe, il écrit à cette adresse. Tant qu'elle est vide, la carte dit aux habitants que leurs signalements ne sont transmis à personne.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel for="ptcfg-alerte">Rappel d'un signalement sans réponse</FieldLabel>
            <ChampNombre id="ptcfg-alerte" v-model="f.alerte_jours" :min="1" :max="90" unite="jours" />
            <FieldDescription>Passé ce délai, un rappel part à l'adresse ci-dessus.</FieldDescription>
          </Field>
        </FieldGroup>
      </SectionFormulaire>

      <SectionFormulaire id="ptcfg-sect-pause" :icone="PauseCircleIcon" titre="Suspendre les dépôts" description="Pendant des congés, une vacance de poste ou une période électorale.">
        <FieldGroup>
          <ChampInterrupteur id="ptcfg-paused" v-model="f.paused" libelle="Mettre les dépôts en pause" aide="Le formulaire laisse place à votre message. La carte et les pages de suivi restent consultables." />
          <Field>
            <FieldLabel for="ptcfg-pause-msg">Message affiché pendant la pause</FieldLabel>
            <Textarea id="ptcfg-pause-msg" v-model="f.pause_message" rows="2" maxlength="300" placeholder="Les signalements reprendront le 1er septembre." />
          </Field>
        </FieldGroup>
      </SectionFormulaire>

      <SectionFormulaire id="ptcfg-sect-garde" :icone="Shield01Icon" titre="Garde-fous" description="Les limites contre les abus et la durée de conservation des données personnelles.">
        <FieldGroup>
          <div class="grid gap-6 sm:grid-cols-2">
            <Field>
              <FieldLabel for="ptcfg-quota-email">Signalements par adresse</FieldLabel>
              <ChampNombre id="ptcfg-quota-email" v-model="f.quota_email_jour" :min="1" :max="100" unite="par jour" />
            </Field>
            <Field>
              <FieldLabel for="ptcfg-quota-ip">Signalements par connexion</FieldLabel>
              <ChampNombre id="ptcfg-quota-ip" v-model="f.quota_ip_jour" :min="1" :max="500" unite="par jour" />
            </Field>
          </div>
          <Field>
            <FieldLabel for="ptcfg-retention">Effacement des données personnelles</FieldLabel>
            <ChampNombre id="ptcfg-retention" v-model="f.retention_mois" :min="1" :max="60" unite="mois" />
            <FieldDescription>Compté depuis la clôture du signalement : l'adresse de l'habitant et l'empreinte de sa connexion sont alors effacées. Le contenu publié reste en ligne.</FieldDescription>
          </Field>
        </FieldGroup>
      </SectionFormulaire>

      <SectionFormulaire id="ptcfg-sect-defaut" :icone="RotateLeft01Icon" titre="Valeurs par défaut" description="Les catégories et les statuts proposés au départ.">
        <div class="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p class="text-sm text-pretty text-muted-foreground">Ceux que vous avez supprimés reviennent. Ce que vous avez gardé ou modifié ne change pas.</p>
          <Button id="ptcfg-seed" variant="outline" class="shrink-0" :disabled="restauration" @click="restaurer">Recréer les valeurs par défaut</Button>
        </div>
      </SectionFormulaire>

      <BarreEnregistrement :visible="modifie" :envoi="envoi" libelle="Enregistrer les réglages" @enregistrer="enregistrer" @annuler="annuler" />
    </div>
  </div>
</template>
