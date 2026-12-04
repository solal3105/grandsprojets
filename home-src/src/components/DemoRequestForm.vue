<template>
  <div class="rounded-[22px] border border-line bg-white p-6 shadow-flottant sm:p-9">
    <form @submit.prevent="handleSubmit" class="space-y-5">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label :for="`${idPrefix}-name`" class="mb-2 block text-[13px] font-medium text-ink">Nom *</label>
          <input
            :id="`${idPrefix}-name`"
            v-model="form.name"
            type="text"
            required
            placeholder="Votre nom"
            class="form-input"
          />
        </div>
        <div>
          <label :for="`${idPrefix}-email`" class="mb-2 block text-[13px] font-medium text-ink">Adresse e-mail *</label>
          <input
            :id="`${idPrefix}-email`"
            v-model="form.email"
            type="email"
            required
            :placeholder="emailPlaceholder"
            class="form-input"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label :for="`${idPrefix}-phone`" class="mb-2 block text-[13px] font-medium text-ink">Téléphone</label>
          <input
            :id="`${idPrefix}-phone`"
            v-model="form.phone"
            type="tel"
            placeholder="06 XX XX XX XX"
            class="form-input"
          />
        </div>
        <div>
          <label :for="`${idPrefix}-org`" class="mb-2 block text-[13px] font-medium text-ink">Organisation *</label>
          <input
            :id="`${idPrefix}-org`"
            v-model="form.organization"
            type="text"
            required
            :placeholder="orgPlaceholder"
            class="form-input"
          />
        </div>
      </div>

      <div>
        <label :for="`${idPrefix}-message`" class="mb-2 block text-[13px] font-medium text-ink">Message</label>
        <!-- L'invite n'est pas le placeholder natif : Safari ne le fait pas
             revenir a la ligne, la phrase sortait du champ. Ce calque se
             comporte comme du texte ordinaire, et il disparait des le premier
             caractere saisi. -->
        <div class="relative">
          <textarea
            :id="`${idPrefix}-message`"
            v-model="form.message"
            rows="4"
            class="form-input resize-none"
            @focus="suspendreInvite"
            @blur="reprendreInvite"
          />
          <p v-if="!form.message" class="form-invite" aria-hidden="true">{{ invite }}</p>
        </div>
      </div>

      <button
        type="submit"
        :disabled="submitting"
        class="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-ink px-7 text-[15px] font-medium text-white transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {{ submitting ? 'Envoi en cours...' : submitLabel }}
        <ArrowRight v-if="!submitting" class="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </button>

      <p v-if="submitted" class="rounded-xl bg-mod-chantiers-soft px-4 py-3 text-center text-sm font-medium text-mod-chantiers">
        Merci pour votre demande de démo. Nous reviendrons vers vous dans les meilleurs délais.
      </p>

      <p v-if="errorMsg" class="text-center text-sm text-red-600 font-medium">
        {{ errorMsg }}
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { supabase } from '@/lib/supabase.js'

/* Le champ message s'ecrit tout seul tant qu'on n'y a pas touche.
 *
 * Un champ vide avec une consigne generique ne dit pas quoi ecrire : ces
 * quatre phrases montrent le niveau de detail attendu, et le fait qu'un
 * message court suffit. Aucune ne nomme de collectivite. */
const EXEMPLES = [
  "Nous préparons notre plan de mandat, j'aimerais voir ce que ça donnerait chez nous.",
  "J'ai vu votre carte des travaux, au plaisir d'en discuter pour notre agglomération.",
  "Notre service voirie croule sous les arrêtés. Une démonstration serait la bienvenue.",
  'Nous sommes une commune de 4 000 habitants. Quel budget faut-il prévoir ?',
]
const INVITE_FIXE = 'Parlez-nous de votre territoire et de vos besoins'

const invite = ref(INVITE_FIXE)
let minuteur = null
let enPause = false

const doux = () => typeof window !== 'undefined'
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Une seule boucle : on ecrit une phrase, on la laisse lire, on l'efface,
 * on passe a la suivante. */
function animerInvite() {
  let phrase = 0
  let lettres = 0
  let efface = false

  const etape = () => {
    if (enPause) { minuteur = setTimeout(etape, 600); return }
    const texte = EXEMPLES[phrase]
    lettres += efface ? -1 : 1
    invite.value = texte.slice(0, lettres) || INVITE_FIXE

    let attente = efface ? 18 : 38
    if (!efface && lettres >= texte.length) { efface = true; attente = 2600 }
    else if (efface && lettres <= 0) {
      efface = false
      phrase = (phrase + 1) % EXEMPLES.length
      attente = 700
    }
    minuteur = setTimeout(etape, attente)
  }
  etape()
}

// Pendant la saisie, plus rien ne bouge sous les doigts du visiteur.
const suspendreInvite = () => { enPause = true }
const reprendreInvite = () => { enPause = false }

onMounted(() => { if (doux()) animerInvite() })
onUnmounted(() => clearTimeout(minuteur))

const props = defineProps({
  referrer: { type: String, default: 'home' },
  submitLabel: { type: String, default: 'Envoyer la demande' },
  idPrefix: { type: String, default: 'demo' },
  // Les exemples des champs : une collectivité par défaut, une entreprise
  // sur la page des candidats aux appels d'offres
  emailPlaceholder: { type: String, default: 'email@collectivite.fr' },
  orgPlaceholder: { type: String, default: 'Nom de la collectivité' },
})

const form = reactive({
  name: '',
  email: '',
  phone: '',
  organization: '',
  message: '',
})

const submitting = ref(false)
const submitted = ref(false)
const errorMsg = ref('')

async function handleSubmit() {
  submitting.value = true
  submitted.value = false
  errorMsg.value = ''

  try {
    const payload = {
      full_name: form.name,
      email: form.email,
      phone: form.phone || null,
      organization: form.organization,
      message: form.message || '',
      referrer: props.referrer,
    }

    // Pas de `.select()` après l'insertion : demander la ligne en retour exige
    // le droit de lecture sur la table, et les demandes de contact ne sont plus
    // lisibles que par un super administrateur. La notification part avec ce
    // qu'on vient d'écrire, qui contient déjà tout ce que le message affiche.
    const { error } = await supabase.from('contact_requests').insert(payload)

    if (error) throw error

    supabase.functions.invoke('clever-endpoint', { body: payload }).catch(() => {})

    // La conversion du site vitrine. `referrer` dit d'où vient la demande
    // (page d'accueil, page alternative, bannière de la carte...), l'identité
    // du demandeur reste dans contact_requests et n'est pas envoyée ici.
    window.OPAnalytics?.capture('contact_request_submitted', {
      referrer: props.referrer,
      has_phone: !!form.phone,
      has_message: !!form.message,
    })

    submitted.value = true
    Object.assign(form, { name: '', email: '', phone: '', organization: '', message: '' })
  } catch (err) {
    console.error('[DemoRequestForm] Error:', err)
    window.OPAnalytics?.capture('contact_request_failed', { referrer: props.referrer })
    errorMsg.value = "Nous n'avons pas pu enregistrer votre demande. Vérifiez votre connexion et réessayez dans un instant."
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
@reference "@/style.css";
.form-input {
  @apply w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-[15px] leading-6 text-ink placeholder:text-ink-muted/70 transition-[border-color,box-shadow] focus:border-ink/60 focus:outline-hidden focus:ring-4 focus:ring-black/[0.05];
}

/* Le champ message revenait a la ligne mais gardait une barre de defilement
   horizontale, et une adresse collee d'un seul tenant le faisait deborder.
   Seul le defilement vertical a un sens dans un textarea. */
textarea.form-input {
  overflow-x: hidden;
  overflow-y: auto;
  overflow-wrap: break-word;
}

/* Le calque se cale exactement sur le champ : meme typographie, memes
   reserves, et une bordure transparente qui remplace celle du champ pour que
   la premiere lettre tombe au meme endroit. */
.form-invite {
  position: absolute; inset: 0; margin: 0; pointer-events: none;
  border: 1px solid transparent; padding: 12px 16px;
  font-size: 15px; line-height: 1.5rem; color: var(--color-ink-muted);
  white-space: pre-wrap; overflow-wrap: break-word; overflow: hidden;
}
</style>
