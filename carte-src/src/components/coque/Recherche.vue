<script setup>
import { refDebounced } from '@vueuse/core'
import { ListboxFilter } from 'reka-ui'
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Location01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import Photo from '@/components/Photo.vue'
import { Button } from '@/components/ui/button'
import { Command, CommandGroup, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { InputGroup, InputGroupAddon } from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import { chercherAdresses } from '@/lib/donnees/adresses.js'
import { lireReglage, lireSignalements } from '@/lib/donnees/participer.js'
import { lireProjets } from '@/lib/donnees/projets.js'
import { lireChantiers } from '@/lib/donnees/travaux.js'
import { adresseVisee } from '@/vues/participer/visee.js'
import { periodeCourte } from '@/vues/travaux/etat.js'
import { pluriel } from '@admin/nombres.js'
import { comparable } from '@admin/texte.js'

/* Une seule recherche pour toute la carte : un projet, un chantier, un
 * signalement, ou une adresse (Géoplateforme). Elle ne lit que les modules
 * que l'espace a ouverts, et seulement quand on l'ouvre. Choisir un résultat
 * ouvre son module et le montre sur la carte. Les résultats suivent la frappe ;
 * seules les adresses, demandées au réseau, attendent qu'elle se pose.
 *
 * Pendant un signalement (?signaler= du module Signalement), on y cherche le
 * lieu : les adresses viennent d'abord, en choisir une y place le repère sans
 * fermer le formulaire (visee.js), et la recherche dit qu'ouvrir autre chose
 * le fermerait, avec ce qui y est écrit. */
const props = defineProps({ espace: { type: Object, required: true } })
const ouvert = defineModel('open', { type: Boolean, default: false })
const emit = defineEmits(['adresse'])
const route = useRoute()
const router = useRouter()
const enSignalement = computed(() => route.params.module === 'participer' && route.query.signaler != null)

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
 * place, comme par la touche Début du champ. Pendant un signalement, les
 * adresses arrivées prennent la tête et la mise en avant : Entrée ne mène
 * pas à un projet tapé avant elles. */
async function premierEnAvant(forcer = false) {
  await nextTick()
  const champ = filtre.value?.$el
  if (champ && (forcer || !champ.hasAttribute('aria-activedescendant'))) champ.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }))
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
    premierEnAvant(enSignalement.value && adresses.value.length > 0)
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
  if (enSignalement.value) adresseVisee.value = a
  emit('adresse', a)
}

/* Les groupes de résultats, chacun ligne par ligne comme il s'affiche ;
 * pendant un signalement, les adresses d'abord. */
const groupes = computed(() => {
  const autres = [
    { cle: 'projets', titre: mots.value.length ? 'Projets' : 'Projets récents', lignes: projets.value.map((p) => ({
      valeur: `p${p.id}`, nom: p.nom, detail: categorieProjet(p)?.nom || p.categorie, image: p.couverture,
      icone: categorieProjet(p)?.icone, couleur: categorieProjet(p)?.couleur, choisir: () => aller('carte', { projet: p.id }),
    })) },
    { cle: 'chantiers', titre: 'Chantiers', lignes: chantiers.value.map((c) => ({
      valeur: `c${c.cle}`, nom: c.nom, detail: `${c.adresse || c.commune} · ${periodeCourte(c)}`,
      icone: c.icone || 'fa-solid fa-road-barrier', couleur: module('travaux')?.couleur, choisir: () => aller('travaux', { chantier: c.cle }),
    })) },
    { cle: 'signalements', titre: 'Signalements', lignes: signalements.value.map((s) => ({
      valeur: `s${s.id}`, nom: `${s.cat?.nom || 'Signalement'} · ${s.reference}`, detail: s.adresse || s.description,
      icone: s.cat?.icone, couleur: s.cat?.couleur, choisir: () => aller('participer', { signalement: s.id }),
    })) },
  ]
  const lieux = { cle: 'adresses', titre: 'Adresses', lignes: adresses.value.map((a) => ({
    valeur: `a${a.id}`, nom: a.nom, detail: a.lieu, lieu: true, choisir: () => choisirAdresse(a),
  })) }
  return enSignalement.value ? [lieux, ...autres] : [...autres, lieux]
})

// « Rien » attend la réponse des adresses pour ce qui est tapé
const posee = computed(() => texte.value.trim() && cherche.value === texte.value && !enCours.value)
const rien = computed(() => texte.value.trim().length >= 3 && posee.value && !sansAdresses.value && groupes.value.every((g) => !g.lignes.length))

/* Ce que trouve la frappe, dit au lecteur d'écran une fois la liste complète
 * (les adresses arrivent les dernières) : combien, et de quoi. */
const NOMS = { projets: ['projet', 'projets'], chantiers: ['chantier', 'chantiers'], signalements: ['signalement', 'signalements'], adresses: ['adresse', 'adresses'] }
const bilan = computed(() => {
  if (!donnees.value || !posee.value) return ''
  const panne = sansAdresses.value ? ' La recherche d\'adresses ne répond pas.' : ''
  if (rien.value) return `Rien ne correspond à « ${texte.value} ». Essayez un autre mot, ou une adresse avec sa commune.`
  const trouves = groupes.value.filter((g) => g.lignes.length)
  const total = trouves.reduce((n, g) => n + g.lignes.length, 0)
  if (!total) return `Aucun résultat.${panne}`
  const detail = trouves.map((g) => pluriel(g.lignes.length, ...NOMS[g.cle])).join(', ')
  return `${pluriel(total, 'résultat', 'résultats')} : ${detail}.${panne}`
})
</script>

<template>
  <Dialog v-model:open="ouvert">
    <DialogContent :show-close-button="false" class="top-[12vh] translate-y-0 gap-0 overflow-hidden rounded-[28px]! p-0 sm:max-w-xl">
      <DialogTitle class="sr-only">Chercher sur la carte</DialogTitle>
      <Command class="rounded-none bg-transparent p-0">
        <InputGroup class="m-2.5 mb-0 h-12 w-auto rounded-[18px]">
          <InputGroupAddon><Icone :icone="Search01Icon" class="size-5" /></InputGroupAddon>
          <ListboxFilter
            ref="filtre"
            v-model="texte"
            auto-focus
            data-slot="input-group-control"
            class="h-full min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-muted-foreground"
            placeholder="Un projet, un chantier, une adresse…"
            aria-label="Chercher"
          />
          <InputGroupAddon v-if="enCours || !donnees" align="inline-end"><Spinner class="size-4" /></InputGroupAddon>
        </InputGroup>
        <!-- Lue à l'ouverture avec le champ ; visible pendant un signalement, qu'elle protège -->
        <DialogDescription v-if="enSignalement" class="border-b px-5 py-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
          Choisissez une adresse : le repère de votre signalement s'y place, et le formulaire reste ouvert.
          Ouvrir un projet, un chantier ou un signalement fermerait le formulaire, et ce que vous y avez écrit serait perdu.
        </DialogDescription>
        <DialogDescription v-else class="sr-only">Un projet, un chantier, un signalement ou une adresse.</DialogDescription>
        <p role="status" class="sr-only">{{ bilan }}</p>
        <CommandList class="max-h-[min(60vh,32rem)] p-2">
          <p v-if="rien" class="px-4 py-10 text-center text-sm text-muted-foreground" aria-hidden="true">
            Rien ne correspond à « {{ texte }} ». Essayez un autre mot, ou une adresse avec sa commune.
          </p>
          <template v-for="g in groupes" :key="g.cle">
            <div v-if="g.cle === 'adresses' && sansAdresses" class="flex flex-col items-center gap-3 px-4 py-6 text-center text-sm text-muted-foreground">
              <p>La recherche d'adresses ne répond pas, ou la connexion est coupée. Vérifiez votre connexion, puis réessayez.</p>
              <Button variant="outline" size="sm" @click="chercher(cherche)">Réessayer</Button>
            </div>
            <CommandGroup v-if="g.lignes.length" :heading="g.titre">
              <CommandItem v-for="l in g.lignes" :key="l.valeur" :value="l.valeur" class="gap-3 py-2" @select="l.choisir">
                <span v-if="l.lieu" class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted"><Icone :icone="Location01Icon" class="size-4" /></span>
                <Photo v-else-if="l.image" :src="l.image" format="petite" loading="lazy" class="size-10 shrink-0 rounded-xl object-cover" />
                <IconeDonnee v-else :icone="l.icone" :couleur="l.couleur" class="size-10 rounded-xl" />
                <span class="min-w-0 flex-1">
                  <span class="block truncate">{{ l.nom }}</span>
                  <span class="block truncate text-xs font-normal text-muted-foreground">{{ l.detail }}</span>
                </span>
              </CommandItem>
            </CommandGroup>
          </template>
        </CommandList>
      </Command>
    </DialogContent>
  </Dialog>
</template>
