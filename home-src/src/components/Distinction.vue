<script setup>
import { TROPHEE_IDEALCO as t } from '../data/distinctions.js'

/* Le Trophée idealCO d'Open Projets Chantiers, en une ligne sobre : le vrai
 * logo d'idealCO, puis qui l'a reçu. Sur un fond sombre, le bloc de marque
 * entier (son texte est blanc) ; sur un fond clair, la statuette seule et le
 * nom du prix écrit à côté. La hauteur de l'image se règle par
 * `--distinction-h`. Sans `lien`, rien ne mène hors de la page (écran du stand). */
defineProps({
  fond: { type: String, default: 'clair' },
  lien: { type: Boolean, default: true },
})
const BASE = import.meta.env.BASE_URL
</script>

<template>
  <component
    :is="lien ? 'a' : 'p'"
    class="distinction"
    :class="`distinction--${fond}`"
    v-bind="lien ? { href: t.lien, target: '_blank', rel: 'noopener' } : {}"
  >
    <template v-if="fond === 'sombre'">
      <img class="distinction__marque" :src="`${BASE}${t.marque}`" :alt="t.marqueAlt" width="1200" height="318" decoding="async">
      <span class="distinction__texte">
        <span class="distinction__titre">{{ t.produit }}, lauréat 2026</span>
        <span class="distinction__suite">{{ t.porteur }}</span>
      </span>
    </template>
    <template v-else>
      <img class="distinction__statuette" :src="`${BASE}${t.statuette}`" alt="" width="243" height="467" decoding="async">
      <span class="distinction__texte">
        <span class="distinction__titre">{{ t.titre }}</span>
        <span class="distinction__suite">{{ t.produit }}, {{ t.porteurCourt }}</span>
      </span>
    </template>
  </component>
</template>

<style scoped>
.distinction {
  --distinction-h: 44px;
  display: inline-flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  text-decoration: none;
}
.distinction__marque {
  height: var(--distinction-h);
  width: auto;
  flex-shrink: 0;
}
.distinction__statuette {
  height: var(--distinction-h);
  width: auto;
  flex-shrink: 0;
}
.distinction__texte {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
}
.distinction__titre {
  font-weight: 600;
  font-size: 0.875rem;
  letter-spacing: -0.005em;
}
.distinction__suite {
  font-size: 0.8125rem;
}
.distinction--sombre {
  color: #fff;
}
.distinction--sombre .distinction__texte {
  padding-left: 14px;
  border-left: 1px solid color-mix(in oklab, #fff 18%, transparent);
}
.distinction--sombre .distinction__suite {
  color: color-mix(in oklab, #fff 65%, transparent);
}
.distinction--clair {
  color: var(--color-ink);
}
.distinction--clair .distinction__suite {
  color: var(--color-ink-muted);
}
a.distinction:hover .distinction__titre {
  text-decoration: underline;
  text-underline-offset: 3px;
}
a.distinction:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 4px;
  border-radius: 6px;
}
</style>
