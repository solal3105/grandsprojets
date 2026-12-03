<script setup>
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/ui/input-group'
import { cn } from '@/lib/utils.js'

/* Un nombre borné, suivi de son unité (jours, mois, par jour). `id` va au
 * champ, pour que son étiquette (FieldLabel for) le désigne. Une saisie hors
 * bornes est ramenée dans les bornes en quittant le champ. */
defineOptions({ inheritAttrs: false })
const nombre = defineModel({ type: Number, default: 0 })
const props = defineProps({
  id: { type: String, required: true },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 999 },
  unite: { type: String, default: '' },
  class: { type: null, default: undefined },
})

function ecrire(v) {
  const n = Number.parseInt(v, 10)
  if (Number.isFinite(n)) nombre.value = n
}
function borner(e) {
  const n = Number.parseInt(e.target.value, 10)
  nombre.value = Number.isFinite(n) ? Math.min(props.max, Math.max(props.min, n)) : props.min
  e.target.value = String(nombre.value)
}
</script>

<template>
  <InputGroup :class="cn('h-10 w-40!', props.class)">
    <InputGroupInput
      :id="id"
      v-bind="$attrs"
      :model-value="nombre"
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      class="tabular-nums"
      @update:model-value="ecrire"
      @blur="borner"
    />
    <InputGroupAddon v-if="unite" align="inline-end"><InputGroupText>{{ unite }}</InputGroupText></InputGroupAddon>
  </InputGroup>
</template>
