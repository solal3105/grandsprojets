<script setup>
import { inject, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Building03Icon, MapsGlobal01Icon } from '@hugeicons/core-free-icons'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import BarreEnregistrement from '@/components/BarreEnregistrement.vue'
import ChoixVue from '@/components/ChoixVue.vue'
import EnTete from '@/components/EnTete.vue'
import LienRetour from '@/components/LienRetour.vue'
import SectionFormulaire from '@/components/SectionFormulaire.vue'
import { comparable } from '@/lib/texte.js'
import { adresses } from './adresses.js'

/* La création d'une ville : son nom, son code (celui de l'adresse de sa carte,
 * proposé d'après le nom) et la vue sur laquelle sa carte s'ouvre. Le reste
 * (logos, couleur, boutons) se règle ensuite dans sa page Structure, où mène
 * la création. */
const { store, api, router, toast, confirm } = inject('contexte')
const naviguer = inject('naviguer')

const FRANCE = { centre: [2.35, 46.85], zoom: 5 }
const COULEUR_PAR_DEFAUT = '#14AE5C'
const FORME_CODE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
// « global » marque le compte d'un super administrateur : aucune ville ne le porte
const RESERVES = new Set(['global'])

const f = reactive({ nom: '', code: '', vue: null })
const erreurs = reactive({ nom: '', code: '', vue: '' })
const codeSaisi = ref(false)
const envoi = ref(false)
const fonds = ref([])
const racine = ref(null)
api.getBasemaps().then((l) => { fonds.value = l || [] }).catch(() => {})

/** Le code tiré d'un nom : « Saint-Étienne Métropole » donne saint-etienne-metropole. */
const codeDe = (nom) => comparable(nom).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)

// Le code suit le nom tant qu'on ne l'a pas écrit soi-même
watch(() => f.nom, (nom) => {
  if (nom.trim()) erreurs.nom = ''
  if (!codeSaisi.value) f.code = codeDe(nom)
})
watch(() => f.code, () => { erreurs.code = '' })
watch(() => f.vue, (v) => { if (v) erreurs.vue = '' })
function saisirCode(valeur) {
  codeSaisi.value = valeur.trim() !== ''
  f.code = valeur.toLowerCase().replace(/\s+/g, '-')
}

const modifie = () => !!(f.nom.trim() || f.vue)
function avantDeQuitter(e) { if (modifie() && !envoi.value) { e.preventDefault(); e.returnValue = '' } }
window.addEventListener('beforeunload', avantDeQuitter)
onBeforeUnmount(() => window.removeEventListener('beforeunload', avantDeQuitter))

async function quitter(e) {
  // Un clic qui ouvre un nouvel onglet garde le comportement du navigateur
  if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return
  e?.preventDefault()
  if (modifie() && !(await confirm({ title: 'Quitter sans créer la ville ?', message: 'Ce que vous avez saisi sera perdu.', confirmLabel: 'Quitter', danger: true }))) return
  naviguer(adresses.liste)
}

const element = (id) => racine.value?.getRootNode()?.getElementById(id)

function refusCode(code) {
  if (!code) return 'Donnez un code à la ville.'
  if (!FORME_CODE.test(code)) return 'Le code ne prend que des lettres minuscules sans accent, des chiffres et des tirets entre eux.'
  if (RESERVES.has(code)) return 'Ce code est réservé : choisissez-en un autre.'
  return ''
}

/** Une erreur par champ ; la page mène à la première et dit ce qui manque. */
function signaler() {
  const premier = [['nom', 'ville-nom'], ['code', 'ville-code'], ['vue', 'ville-vue']].find(([c]) => erreurs[c])
  if (!premier) return true
  toast(erreurs[premier[0]], 'error')
  const el = element(premier[1])
  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  el?.focus({ preventScroll: true })
  return false
}

async function creer() {
  if (envoi.value) return
  const nom = f.nom.trim()
  erreurs.nom = nom ? '' : 'Donnez un nom à la ville.'
  // Un code vide qui suit le nom manque avec lui : une seule erreur, sur le nom
  erreurs.code = nom || codeSaisi.value ? refusCode(f.code) : ''
  erreurs.vue = f.vue ? '' : 'Placez la carte sur le territoire de la ville : cherchez la commune, ou déplacez la carte.'
  if (!signaler()) return

  envoi.value = true
  const dejaPris = 'Une ville porte déjà ce code : choisissez-en un autre.'
  try {
    if (await api.getBrandingForCity(f.code)) {
      erreurs.code = dejaPris
      signaler()
      return
    }
    await api.createCity({
      ville: f.code,
      brand_name: nom,
      logo_url: '',
      primary_color: COULEUR_PAR_DEFAUT,
      center_lng: f.vue.centre[0],
      center_lat: f.vue.centre[1],
      zoom: f.vue.zoom,
    })
  } catch (e) {
    if (e?.code === '23505') {
      erreurs.code = dejaPris
      signaler()
    } else {
      console.warn('[administration] création d\'une ville', e)
      toast(`La ville n'a pas été créée : ${e?.message || 'erreur inconnue'}`, 'error')
    }
    return
  } finally {
    envoi.value = false
  }

  // La nouvelle ville devient l'espace administré, et sa page Structure s'ouvre
  document.dispatchEvent(new CustomEvent('adm:espaces'))
  store.setCity(f.code)
  router.navigate('/admin/structure/')
  toast('Ville créée. Réglez maintenant ses logos, sa couleur et ses boutons.', 'success')
}

onMounted(() => element('ville-nom')?.focus({ preventScroll: true }))
</script>

<template>
  <div ref="racine" class="mx-auto max-w-3xl">
    <EnTete titre="Nouvelle ville">
      <template #avant>
        <LienRetour :adresse="adresses.liste" @click="quitter">Villes</LienRetour>
      </template>
    </EnTete>

    <div class="mt-10 space-y-6">
      <SectionFormulaire id="ville-sect-identite" :icone="Building03Icon" titre="La ville" description="Son nom, et le code qui la désigne dans l'adresse de sa carte.">
        <FieldGroup>
          <Field :data-invalid="erreurs.nom ? true : undefined">
            <FieldLabel for="ville-nom">Nom affiché</FieldLabel>
            <Input id="ville-nom" v-model="f.nom" maxlength="80" autocomplete="off" :aria-invalid="!!erreurs.nom" class="h-11 text-base font-medium md:text-base" placeholder="Ex. : Grand Besançon Métropole" />
            <FieldError v-if="erreurs.nom">{{ erreurs.nom }}</FieldError>
            <FieldDescription v-else>La carte publique et l'administration l'affichent. Il se change ensuite dans la page Structure.</FieldDescription>
          </Field>
          <Field :data-invalid="erreurs.code ? true : undefined">
            <FieldLabel for="ville-code">Code</FieldLabel>
            <InputGroup class="h-10">
              <InputGroupAddon class="font-mono text-muted-foreground">/ville/</InputGroupAddon>
              <InputGroupInput
                id="ville-code"
                :model-value="f.code"
                maxlength="60"
                autocomplete="off"
                spellcheck="false"
                class="font-mono"
                placeholder="grand-besancon"
                :aria-invalid="!!erreurs.code"
                @update:model-value="saisirCode"
              />
              <InputGroupAddon align="inline-end" class="font-mono text-muted-foreground">/carte</InputGroupAddon>
            </InputGroup>
            <FieldError v-if="erreurs.code">{{ erreurs.code }}</FieldError>
            <FieldDescription v-else>Proposé d'après le nom. Lettres minuscules, chiffres et tirets ; il ne se change plus une fois la ville créée.</FieldDescription>
          </Field>
        </FieldGroup>
      </SectionFormulaire>

      <SectionFormulaire id="ville-sect-carte" :icone="MapsGlobal01Icon" titre="Carte à l'ouverture" description="La vue sur laquelle s'ouvre la carte publique de la ville.">
        <Field :data-invalid="erreurs.vue ? true : undefined">
          <FieldLabel for="ville-vue">Vue</FieldLabel>
          <ChoixVue id="ville-vue" v-model="f.vue" :fonds="fonds" :repli="FRANCE" :invalide="!!erreurs.vue" />
          <FieldError v-if="erreurs.vue">{{ erreurs.vue }}</FieldError>
          <FieldDescription v-else>Cherchez la commune, ou déplacez la carte : la carte publique s'ouvre sur ce centre et ce zoom.</FieldDescription>
        </Field>
      </SectionFormulaire>
    </div>

    <BarreEnregistrement
      visible
      :envoi="envoi"
      libelle="Créer la ville"
      libelle-court="Créer"
      message="Nouvelle ville, pas encore créée"
      annulation="Annuler"
      @enregistrer="creer"
      @annuler="quitter"
    />
  </div>
</template>
