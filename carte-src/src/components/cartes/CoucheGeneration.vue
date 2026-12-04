<script setup>
import { onBeforeUnmount, ref } from 'vue'

/* La construction d'une nouvelle carte, sur le stand : l'écran /demo/ ouvert
 * en couche, jamais à la place de la page (changer de page ferait sortir la
 * tablette du plein écran). Il rend la main par message, de même origine
 * seulement (`{ type: 'cartes:retour', ouvrir?, nom? }`, lib/demo/stand.js) :
 * « Essayer une autre commune », l'abandon, ou la carte construite à ouvrir. */
defineProps({ adresse: { type: String, required: true } })
const emit = defineEmits(['retour', 'cadre'])
const cadre = ref()

function surChargement() {
  try {
    const doc = cadre.value?.contentDocument
    if (doc && doc.URL !== 'about:blank') emit('cadre', doc)
  } catch { /* document inaccessible : la veille compte sans lui */ }
}

function ecouter(e) {
  if (e.origin !== window.location.origin || e.source !== cadre.value?.contentWindow) return
  if (e.data?.type === 'cartes:retour') emit('retour', { ouvrir: String(e.data.ouvrir || '').toLowerCase(), nom: String(e.data.nom || '').slice(0, 120) })
}
window.addEventListener('message', ecouter)
onBeforeUnmount(() => window.removeEventListener('message', ecouter))
</script>

<template>
  <div class="fixed inset-0 z-40 bg-background">
    <iframe ref="cadre" class="size-full border-0" :src="adresse" title="La construction de la carte de la commune" @load="surChargement" />
  </div>
</template>
