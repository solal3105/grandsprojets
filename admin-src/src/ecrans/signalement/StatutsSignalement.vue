<script setup>
import { inject, ref } from 'vue'
import { Mail01Icon, NotificationOff01Icon, PencilEdit02Icon, TaskDone01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import CarteListe from '@/components/CarteListe.vue'
import ChampInterrupteur from '@/components/ChampInterrupteur.vue'
import ChampNombre from '@/components/ChampNombre.vue'
import ChoixCouleur from '@/components/ChoixCouleur.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import PastilleEtat from '@/components/PastilleEtat.vue'
import { couleurDonnee } from '@/lib/presentation.js'

/* Les mots des statuts (onglet des administrateurs). Le cycle de vie d'un
 * signalement est le même partout : on en choisit le libellé, la couleur,
 * l'ordre et si l'habitant est prévenu par courriel, jamais la clé. */
const { api, toast } = inject('contexte')
const referentiel = inject('referentiel')
const relireReferentiel = inject('relireReferentiel')

const ouvert = ref(false)
const statut = ref(null)
const f = ref({})
const erreur = ref('')
const envoi = ref(false)

function modifier(s) {
  statut.value = s
  f.value = { libelle: s.label, couleur: couleurDonnee(s.color, '#6B7280'), ordre: s.sort_order ?? 0, prevenir: !!s.notify }
  erreur.value = ''
  ouvert.value = true
}

async function enregistrer() {
  const libelle = f.value.libelle.trim()
  if (!libelle) { erreur.value = 'Donnez un libellé au statut.'; return }
  envoi.value = true
  const { error } = await api.updateParticiperStatut(statut.value.id, {
    label: libelle,
    color: f.value.couleur,
    sort_order: f.value.ordre,
    notify: f.value.prevenir,
  })
  envoi.value = false
  if (error) { toast(`Le statut n'a pas été enregistré : ${error.message}`, 'error'); return }
  toast('Statut mis à jour.', 'success')
  ouvert.value = false
  relireReferentiel()
}
</script>

<template>
  <div>
    <CarteListe id="ptst-list" :chargement="!referentiel.lu" etiquette="Statuts des signalements">
      <template v-if="!referentiel.statuts.length" #etat>
        <EtatVide :icone="TaskDone01Icon" titre="Aucun statut" texte="Les statuts par défaut se recréent depuis l'onglet Réglages, dans « Valeurs par défaut »." />
      </template>
      <Item v-for="s in referentiel.statuts" :key="s.id" role="listitem" :data-id="s.id" class="transition-colors hover:bg-muted/40">
        <ItemContent class="min-w-0 gap-1.5 sm:flex-row sm:items-center sm:gap-4">
          <ItemTitle class="font-sans sm:w-56"><PastilleEtat :libelle="s.label" :couleur="s.color" /></ItemTitle>
          <ItemDescription class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8rem]">
            <span class="font-mono sm:w-36">{{ s.statut_key }}</span>
            <span class="inline-flex items-center gap-1.5 [&_svg]:size-3.5">
              <Icone :icone="s.notify ? Mail01Icon : NotificationOff01Icon" />
              {{ s.notify ? 'Prévient l\'habitant par courriel' : 'Sans courriel' }}
            </span>
          </ItemDescription>
        </ItemContent>
        <ItemActions class="shrink-0">
          <Button variant="ghost" size="sm" data-edit :aria-label="`Modifier le statut ${s.label}`" @click="modifier(s)">
            <Icone :icone="PencilEdit02Icon" /> Modifier
          </Button>
        </ItemActions>
      </Item>
    </CarteListe>

    <PanneauLateral id="pts-form" v-model="ouvert" titre="Modifier le statut" :sous-titre="statut ? `Clé ${statut.statut_key}. Le cycle de vie ne change pas : vous en choisissez les mots.` : ''">
      <FieldGroup>
        <Field :data-invalid="erreur ? true : undefined">
          <FieldLabel for="pts-label">Libellé</FieldLabel>
          <Input id="pts-label" v-model="f.libelle" maxlength="60" autocomplete="off" :aria-invalid="!!erreur" @input="erreur = ''" />
          <FieldError v-if="erreur">{{ erreur }}</FieldError>
          <FieldDescription v-else>L'habitant le lit sur la carte et sur sa page de suivi.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="pts-color">Couleur</FieldLabel>
          <ChoixCouleur id="pts-color" v-model="f.couleur" />
        </Field>
        <Field>
          <FieldLabel for="pts-order">Place dans la liste</FieldLabel>
          <ChampNombre id="pts-order" v-model="f.ordre" :min="0" :max="99" class="w-28!" />
        </Field>
        <ChampInterrupteur id="pts-notify" v-model="f.prevenir" libelle="Prévenir l'habitant par courriel" aide="Quand ce statut est appliqué, l'habitant reçoit un courriel avec votre message." />
      </FieldGroup>
      <template #pied>
        <Button variant="ghost" class="-ml-2 mr-auto" :disabled="envoi" @click="ouvert = false">Annuler</Button>
        <Button id="pts-save" :disabled="envoi" @click="enregistrer">{{ envoi ? 'Enregistrement…' : 'Enregistrer' }}</Button>
      </template>
    </PanneauLateral>
  </div>
</template>
