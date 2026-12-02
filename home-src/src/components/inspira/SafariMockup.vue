<script setup>
// Adapté d'Inspira UI, Safari Mockup (MIT). Le cadre est dessiné en HTML
// plutôt qu'en SVG : la capture reste une vraie image, avec son texte
// alternatif, ses dimensions et son chargement différé. Un contenu passé en
// fente remplace l'image (plusieurs captures qui se relaient, par exemple).
defineProps({
  url: { type: String, default: '' },
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  width: { type: Number, default: 1800 },
  height: { type: Number, default: 1125 },
  loading: { type: String, default: 'lazy' },
  sombre: { type: Boolean, default: false },
})
</script>

<template>
  <div
    class="overflow-hidden rounded-[14px] border"
    :class="sombre ? 'border-white/10 bg-chrome-dark-frame' : 'border-black/[0.08] bg-white'"
  >
    <div class="relative flex h-9 items-center gap-1.5 px-3.5 sm:h-10" :class="sombre ? 'bg-chrome-dark' : 'bg-chrome'">
      <span v-for="i in 3" :key="i" class="h-2.5 w-2.5 rounded-full" :class="sombre ? 'bg-white/15' : 'bg-black/10'" />
      <span
        v-if="url"
        class="absolute left-1/2 top-1/2 hidden max-w-[52%] -translate-x-1/2 -translate-y-1/2 truncate rounded-md px-10 py-1 text-[12px] sm:block"
        :class="sombre ? 'bg-white/[0.06] text-white/60' : 'bg-black/[0.045] text-black/60'"
      >{{ url }}</span>
    </div>
    <slot>
      <img
        :src="src" :alt="alt" :width="width" :height="height" :loading="loading" decoding="async"
        class="block h-auto w-full"
      />
    </slot>
  </div>
</template>
