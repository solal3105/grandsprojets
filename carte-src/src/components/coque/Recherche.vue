<script setup>
import { refDebounced } from '@vueuse/core'
import { ListboxFilter } from 'reka-ui'
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Location01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import { Button } from '@/components/ui/button'
import { Command, CommandGroup, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { chercherAdresses } from '@/lib/donnees/adresses.js'
import { lireReglage, lireSignalements } from '@/lib/donnees/participer.js'
import { lireProjets } from '@/lib/donnees/projets.js'
import { lireChantiers } from '@/lib/donnees/travaux.js'
import { periodeCourte } from '@/vues/travaux/etat.js'
import { comparable } from '@admin/texte.js'

/* Une seule recherche pour toute la carte : un projet, un chantier, un
 * signalement, ou une adresse (Géoplateforme). Elle ne lit que les modules
 * que l'espace a ouverts, et seulement quand on l'ouvre. Choisir un résultat
 * ouvre son module et le montre sur la carte. Les résultats suivent la frappe ;
 * seules les adresses, demandées au réseau, attendent qu'elle se pose. */
const props = defineProps({ espace: { type: Object, required: true } })
const ouvert = defineModel('open', { type: Boolean, default: false })
const emit = defineEmits(['adresse'])
const router = useRouter()

const texte = ref('')
const cherche = refDebounced(texte, 180)
const filtre = ref(null)
const donnees = ref(null)
const adresses = ref([])
const enCours = ref(false)
// La recherche d'adresses n'a pas répondu (coupure, panne) : ce n'est pas « rien ne correspond »
const sansAdresses = ref(false)

const module = (cle) => props.espace.modules.find((m) => m.cle === cle)

async function charger() {
  if (donnees.value) return
  const [projets, chantiers, participer] = await Promise.all([
    module('carte') ? lireProjets(props.espace.ville).catch(() => []) : [],
    module('travaux') ? lireChantiers(props.espace.ville, module('travaux').config).then((r) => r.chantiers).catch(() => []) : [],
    module('participer') ? Promise.all([lireReglage(props.espace.ville), lireSignalements(props.espace.ville)]).catch(() => null) : null,
  ])
  const categories = new Map((participer?.[0].categories || []).map((c) => [c.cle, c]))
  donnees.value = {
    projets: projets.map((p) => ({ ...p, cherche: comparable(`${p.nom} ${p.categorie} ${p.resume}`) })),
    chantiers: chantiers.map((c) => ({ ...c, cherche: comparable(`${c.nom} ${c.nature} ${c.adresse} ${c.commune}`) })),
    signalements: (participer?.[1].liste || []).map((s) => ({
      ...s,
      cat: categories.get(s.categorie),
      cherche: comparable(`${s.reference} ${categories.get(s.categorie)?.nom || ''} ${s.adresse} ${s.description}`),
    })),
  }
}
watch(ouvert, async (o) => {
  if (!o) { texte.value = ''; return }
  await charger()
  premierEnAvant()
})

/* La frappe met en avant le premier résultat, qu'Entrée choisit. Ce qui arrive
 * après elle (les projets lus à l'ouverture, les adresses) peut remplacer
 * celui qui l'était : si plus aucun ne l'est, le premier de la liste prend sa
 * place, comme par la touche Début du champ. */
async function premierEnAvant() {
  await nextTick()
  const champ = filtre.value?.$el
  if (champ && !champ.hasAttribute('aria-activedescendant')) champ.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }))
}

const mots = computed(() => comparable(texte.value).split(/\s+/).filter(Boolean))
const trouve = (liste, n) => (mots.value.length ? liste.filter((x) => mots.value.every((m) => x.cherche.includes(m))).slice(0, n) : [])

const projets = computed(() => {
  if (!donnees.value) return []
  return mots.value.length ? trouve(donnees.value.projets, 6) : donnees.value.projets.slice(0, 5)
})
const chantiers = computed(() => (donnees.value ? trouve(donnees.value.chantiers, 4) : []))
const signalements = computed(() => (donnees.value ? trouve(donnees.value.signalements, 4) : []))

let controleur = null
async function chercher(q) {
  controleur?.abort()
  sansAdresses.value = false
  // Trop court pour chercher une adresse : la recherche partie, abandonnée, ne fait plus attendre
  if (q.trim().length < 3) {
    adresses.value = []
    enCours.value = false
    return
  }
  const frappe = new AbortController()
  controleur = frappe
  enCours.value = true
  try {
    adresses.value = await chercherAdresses(q, props.espace, frappe.signal)
    premierEnAvant()
  } catch {
    // Une frappe plus récente a pris la main : c'est sa réponse qui compte
    if (frappe.signal.aborted) return
    adresses.value = []
    sansAdresses.value = true
  }
  enCours.value = false
}
watch(cherche, chercher)

const categorieProjet = (p) => props.espace.categories.find((c) => c.cle === p.categorie)

function aller(cle, requete) {
  ouvert.value = false
  router.push({ name: 'carte', params: { ville: props.espace.ville, module: cle }, query: requete })
}
function choisirAdresse(a) {
  ouvert.value = false
  emit('adresse', a)
}

// « Rien » attend la réponse des adresses pour ce qui est tapé
const rien = computed(() => texte.value.trim().length >= 3 && cherche.value === texte.value && !enCours.value && !sansAdresses.value
  && !projets.value.length && !chantiers.value.length && !signalements.value.length && !adresses.value.length)
</script>

<template>
  <Dialog v-model:open="ouvert">
    <DialogContent :show-close-button="false" class="top-[12vh] translate-y-0 gap-0 overflow-hidden rounded-[28px]! p-0 sm:max-w-xl">
      <DialogTitle class="sr-only">Chercher sur la carte</DialogTitle>
      <DialogDescription class="sr-only">Un projet, un chantier, un signalement ou une adresse.</DialogDescription>
      <Command class="rounded-none bg-transparent p-0">
        <div class="flex items-center gap-3 border-b px-5">
          <Icone :icone="Search01Icon" class="size-5 shrink-0 text-muted-foreground" />
          <ListboxFilter
            ref="filtre"
            v-model="texte"
            auto-focus
            class="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
            placeholder="Un projet, un chantier, une adresse…"
            aria-label="Chercher"
          />
          <Spinner v-if="enCours || !donnees" class="size-4 shrink-0 text-muted-foreground" />
        </div>
        <CommandList class="max-h-[min(60vh,32rem)] p-2">
          <p v-if="rien" class="px-4 py-10 text-center text-sm text-muted-foreground">
            Rien ne correspond à « {{ texte }} ». Essayez un autre mot, ou une adresse avec sa commune.
          </p>
          <CommandGroup v-if="projets.length" :heading="mots.length ? 'Projets' : 'Projets récents'">
            <CommandItem v-for="p in projets" :key="`p${p.id}`" :value="`p${p.id}`" class="gap-3 py-2" @select="aller('carte', { projet: p.id })">
              <img v-if="p.couverture" :src="p.couverture" alt="" loading="lazy" class="size-10 shrink-0 rounded-xl object-cover" />
              <IconeDonnee v-else :icone="categorieProjet(p)?.icone" :couleur="categorieProjet(p)?.couleur" class="size-10 rounded-xl" />
              <span class="min-w-0 flex-1">
                <span class="block truncate">{{ p.nom }}</span>
                <span class="block truncate text-xs font-normal text-muted-foreground">{{ categorieProjet(p)?.nom || p.categorie }}</span>
              </span>
            </CommandItem>
          </CommandGroup>
          <CommandGroup v-if="chantiers.length" heading="Chantiers">
            <CommandItem v-for="c in chantiers" :key="`c${c.cle}`" :value="`c${c.cle}`" class="gap-3 py-2" @select="aller('travaux', { chantier: c.cle })">
              <IconeDonnee :icone="c.icone || 'fa-solid fa-road-barrier'" :couleur="module('travaux')?.couleur" class="size-10 rounded-xl" />
              <span class="min-w-0 flex-1">
                <span class="block truncate">{{ c.nom }}</span>
                <span class="block truncate text-xs font-normal text-muted-foreground">{{ c.adresse || c.commune }} · {{ periodeCourte(c) }}</span>
              </span>
            </CommandItem>
          </CommandGroup>
          <CommandGroup v-if="signalements.length" heading="Signalements">
            <CommandItem v-for="s in signalements" :key="`s${s.id}`" :value="`s${s.id}`" class="gap-3 py-2" @select="aller('participer', { signalement: s.id })">
              <IconeDonnee :icone="s.cat?.icone" :couleur="s.cat?.couleur" class="size-10 rounded-xl" />
              <span class="min-w-0 flex-1">
                <span class="block truncate">{{ s.cat?.nom || 'Signalement' }} · {{ s.reference }}</span>
                <span class="block truncate text-xs font-normal text-muted-foreground">{{ s.adresse || s.description }}</span>
              </span>
            </CommandItem>
          </CommandGroup>
          <div v-if="sansAdresses" class="flex flex-col items-center gap-3 px-4 py-6 text-center text-sm text-muted-foreground">
            <p>La recherche d'adresses ne répond pas, ou la connexion est coupée. Vérifiez votre connexion, puis réessayez.</p>
            <Button variant="outline" size="sm" @click="chercher(cherche)">Réessayer</Button>
          </div>
          <CommandGroup v-if="adresses.length" heading="Adresses">
            <CommandItem v-for="a in adresses" :key="`a${a.id}`" :value="`a${a.id}`" class="gap-3 py-2" @select="choisirAdresse(a)">
              <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted"><Icone :icone="Location01Icon" class="size-4" /></span>
              <span class="min-w-0 flex-1">
                <span class="block truncate">{{ a.nom }}</span>
                <span class="block truncate text-xs font-normal text-muted-foreground">{{ a.lieu }}</span>
              </span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </DialogContent>
  </Dialog>
</template>
