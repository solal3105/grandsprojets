/* ============================================================================
   FONCTION PARTICIPER-SUBMIT - route /api/participer/submit (POST)

   Dépôt d'un signalement SANS compte : c'est le seul canal d'écriture dans
   participer_signalements (clé de service, aucune policy anon). Le dépôt ne
   devient visible de la mairie qu'après confirmation de l'email (double
   opt-in, voir participer-confirm) : c'est à la fois l'anti-spam principal et
   le canal de suivi.

   Le navigateur joint à chaque dépôt un identifiant tiré au hasard
   (`appareil`, facultatif). Trois issues, rendues dans `etat` :
     - `transmis` : un signalement confirmé porte déjà cette adresse et ce
       navigateur, l'adresse est prouvée, le dépôt part sans nouvel email ;
     - `ajoute` : un dépôt de moins d'une heure attend déjà sa confirmation
       depuis ce navigateur avec cette adresse, le lien envoyé le transmettra
       aussi, aucun email ne part ;
     - `a_confirmer` : l'email de confirmation part, comme sans identifiant.

   Un nouvel essai après une réponse perdue (ascenseur, tunnel, fonction
   coupée après l'insertion) renvoie le même dépôt : même navigateur, même
   adresse, même contenu. Il n'en fait pas un second : le serveur reconnaît
   celui de la dernière heure et répond comme la première fois
   (`depotDejaRecu`). Un dépôt qui attend seul sa confirmation reçoit de
   nouveau son lien : la fonction a pu être coupée avant l'envoi, et sans ce
   message il resterait un orphelin. Ce renvoi passe par la réservation des
   envois publics (`RENVOIS`) : réessayer en boucle ne fait pas de l'adresse
   saisie une cible.

   Garde-fous : honeypot invisible (`website`), quotas journaliers par IP salée
   et par email (administrables dans participer_settings), photo bornée à 4 Mo
   après compression cliente, module activable/suspendable par ville.
   ============================================================================ */

import { sansDestinataire } from './lib/destinataire-signalements.mjs';
import { isValidCityCode } from './lib/http.mjs';
import { ipHashOf, maySend, reservePublicMail } from './lib/public-mail.mjs';
import {
  EMAIL_RE,
  PHOTO_MIMES,
  PHOTO_MAX_BYTES,
  BUCKET_PHOTOS,
  SITE,
  UUID_RE,
  LOT_FENETRE_MINUTES,
  jsonResp,
  hashIp,
  hashAppareil,
  loadContext,
  loadCategories,
  lireDepotPublic,
  mailConfirmation,
  transmettreDepots,
} from './lib/participer-common.mjs';
import {
  hasServiceKey,
  svcSelect,
  svcInsert,
  svcCount,
  svcDelete,
  svcRpc,
  storageUpload,
  storageDownload,
  storageDelete,
} from './lib/supabase-service.mjs';

const DATA_URL_RE = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/;
const PHOTO_EXT = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' };
const TABLE = 'participer_signalements';

// Renvois d'un lien de confirmation sur vingt-quatre heures, comme les autres formulaires publics
export const RENVOIS = { ip: 10, recipient: 3, total: 100 };

/**
 * Valide et normalise le corps d'un dépôt, sans accès à la base : une requête
 * mal formée est refusée pour ce qu'elle est, que la base soit joignable ou
 * non. Pure, testée cas par cas.
 * @returns {{ error: string } | { depot: Object }}
 */
export function lireSignalement(body) {
  const ville = String(body?.ville || '').trim();
  if (!isValidCityCode(ville)) return { error: 'Paramètre ville invalide' };

  const email = String(body?.email || '').trim().slice(0, 180);
  if (!EMAIL_RE.test(email)) return { error: 'Adresse e-mail invalide' };

  const categoryKey = String(body?.category_key || '').trim();
  if (!/^[a-z0-9-]+$/.test(categoryKey)) return { error: 'Catégorie invalide' };

  const lat = Number(body?.lat);
  const lng = Number(body?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return { error: 'Position invalide' };
  }

  // Absent : un email par dépôt. Présent : un UUID, rien d'autre (il finit
  // dans une empreinte, pas dans une requête).
  const appareil = body?.appareil == null ? '' : String(body.appareil).trim();
  if (appareil && !UUID_RE.test(appareil)) return { error: 'Identifiant de navigateur invalide' };

  let photo = null;
  if (body?.photo) {
    const m = DATA_URL_RE.exec(String(body.photo));
    if (!m || !PHOTO_MIMES.has(m[1])) return { error: 'Photo invalide' };
    const bytes = Buffer.from(m[2], 'base64');
    if (bytes.byteLength > PHOTO_MAX_BYTES) return { error: 'Photo trop lourde (4 Mo max)' };
    photo = { bytes, mime: m[1], ext: PHOTO_EXT[m[1]] };
  }

  return {
    depot: {
      ville, email, emailNorm: email.toLowerCase(), categoryKey, lat, lng, appareil, photo,
      description: String(body?.description || '').trim().slice(0, 1000) || null,
      adresse: String(body?.adresse || '').trim().slice(0, 300) || null,
    },
  };
}

/** Quotas journaliers, comptés sur la ville (les réglages sont par ville). */
async function quotaAtteint({ ville, emailNorm }, ipHash, settings) {
  const today = new Date().toISOString().slice(0, 10);
  const [byIp, byEmail] = await Promise.all([
    svcCount(TABLE, { ville: `eq.${ville}`, ip_hash: `eq.${ipHash}`, created_at: `gte.${today}` }),
    svcCount(TABLE, { ville: `eq.${ville}`, email: `eq.${emailNorm}`, created_at: `gte.${today}` }),
  ]);
  return byIp >= (settings?.quota_ip_jour ?? 20) || byEmail >= (settings?.quota_email_jour ?? 5);
}

/** Les dépôts faits depuis ce navigateur avec cette adresse, et le début de la série en cours. */
const duNavigateur = ({ ville, emailNorm }, appareilHash) => ({ ville: `eq.${ville}`, email: `eq.${emailNorm}`, appareil_hash: `eq.${appareilHash}` });
const debutDeSerie = () => new Date(Date.now() - LOT_FENETRE_MINUTES * 60000).toISOString();

/**
 * Ce navigateur est-il reconnu pour cette adresse, ou une série est-elle en
 * cours ? Un signalement anonymisé n'a plus d'adresse : il ne compte plus, la
 * reconnaissance s'éteint avec la rétention.
 */
async function reconnaissance(d, appareilHash) {
  if (!appareilHash) return { reconnu: false, serieEnCours: false };
  const memes = duNavigateur(d, appareilHash);
  const [confirmes, recents] = await Promise.all([
    svcCount(TABLE, { ...memes, email_confirmed: 'eq.true' }),
    svcCount(TABLE, { ...memes, email_confirmed: 'eq.false', created_at: `gte.${debutDeSerie()}` }),
  ]);
  return { reconnu: confirmes > 0, serieEnCours: recents > 0 };
}

/** Les dépôts de ce navigateur avec cette adresse qui attendent encore la confirmation. */
const enAttente = (d, appareilHash) => svcCount(TABLE, { ...duNavigateur(d, appareilHash), email_confirmed: 'eq.false' });

/**
 * Le même dépôt, déjà reçu dans la dernière heure depuis ce navigateur avec
 * cette adresse : même catégorie, même point, mêmes mots, même adresse écrite
 * et même photo (comparée octet par octet, seulement quand tout le reste est
 * identique). Rend { reponse } avec la réponse qu'il a reçue, plus `jeton`,
 * son jeton de confirmation, quand il attend seul la confirmation ; ou null.
 * Sans identifiant de navigateur, rien ne permet de dire que c'est la même
 * personne qui réessaie.
 */
async function depotDejaRecu(d, appareilHash) {
  if (!appareilHash) return null;
  const recus = await svcSelect(TABLE, {
    select: 'reference,email_confirmed,description,adresse,photo_path,confirm_token',
    ...duNavigateur(d, appareilHash),
    category_key: `eq.${d.categoryKey}`, lat: `eq.${d.lat}`, lng: `eq.${d.lng}`, created_at: `gte.${debutDeSerie()}`,
    order: 'created_at.desc',
  });
  for (const r of recus) {
    if (r.description !== d.description || r.adresse !== d.adresse || Boolean(r.photo_path) !== Boolean(d.photo)) continue;
    // Une photo gardée qui ne se relit pas : dans le doute, c'est un autre dépôt, rien ne se perd
    const gardee = d.photo ? await storageDownload(BUCKET_PHOTOS, r.photo_path).catch(() => null) : null;
    if (d.photo && !gardee?.bytes.equals(d.photo.bytes)) continue;
    if (r.email_confirmed) return { reponse: { ok: true, etat: 'transmis', reference: r.reference } };
    // Seul en attente, il est celui qu'a confirmé l'email ; sinon il a rejoint la série des autres
    const n = await enAttente(d, appareilHash);
    return n > 1 ? { reponse: { ok: true, etat: 'ajoute', en_attente: n } } : { reponse: { ok: true, etat: 'a_confirmer' }, jeton: r.confirm_token };
  }
  return null;
}

/**
 * L'email qui confirme l'adresse, et avec elle le dépôt. La ville passe avant
 * le jeton dans le lien : coupé par une messagerie, il mène encore à la carte
 * de la commune (participer-confirm). Le nom de la carte n'y est qu'un
 * repère : s'il ne se lit pas, le message part sans lui.
 */
async function envoyerConfirmation(d, jeton, { ctx, categorie, groupe }) {
  const [marque] = await svcSelect('city_branding', { select: 'brand_name', ville: `eq.${d.ville}`, limit: '1' }).catch(() => []);
  return mailConfirmation({
    to: d.email,
    confirmUrl: `${SITE}/api/participer/confirm?ville=${d.ville}&token=${jeton}`,
    replyTo: ctx.settings?.notify_email || null,
    groupe,
    sans: sansDestinataire(d.ville, ctx.settings),
    espace: String(marque?.brand_name || '').trim() || null,
    categorie: categorie.label || null,
  });
}

/**
 * Enregistre la photo puis la ligne. Si la référence ou l'insertion échoue
 * après l'envoi de la photo, celle-ci n'est référencée par aucune ligne : plus
 * rien ne la purgerait jamais, alors que c'est la photo d'un habitant.
 */
async function enregistrer(d, ipHash, appareilHash) {
  const id = crypto.randomUUID();
  let photoPath = null;
  if (d.photo) {
    photoPath = `${d.ville}/${id}.${d.photo.ext}`;
    await storageUpload(BUCKET_PHOTOS, photoPath, d.photo.bytes, d.photo.mime);
  }
  try {
    const reference = await svcRpc('participer_next_reference', { p_ville: d.ville });
    const [row] = await svcInsert(TABLE, {
      id,
      ville: d.ville,
      reference,
      category_key: d.categoryKey,
      description: d.description,
      photo_path: photoPath,
      lat: d.lat,
      lng: d.lng,
      adresse: d.adresse,
      email: d.emailNorm,
      ip_hash: ipHash,
      appareil_hash: appareilHash,
    });
    return { id, row, photoPath };
  } catch (e) {
    if (photoPath) await storageDelete(BUCKET_PHOTOS, [photoPath]);
    throw e;
  }
}

export default async (req, context) => {
  const requete = await lireDepotPublic(req);
  if (requete.reponse) return requete.reponse;
  const { cors, body } = requete;

  const lu = lireSignalement(body);
  if (lu.error) return jsonResp(400, { error: lu.error }, cors);
  const d = lu.depot;

  if (!hasServiceKey()) {
    console.warn('[participer-submit] SUPABASE_SERVICE_ROLE_KEY absente : dépôt impossible');
    return jsonResp(503, { error: 'Dépôt indisponible' }, cors);
  }

  try {
    const ctx = await loadContext(d.ville);
    if (!ctx.enabled) return jsonResp(404, { error: 'Module non actif pour cette ville' }, cors);
    if (ctx.settings?.paused) {
      return jsonResp(403, { error: ctx.settings.pause_message || 'Les dépôts sont momentanément suspendus' }, cors);
    }
    const categories = await loadCategories(d.ville, { enabledOnly: true });
    const categorie = categories.find((c) => c.category_key === d.categoryKey);
    if (!categorie) return jsonResp(400, { error: 'Catégorie inconnue' }, cors);

    // Le nouvel essai d'un dépôt reçu passe avant les quotas : il n'en ajoute aucun
    const appareilHash = d.appareil ? await hashAppareil(d.appareil) : null;
    const dejaRecu = await depotDejaRecu(d, appareilHash);
    if (dejaRecu) {
      const { reponse, jeton } = dejaRecu;
      const renvoi = jeton ? await reservePublicMail({ kind: 'participer-renvoi', ipHash: await ipHashOf(context?.ip), email: d.emailNorm, limits: RENVOIS }) : null;
      const mail = renvoi && maySend(renvoi) ? await envoyerConfirmation(d, jeton, { ctx, categorie, groupe: true }) : null;
      console.log(`[participer-submit] nouvel essai d'un dépôt déjà reçu pour ${d.ville} (${reponse.etat}) : ${mail ? `lien renvoyé (${mail.status})` : 'rien de plus'}`);
      return jsonResp(200, reponse, cors);
    }

    const ipHash = await hashIp(context?.ip);
    if (await quotaAtteint(d, ipHash, ctx.settings)) {
      return jsonResp(429, { error: 'Trop de signalements aujourd\'hui - réessayez demain' }, cors);
    }

    const { reconnu, serieEnCours } = await reconnaissance(d, appareilHash);
    const { id, row, photoPath } = await enregistrer(d, ipHash, appareilHash);
    const { reference } = row;

    /* Adresse déjà prouvée depuis ce navigateur : transmis tout de suite. Si
       la transmission échoue, on retombe sur l'email de confirmation plutôt
       que de laisser un dépôt en attente que personne ne confirmera. */
    if (reconnu) {
      try {
        await transmettreDepots(row, ctx);
        console.log(`[participer-submit] ${reference} transmis pour ${d.ville} (navigateur reconnu)`);
        return jsonResp(200, { ok: true, etat: 'transmis', reference }, cors);
      } catch (e) {
        console.error(`[participer-submit] ${reference} transmission directe impossible, confirmation par email ::`, e?.message);
      }
    } else if (serieEnCours) {
      const n = await enAttente(d, appareilHash);
      console.log(`[participer-submit] ${reference} déposé pour ${d.ville} (rejoint une série, ${n} en attente)`);
      return jsonResp(200, { ok: true, etat: 'ajoute', en_attente: n }, cors);
    }

    /* Sans le message de confirmation, le dépôt est un orphelin invisible de
       tous : mieux vaut le refuser franchement que laisser l'habitant croire
       qu'il a signalé quelque chose. */
    const mail = await envoyerConfirmation(d, row.confirm_token, { ctx, categorie, groupe: Boolean(appareilHash) });
    if (mail.status !== 'envoye') {
      await svcDelete(TABLE, { id: `eq.${id}` });
      if (photoPath) await storageDelete(BUCKET_PHOTOS, [photoPath]);
      console.error(`[participer-submit] confirmation non expédiée (${mail.status}) : dépôt annulé`);
      return jsonResp(502, { error: 'Envoi du message de confirmation impossible - réessayez' }, cors);
    }

    console.log(`[participer-submit] ${reference} déposé pour ${d.ville} (confirmation envoyée)`);
    return jsonResp(200, { ok: true, etat: 'a_confirmer' }, cors);
  } catch (e) {
    console.error('[participer-submit] ::', e?.message);
    return jsonResp(500, { error: 'Dépôt impossible' }, cors);
  }
};

export const config = { path: '/api/participer/submit' };
