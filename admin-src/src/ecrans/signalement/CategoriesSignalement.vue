<script setup>
import { inject, reactive, ref } from 'vue'
import { Delete02Icon, MoreHorizontalIcon, PencilEdit02Icon, Tag01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Switch } from '@/components/ui/switch'
import CarteListe from '@/components/CarteListe.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import TuileIcone from '@/components/TuileIcone.vue'
import { ICONE_CATEGORIE } from './referentiel.js'
import FormulaireCategorieSignalement from './FormulaireCategorieSignalement.vue'

/* Ce que les habitants peuvent signaler (onglet des administrateurs) : une
 * ligne par catégorie, qu'on propose ou qu'on masque d'un geste, et qu'on
 * règle en panneau. Les catégories viennent du référentiel de la section,
 * relu après chaque changement pour que la file et sa fiche suivent. */
const { api, toast, confirm } = inject('contexte')
const referentiel = inject('referentiel')
const relireReferentiel = inject('relireReferentiel')

const formulaire = reactive({ ouvert: false, categorie: null })
const restauration = ref(false)

function nouvelle() { formulaire.categorie = null; formulaire.ouvert = true }
function modifier(c) { formulaire.categorie = c; formulaire.ouvert = true }
defineExpose({ nouvelle })

async function basculer(c, active) {
  c.enabled = active
  const { error } = await api.upsertParticiperCategory({ ...c, enabled: active })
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
  const { error } = await api.deleteParticiperCategory(c.id)
  if (error) { toast(`La catégorie n'a pas été supprimée : ${error.message}`, 'error'); return }
  toast('Catégorie supprimée.', 'success')
  relireReferentiel()
}

async function restaurer() {
  restauration.value = true
  const { error } = await api.seedParticiper()
  restauration.value = false
  if (error) { toast(`Les catégories par défaut n'ont pas été recréées : ${error.message}`, 'error'); return }
  toast('Catégories par défaut recréées.', 'success')
  relireReferentiel()
}
</script>

<template>
  <div>
    <CarteListe id="ptcat-list" :chargement="!referentiel.lu" etiquette="Catégories de signalement">
      <template v-if="!referentiel.categories.length" #etat>
        <EtatVide :icone="Tag01Icon" titre="Aucune catégorie" texte="L'habitant choisit une catégorie en signalant. Créez la première, ou reprenez celles proposées par défaut.">
          <Button @click="nouvelle">Nouvelle catégorie</Button>
          <Button variant="outline" :disabled="restauration" @click="restaurer">Reprendre les catégories par défaut</Button>
        </EtatVide>
      </template>
      <Item v-for="c in referentiel.categories" :key="c.id" role="listitem" :data-id="c.id" class="transition-colors hover:bg-muted/40">
        <ItemMedia :class="!c.enabled && 'opacity-50 grayscale'"><TuileIcone :icone="c.icon_class" :couleur="c.color" :repli="ICONE_CATEGORIE" /></ItemMedia>
        <ItemContent class="min-w-0">
          <ItemTitle :class="['font-sans', !c.enabled && 'text-muted-foreground']">
            <button type="button" data-edit class="text-left outline-none hover:underline focus-visible:underline" @click="modifier(c)">{{ c.label }}</button>
          </ItemTitle>
          <ItemDescription class="line-clamp-1 text-[0.8rem]">
            <span class="font-mono">{{ c.category_key }}</span><template v-if="c.help_text"> · {{ c.help_text }}</template>
          </ItemDescription>
        </ItemContent>
        <ItemActions class="shrink-0 gap-1">
          <Switch
            :model-value="c.enabled"
            :data-toggle="c.id"
            :aria-label="c.enabled ? `Masquer « ${c.label} » du formulaire` : `Proposer « ${c.label} » aux habitants`"
            :title="c.enabled ? 'Proposée aux habitants' : 'Masquée du formulaire'"
            class="mr-2"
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
        </ItemActions>
      </Item>
    </CarteListe>

    <FormulaireCategorieSignalement v-model="formulaire.ouvert" :categorie="formulaire.categorie" :categories="referentiel.categories" @enregistre="relireReferentiel" />
  </div>
</template>
