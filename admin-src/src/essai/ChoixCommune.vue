<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { refDebounced } from '@vueuse/core'
import { ListboxFilter } from 'reka-ui'
import { ArrowRight01Icon, Location01Icon, LocationOffline01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { Command, CommandGroup, CommandItem, CommandList } from '@/components/ui/command'
import { Spinner } from '@/components/ui/spinner'
import Icone from '@/components/Icone.vue'
import { DEMANDE_DEMO } from './liens.js'
import * as mesure from './mesure.js'
import { chercherCommunes, couverts, nomDuTerritoire } from './territoires.js'

/* La commune du visiteur : il tape son nom, l'annuaire officiel propose les
 * communes de ce nom (les plus peuplées d'abord), et chacune dit si
 * l'assistant la couvre et par quel territoire. Une commune couverte ouvre
 * l'essai sur son territoire ; une autre dit qu'elle ne l'est pas encore,
 * propose les territoires couverts de son département et la demande. */
const router = useRouter()
const texte = ref('')
const cherche = refDebounced(texte, 200)
const communes = ref([])
const enCours = ref(false)
const echec = ref(false)
const pasCouverte = ref(null)

let controle = null
watch(cherche, async (q) => {
  // Le nom de la commune choisie, posé dans le champ : rien à chercher
  if (pasCouverte.value && q === pasCouverte.value.nom) return
  controle?.abort()
  pasCouverte.value = null
  echec.value = false
  if (q.trim().length < 2) { communes.value = []; enCours.value = false; return }
  controle = new AbortController()
  enCours.value = true
  try {
    communes.value = await chercherCommunes(q.trim(), controle.signal)
    enCours.value = false
  } catch (e) {
    if (e.name === 'AbortError') return
    communes.value = []
    echec.value = true
    enCours.value = false
  }
})

const rien = computed(() => cherche.value.trim().length >= 2 && !enCours.value && !echec.value && !communes.value.length && !pasCouverte.value)
const nomDe = (t) => t.nom || nomDuTerritoire(t.ville) || t.ville
// Les territoires couverts du département de la commune choisie
const voisins = computed(() => couverts.value.find((d) => d.nom === pasCouverte.value?.departement)?.territoires || [])

function choisir(c) {
  mesure.communeChoisie(c)
  if (!c.territoire) { pasCouverte.value = c; communes.value = []; texte.value = c.nom; return }
  mesure.territoireChoisi(c.territoire.ville, 'search')
  router.push({ name: 'essai', params: { territoire: c.territoire.ville } })
}
function ouvrir(t, depuis) {
  mesure.territoireChoisi(t.ville, depuis)
  router.push({ name: 'essai', params: { territoire: t.ville } })
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div data-slot="input-group" class="relative rounded-[28px]">
      <Command class="rounded-[28px] border bg-card p-0 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.12)] dark:shadow-none">
        <div class="flex items-center gap-3 px-5 sm:px-6">
          <Icone :icone="Search01Icon" class="size-5 shrink-0 text-muted-foreground" />
          <ListboxFilter
            v-model="texte" class="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:h-16 sm:text-lg"
            placeholder="Le nom de votre commune" aria-label="Votre commune" autocomplete="off" data-champ="commune"
          />
          <Spinner v-if="enCours" class="size-4 shrink-0 text-muted-foreground" />
        </div>
        <CommandList v-if="communes.length" class="max-h-[22rem] border-t p-2" data-communes>
          <CommandGroup class="p-0">
            <CommandItem v-for="c in communes" :key="c.code" :value="c.code" class="gap-3 px-3 py-2.5 font-normal" :data-couverte="Boolean(c.territoire)" @select="choisir(c)">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted [&_svg]:size-4"><Icone :icone="c.territoire ? Location01Icon : LocationOffline01Icon" /></span>
              <span class="min-w-0 flex-1">
                <span class="block text-[15px] leading-snug font-medium">{{ c.nom }}</span>
                <span class="block truncate text-xs text-muted-foreground">{{ c.departement }}</span>
              </span>
              <!-- Le nom de la commune garde sa place : celui du territoire, souvent long, se coupe -->
              <span v-if="c.territoire" class="flex max-w-[45%] min-w-0 items-center gap-1.5 text-right text-sm" :title="nomDe(c.territoire)">
                <span class="truncate max-sm:hidden">{{ nomDe(c.territoire) }}</span><span class="sm:hidden">Essayer</span><Icone :icone="ArrowRight01Icon" class="size-4" />
              </span>
              <span v-else class="shrink-0 text-sm text-muted-foreground"><span class="max-sm:hidden">Pas encore couverte</span><span class="sm:hidden">Non couverte</span></span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
        <p v-if="rien" class="border-t px-6 py-4 text-sm text-muted-foreground">Aucune commune ne porte ce nom. Vérifiez l'orthographe, ou tapez le début du nom.</p>
        <p v-if="echec" class="border-t px-6 py-4 text-sm text-muted-foreground">La recherche ne répond pas. Choisissez votre territoire dans la liste plus bas.</p>
      </Command>
      <BorderBeam :size="160" :duration="10" :border-width="1.5" color-from="var(--mod-diagnostic)" color-to="transparent" class="rounded-[28px]" />
    </div>

    <Transition enter-from-class="opacity-0 translate-y-1" enter-active-class="transition duration-300 ease-out">
      <div v-if="pasCouverte" class="flex flex-col gap-4 rounded-[28px] border bg-muted/40 p-5 sm:p-6" role="status" data-non-couverte>
        <div class="flex flex-col gap-1">
          <p class="font-medium text-pretty">{{ pasCouverte.nom }} n'est pas encore couverte par l'assistant.</p>
          <p class="text-sm text-pretty text-muted-foreground">
            {{ voisins.length ? 'Essayez-le sur un territoire de votre département, ou demandez-nous d\'ouvrir le vôtre.' : 'Demandez-nous d\'ouvrir votre territoire : nous vous recontactons.' }}
          </p>
        </div>
        <div v-if="voisins.length" class="flex flex-wrap gap-2">
          <Button v-for="t in voisins" :key="t.ville" variant="outline" size="sm" class="rounded-full bg-background" @click="ouvrir(t, 'nearby')">{{ t.nom }}</Button>
        </div>
        <Button size="lg" as-child class="self-start">
          <a :href="DEMANDE_DEMO" @click="mesure.demoDemandee('uncovered')">Demander votre territoire<Icone :icone="ArrowRight01Icon" data-icon="inline-end" /></a>
        </Button>
      </div>
    </Transition>
  </div>
</template>
