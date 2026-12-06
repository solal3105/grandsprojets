<script setup>
import { computed, inject } from 'vue'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { FORMES, conditions, nomCourt } from '../lib/carte.js'
import * as mesure from '../lib/mesure.js'
import { nombre } from '@/lib/nombres.js'

/* Les réglages de la carte d'une réponse : pour chaque couche, sa forme
 * (pastilles, chaleur, lignes ou masquée), sa couleur par valeur, ce qu'elle
 * met en avant et si elle passe en fond. On part du choix de l'assistant ;
 * chaque changement reste avec la réponse le temps de la page. */
const props = defineProps({ echange: { type: Object, required: true } })
const { territoire } = inject('diagnostic')
const planDe = inject('planDe')
const AUCUN = 'aucun'

const lecture = computed(() => {
  void props.echange.vc
  const r = props.echange.r, plan = planDe(props.echange), T = territoire.noms.value
  const rang = (s) => (s.forme === 'masquee' ? 2 : s.fond ? 1 : 0)
  const couches = plan.ordre.map((k) => {
    const m = plan.couches[k], s = plan.styles[k]
    const enAvant = conditions(s.mettre_en_avant).map((c) => `${c.champ}=${c.valeurs.join('|')}`).join('&')
    const avants = Object.entries(m.champs).flatMap(([c, vs]) => Object.entries(vs).map(([v, n]) => [`${c}=${v}`, `${T.champ(c)} : ${T.valeur(c, v)} (${nombre(n)})`]))
    if (enAvant && !avants.some(([v]) => v === enAvant)) avants.unshift([enAvant, conditions(s.mettre_en_avant).map((c) => `${T.champ(c.champ)} : ${c.valeurs.join(', ')}`).join(' et ')])
    return {
      k, s, n: m.n, nom: nomCourt(k, m.label, T), couleur: plan.couleur(k), enAvant: enAvant || AUCUN, avants,
      formes: Object.entries(FORMES).filter(([f]) => f !== 'lignes' || m.ligne),
      champs: Object.keys(m.champs).map((c) => [c, `Couleur par ${T.champ(c).toLowerCase()}`]),
    }
  }).sort((a, b) => rang(a.s) - rang(b.s))
  return { couches, modifiee: Object.keys(r.reglages).length > 0, pourquoi: r.composition?.pourquoi?.trim() || '' }
})

function changer(reglages) {
  const e = props.echange
  e.r.reglages = reglages
  e.r.versionCarte++
  e.vc = e.r.versionCarte
}
function regler(k, changement) {
  changer({ ...props.echange.r.reglages, [k]: { ...props.echange.r.reglages[k], ...changement } })
  mesure.carteReglee(props.echange.r, k, changement)
}
function revenir() {
  changer({})
  mesure.carteReglee(props.echange.r)
}
const mettreEnAvant = (k, v) => regler(k, {
  mettre_en_avant: v === AUCUN ? null : v.split('&').map((x) => { const [champ, valeurs] = x.split('='); return { champ, valeurs: valeurs.split('|') } }),
})
</script>

<template>
  <div class="flex max-h-[min(32rem,70svh)] flex-col" data-reglages>
    <div class="flex items-start justify-between gap-3 border-b px-4 pt-3.5 pb-3">
      <div>
        <p class="font-medium">Réglages de la carte</p>
        <p v-if="lecture.pourquoi" class="mt-0.5 text-xs leading-5 text-pretty text-muted-foreground">{{ lecture.pourquoi }}</p>
      </div>
      <Button v-if="lecture.modifiee" variant="ghost" size="sm" class="-mr-2 shrink-0" @click="revenir">Revenir au choix de l'assistant</Button>
    </div>
    <p v-if="!lecture.couches.length" class="px-4 py-3 text-muted-foreground">Cette carte n'a pas de couche de données à régler.</p>
    <ul v-else class="flex flex-col divide-y overflow-y-auto">
      <li v-for="c in lecture.couches" :key="c.k" class="flex flex-col gap-2 px-4 py-3">
        <p class="flex items-center gap-2">
          <span class="size-2.5 shrink-0 rounded-full" :style="{ background: c.couleur }" aria-hidden="true" />
          <span class="min-w-0 flex-1 truncate font-medium">{{ c.nom }}</span>
          <span class="text-xs text-muted-foreground tabular-nums">{{ nombre(c.n) }}</span>
        </p>
        <div class="grid grid-cols-2 gap-2">
          <Select :model-value="c.s.forme" @update:model-value="(v) => regler(c.k, { forme: v })">
            <SelectTrigger size="sm" class="w-full" :aria-label="`Forme de ${c.nom}`"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem v-for="[f, l] in c.formes" :key="f" :value="f">{{ l }}</SelectItem></SelectContent>
          </Select>
          <Select v-if="c.champs.length" :model-value="c.s.couleur_par || AUCUN" @update:model-value="(v) => regler(c.k, { couleur_par: v === AUCUN ? null : v })">
            <SelectTrigger size="sm" class="w-full" :aria-label="`Couleur de ${c.nom}`"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem :value="AUCUN">Une seule couleur</SelectItem>
              <SelectItem v-for="[ch, l] in c.champs" :key="ch" :value="ch">{{ l }}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Select v-if="c.avants.length" :model-value="c.enAvant" @update:model-value="(v) => mettreEnAvant(c.k, v)">
          <SelectTrigger size="sm" class="w-full" :aria-label="`Ce que ${c.nom} met en avant`"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem :value="AUCUN">Rien en avant</SelectItem>
            <SelectItem v-for="[v, l] in c.avants" :key="v" :value="v">{{ l }}</SelectItem>
          </SelectContent>
        </Select>
        <div class="flex items-center gap-2">
          <Switch :id="`fond-${c.k}`" size="sm" :model-value="Boolean(c.s.fond)" @update:model-value="(v) => regler(c.k, { fond: v })" />
          <Label :for="`fond-${c.k}`" class="font-normal text-muted-foreground">En fond, sous les autres couches</Label>
        </div>
      </li>
    </ul>
  </div>
</template>
