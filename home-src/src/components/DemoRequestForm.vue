<template>
  <div class="rounded-[22px] border border-line bg-white p-6 shadow-flottant sm:p-9">
    <form @submit.prevent="handleSubmit" @input="submitted = false">
      <FieldGroup class="gap-5">
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel :for="`${idPrefix}-name`">Nom *</FieldLabel>
            <Champ :id="`${idPrefix}-name`" v-model="form.name" type="text" required placeholder="Votre nom" />
          </Field>
          <Field>
            <FieldLabel :for="`${idPrefix}-email`">Adresse e-mail *</FieldLabel>
            <Champ :id="`${idPrefix}-email`" v-model="form.email" type="email" required :placeholder="emailPlaceholder" />
          </Field>
        </div>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel :for="`${idPrefix}-phone`">Téléphone</FieldLabel>
            <Champ :id="`${idPrefix}-phone`" v-model="form.phone" type="tel" placeholder="06 XX XX XX XX" />
          </Field>
          <Field>
            <FieldLabel :for="`${idPrefix}-org`">Organisation *</FieldLabel>
            <Champ :id="`${idPrefix}-org`" v-model="form.organization" type="text" required :placeholder="orgPlaceholder" />
          </Field>
        </div>

        <Field>
          <FieldLabel :for="`${idPrefix}-message`">Message</FieldLabel>
          <!-- L'invite n'est pas le placeholder natif : Safari ne le fait pas
               revenir a la ligne, la phrase sortait du champ. Ce calque se
               comporte comme du texte ordinaire, et il disparait des le premier
               caractere saisi. -->
          <div class="relative">
            <Champ
              :id="`${idPrefix}-message`"
              v-model="form.message"
              :lignes="4"
              class="message"
              @focus="suspendreInvite"
              @blur="reprendreInvite"
            />
            <p v-if="!form.message" class="invite" aria-hidden="true">{{ invite }}</p>
          </div>
        </Field>

        <!-- Envoyée, la demande vide le formulaire : le bouton attend une nouvelle
             saisie (l'événement input du formulaire), pour qu'un second appui
             ne bute pas sur des champs vides -->
        <Bouton type="submit" taille="lg" class="w-full" :fleche="!submitting" :disabled="submitting || submitted">
          {{ submitting ? 'Envoi en cours...' : submitLabel }}
        </Bouton>

        <p v-if="submitted" class="rounded-xl bg-success/10 px-4 py-3 text-center text-sm font-medium text-success" role="status">
          Merci pour votre demande. Nous reviendrons vers vous dans les meilleurs délais.
        </p>

        <p v-if="errorMsg" class="text-center text-sm font-medium text-destructive" role="alert">
          {{ errorMsg }}
        </p>
      </FieldGroup>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import Bouton from '@/components/Bouton.vue'
import Champ from '@/components/Champ.vue'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { erreurAdresse } from '@admin/coordonnees.js'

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
  // Ce que la page joint au message, à la suite de ce qu'écrit le visiteur
  // (le lien de l'estimation, sur la tarification)
  contexte: { type: String, default: '' },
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
  // L'adresse se vérifie avec la règle du serveur, qui dit le champ à corriger
  errorMsg.value = erreurAdresse(form.email)
  if (errorMsg.value) return
  submitting.value = true

  try {
    const payload = {
      full_name: form.name,
      email: form.email,
      phone: form.phone || null,
      organization: form.organization,
      message: [form.message, props.contexte].filter(Boolean).join('\n\n'),
      referrer: props.referrer,
    }

    // La fonction range la demande et l'envoie à l'équipe (netlify/functions/contact-lead.mjs).
    const res = await fetch('/api/contact-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    // Un refus dit ce qu'il faut corriger : les mots du serveur s'affichent tels quels
    const corps = res.ok ? null : await res.json().catch(() => ({}))
    if (res.status === 400 && corps.error) {
      errorMsg.value = corps.error
      return
    }
    if (!res.ok) throw new Error(`contact-lead ${res.status}`)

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
    errorMsg.value = "Nous n'avons pas pu enregistrer votre demande. Réessayez dans un instant."
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
/* Le champ message revenait a la ligne mais gardait une barre de defilement
   horizontale, et une adresse collee d'un seul tenant le faisait deborder.
   Seul le defilement vertical a un sens dans une zone de texte. */
.message {
  overflow-x: hidden;
  overflow-y: auto;
  overflow-wrap: break-word;
}

/* Le calque se cale exactement sur le champ (Champ, en zone de texte) : meme
   typographie, memes reserves, et une bordure transparente a la place de la
   sienne pour que la premiere lettre tombe au meme endroit. */
.invite {
  position: absolute; inset: 0; margin: 0; pointer-events: none;
  border: 1px solid transparent; padding: 12px 16px;
  font-size: var(--text-corps); line-height: 1.5rem; color: var(--muted-foreground);
  white-space: pre-wrap; overflow-wrap: break-word; overflow: hidden;
}
</style>
