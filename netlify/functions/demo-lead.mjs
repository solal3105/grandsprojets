/* ============================================================================
   FONCTION DEMO-LEAD - route /api/demo-lead (POST)

   Recueille l'adresse laissée sur l'écran de fin de la démo salon. C'était le
   trou le plus cher du dispositif : le QR code emmenait le visiteur sur sa
   carte, et personne ne savait qui était venu.

   L'écriture passe par la clé de service : `demo_leads` est en RLS SANS
   politique publique, donc invisible derrière la clé anonyme. Une adresse
   laissée par un élu au salon n'a rien à faire dans une table lisible par
   n'importe qui (contrairement à `contact_requests`, qui expose aujourd'hui
   une politique de lecture publique).
   ============================================================================ */

import { envoyerMessageDemo } from './lib/demo-mail.mjs';
import { ipHashOf, reservePublicMail, mayKeep, maySend, heldMail } from './lib/public-mail.mjs';
import { FORMULAIRE_CORS, jsonResp } from './lib/http.mjs';
import { hasServiceKey, svcSelect, svcInsert } from './lib/supabase-service.mjs';

/* Ce que le formulaire accepte en vingt-quatre heures, compté par la base
   (`lib/public-mail.mjs`). Par origine, en demandes : on borne l'abus sans
   gêner un salon, où une même connexion laisse légitimement des dizaines
   d'adresses. Par adresse, en messages : celle d'un tiers ne reçoit pas le lien
   à répétition. Pour le formulaire entier, en messages : trente fois la plus
   grosse journée connue (9 adresses). */
export const LIMITS = { ip: 40, recipient: 5, total: 300 };

// Volontairement permissif : le but est de ne pas rejeter une adresse réelle
// mal formée à la marge, pas de valider la RFC 5322.
const EMAIL_RE = /^[^\s@]+@[^\s@,;]+\.[a-z]{2,}$/i;
const VILLE_RE = /^essai-[a-z0-9-]+$/;
const INSEE_RE = /^(?:\d{2}|2[AB])\d{3}$/i;

const json = (status, body) => jsonResp(status, body, FORMULAIRE_CORS);

/* L'image de la carte que montre le message (demo-apercu.mjs). L'écran de fin
   la fait préparer dès qu'il s'ouvre : quand l'adresse arrive, elle est
   d'ordinaire déjà en cache. Le message ne la montre que si elle a répondu,
   jamais une image cassée. Elle est servie par le déploiement qui envoie (la
   production, ou l'aperçu d'une PR qu'on essaie). */
const ATTENTE_IMAGE_MS = 5000;

async function imageDeLaCarte(ville, site) {
  const adresse = `${new URL(site).origin}/api/demo-apercu/${ville}.jpg`;
  try {
    const r = await fetch(adresse, { signal: AbortSignal.timeout(ATTENTE_IMAGE_MS) });
    const prete = r.ok && (r.headers.get('content-type') || '').startsWith('image/jpeg');
    await r.body?.cancel().catch(() => {});
    return prete ? adresse : null;
  } catch {
    return null;
  }
}

// Rattache l'adresse à la génération correspondante : sans ce lien, on sait
// qu'un élu a laissé son mail, mais pas ce qu'il a vu à l'écran.
async function findRunId(ville) {
  if (!ville) return null;
  try {
    const rows = await svcSelect('demo_runs', { select: 'id', ville: `eq.${ville}`, order: 'started_at.desc', limit: '1' });
    return rows[0]?.id || null;
  } catch {
    return null;
  }
}

export default async (req, context) => {
  // Corps null obligatoire : un 204 avec un corps fait lever le constructeur Response.
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: FORMULAIRE_CORS });
  if (req.method !== 'POST') return json(405, { error: 'Méthode non autorisée' });

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'Corps de requête invalide' });
  }

  // La validation d'entrée passe AVANT le contrôle de configuration : une
  // requête mal formée est refusée pour ce qu'elle est, que la base soit
  // joignable ou non. C'est aussi ce qui rend le contrat testable sans clés.
  const email = String(body?.email || '').trim().slice(0, 180);
  if (!EMAIL_RE.test(email)) return json(400, { error: 'Adresse e-mail invalide' });

  const ville = String(body?.ville || '').trim();
  if (ville && !VILLE_RE.test(ville)) return json(400, { error: 'Paramètre ville invalide' });

  const insee = String(body?.communeInsee || '').trim().toUpperCase();
  if (insee && !INSEE_RE.test(insee)) return json(400, { error: 'Paramètre commune invalide' });

  const projectsCount = Number.isFinite(Number(body?.projectsCount))
    ? Math.max(0, Math.min(999, Math.trunc(Number(body.projectsCount))))
    : null;

  // L'image se prépare pendant que la base répond
  const image = ville ? imageDeLaCarte(ville, req.url) : Promise.resolve(null);

  if (!hasServiceKey()) {
    console.warn('[demo-lead] SUPABASE_SERVICE_ROLE_KEY absente : enregistrement impossible');
    return json(503, { error: 'Enregistrement indisponible' });
  }

  try {
    const ipHash = await ipHashOf(context?.ip);
    const reservation = await reservePublicMail({ kind: 'demo', ipHash, email, limits: LIMITS });
    if (!mayKeep(reservation)) {
      // Réponse volontairement neutre : l'écran remercie quand même, on ne va
      // pas afficher un message de quota à un visiteur de salon.
      console.warn(`[demo-lead] plafond des vingt-quatre heures atteint pour ${ipHash}`);
      return json(200, { ok: true, stored: false });
    }

    const runId = await findRunId(ville);
    const communeNom = String(body?.communeNom || '').trim().slice(0, 120);
    const spaceUrl = ville ? `https://openprojets.com/ville/${ville}/carte` : null;

    /* Le message part AVANT l'enregistrement, pour que son issue soit consignée
       avec l'adresse : une ligne « envoyé » ou « échec » vaut bien mieux qu'une
       ligne muette qu'il faudrait recouper avec les logs. L'expédition ne lève
       jamais, elle rend son état. Au plafond d'une adresse ou du formulaire,
       l'adresse est gardée sans message : l'écran dit alors qu'on l'a bien
       reçue, sans promettre un lien, et aucune relance ne suit. */
    const mail = maySend(reservation)
      ? await envoyerMessageDemo({ email, communeNom, spaceUrl, projectsCount, imageCarte: await image })
      : heldMail(reservation);
    if (!maySend(reservation)) console.warn(`[demo-lead] adresse gardée sans message : plafond ${reservation}`);

    try {
      await svcInsert('demo_leads', {
        email,
        ville: ville || null,
        commune_insee: insee,
        commune_nom: communeNom,
        projects_count: projectsCount,
        space_url: spaceUrl,
        ip_hash: ipHash,
        kiosk: body?.kiosk === true,
        run_id: runId,
        mail_status: mail.status,
        mail_error: mail.error || null,
        mail_sent_at: mail.status === 'envoye' ? new Date().toISOString() : null,
      }, { returning: false });
    } catch (e) {
      console.error(`[demo-lead] ${e.message}`);
      return json(502, { error: 'Enregistrement impossible' });
    }
    console.log(`[demo-lead] adresse enregistrée pour ${ville || insee || 'commune inconnue'} (message : ${mail.status})`);
    // `mailed` sert à l'écran : il ne promet un envoi que s'il a eu lieu.
    return json(200, { ok: true, stored: true, mailed: mail.status === 'envoye' });
  } catch (e) {
    console.error('[demo-lead] échec ::', e?.message);
    return json(500, { error: 'Enregistrement impossible' });
  }
};

export const config = { path: '/api/demo-lead' };
