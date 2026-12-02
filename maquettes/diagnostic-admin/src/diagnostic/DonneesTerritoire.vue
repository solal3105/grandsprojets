<script setup>
import { computed, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Add01Icon, MoreHorizontalIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { territoire } from '@/data/territoire.js'
import { nombre } from '@/lib/reponse.js'
import AjouterDonnees from './AjouterDonnees.vue'

/* Ce que l'assistant lit pour cet espace : les données que la collectivité a
 * ajoutées, celles qu'Open Projets suit pour son territoire, et les jeux
 * nationaux lus partout. */
const ajout = ref(false)
const lignes = Object.entries(territoire.couches).map(([cle, c]) => ({ cle, ...c }))
const groupes = computed(() => [
  {
    titre: 'Ajoutées par la collectivité',
    texte: "Vos fichiers et vos exports. Ils ne servent qu'à votre espace.",
    lignes: lignes.filter((l) => l.importee),
    gerer: true,
  },
  {
    titre: 'Suivies pour votre territoire',
    texte: 'Relues pour vos communes, sans rien à faire de votre côté.',
    lignes: lignes.filter((l) => !l.importee),
  },
  {
    titre: 'Nationales',
    texte: 'Les mêmes pour toutes les collectivités, découpées sur votre territoire.',
    lignes: territoire.nationaux.map((n) => ({ cle: n.libelle, ...n })),
  },
])
const unite = (l) => (l.unite ? l.unite : l.nature === 'temoignages' ? 'remarques' : 'objets')
</script>

<template>
  <div class="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-8 sm:px-8">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div class="flex max-w-xl flex-col gap-2">
        <h1 class="text-2xl font-semibold tracking-tight">Les données du territoire</h1>
        <p class="text-[15px] leading-7 text-muted-foreground text-pretty">
          Tout ce que l'assistant lit pour répondre sur {{ territoire.nom }}. Il cite chaque source dans ses réponses.
        </p>
      </div>
      <Button @click="ajout = true"><HugeiconsIcon :icon="Add01Icon" data-icon="inline-start" />Ajouter des données</Button>
    </header>

    <section v-for="g in groupes" :key="g.titre" class="flex flex-col gap-3">
      <div>
        <h2 class="text-sm font-medium">{{ g.titre }}</h2>
        <p class="text-sm text-muted-foreground">{{ g.texte }}</p>
      </div>
      <ul class="overflow-hidden rounded-3xl bg-card shadow-md ring-1 ring-foreground/5">
        <li v-for="l in g.lignes" :key="l.cle" class="flex items-center gap-4 border-b px-5 py-3.5 last:border-b-0">
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium leading-snug">{{ l.libelle }}</p>
            <p class="mt-0.5 text-sm text-muted-foreground">
              {{ l.source }}<template v-if="l.periode">, {{ l.periode }}</template><template v-if="l.nature === 'temoignages'">, lues une à une</template>
            </p>
          </div>
          <p class="shrink-0 text-right text-sm tabular-nums">
            <template v-if="l.nombre"><span class="font-medium">{{ nombre(l.nombre) }}</span> <span class="text-muted-foreground">{{ unite(l) }}</span></template>
            <span v-else class="text-muted-foreground">Lus à la demande</span>
          </p>
          <DropdownMenu v-if="g.gerer">
            <DropdownMenuTrigger as-child>
              <Button size="icon-sm" variant="ghost" :aria-label="`Gérer ${l.libelle}`"><HugeiconsIcon :icon="MoreHorizontalIcon" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Remplacer le fichier</DropdownMenuItem>
              <DropdownMenuItem>Renommer</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Retirer de l'espace</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </li>
      </ul>
    </section>

    <AjouterDonnees v-model:open="ajout" />
  </div>
</template>
