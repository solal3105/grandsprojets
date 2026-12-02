<script setup>
// Adapté d'Inspira UI, iPhone 15 Pro Mockup (MIT). Boîtier en titane sombre,
// barre d'état dessinée : la capture commence sous l'île, comme sur un vrai
// téléphone, et n'est jamais masquée par elle.
defineProps({
  src: { type: String, required: true },
  alt: { type: String, required: true },
})
const id = `ecran-${Math.random().toString(36).slice(2, 9)}`
</script>

<template>
  <svg viewBox="0 0 433 882" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" :aria-label="alt" class="block h-auto w-full">
    <path d="M2 73C2 32.68 34.68 0 75 0H357C397.32 0 430 32.68 430 73V809C430 849.32 397.32 882 357 882H75C34.68 882 2 849.32 2 809V73Z" fill="#3A3A3C" />
    <path d="M0 171C0 170.45.45 170 1 170H3V204H1C.45 204 0 203.55 0 203V171Z" fill="#3A3A3C" />
    <path d="M1 234C1 233.45 1.45 233 2 233H3.5V300H2C1.45 300 1 299.55 1 299V234Z" fill="#3A3A3C" />
    <path d="M1 319C1 318.45 1.45 318 2 318H3.5V385H2C1.45 385 1 384.55 1 384V319Z" fill="#3A3A3C" />
    <path d="M430 279H432C432.55 279 433 279.45 433 280V384C433 384.55 432.55 385 432 385H430V279Z" fill="#3A3A3C" />
    <path d="M6 74C6 35.34 37.34 4 76 4H356C394.66 4 426 35.34 426 74V808C426 846.66 394.66 878 356 878H76C37.34 878 6 846.66 6 808V74Z" fill="#0B0B0C" />
    <g :clip-path="`url(#${id})`">
      <rect x="21.25" y="19.25" width="389.5" height="843.5" fill="#fff" />
      <image x="21.25" y="66" width="389.5" height="796.75" preserveAspectRatio="xMidYMin slice" :href="src" />
      <text x="62" y="54" font-family="Inter, system-ui, sans-serif" font-size="15" font-weight="600" fill="#0B0B0C">9:41</text>
      <rect x="352" y="42" width="24" height="12" rx="3.5" stroke="#0B0B0C" stroke-opacity=".4" fill="none" />
      <rect x="354" y="44" width="18" height="8" rx="2" fill="#0B0B0C" />
      <path d="M318 52.5h3v-3h-3zM323 52.5h3v-6h-3zM328 52.5h3v-9h-3zM333 52.5h3v-12h-3z" fill="#0B0B0C" />
    </g>
    <path d="M154 48.5C154 38.28 162.28 30 172.5 30H259.5C269.72 30 278 38.28 278 48.5C278 58.72 269.72 67 259.5 67H172.5C162.28 67 154 58.72 154 48.5Z" fill="#000" />
    <defs>
      <clipPath :id="id">
        <rect x="21.25" y="19.25" width="389.5" height="843.5" rx="55.75" ry="55.75" />
      </clipPath>
    </defs>
  </svg>
</template>
