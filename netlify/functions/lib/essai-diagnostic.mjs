/**
 * netlify/functions/lib/essai-diagnostic.mjs
 *
 * L'essai public de l'assistant du Diagnostic terrain (/diagnostic/essai/), vu
 * du relais (assistant-diagnostic.mjs) : ce qu'il décide sans réseau. Le
 * visiteur n'a pas de compte : le relais le reconnaît à un témoin qu'il a
 * signé, et la base tient son crédit (migration 20261207090000). Une adresse
 * e-mail confirmée par un lien porte ce crédit plus haut ; le lien vaut pour
 * le visiteur qui l'a demandé, sur n'importe quel appareil.
 */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { adresseDeRetour } from './inviter.mjs';
import { EMAIL_RE, domainesDeRetour } from './lien-connexion.mjs';
import { courriel, texte, bouton } from '../../../supabase/functions/_shared/courriel.mjs';

/**
 * Les montants de l'essai, en millionièmes de dollar. Une question part tant
 * que le visiteur n'a pas engagé tout son crédit ; sa réponse s'affiche même
 * si elle le dépasse, bornée par sa réserve (RESERVE_MICRO, arrêtée net au-delà).
 */
export const ESSAI = {
  /**
   * L'espace des questions d'essai. Son enveloppe du jour plafonne l'essai
   * entier : une sécurité contre qui recommence sans fin en effaçant son témoin
   * ou en changeant de réseau, qu'aucun jour normal (salon, publication) n'atteint.
   */
  espace: 'essai-diagnostic',
  credit: 200_000,
  creditConfirme: 2_000_000,
  enveloppe: 100_000_000,
  /** Essais ouverts depuis un même réseau en vingt-quatre heures : assez pour le Wi-Fi d'un salon ou d'une mairie. */
  parOrigine: 50,
  /**
   * La tablette de notre stand, reconnue à la clé du stand (`DEMO_KIOSK_KEY`, celle qui lève déjà le quota de
   * constructions de cartes) : chaque visiteur y a le crédit d'une adresse confirmée deux fois et demie, sans
   * l'écrire, et les essais du stand ont leur propre compte par réseau. Le plafond par question (RESERVE_MICRO)
   * et l'enveloppe du jour de l'espace tiennent comme partout.
   */
  creditStand: 5_000_000,
  parOrigineStand: 500,
};

/** Les liens de confirmation demandés : par réseau et par adresse, sur vingt-quatre heures (reserve_public_mail). */
export const LIMITS = { ip: 20, recipient: 5, total: 400 };

const TEMOIN = 'op_essai_diagnostic';
const TEMOIN_DUREE = 90 * 86400;
const LIEN_DUREE = 2 * 86400;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Chaque signature porte son usage : un témoin n'est pas un lien, et ni l'un ni l'autre n'est un job du moteur.
const signer = (secret, usage, valeur) => createHmac('sha256', secret).update(`essai-diagnostic:${usage}:${valeur}`).digest('base64url').slice(0, 32);
const egales = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * Le témoin du visiteur `id`, à poser par Set-Cookie. Lu par le relais seul : ni script, ni autre site. Celui d'un
 * essai du stand porte une autre signature : on ne fait pas d'un témoin ordinaire celui du stand.
 */
export function temoin(secret, id, { local = false, stand = false } = {}) {
  const valeur = stand ? `${id}.s.${signer(secret, 'temoin-stand', id)}` : `${id}.${signer(secret, 'temoin', id)}`;
  return `${TEMOIN}=${valeur}; Path=/api/diagnostic/; Max-Age=${TEMOIN_DUREE}; HttpOnly; SameSite=Lax${local ? '' : '; Secure'}`;
}

/** { id, stand } du visiteur que désigne le témoin de la requête, s'il porte notre signature ; null sinon. */
export function visiteurDuTemoin(secret, enteteCookie) {
  const brut = String(enteteCookie || '').split(/;\s*/).find((c) => c.startsWith(`${TEMOIN}=`))?.slice(TEMOIN.length + 1) || '';
  const parts = brut.split('.');
  const stand = parts.length === 3 && parts[1] === 's';
  const [id, sig] = stand ? [parts[0], parts[2]] : parts;
  if (!UUID.test(id || '') || !sig || secret.length < 32 || (!stand && parts.length !== 2)) return null;
  return egales(sig, signer(secret, stand ? 'temoin-stand' : 'temoin', id)) ? { id, stand } : null;
}

/**
 * L'empreinte sous laquelle se comptent les essais du stand ouverts depuis un réseau : une autre que celle du
 * réseau, de la même forme (la base n'accepte que 24 signes hexadécimaux), pour que le stand et les téléphones
 * des visiteurs sur le même Wi-Fi ne se prennent pas leurs essais.
 */
export const origineDuStand = (origine) => createHash('sha256').update(`stand:${origine}`).digest('hex').slice(0, 24);

/** La clé reçue est celle du stand. Sans clé du stand posée sur le site (au moins 16 signes), rien ne l'est. */
export function estCleDuStand(cle, attendue) {
  return typeof cle === 'string' && typeof attendue === 'string' && attendue.length >= 16 && egales(cle, attendue);
}

/** Le jeton du lien de confirmation : le visiteur, l'adresse, et l'heure où il expire. */
export function jetonAdresse(secret, { essai, email }, maintenant = Date.now()) {
  const corps = Buffer.from(JSON.stringify({ e: essai, m: email, x: Math.floor(maintenant / 1000) + LIEN_DUREE })).toString('base64url');
  return `${corps}.${signer(secret, 'adresse', corps)}`;
}

/** { essai, email } d'un jeton signé et encore valable ; null sinon. */
export function lireJetonAdresse(secret, jeton, maintenant = Date.now()) {
  const [corps, sig] = String(jeton || '').split('.');
  if (!corps || !sig || secret.length < 32 || !egales(sig, signer(secret, 'adresse', corps))) return null;
  let d;
  try { d = JSON.parse(Buffer.from(corps, 'base64url').toString('utf8')); } catch { return null; }
  if (!UUID.test(d?.e || '') || !EMAIL_RE.test(d?.m || '') || !(d.x * 1000 > maintenant)) return null;
  return { essai: d.e, email: d.m };
}

/**
 * Ce que la page montre du crédit d'un visiteur : la part engagée (de 0 à 1,
 * plus quand la dernière réponse l'a dépassé), s'il est épuisé, et l'adresse
 * confirmée. Jamais de montant : un visiteur voit une jauge, pas une facture.
 */
export function creditDe(visiteur, engage) {
  const confirme = Boolean(visiteur?.email_confirme_at);
  const limite = limiteDe(visiteur);
  return { part: Math.round((engage / limite) * 1000) / 1000, epuise: engage >= limite, confirme, email: confirme ? visiteur.email : null, stand: Boolean(visiteur?.stand) };
}

/**
 * L'essai que garde l'appareil quand on ouvre la page. Un visiteur garde le sien. La tablette d'un stand (`neuf`)
 * en commence un par visiteur, mais seulement quand le sien a servi : rouvrir l'écran sans rien demander, ce que
 * fait l'écran du salon à chaque passage, ne compte pas un essai de plus dans la limite du réseau (parOrigine),
 * qu'il atteindrait sinon dans la journée et refuserait l'essai aux visiteurs suivants. Un essai qui porte une
 * adresse n'est jamais repris : le visiteur suivant verrait celle du précédent.
 */
export const garderLEssai = ({ neuf = false, stand = false, visiteur = null, questions = 0 } = {}) => Boolean(visiteur)
  && (!neuf || (questions === 0 && !visiteur.email && Boolean(visiteur.stand) === stand));

/** La limite que la base applique au visiteur : celle du stand, ou selon que son adresse est confirmée. */
export const limiteDe = (visiteur) => (visiteur?.stand ? ESSAI.creditStand : visiteur?.email_confirme_at ? ESSAI.creditConfirme : ESSAI.credit);

/** Le lien du message : la page de l'essai, sur le territoire où l'on était, avec le jeton. */
export function lienDeConfirmation(retour, jeton) {
  const url = new URL(retour);
  url.search = '';
  url.hash = '';
  url.searchParams.set('confirmer', jeton);
  return url.toString();
}

/** Le message qui porte le lien de confirmation. */
export function composerMessageAdresse({ lien }) {
  const objet = 'Confirmez votre adresse pour continuer votre essai';
  const corpsTexte = [
    'Bonjour,',
    '',
    `Ouvrez ce lien, puis cliquez sur « Confirmer et continuer » : ${lien}`,
    '',
    'Votre essai de Diagnostic terrain continue avec dix fois plus de crédit, sur cet appareil ou sur un autre. Le lien vaut quarante-huit heures.',
    '',
    "Si vous n'avez pas demandé ce lien, vous pouvez ignorer ce message.",
    '',
    "L'équipe Open Projets",
  ].join('\n');
  const html = courriel({
    titre: 'Confirmez votre adresse',
    apercu: 'Votre essai de Diagnostic terrain continue avec dix fois plus de crédit.',
    module: 'diagnostic',
    corps: [
      texte('Bonjour,'),
      texte('Confirmez votre adresse pour continuer votre essai de Diagnostic terrain, avec dix fois plus de crédit. Sur la page qui s\'ouvre, cliquez sur « Confirmer et continuer ».'),
      bouton(lien, 'Confirmer mon adresse'),
      texte('Le lien vaut quarante-huit heures, sur cet appareil ou sur un autre : vous y retrouvez vos questions.'),
      texte('L\'équipe Open Projets'),
    ].join('\n'),
    pied: "Vous recevez ce message parce que cette adresse a été donnée pour continuer un essai de Diagnostic terrain sur openprojets.com. Si ce n'est pas vous, ignorez-le : rien ne se passe sans ce lien.",
  });
  return { objet, texte: corpsTexte, html };
}

/**
 * Envoie le lien de confirmation demandé par un visiteur. Rend l'issue que la
 * page affiche : 'envoye', 'invalide' (adresse illisible), 'plafond' (trop de
 * demandes pour cette adresse ou ce réseau) ou 'echec'.
 *
 * services : {
 *   reserver(email) -> 'reserved'|'recipient'|'ip'|'total'|'unavailable'
 *   envoyer({ a, objet, texte, html }) -> { status: 'envoye'|'echec'|'non_configure', error? }
 * }
 */
export async function demanderConfirmation({ secret, essai, email, territoire, origine, site }, services) {
  const adresse = String(email || '').trim().toLowerCase().slice(0, 180);
  if (!EMAIL_RE.test(adresse)) return { issue: 'invalide' };
  const reservation = await services.reserver(adresse);
  if (!['reserved', 'unavailable'].includes(reservation)) return { issue: 'plafond' };
  const chemin = /^[a-z0-9-]{1,80}$/.test(territoire || '') ? `/diagnostic/essai/${territoire}/` : '/diagnostic/essai/';
  const lien = lienDeConfirmation(adresseDeRetour(origine, domainesDeRetour(site), chemin), jetonAdresse(secret, { essai, email: adresse }));
  const envoi = await services.envoyer({ a: adresse, ...composerMessageAdresse({ lien }) });
  if (envoi?.status !== 'envoye') return { issue: 'echec', detail: `envoi : ${envoi?.status}${envoi?.error ? ` ${envoi.error}` : ''}` };
  return { issue: 'envoye' };
}
