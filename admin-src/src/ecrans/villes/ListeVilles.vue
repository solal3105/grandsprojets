<script setup>
import { computed, inject, ref, watch } from 'vue'
import { Add01Icon, Alert02Icon, Building03Icon, RefreshIcon, Search01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import CarteListe from '@/components/CarteListe.vue'
import ChampRecherche from '@/components/ChampRecherche.vue'
import EnTete from '@/components/EnTete.vue'
import EtatVide from '@/components/EtatVide.vue'
import Icone from '@/components/Icone.vue'
import PaginationListe from '@/components/PaginationListe.vue'
import { suivreLien } from '@/lib/navigation.js'
import { comparable } from '@/lib/texte.js'
import { adresses } from './adresses.js'
import LigneVille from './LigneVille.vue'

/* Toutes les villes de la plateforme, rangées par nom, en pages. On en
 * administre une, on règle sa structure, on la supprime ; la création ouvre
 * son formulaire. Le menu de l'espace suit chaque création et suppression. */
const { store, api, router, toast, confirm } = inject('contexte')
const naviguer = inject('naviguer')

const PAR_PAGE = 20
const villes = ref([])
const chargement = ref(true)
const erreur = ref('')
const recherche = ref('')
const numero = ref(1)
const occupee = ref('')

const nomDe = (v) => v.brand_name?.trim() || v.ville
const parNom = (a, b) => nomDe(a).localeCompare(nomDe(b), 'fr', { sensitivity: 'base' })

async function charger() {
  chargement.value = true
  try {
    villes.value = (await api.getAllCities()) || []
    erreur.value = ''
  } catch (e) {
    // Une liste illisible n'est pas une liste vide : on le dit
    console.error('[administration] villes', e)
    erreur.value = e.message || 'erreur inconnue'
  } finally {
    chargement.value = false
  }
}
charger()

const visibles = computed(() => {
  const q = comparable(recherche.value.trim())
  const liste = q ? villes.value.filter((v) => comparable(`${nomDe(v)} ${v.ville}`).includes(q)) : [...villes.value]
  return liste.sort(parNom)
})
const page = computed(() => visibles.value.slice((numero.value - 1) * PAR_PAGE, numero.value * PAR_PAGE))
watch(recherche, () => { numero.value = 1 })

/** Le menu de l'espace relit la liste des espaces. */
const signalerEspaces = () => document.dispatchEvent(new CustomEvent('adm:espaces'))

function administrer(v) {
  store.setCity(v.ville)
  toast(`Vous administrez maintenant ${nomDe(v)}.`, 'success')
}

function regler(v) {
  store.setCity(v.ville)
  router.navigate('/admin/structure/')
}

async function supprimer(v) {
  const nom = nomDe(v)
  const oui = await confirm({
    title: `Supprimer ${nom} ?`,
    message: `Sa structure (nom, logos, couleur, vue de la carte) est effacée et elle quitte la liste des villes. Ses projets, couches, modules et comptes restent en base. La suppression est définitive.`,
    confirmLabel: 'Supprimer la ville',
    danger: true,
  })
  if (!oui) return
  occupee.value = v.ville
  try {
    await api.deleteCity(v.ville)
    villes.value = villes.value.filter((x) => x.ville !== v.ville)
    toast(`La ville « ${nom} » est supprimée.`, 'success')
    signalerEspaces()
    // L'espace administré n'existe plus : l'administration passe sur une autre ville
    const suivante = [...villes.value].sort(parNom)[0]
    if (store.city === v.ville && suivante) store.setCity(suivante.ville)
  } catch (e) {
    toast(`La ville « ${nom} » n'a pas été supprimée : ${e.message || 'erreur inconnue'}`, 'error')
  } finally {
    occupee.value = ''
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <EnTete titre="Villes">
      <Button id="ville-create-btn" as="a" :href="adresses.nouvelle" @click="suivreLien($event, adresses.nouvelle, { navigate: naviguer })">
        <Icone :icone="Add01Icon" /> Nouvelle ville
      </Button>
    </EnTete>

    <div class="mt-8 mb-4">
      <ChampRecherche id="villes-search" v-model="recherche" etiquette="Rechercher une ville par son nom ou son code" indication="Rechercher une ville" class="sm:w-72" />
    </div>

    <CarteListe id="villes-list" :chargement="chargement" etiquette="Villes">
      <template v-if="erreur || !page.length" #etat>
        <EtatVide v-if="erreur" :icone="Alert02Icon" titre="La liste ne s'est pas chargée" :texte="`${erreur}.`">
          <Button variant="outline" @click="charger"><Icone :icone="RefreshIcon" /> Réessayer</Button>
        </EtatVide>
        <EtatVide v-else-if="recherche.trim()" :icone="Search01Icon" titre="Aucune ville ne correspond" texte="Aucun nom ni code de ville ne contient ce que vous avez saisi.">
          <Button variant="outline" @click="recherche = ''">Effacer la recherche</Button>
        </EtatVide>
        <EtatVide v-else :icone="Building03Icon" titre="Aucune ville pour l'instant" texte="Créez la première ville : elle aura sa carte publique et son espace dans l'administration.">
          <Button as="a" :href="adresses.nouvelle" @click="suivreLien($event, adresses.nouvelle, { navigate: naviguer })">
            <Icone :icone="Add01Icon" /> Nouvelle ville
          </Button>
        </EtatVide>
      </template>
      <LigneVille
        v-for="v in page"
        :key="v.ville"
        :ville="v"
        :active="v.ville === store.city"
        :occupee="occupee === v.ville"
        @administrer="administrer(v)"
        @regler="regler(v)"
        @supprimer="supprimer(v)"
      />
    </CarteListe>
    <PaginationListe v-model="numero" :total="visibles.length" :par-page="PAR_PAGE" class="mt-5" />
  </div>
</template>
