<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { Add01Icon, Delete02Icon, DragDropVerticalIcon, MoreHorizontalIcon, PencilEdit02Icon, Tag01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import { couleurCategorie, iconeCategorie, nomCategorie, styleCategorie } from '@/lib/categories.js'
import { pluriel } from '@/lib/nombres.js'
import FormulaireCategorie from './FormulaireCategorie.vue'
import PanneauPublic from './PanneauPublic.vue'
import * as api from '@/lib/api.js'
import { toast, confirm } from '@/lib/messages.js'

/* Les catégories des projets de l'espace (onglet de la section Carte, admins) :
 * leur ordre sur la carte, qu'on change en glissant la poignée ou avec les
 * flèches du clavier, leur nombre de projets, et leur réglage en panneau. */

const categories = ref([])
const couches = ref([])
const comptes = ref({})
const chargement = ref(true)
const liste = ref(null)
const formulaire = reactive({ ouvert: false, categorie: null })
const annonce = ref('')
const glisse = ref(null)

async function charger() {
  const [cats, lues] = await Promise.all([
    api.getCategories().catch(() => []),
    api.getLayers().catch(() => []),
  ])
  categories.value = cats || []
  couches.value = lues || []
  chargement.value = false
  // Le nombre de projets de chaque catégorie, sans retenir l'affichage
  const nombres = await Promise.all(categories.value.map((c) =>
    api.listContributions({ category: c.category, page: 1, pageSize: 1 }).then((r) => r.count).catch(() => null)))
  comptes.value = Object.fromEntries(categories.value.map((c, i) => [c.category, nombres[i]]))
}
onMounted(charger)

function nouvelle() { formulaire.categorie = null; formulaire.ouvert = true }
function modifier(c) { formulaire.categorie = c; formulaire.ouvert = true }
defineExpose({ nouvelle })

const projets = (n) => (n == null ? '' : n === 0 ? 'Aucun projet' : pluriel(n, 'projet', 'projets'))
const nomsCouches = (c) => (Array.isArray(c.layers_to_display) ? c.layers_to_display.join(', ') : '')
const total = computed(() => categories.value.length)
// La part de la catégorie, rapportée à la plus fournie : une barre pleine pour celle-ci
const part = (c) => {
  const max = Math.max(0, ...Object.values(comptes.value).filter((n) => n != null))
  return max ? Math.round(((comptes.value[c.category] || 0) / max) * 100) : 0
}

/* ── Ordre ── */
function deplacer(de, vers) {
  if (vers < 0 || vers >= categories.value.length || de === vers) return false
  const l = [...categories.value]
  const [c] = l.splice(de, 1)
  l.splice(vers, 0, c)
  categories.value = l
  annonce.value = `${nomCategorie(c)} : ${vers + 1}e sur ${total.value}`
  return true
}
async function enregistrerOrdre() {
  const changes = categories.value.map((c, i) => ({ c, ordre: (i + 1) * 10 })).filter(({ c, ordre }) => c.display_order !== ordre)
  if (!changes.length) return
  const refus = (await Promise.allSettled(changes.map(({ c, ordre }) => api.updateCategory(c.category, { display_order: ordre })))).find((r) => r.status === 'rejected')
  if (refus) {
    toast(`L'ordre n'a pas pu être enregistré : ${refus.reason?.message || 'la base l\'a refusé'}. La liste reprend l'ordre en place : réessayez.`, 'error')
    await charger()
    return
  }
  changes.forEach(({ c, ordre }) => { c.display_order = ordre })
  toast('Ordre enregistré', 'success')
}

// À la souris ou au doigt : la ligne suit le pointeur, l'ordre part au lâcher.
// Le suivi se fait sur la fenêtre : la ligne saisie change de place dans la
// liste pendant le geste, et la poignée n'en reçoit plus les événements.
// Près du haut ou du bas de l'écran, la page défile pour atteindre le reste
// d'une longue liste, même si le doigt ne bouge plus.
const BORD = 72
let pointeur = null
let pointeurY = 0
let defilement = 0
function placer() {
  const lignes = [...liste.value.querySelectorAll('[data-category]')]
  const sous = lignes.findIndex((l) => { const r = l.getBoundingClientRect(); return pointeurY >= r.top && pointeurY < r.bottom })
  const vers = sous !== -1 ? sous : (pointeurY < lignes[0].getBoundingClientRect().top ? 0 : lignes.length - 1)
  deplacer(categories.value.findIndex((x) => x.category === glisse.value), vers)
}
function defiler() {
  const pas = pointeurY < BORD ? -(BORD - pointeurY) / 6 : pointeurY > innerHeight - BORD ? (pointeurY - innerHeight + BORD) / 6 : 0
  if (pas) { scrollBy(0, pas); placer() }
  defilement = requestAnimationFrame(defiler)
}
function suivre(e) {
  if (e.pointerId !== pointeur) return
  pointeurY = e.clientY
  placer()
}
function arreter() {
  cancelAnimationFrame(defilement)
  removeEventListener('pointermove', suivre)
  removeEventListener('pointerup', lacher)
  removeEventListener('pointercancel', lacher)
}
function lacher(e) {
  if (e.pointerId !== pointeur) return
  arreter()
  glisse.value = null
  enregistrerOrdre()
}
function saisir(e, c) {
  if (glisse.value) return
  e.preventDefault()
  glisse.value = c.category
  pointeur = e.pointerId
  pointeurY = e.clientY
  addEventListener('pointermove', suivre)
  addEventListener('pointerup', lacher)
  addEventListener('pointercancel', lacher)
  defilement = requestAnimationFrame(defiler)
}
onBeforeUnmount(arreter)

// Au clavier : les flèches déplacent, l'ordre part après une courte pause.
// La ligne qui monte est retirée puis reposée dans la page, et perd le focus :
// sa poignée le reprend.
let minuterie
function clavier(e, i) {
  const vers = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : null
  if (vers == null) return
  e.preventDefault()
  const poignee = e.currentTarget
  if (!deplacer(i, vers)) return
  nextTick(() => poignee.focus())
  clearTimeout(minuterie)
  minuterie = setTimeout(enregistrerOrdre, 700)
}

/* ── Suppression ── */
async function supprimer(c) {
  const n = comptes.value[c.category]
  const oui = await confirm({
    title: 'Supprimer cette catégorie ?',
    message: !n
      ? `« ${nomCategorie(c)} » sera supprimée. Aucun projet ne la porte.`
      : n === 1
        ? `« ${nomCategorie(c)} » sera supprimée. Son projet reste enregistré, mais la carte ne le range plus dans aucune catégorie : déplacez-le d'abord vers une autre catégorie pour qu'il reste visible.`
        : `« ${nomCategorie(c)} » sera supprimée. Ses ${projets(n).toLowerCase()} restent enregistrés, mais la carte ne les range plus dans aucune catégorie : déplacez-les d'abord vers une autre catégorie pour qu'ils restent visibles.`,
    confirmLabel: 'Supprimer',
    danger: true,
  })
  if (!oui) return
  try {
    await api.deleteCategory(c.category)
  } catch (e) {
    toast(`La catégorie n'a pas pu être supprimée : ${e.message}`, 'error')
    return
  }
  toast('Catégorie supprimée', 'success')
  await charger()
}
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
    <div class="overflow-hidden rounded-4xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10" :aria-busy="chargement">
      <ul v-if="chargement" class="divide-y" aria-hidden="true">
        <li v-for="n in 4" :key="n" class="flex items-center gap-4 px-4 py-4 sm:px-5">
          <Skeleton class="size-11 rounded-2xl" />
          <div class="flex-1 space-y-2">
            <Skeleton class="h-4 w-1/3" />
            <Skeleton class="h-3 w-1/5" />
          </div>
        </li>
      </ul>

      <EtatVide v-else-if="!categories.length" :icone="Tag01Icon" titre="Aucune catégorie" texte="Créez la première catégorie : elle donne aux projets leur icône et leur couleur sur la carte, et les range dans son panneau." />

      <ul v-else id="cat-list" ref="liste" class="divide-y">
        <li
          v-for="(c, i) in categories"
          :key="c.category"
          :data-category="c.category"
          :class="['group flex items-center gap-3 py-3 pr-3 pl-2 transition-colors sm:gap-4 sm:pr-5 sm:pl-3', glisse === c.category ? 'relative z-[1] bg-muted shadow-lg' : 'hover:bg-muted/40']"
        >
          <Button
            variant="ghost"
            size="icon-sm"
            :class="['touch-none text-muted-foreground', glisse === c.category ? 'cursor-grabbing' : 'cursor-grab']"
            :aria-label="`Déplacer ${nomCategorie(c)}, ${i + 1}e sur ${total}. Flèches haut et bas pour changer sa place.`"
            title="Glisser pour changer l'ordre"
            @pointerdown="saisir($event, c)"
            @keydown="clavier($event, i)"
          >
            <Icone :icone="DragDropVerticalIcon" />
          </Button>
          <span
            class="flex size-11 shrink-0 items-center justify-center rounded-2xl text-base text-white shadow-sm"
            :style="{ background: couleurCategorie(c, '#6B7280') }"
            aria-hidden="true"
          ><i :class="iconeCategorie(c)" /></span>
          <button type="button" class="min-w-0 flex-1 text-left outline-none focus-visible:underline" @click="modifier(c)">
            <span class="block truncate font-medium">{{ nomCategorie(c) }}</span>
            <span class="mt-0.5 flex flex-wrap items-center gap-x-3 text-[0.8rem] text-muted-foreground">
              <span v-if="comptes[c.category] != null" class="inline-flex items-center gap-2">
                <span class="h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span class="block h-full rounded-full" :style="{ width: `${part(c)}%`, background: couleurCategorie(c, '#6B7280') }" />
                </span>
                {{ projets(comptes[c.category]) }}
              </span>
              <span v-if="nomsCouches(c)" class="truncate">Couches : {{ nomsCouches(c) }}</span>
            </span>
          </button>
          <svg viewBox="0 0 56 12" class="hidden h-3 w-14 shrink-0 sm:block" aria-hidden="true">
            <line x1="2" y1="6" x2="54" y2="6" stroke-linecap="round" :stroke="couleurCategorie(c, '#6B7280')" :stroke-width="Math.min(Number(styleCategorie(c).weight) || 3, 6)" :stroke-dasharray="styleCategorie(c).dashArray || undefined" />
          </svg>
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button variant="ghost" size="icon-sm" :aria-label="`Actions de la catégorie ${nomCategorie(c)}`">
                <Icone :icone="MoreHorizontalIcon" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-48">
              <DropdownMenuItem data-action="edit" @select="modifier(c)"><Icone :icone="PencilEdit02Icon" /> Modifier</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" data-action="delete" @select="supprimer(c)"><Icone :icone="Delete02Icon" /> Supprimer</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </li>
      </ul>
    </div>
    <!-- L'ordre de la liste est celui du panneau de la carte publique : on le voit ici -->
    <aside v-if="categories.length" class="max-lg:hidden lg:sticky lg:top-8" aria-label="Sur la carte publique">
      <h2 class="px-1 text-sm font-medium">Sur la carte publique</h2>
      <PanneauPublic :categories="categories" class="mt-3" />
    </aside>
    <p class="sr-only" aria-live="polite">{{ annonce }}</p>

    <FormulaireCategorie v-model="formulaire.ouvert" :categorie="formulaire.categorie" :categories="categories" :couches="couches" @enregistre="charger" />
  </div>
</template>
