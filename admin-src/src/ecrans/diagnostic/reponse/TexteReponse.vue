<script setup>
import { computed, inject } from 'vue'
import { couleurRenvoi } from '../lib/carte.js'
import { photosDeLaReponse } from '../lib/photos.js'
import { enRelecture } from '../lib/reponse.js'
import { blocs, brouillonPropre } from '../lib/texte.js'
import CoupeReponse from './CoupeReponse.vue'
import GraphiqueReponse from './GraphiqueReponse.vue'
import MorceauxTexte from './MorceauxTexte.vue'
import PhotosDeLaRue from './PhotosDeLaRue.vue'
import ProfilEnLong from './ProfilEnLong.vue'
import Renvoi from './Renvoi.vue'
import TableauReponse from './TableauReponse.vue'

/* Le texte de la réponse, tel que l'assistant l'écrit, pendant qu'il s'écrit
 * puis une fois relu : paragraphes, listes, tableaux et renvois vers la
 * carte. Le graphique de la réponse se place après son premier paragraphe,
 * les coupes de rue, les profils en long et les photos de la rue à la fin
 * du texte.
 * Un brouillon refusé par le contrôle des chiffres reste pâli jusqu'à sa
 * réécriture. */
const props = defineProps({ echange: { type: Object, required: true } })
const planDe = inject('planDe')

const lecture = computed(() => {
  void props.echange.v
  const r = props.echange.r, plan = planDe(props.echange)
  const texte = r.answer ?? brouillonPropre(r.brouillon)
  const { blocs: b } = blocs(texte, { refs: r.refs, lettres: plan.classement })
  return { blocs: b, plan, graphique: r.graphique, coupes: r.coupes || [], profils: r.profilsEnLong || [], photos: photosDeLaReponse(r.photos), enCours: !r.termine && !r.arretee, pali: enRelecture(r), premier: b.findIndex((x) => x.type === 'paragraphe') }
})
const couleur = (ref) => couleurRenvoi(lecture.value.plan, ref)
</script>

<template>
  <div :class="['flex flex-col gap-3.5 text-[15px] leading-7 text-foreground/90 transition-opacity duration-300', lecture.pali && 'opacity-45']" :aria-busy="lecture.pali" data-texte>
    <template v-for="(b, i) in lecture.blocs" :key="i">
      <template v-if="b.type === 'tableau'">
        <TableauReponse :tableau="b" :couleur="couleur" :echange="echange" />
        <p v-if="b.renvoisApres?.length" class="-mt-1.5 text-sm text-muted-foreground">
          Sur la carte
          <Renvoi v-for="r in b.renvoisApres" :key="r.ref" :renvoi="r" :couleur="couleur(r.ref)" :echange="echange" />
        </p>
      </template>
      <component :is="b.ordonnee ? 'ol' : 'ul'" v-else-if="b.type === 'liste'" :class="['flex flex-col gap-1.5 pl-5', b.ordonnee ? 'list-decimal' : 'list-disc']">
        <li v-for="(item, j) in b.items" :key="j" class="pl-1 text-pretty">
          <MorceauxTexte :morceaux="item" :couleur="couleur" :echange="echange" />
          <span v-if="j === b.items.length - 1 && b.renvoisApres?.length" class="whitespace-nowrap">
            <Renvoi v-for="r in b.renvoisApres" :key="r.ref" :renvoi="r" :couleur="couleur(r.ref)" :echange="echange" />
          </span>
        </li>
      </component>
      <p v-else class="text-pretty">
        <MorceauxTexte :morceaux="b.morceaux" :couleur="couleur" :echange="echange" />
        <span v-if="b.renvoisApres?.length" class="whitespace-nowrap">
          <Renvoi v-for="r in b.renvoisApres" :key="r.ref" :renvoi="r" :couleur="couleur(r.ref)" :echange="echange" />
        </span>
        <span v-if="lecture.enCours && i === lecture.blocs.length - 1" class="curseur" aria-hidden="true" />
      </p>
      <GraphiqueReponse v-if="lecture.graphique && i === lecture.premier" :graphique="lecture.graphique" />
    </template>
    <GraphiqueReponse v-if="lecture.graphique && lecture.premier < 0" :graphique="lecture.graphique" />
    <CoupeReponse v-for="(c, i) in lecture.coupes" :key="c.ref || i" :coupe="c" :echange="echange" />
    <ProfilEnLong v-for="(p, i) in lecture.profils" :key="p.ref || `p${i}`" :profil="p" :echange="echange" />
    <PhotosDeLaRue v-for="(j, i) in lecture.photos" :key="j.ref || `ph${i}`" :jeu="j" :echange="echange" />
  </div>
</template>

<style scoped>
.curseur { display: inline-block; width: 0.5rem; height: 1rem; margin-left: 0.2rem; vertical-align: -0.15em; border-radius: 2px; background: var(--foreground); animation: clignote 1s steps(2) infinite; }
@keyframes clignote { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .curseur { animation: none; } }
</style>
