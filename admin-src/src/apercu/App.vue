<script setup>
import { ref } from 'vue'
import Coque from './Coque.vue'

// Le thème de départ se lit dans l'adresse (?theme=dark), pour les captures.
const theme = ref(new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light')
</script>

<template>
  <Coque v-model:theme="theme">
    <router-view />
  </Coque>
</template>
