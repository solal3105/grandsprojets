<script setup>
import { AvatarRoot } from 'reka-ui'
import { cn } from '@console/lib/utils.js'

const props = defineProps({ class: { type: null, default: undefined } })
</script>

<template>
  <AvatarRoot :class="cn('relative flex h-8 w-8 shrink-0 overflow-hidden rounded-full', props.class)"><slot /></AvatarRoot>
</template>
