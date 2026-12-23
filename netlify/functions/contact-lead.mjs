/* ============================================================================
   FONCTION CONTACT-LEAD - route /api/contact-lead (POST)

   Recueille la demande de démonstration laissée sur le site (formulaire de
   contact, home-src/src/components/DemoRequestForm.vue) : elle la range dans
   `contact_requests` avec la clé de service, puis l'envoie à l'équipe, qui y
   répond directement (l'adresse du demandeur est en réponse).

   Comme les autres formulaires publics, chaque demande est inscrite en base
   avant d'agir (`lib/public-mail.mjs`) : une origine qui insiste est ignorée,
   et au-delà du plafond du formulaire la demande est gardée sans message.
   ============================================================================ */

import { ipHashOf, reservePublicMail, mayKeep, maySend } from './lib/public-mail.mjs';
import { envoyerEmail, EQUIPE } from './lib/mail.mjs';
import { FORMULAIRE_CORS, jsonResp } from './lib/http.mjs';
import { hasServiceKey, svcInsert } from './lib/supabase-service.mjs';
import { erreurAdresse } from '../../admin-src/src/lib/coordonnees.js';

/* Ce que le formulaire accepte en vingt-quatre heures. Les messages vont à
   l'équipe : le plafond par adresse ne protège donc que contre la répétition,
   celui du formulaire entier contre un script. */
export const LIMITS = { ip: 10, recipient: 3, total: 60 };

const REFERRER_RE = /^[a-z0-9-]{1,40}$/;

const json = (status, body) => jsonResp(status, body, FORMULAIRE_CORS);
const champ = (v, max) => String(v ?? '').trim().slice(0, max);

/** Lit la demande et la borne. */
export function lireDemande(body) {
  return {
    full_name: champ(body?.full_name, 120),
    email: champ(body?.email, 180),
    phone: champ(body?.phone, 30) || null,
    organization: champ(body?.organization, 160),
    message: champ(body?.message, 4000),
    referrer: REFERRER_RE.test(String(body?.referrer || '')) ? body.referrer : 'home',
  };
}

/* Ce qui manque, dit avec les mots du formulaire, que la page affiche tel quel */
const erreurDe = (d) => (!d.full_name || !d.organization
  ? 'Indiquez votre nom et celui de votre organisation.'
  : erreurAdresse(d.email));

function texteEquipe(d) {
  return [
    'Nouvelle demande de démo',
    '',
    `Nom : ${d.full_name}`,
    `E-mail : ${d.email}`,
    d.phone ? `Téléphone : ${d.phone}` : null,
    `Organisation : ${d.organization}`,
    '',
    d.message || '(sans message)',
    '',
    `Page : ${d.referrer}`,
  ].filter((l) => l !== null).join('\n');
}

export default async (req, context) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: FORMULAIRE_CORS });
  if (req.method !== 'POST') return json(405, { error: 'Méthode non autorisée' });

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'Corps de requête invalide' });
  }
  const demande = lireDemande(body);
  const erreur = erreurDe(demande);
  if (erreur) return json(400, { error: erreur });

  const reservation = await reservePublicMail({ kind: 'contact', ipHash: await ipHashOf(context?.ip), email: demande.email, limits: LIMITS });
  // Réponse neutre : l'écran remercie, on n'annonce pas un quota
  if (!mayKeep(reservation)) return json(200, { ok: true });

  let stored = false;
  if (hasServiceKey()) {
    try {
      await svcInsert('contact_requests', demande, { returning: false });
      stored = true;
    } catch (e) {
      console.error(`[contact-lead] ${e.message}`);
    }
  }

  const [destinataire, ...copies] = EQUIPE;
  const mail = maySend(reservation)
    ? await envoyerEmail({
      to: destinataire,
      bcc: copies,
      replyTo: [demande.email],
      subject: `Nouvelle demande de démo : ${demande.organization}`,
      text: texteEquipe(demande),
    })
    : { status: 'retenu' };

  console.log(`[contact-lead] demande reçue (${demande.referrer}, enregistrée : ${stored}, message : ${mail.status})`);
  // Ni ligne ni message : la demande serait perdue, l'écran doit le dire.
  if (!stored && mail.status !== 'envoye') return json(502, { error: 'Demande impossible à enregistrer' });
  return json(200, { ok: true });
};

export const config = { path: '/api/contact-lead' };
