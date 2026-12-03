<script setup>
import { inject, nextTick, reactive, ref, watch } from 'vue'
import { Add01Icon, Building03Icon, Cancel01Icon } from '@hugeicons/core-free-icons'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Button } from '@/components/ui/button'
import Icone from '@/components/Icone.vue'

/* Les espaces que propose le sélecteur d'espace de la carte publique, dans
 * l'ordre où il les montre. Chacun se montre comme sur la carte, par son nom
 * et son logo ; on en ajoute un par son code, qui doit désigner un espace
 * existant. `erreur` vient de l'enregistrement (sélecteur allumé sans espace). */
const espaces = defineModel({ type: Array, required: true })
const props = defineProps({ erreur: { type: String, default: '' } })
const { api } = inject('contexte')

// Une erreur d'enregistrement mène au champ qui la corrige
const champ = ref(null)
watch(() => props.erreur, async (e) => {
  if (!e) return
  await nextTick()
  champ.value?.$el?.querySelector('input')?.focus()
})

// La marque de chaque espace de la liste : undefined tant qu'elle se lit, null s'il n'existe pas
const marques = reactive({})
function lireMarque(code) {
  if (code in marques) return Promise.resolve(marques[code])
  marques[code] = undefined
  return api.getBrandingForCity(code).catch(() => null).then((b) => {
    marques[code] = b ? { nom: b.brand_name || code, logo: b.logo_url || '' } : null
    return marques[code]
  })
}
watch(espaces, (liste) => liste.forEach(lireMarque), { immediate: true })

const saisie = ref('')
const refus = ref('')
const verification = ref(false)
watch(saisie, () => { refus.value = '' })

async function ajouter() {
  const code = saisie.value.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  if (!code) { refus.value = 'Saisissez le code de l\'espace à proposer.'; return }
  if (espaces.value.includes(code)) { refus.value = 'Cet espace est déjà dans la liste.'; return }
  verification.value = true
  const marque = await lireMarque(code)
  verification.value = false
  if (!marque) { refus.value = `Aucun espace ne porte le code « ${code} ».`; return }
  espaces.value = [...espaces.value, code]
  saisie.value = ''
}
function retirer(code) { espaces.value = espaces.value.filter((c) => c !== code) }
</script>

<template>
  <div class="space-y-4">
    <ul v-if="espaces.length" id="st-enabled-cities" class="divide-y overflow-hidden rounded-2xl ring-1 ring-foreground/10" aria-label="Espaces proposés">
      <li v-for="code in espaces" :key="code" :data-city="code" class="flex items-center gap-3 py-2 pr-2 pl-3">
        <span class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-foreground/10 [&_svg]:size-4 [&_svg]:text-zinc-500">
          <img v-if="marques[code]?.logo" :src="marques[code].logo" alt="" class="size-full object-contain p-0.5">
          <Icone v-else :icone="Building03Icon" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-medium">{{ marques[code]?.nom || code }}</span>
          <span class="block truncate font-mono text-xs text-muted-foreground">
            {{ code }}<template v-if="marques[code] === null"> · aucun espace ne porte ce code</template>
          </span>
        </span>
        <Button variant="ghost" size="icon-sm" :aria-label="`Retirer ${marques[code]?.nom || code} du sélecteur`" @click="retirer(code)">
          <Icone :icone="Cancel01Icon" />
        </Button>
      </li>
    </ul>

    <Field ref="champ" :data-invalid="refus || erreur ? true : undefined">
      <FieldLabel for="st-add-city-input">Ajouter un espace</FieldLabel>
      <InputGroup class="h-10 sm:w-96!">
        <InputGroupInput
          id="st-add-city-input"
          v-model="saisie"
          autocomplete="off"
          spellcheck="false"
          :aria-invalid="!!(refus || erreur)"
          placeholder="Code de l'espace"
          @keydown.enter.prevent="ajouter"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton id="st-add-city-btn" variant="secondary" size="sm" :disabled="verification" @click="ajouter">
            <Icone :icone="Add01Icon" /> Ajouter
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldError v-if="refus || erreur">{{ refus || erreur }}</FieldError>
      <FieldDescription v-else>Le code d'un espace figure dans l'adresse de sa carte : /ville/<span class="font-mono">code</span>/carte.</FieldDescription>
    </Field>
  </div>
</template>
