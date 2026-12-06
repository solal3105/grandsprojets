<script setup>
import { computed, inject, reactive, ref } from 'vue'
import { Delete02Icon, MoreHorizontalIcon, PencilEdit02Icon, Tag01Icon } from '@hugeicons/core-free-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { fileDe } from './apercu.js'
import { ICONE_CATEGORIE, couleurCategorieSignalement } from './referentiel.js'
import FormulaireCategorieSignalement from './FormulaireCategorieSignalement.vue'
import * as api from '@/lib/api.js'
import { toast, confirm } from '@/lib/messages.js'
import { accord } from '@/lib/nombres.js'

/* Ce que les habitants peuvent signaler (onglet des administrateurs) : une
 * carte par catégorie, telle que l'habitant la voit (icône, couleur, phrase
 * d'aide), avec ce qu'elle pèse dans les signalements de l'espace et combien
 * attendent encore. On la propose ou la masque d'un geste, on la règle en
 * panneau. Les catégories viennent du référentiel de la section, relu après
 * chaque changement pour que la file et sa fiche suivent. */
const referentiel = inject('referentiel')
const relireReferentiel = inject('relireReferentiel')

const formulaire = reactive({ ouvert: false, categorie: null })
const restauration = ref(false)
const apercu = inject('apercu')

// Le nombre de signalements de chaque catégorie, et ceux qui attendent encore une réponse
const poids = computed(() => {
  const p = {}
  for (const sig of apercu.lignes) {
    const c = (p[sig.category_key] ||= { total: 0, aTraiter: 0 })
    c.total++
    if (fileDe(sig.statut_key) === 'a-traiter') c.aTraiter++
  }
  return p
})
const plusGrand = computed(() => Math.max(1, ...Object.values(poids.value).map((c) => c.total)))

function nouvelle() { formulaire.categorie = null; formulaire.ouvert = true }
function modifier(c) { formulaire.categorie = c; formulaire.ouvert = true }
defineExpose({ nouvelle })

async function basculer(c, active) {
  c.enabled = active
  const { error } = await api.resultat(api.upsertParticiperCategory({ ...c, enabled: active }))
  if (error) {
    c.enabled = !active
    toast(`La catégorie n'a pas changé : ${error.message}`, 'error')
    return
  }
  toast(active ? `« ${c.label} » est proposée aux habitants.` : `« ${c.label} » est masquée du formulaire.`, 'success')
  relireReferentiel()
}

async function supprimer(c) {
  const oui = await confirm({
    title: `Supprimer « ${c.label} » ?`,
    message: 'Les signalements déjà déposés dans cette catégorie gardent sa clé mais perdent son libellé et son icône. Pour ne plus la proposer, masquez-la plutôt.',
    confirmLabel: 'Supprimer',
    danger: true,
  })
  if (!oui) return
  const { error } = await api.resultat(api.deleteParticiperCategory(c.id))
  if (error) { toast(`La catégorie n'a pas été supprimée : ${error.message}`, 'error'); return }
  toast('Catégorie supprimée.', 'success')
  relireReferentiel()
}

async function restaurer() {
  restauration.value = true
  const { error } = await api.resultat(api.seedParticiper())
  restauration.value = false
  if (error) { toast(`Les catégories par défaut n'ont pas été recréées : ${error.message}`, 'error'); return }
  toast('Catégories par défaut recréées.', 'success')
  relireReferentiel()
}
</script>

<template>
  <div>
    <div v-if="!referentiel.lu" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      <Skeleton v-for="n in 3" :key="n" class="h-52 rounded-4xl" />
    </div>
    <EtatVide v-else-if="!referentiel.categories.length" seul :icone="Tag01Icon" titre="Aucune catégorie" texte="L'habitant choisit une catégorie en signalant. Créez la première, ou reprenez celles proposées par défaut.">
      <Button @click="nouvelle">Nouvelle catégorie</Button>
      <Button variant="outline" :disabled="restauration" @click="restaurer">Reprendre les catégories par défaut</Button>
    </EtatVide>
    <div v-else id="ptcat-list" role="list" aria-label="Catégories de signalement" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Card
        v-for="c in referentiel.categories"
        :key="c.id"
        role="listitem"
        :data-id="c.id"
        :class="['relative gap-0 p-5 transition-shadow hover:shadow-md', !c.enabled && 'bg-muted/40 shadow-none']"
      >
        <div class="flex items-start justify-between gap-3">
          <TuileIcone :icone="c.icon_class" :couleur="c.color" :repli="ICONE_CATEGORIE" :class="['size-12 text-lg', !c.enabled && 'opacity-50 grayscale']" />
          <div class="relative z-10 flex items-center gap-1">
            <Switch
              :model-value="c.enabled"
              :data-toggle="c.id"
              :aria-label="c.enabled ? `Masquer « ${c.label} » du formulaire` : `Proposer « ${c.label} » aux habitants`"
              :title="c.enabled ? 'Proposée aux habitants' : 'Masquée du formulaire'"
              class="mr-1"
              @update:model-value="basculer(c, $event)"
            />
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button variant="ghost" size="icon-sm" :aria-label="`Actions de la catégorie ${c.label}`">
                  <Icone :icone="MoreHorizontalIcon" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" class="w-48">
                <DropdownMenuItem data-action="edit" @select="modifier(c)"><Icone :icone="PencilEdit02Icon" /> Modifier</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" data-action="delete" @select="supprimer(c)"><Icone :icone="Delete02Icon" /> Supprimer</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div class="mt-4 min-w-0">
          <h3 :class="['flex flex-wrap items-center gap-2 text-base font-semibold', !c.enabled && 'text-muted-foreground']">
            <button type="button" data-edit class="text-left outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] hover:underline focus-visible:underline" @click="modifier(c)">{{ c.label }}</button>
            <Badge v-if="!c.enabled" variant="outline" class="text-muted-foreground">Masquée</Badge>
          </h3>
          <p class="mt-1 line-clamp-2 min-h-10 text-sm text-pretty text-muted-foreground">{{ c.help_text || 'Pas de phrase d\'aide : l\'habitant ne voit que le libellé.' }}</p>
        </div>

        <div class="mt-5 space-y-2">
          <div class="flex items-baseline justify-between gap-2 text-sm">
            <span><span class="font-heading text-xl font-semibold tabular-nums">{{ poids[c.category_key]?.total || 0 }}</span> <span class="text-muted-foreground">{{ accord(poids[c.category_key]?.total, 'signalement', 'signalements') }}</span></span>
            <span v-if="poids[c.category_key]?.aTraiter" class="text-xs font-medium text-foreground">{{ poids[c.category_key].aTraiter }} à traiter</span>
          </div>
          <div class="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div class="h-full origin-left rounded-full transition-transform duration-700" :style="{ transform: `scaleX(${(poids[c.category_key]?.total || 0) / plusGrand})`, backgroundColor: couleurCategorieSignalement(referentiel, c.category_key) }" />
          </div>
        </div>
      </Card>
    </div>

    <FormulaireCategorieSignalement v-model="formulaire.ouvert" :categorie="formulaire.categorie" :categories="referentiel.categories" @enregistre="relireReferentiel" />
  </div>
</template>
