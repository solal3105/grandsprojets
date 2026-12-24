<script setup>
import { AnimatePresence, Motion } from 'motion-v'
import { computed, onMounted, ref } from 'vue'
import { ArrowRight01Icon, ArrowUpRight01Icon, Cancel01Icon, InformationCircleIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import { Button } from '@/components/ui/button'
import { DEMO_SPACE, isDemoSpace, isGeneratedSpace } from '@projet-seo'
import { garder, lire } from '@admin/stockage.js'

/* L'encart des espaces de démonstration et des cartes d'essai : jamais dans
 * un cadre, jamais sur l'espace d'une collectivité. Fermé, il se replie en pastille, jamais ne
 * disparaît : le visiteur retrouve le lien sans recharger. */
const props = defineProps({
  ville: { type: String, required: true },
  // Sur téléphone, l'encart attend en pastille : la carte a peu de place
  replieParDefaut: { type: Boolean, default: false },
})

const VARIANTES = {
  demo: {
    badge: 'Démonstration',
    titre: 'Cette carte est une démo. La même, avec vos projets ?',
    texte: 'Un espace Open Projets porte vos couleurs et vos documents : vos équipes y ajoutent les projets en quelques clics, vos habitants les consultent sans compte.',
    action: { libelle: 'Demander une démo', adresse: 'https://openprojets.com/?ref=demo-banner#contact' },
    lien: { libelle: 'Découvrir Open Projets', adresse: 'https://openprojets.com/?ref=demo-banner' },
  },
  essai: {
    badge: 'Carte d\'essai',
    titre: 'Cette carte a été générée automatiquement',
    texte: 'À partir des seules sources publiques, sans la commune. Un espace Open Projets, lui, est alimenté par les équipes de la collectivité.',
    action: { libelle: 'Découvrir Open Projets', adresse: 'https://openprojets.com/?ref=essai-invite' },
    lien: { libelle: 'Voir l\'espace de démonstration', adresse: `https://openprojets.com/ville/${DEMO_SPACE}/carte` },
  },
}

const variante = computed(() => {
  try { if (window.self !== window.top) return null } catch { return null }
  if (isDemoSpace(props.ville)) return VARIANTES.demo
  if (isGeneratedSpace(props.ville)) return VARIANTES.essai
  return null
})

const CLE = 'gp-invite-collapsed'
const pret = ref(false)
const replie = ref(false)
onMounted(() => {
  const choix = lire(CLE)
  replie.value = choix == null ? props.replieParDefaut : choix === '1'
  // La carte se dessine d'abord
  setTimeout(() => { pret.value = true }, 1500)
})
function replier(valeur) {
  replie.value = valeur
  garder(CLE, valeur ? '1' : '0')
}
</script>

<template>
  <!-- Sur le papier, il dit sous la liste ce qu'est cette carte, sans ses boutons -->
  <aside v-if="variante && pret" aria-label="À propos de cette carte" class="print:static print:mt-4">
    <AnimatePresence mode="wait">
      <Motion
        v-if="!replie"
        key="carte"
        :initial="{ opacity: 0, y: 16, scale: 0.97 }"
        :animate="{ opacity: 1, y: 0, scale: 1 }"
        :exit="{ opacity: 0, y: 12, scale: 0.97 }"
        :transition="{ type: 'spring', bounce: 0.15, duration: 0.5 }"
        class="verre relative w-80 rounded-3xl p-5"
      >
        <button
          type="button"
          class="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground print:hidden"
          aria-label="Réduire l'encart"
          @click="replier(true)"
        >
          <Icone :icone="Cancel01Icon" class="size-4" />
        </button>
        <span class="inline-flex h-6 items-center rounded-full bg-foreground/[0.06] px-2.5 text-xs font-medium">{{ variante.badge }}</span>
        <p class="mt-3 pr-4 font-heading text-[0.9375rem] leading-snug font-semibold tracking-tight">{{ variante.titre }}</p>
        <p class="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{{ variante.texte }}</p>
        <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 print:hidden">
          <Button as="a" :href="variante.action.adresse" target="_blank" rel="noopener noreferrer" size="sm">
            {{ variante.action.libelle }}
            <Icone :icone="ArrowRight01Icon" data-icon="inline-end" />
          </Button>
          <a :href="variante.lien.adresse" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-[0.8125rem] font-medium text-foreground/80 underline-offset-4 hover:text-foreground hover:underline">
            {{ variante.lien.libelle }}
            <Icone :icone="ArrowUpRight01Icon" class="size-3.5" />
          </a>
        </div>
      </Motion>
      <Motion
        v-else
        key="pastille"
        as="button"
        type="button"
        :initial="{ opacity: 0, scale: 0.9 }"
        :animate="{ opacity: 1, scale: 1 }"
        :exit="{ opacity: 0, scale: 0.9 }"
        class="verre flex h-9 items-center gap-2 rounded-full pr-3.5 pl-3 text-[0.8125rem] font-medium"
        aria-label="Rouvrir les informations sur cette carte"
        @click="replier(false)"
      >
        <Icone :icone="InformationCircleIcon" class="size-4" />
        {{ variante.badge }}
      </Motion>
    </AnimatePresence>
  </aside>
</template>
