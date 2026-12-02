<script setup>
import { computed, inject, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { GripVertical, Pencil, Tags, Trash2 } from 'lucide-vue-next'
import EtatVide from '@console/ui/EtatVide.vue'
import { bloc, boutonIcone } from '@console/ui/classes.js'
import { couleurCategorie, iconeCategorie, nomCategorie, styleCategorie } from '@console/lib/categories.js'
import FormulaireCategorie from './FormulaireCategorie.vue'

/* Les catégories des projets de l'espace (onglet de Contributions, admins) :
 * leur ordre sur la carte, qu'on change en glissant la poignée ou avec les
 * flèches du clavier, leur nombre de projets, et leur réglage en panneau. */
const { api, toast, confirm } = inject('contexte')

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

const projets = (n) => (n == null ? '' : n === 0 ? 'Aucun projet' : `${n} projet${n > 1 ? 's' : ''}`)
const nomsCouches = (c) => (Array.isArray(c.layers_to_display) ? c.layers_to_display.join(', ') : '')
const total = computed(() => categories.value.length)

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
  const r = await Promise.all(changes.map(({ c, ordre }) => api.updateCategory(c.category, { display_order: ordre }).catch((e) => ({ success: false, error: e.message }))))
  const refus = r.find((x) => !x?.success)
  if (refus) {
    toast(`L'ordre n'a pas pu être enregistré : ${refus.error || 'la base l\'a refusé'}. La liste reprend l'ordre en place : réessayez.`, 'error')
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

// Au clavier : les flèches déplacent, l'ordre part après une courte pause
let minuterie
function clavier(e, i) {
  const vers = e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : null
  if (vers == null) return
  e.preventDefault()
  if (!deplacer(i, vers)) return
  clearTimeout(minuterie)
  minuterie = setTimeout(enregistrerOrdre, 700)
}

/* ── Suppression ── */
async function supprimer(c) {
  const n = comptes.value[c.category]
  const oui = await confirm({
    title: 'Supprimer cette catégorie ?',
    message: n
      ? `« ${nomCategorie(c)} » sera supprimée. Ses ${projets(n).toLowerCase()} restent enregistrés, mais la carte ne les range plus dans aucune catégorie : déplacez-les d'abord vers une autre catégorie pour qu'ils restent visibles.`
      : `« ${nomCategorie(c)} » sera supprimée. Aucun projet ne la porte.`,
    confirmLabel: 'Supprimer',
    danger: true,
  })
  if (!oui) return
  const r = await api.deleteCategory(c.category).catch((e) => ({ success: false, error: e.message }))
  if (!r?.success) { toast(`La catégorie n'a pas pu être supprimée : ${r?.error || 'la base l\'a refusé'}`, 'error'); return }
  toast('Catégorie supprimée', 'success')
  await charger()
}
</script>

<template>
  <div>
    <p class="text-[14px] text-ink-muted dark:text-white/60">
      Leur ordre est celui de la carte publique. Glissez une catégorie par sa poignée pour le changer.
    </p>

    <div :class="[bloc, 'mt-4']" :aria-busy="chargement">
      <div v-if="chargement" class="divide-y divide-line dark:divide-white/[0.06]">
        <div v-for="n in 4" :key="n" class="flex items-center gap-4 px-4 py-4 sm:px-5">
          <div class="h-10 w-10 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" />
          <div class="h-3.5 w-1/3 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/10" />
        </div>
      </div>

      <EtatVide v-else-if="!categories.length" :icone="Tags" titre="Aucune catégorie" texte="Créez la première catégorie : elle donne aux projets leur icône et leur couleur sur la carte, et les range dans son panneau." />

      <ul v-else id="cat-list" ref="liste" class="divide-y divide-line dark:divide-white/[0.06]">
        <li
          v-for="(c, i) in categories"
          :key="c.category"
          :data-category="c.category"
          :class="['adm-cat-card group flex items-center gap-3 px-3 py-3 transition-colors duration-150 sm:gap-4 sm:px-4', glisse === c.category ? 'relative z-[1] bg-paper shadow-pill dark:bg-white/[0.06]' : 'hover:bg-paper dark:hover:bg-white/[0.03]']"
        >
          <button
            type="button"
            :class="[boutonIcone, 'adm-cat-card__drag touch-none', glisse === c.category ? 'cursor-grabbing' : 'cursor-grab']"
            :aria-label="`Déplacer ${nomCategorie(c)}, ${i + 1}e sur ${total}. Flèches haut et bas pour changer sa place.`"
            title="Glisser pour changer l'ordre"
            @pointerdown="saisir($event, c)"
            @keydown="clavier($event, i)"
          >
            <GripVertical class="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            class="adm-cat-card__icon flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] text-white"
            :style="{ background: couleurCategorie(c, '#6B7280') }"
            aria-hidden="true"
          ><i :class="iconeCategorie(c)" /></span>
          <button type="button" class="min-w-0 flex-1 text-left outline-none focus-visible:underline" @click="modifier(c)">
            <span class="adm-cat-card__name block truncate text-[15px] font-medium text-ink dark:text-white">{{ nomCategorie(c) }}</span>
            <span class="mt-0.5 flex flex-wrap items-center gap-x-3 text-[13px] text-ink-muted dark:text-white/60">
              <span v-if="comptes[c.category] != null">{{ projets(comptes[c.category]) }}</span>
              <span v-if="nomsCouches(c)" class="truncate">Couches : {{ nomsCouches(c) }}</span>
            </span>
          </button>
          <svg viewBox="0 0 56 12" class="hidden h-3 w-14 shrink-0 sm:block" aria-hidden="true">
            <line x1="2" y1="6" x2="54" y2="6" stroke-linecap="round" :stroke="couleurCategorie(c, '#6B7280')" :stroke-width="Math.min(Number(styleCategorie(c).weight) || 3, 6)" :stroke-dasharray="styleCategorie(c).dashArray || undefined" />
          </svg>
          <div class="flex shrink-0 items-center gap-0.5">
            <button type="button" :class="boutonIcone" data-action="edit" :aria-label="`Modifier la catégorie ${nomCategorie(c)}`" title="Modifier" @click="modifier(c)">
              <Pencil class="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" :class="[boutonIcone, 'hover:!bg-primary-light hover:!text-primary-ink dark:hover:!bg-red-400/10 dark:hover:!text-red-300']" data-action="delete" :aria-label="`Supprimer la catégorie ${nomCategorie(c)}`" title="Supprimer" @click="supprimer(c)">
              <Trash2 class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </li>
      </ul>
    </div>
    <p class="sr-only" aria-live="polite">{{ annonce }}</p>

    <FormulaireCategorie v-model="formulaire.ouvert" :categorie="formulaire.categorie" :categories="categories" :couches="couches" @enregistre="charger" />
  </div>
</template>
