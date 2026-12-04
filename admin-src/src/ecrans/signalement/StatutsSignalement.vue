<script setup>
import { computed, inject, ref } from 'vue'
import { ArrowRight02Icon, Mail01Icon, NotificationOff01Icon, PencilEdit02Icon, TaskDone01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import ChampInterrupteur from '@/components/ChampInterrupteur.vue'
import ChampNombre from '@/components/ChampNombre.vue'
import ChoixCouleur from '@/components/ChoixCouleur.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import PanneauLateral from '@/components/PanneauLateral.vue'
import PastilleEtat from '@/components/PastilleEtat.vue'
import { couleurDonnee } from '@/lib/presentation.js'
import { STATUTS_CLOS } from './referentiel.js'
import * as api from '@/lib/api.js'
import { toast } from '@/lib/messages.js'

/* Les mots des statuts (onglet des administrateurs), rangés sur le parcours
 * d'un signalement : à l'arrivée, pendant le traitement, à la clôture. Le
 * parcours est le même partout : on choisit le libellé, la couleur, l'ordre
 * et si l'habitant est prévenu par courriel, jamais la clé. Chaque statut dit
 * combien de signalements le portent aujourd'hui. */
const referentiel = inject('referentiel')
const relireReferentiel = inject('relireReferentiel')

const ouvert = ref(false)
const statut = ref(null)
const f = ref({})
const erreur = ref('')
const envoi = ref(false)
const apercu = inject('apercu')

const ETAPES = [
  { titre: 'À l\'arrivée', texte: 'Le signalement vient d\'être confirmé par l\'habitant.', cles: ['nouveau'] },
  { titre: 'Pendant le traitement', texte: 'L\'équipe s\'en occupe et le dit à l\'habitant.', cles: ['pris_en_compte', 'en_cours'] },
  { titre: 'À la clôture', texte: 'Le signalement est rangé, avec sa raison.', cles: STATUTS_CLOS },
]
const etapes = computed(() => {
  const connues = ETAPES.flatMap((e) => e.cles)
  const autres = referentiel.statuts.filter((x) => !connues.includes(x.statut_key))
  return ETAPES.map((e, i) => ({
    ...e,
    statuts: referentiel.statuts.filter((x) => e.cles.includes(x.statut_key) || (i === ETAPES.length - 1 && autres.includes(x))),
  }))
})
const compte = (n = 0) => (n === 0 ? 'Aucun signalement' : n === 1 ? 'Un signalement' : `${n} signalements`)
const nombres = computed(() => {
  const n = {}
  for (const sig of apercu.lignes) n[sig.statut_key] = (n[sig.statut_key] || 0) + 1
  return n
})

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
  const { error } = await api.resultat(api.updateParticiperStatut(statut.value.id, {
    label: libelle,
    color: f.value.couleur,
    sort_order: f.value.ordre,
    notify: f.value.prevenir,
  }))
  envoi.value = false
  if (error) { toast(`Le statut n'a pas été enregistré : ${error.message}`, 'error'); return }
  toast('Statut mis à jour.', 'success')
  ouvert.value = false
  relireReferentiel()
}
</script>

<template>
  <div>
    <div v-if="!referentiel.lu" class="grid gap-4 lg:grid-cols-3" aria-busy="true">
      <Skeleton v-for="n in 3" :key="n" class="h-64 rounded-4xl" />
    </div>
    <EtatVide v-else-if="!referentiel.statuts.length" seul :icone="TaskDone01Icon" titre="Aucun statut" texte="Les statuts par défaut se recréent depuis l'onglet Réglages, dans « Valeurs par défaut »." />
    <ol v-else id="ptst-list" aria-label="Statuts des signalements, dans l'ordre du parcours" class="grid gap-4 lg:grid-cols-3 lg:gap-8">
      <li v-for="(e, i) in etapes" :key="e.titre" class="relative flex flex-col gap-3">
        <Icone v-if="i < etapes.length - 1" :icone="ArrowRight02Icon" class="absolute top-2 -right-6.5 hidden size-5 text-muted-foreground/60 lg:block" />
        <div class="flex items-center gap-3 px-1">
          <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">{{ i + 1 }}</span>
          <div class="min-w-0">
            <h3 class="text-sm font-semibold">{{ e.titre }}</h3>
            <p class="text-xs text-pretty text-muted-foreground">{{ e.texte }}</p>
          </div>
        </div>
        <ul class="flex flex-col gap-2.5">
          <li
            v-for="x in e.statuts"
            :key="x.id"
            role="listitem"
            :data-id="x.id"
            class="group relative rounded-3xl bg-card p-4 shadow-sm ring-1 ring-foreground/5 transition-shadow hover:shadow-md dark:ring-foreground/10"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0 space-y-1.5">
                <PastilleEtat :libelle="x.label" :couleur="x.color" />
                <p class="font-mono text-xs text-muted-foreground">{{ x.statut_key }}</p>
              </div>
              <Button variant="ghost" size="icon-sm" data-edit :aria-label="`Modifier le statut ${x.label}`" class="relative z-10 shrink-0" @click="modifier(x)">
                <Icone :icone="PencilEdit02Icon" />
              </Button>
            </div>
            <div class="mt-3 flex items-center justify-between gap-2 border-t border-foreground/5 pt-3 text-xs">
              <span :class="['inline-flex items-center gap-1.5 [&_svg]:size-3.5', x.notify ? 'text-foreground' : 'text-muted-foreground']">
                <Icone :icone="x.notify ? Mail01Icon : NotificationOff01Icon" />
                {{ x.notify ? 'Prévient l\'habitant par courriel' : 'Sans courriel' }}
              </span>
              <span class="text-muted-foreground tabular-nums">{{ compte(nombres[x.statut_key]) }}</span>
            </div>
          </li>
        </ul>
      </li>
    </ol>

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
