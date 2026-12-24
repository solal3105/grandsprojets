<script setup>
import { Motion } from 'motion-v'
import { computed, nextTick, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Clock01Icon, LockKeyIcon, Location01Icon, Mail01Icon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import IconeDonnee from '@/components/IconeDonnee.vue'
import PastilleStatut from '@/components/PastilleStatut.vue'
import BarreDetail from '@/components/vue/BarreDetail.vue'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useSansAnimation } from '@/composables/ecran.js'
import { demanderRetrait, lireSuivi } from '@/lib/donnees/participer.js'
import { erreurAdresse } from '@admin/coordonnees.js'
import { dateLongue, ilYA } from '@admin/dates.js'
import { isGeneratedSpace } from '@projet-seo'

/* Un signalement ouvert : sa photo (qu'on agrandit), sa catégorie, son
 * statut, son adresse, ce qu'en dit son auteur, puis son suivi, chaque étape
 * à la couleur du statut qu'elle instaure. Tout visiteur peut demander le
 * retrait d'un contenu publié, son auteur aussi depuis sa page de suivi.
 * Ouvert par le lien de suivi reçu par e-mail (`perso`), il dit à son auteur
 * où en est son dépôt. Sur une carte d'essai, faite sans la commune, rien
 * n'annonce un envoi à la collectivité. */
const props = defineProps({
  signalement: { type: Object, required: true },
  reglage: { type: Object, required: true },
  ville: { type: String, required: true },
  // Le suivi personnel : { etapes, emailConfirme, publie }
  perso: { type: Object, default: null },
})
defineEmits(['fermer'])
const sansAnimation = useSansAnimation()

const essai = isGeneratedSpace(props.ville)
const categorie = computed(() => props.reglage.categories.find((c) => c.cle === props.signalement.categorie))
const statut = computed(() => props.reglage.statuts.find((s) => s.cle === props.signalement.statut))

// Aucune étape publiée et un suivi qui ne se charge pas ne se disent pas de la même façon
const etapes = ref(props.perso?.etapes ?? null)
const suiviEnPanne = ref(false)
watch(() => props.signalement.id, async (id) => {
  if (props.perso) return
  etapes.value = null
  suiviEnPanne.value = false
  try {
    etapes.value = (await lireSuivi(props.ville, id)).etapes
  } catch {
    suiviEnPanne.value = true
    etapes.value = []
  }
}, { immediate: true })
const NOMS = { creation: 'Signalement déposé', publication: 'Publié sur la carte' }
const etape = (e) => {
  const s = props.reglage.statuts.find((x) => x.cle === e.new_statut)
  return {
    nom: e.type === 'statut' ? (e.statut_label || s?.nom || e.new_statut) : (NOMS[e.type] || e.type),
    couleur: s?.couleur || 'var(--muted-foreground)',
    date: dateLongue(e.created_at),
    message: e.message_public || '',
  }
}

const loupe = ref(false)
const motif = ref('')
const emailRetrait = ref('')
const piege = ref('')
/* Une adresse laissée est contrôlée par la règle du dépôt (coordonnees.js) :
 * mal écrite, la réponse promise n'arriverait nulle part. L'erreur se lit au
 * lecteur d'écran avec le champ, qui ne reprend le focus qu'une fois liée. */
const erreurEmail = ref('')
watch(emailRetrait, () => { erreurEmail.value = '' })
const champEmail = ref(null)
// Le formulaire laisse place à sa phrase de fin : elle prend le focus, que le formulaire retiré aurait perdu
const fin = ref(null)
watch(fin, (el) => el?.focus(), { flush: 'post' })
// La phrase qui suit la demande dépend de l'adresse laissée : sans elle, personne ne peut répondre
const retraitEnvoye = ref(null)
const retraitEnCours = ref(false)
const apresRetrait = computed(() => {
  if (essai) return 'Demande de retrait enregistrée. Cette carte d\'essai a été faite sans la commune : la demande ne lui est pas transmise.'
  return retraitEnvoye.value?.email
    ? 'Demande de retrait transmise. La collectivité vous répond sous un mois, à l\'adresse que vous avez laissée.'
    : 'Demande de retrait transmise. Vous n\'avez pas laissé d\'adresse e-mail : la collectivité ne pourra pas vous répondre.'
})
async function retrait() {
  if (!motif.value.trim()) return
  const email = emailRetrait.value.trim() || null
  if (email && erreurAdresse(email)) {
    erreurEmail.value = ''
    await nextTick()
    erreurEmail.value = erreurAdresse(email)
    await nextTick()
    champEmail.value?.$el?.focus()
    return
  }
  retraitEnCours.value = true
  try {
    await demanderRetrait({ ville: props.ville, id: props.signalement.id, motif: motif.value.trim(), email, website: piege.value })
    retraitEnvoye.value = { email }
    toast.success(essai ? 'Demande de retrait enregistrée' : 'Demande transmise à la collectivité')
  } catch (err) {
    toast.error(err.message || 'La demande n\'est pas partie, réessayez.')
  } finally {
    retraitEnCours.value = false
  }
}
// Rien ne bouge quand les animations sont réduites
const entree = (i) => (sansAnimation.value ? {} : { initial: { opacity: 0, y: 10, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { delay: 0.06 + i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] } })
</script>

<template>
  <article class="pt-1">
    <BarreDetail retour="Tous les signalements" :partage="!perso" @fermer="$emit('fermer')" />

    <Motion
      v-if="perso && (!perso.emailConfirme || !perso.publie)"
      v-bind="entree(0)"
      class="mt-3 flex items-start gap-3 rounded-2xl bg-foreground/[0.05] p-3.5 text-[0.8125rem] leading-relaxed"
      role="status"
    >
      <Icone :icone="perso.emailConfirme ? Clock01Icon : Mail01Icon" class="mt-0.5 size-4 shrink-0" />
      <p v-if="!perso.emailConfirme && essai">Confirmez votre adresse e-mail avec le lien reçu pour enregistrer votre signalement. Cette carte d'essai a été faite sans la commune : il ne lui sera pas transmis.</p>
      <p v-else-if="!perso.emailConfirme">Confirmez votre adresse e-mail avec le lien reçu : votre signalement partira alors à la collectivité.</p>
      <p v-else-if="essai">Enregistré sur cette carte d'essai, sans être transmis à la commune.</p>
      <p v-else>Transmis à votre collectivité. Il paraîtra sur la carte une fois relu par ses équipes.</p>
    </Motion>

    <Motion
      :initial="sansAnimation ? false : { opacity: 0, scale: 0.97 }"
      :animate="{ opacity: 1, scale: 1 }"
      :transition="{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }"
      class="mt-3 overflow-hidden rounded-3xl"
    >
      <button v-if="signalement.photo" type="button" class="group block aspect-[4/3] w-full overflow-hidden bg-muted" aria-label="Agrandir la photo" @click="loupe = true">
        <img :src="signalement.photo" alt="" class="size-full object-cover transition-transform duration-700 ease-sortie group-hover:scale-[1.04]" />
      </button>
      <div
        v-else
        class="flex aspect-[2/1] items-center justify-center"
        :style="categorie ? { background: `radial-gradient(120% 90% at 30% 20%, color-mix(in oklab, ${categorie.couleur} 24%, transparent), color-mix(in oklab, ${categorie.couleur} 5%, transparent))` } : null"
      >
        <IconeDonnee :icone="categorie?.icone" :couleur="categorie?.couleur" plein class="size-14 rounded-2xl text-xl shadow-lg" />
      </div>
    </Motion>

    <Motion v-bind="entree(0)" class="mt-5 flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h3 class="font-heading text-[1.5rem] leading-[1.15] font-semibold tracking-tight">{{ categorie?.nom || 'Signalement' }}</h3>
        <p class="mt-1 text-[0.8125rem] text-muted-foreground">{{ signalement.reference }} · {{ ilYA(signalement.creeLe, dateLongue) }}</p>
      </div>
      <PastilleStatut v-if="statut" :libelle="statut.nom" :couleur="statut.couleur" class="mt-1" />
    </Motion>

    <Motion v-if="signalement.adresse" v-bind="entree(1)" as="p" class="mt-4 flex items-start gap-2 text-[0.9375rem]">
      <Icone :icone="Location01Icon" class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      {{ signalement.adresse }}
    </Motion>
    <Motion v-if="signalement.description" v-bind="entree(2)" as="blockquote" class="mt-4 border-l-2 border-foreground/15 pl-4 text-[0.9375rem] leading-relaxed whitespace-pre-line text-foreground/80">
      {{ signalement.description }}
    </Motion>

    <Motion v-bind="entree(3)" as="section" class="mt-6" aria-label="Suivi du signalement">
      <h4 class="text-[0.8125rem] font-medium text-muted-foreground">Suivi</h4>
      <div v-if="!etapes" class="mt-3 space-y-3"><Skeleton class="h-10 rounded-xl" /><Skeleton class="h-10 rounded-xl" /></div>
      <ol v-else class="relative mt-3 space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-foreground/12">
        <li v-for="(e, i) in etapes.map(etape)" :key="i" class="relative pl-6">
          <span class="absolute top-1.5 left-0 size-[11px] rounded-full ring-4 ring-background dark:ring-neutral-900" :style="{ backgroundColor: e.couleur }" aria-hidden="true" />
          <p class="flex flex-wrap items-baseline justify-between gap-x-2 text-sm font-medium">{{ e.nom }}<span class="text-xs font-normal text-muted-foreground">{{ e.date }}</span></p>
          <p v-if="e.message" class="mt-1.5 rounded-2xl bg-foreground/[0.04] px-3.5 py-2.5 text-[0.8125rem] leading-relaxed">{{ e.message }}</p>
        </li>
        <li v-if="!etapes.length" class="pl-6 text-sm text-muted-foreground">
          {{ suiviEnPanne ? 'Le suivi ne se charge pas pour le moment. Rouvrez ce signalement dans un instant.' : 'Aucune étape de suivi n\'est publiée pour ce signalement.' }}
        </li>
      </ol>
    </Motion>

    <Motion v-if="perso" v-bind="entree(4)" as="p" class="mt-8 flex items-start gap-2 border-t pt-4 text-[0.8125rem] text-muted-foreground">
      <Icone :icone="LockKeyIcon" class="mt-0.5 size-3.5 shrink-0" />
      Cette page de suivi est personnelle : gardez l'e-mail qui y mène pour y revenir.
    </Motion>
    <!-- Le retrait ne vaut que pour un contenu publié, demandé par un visiteur ou par son auteur -->
    <Motion v-if="!perso || perso.publie" v-bind="entree(4)" :class="perso ? 'mt-3' : 'mt-8 border-t pt-4'">
      <p v-if="retraitEnvoye" ref="fin" tabindex="-1" class="text-[0.8125rem] text-muted-foreground outline-none">{{ apresRetrait }}</p>
      <Collapsible v-else>
        <CollapsibleTrigger as-child>
          <button type="button" class="text-[0.8125rem] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Demander le retrait de ce contenu
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <!-- Des étiquettes qui restent à la frappe, pas un texte d'invite qui s'efface -->
          <form class="mt-3" novalidate @submit.prevent="retrait">
            <label for="retrait-motif" class="block text-[0.8125rem] font-medium">Pourquoi ce contenu doit-il être retiré ?</label>
            <Textarea id="retrait-motif" v-model="motif" maxlength="500" rows="2" required class="mt-1.5 rounded-2xl" />
            <label for="retrait-email" class="mt-3 block text-[0.8125rem] font-medium">Votre adresse e-mail pour la réponse (facultatif)</label>
            <Input
              id="retrait-email"
              ref="champEmail"
              v-model="emailRetrait"
              type="email"
              maxlength="180"
              autocomplete="email"
              class="mt-1.5"
              :aria-invalid="erreurEmail ? 'true' : undefined"
              :aria-describedby="erreurEmail ? 'retrait-email-erreur' : undefined"
            />
            <p v-if="erreurEmail" id="retrait-email-erreur" role="alert" class="mt-1.5 text-[0.8125rem] text-destructive">{{ erreurEmail }}</p>
            <input v-model="piege" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="sr-only" />
            <Button type="submit" variant="outline" class="mt-3" :disabled="!motif.trim() || retraitEnCours">{{ essai ? 'Envoyer la demande' : 'Transmettre à la collectivité' }}</Button>
          </form>
        </CollapsibleContent>
      </Collapsible>
    </Motion>

    <Dialog v-model:open="loupe">
      <DialogContent class="max-w-[min(92vw,64rem)] overflow-hidden rounded-3xl! p-0 sm:max-w-[min(92vw,64rem)]">
        <DialogTitle class="sr-only">Photo du signalement {{ signalement.reference }}</DialogTitle>
        <DialogDescription class="sr-only">{{ categorie?.nom }}, {{ signalement.adresse }}</DialogDescription>
        <img :src="signalement.photo" alt="" class="max-h-[85vh] w-full object-contain" />
      </DialogContent>
    </Dialog>
  </article>
</template>
