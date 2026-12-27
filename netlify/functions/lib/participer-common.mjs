/* ============================================================================
   SOCLE COMMUN DU MODULE PARTICIPER (signalements citoyens)

   Pas de route : importé par les fonctions participer-*. Porte tout ce qui est
   partagé : accès PostgREST et Storage avec la clé de service, chargement du
   contexte d'une ville (module actif, réglages, catégories, statuts), journal
   des événements, hash d'IP salé, et la composition des emails du module.

   Principe de sécurité : les tables participer_* n'ont AUCUNE policy anonyme.
   Toute écriture passe par ici, derrière la clé de service (pattern demo_runs),
   et l'email du signaleur ne sort JAMAIS vers le public.
   ============================================================================ */

import { SUPABASE_URL, isValidCityCode, getCorsHeaders, preflightResp, jsonResp as reponseJson, sha256Hex } from './http.mjs';
import { envoyerEmail, EXPEDITEUR_DEFAUT } from './mail.mjs';
import { courriel, texte, bouton, lien, citation, encart, releve, echapper } from '../../../supabase/functions/_shared/courriel.mjs';
import { svcSelect, svcInsert, svcUpdate } from './supabase-service.mjs';
import { isGeneratedSpace } from '../../lib/project-seo.mjs';


// Adresse publique du site : Netlify fournit URL (site de prod ou netlify dev)
export const SITE = (process.env.URL || 'https://openprojets.com').replace(/\/$/, '');

// Validation du code ville : la règle du projet, pas une copie locale
export { isValidCityCode };
// Volontairement permissif : ne pas rejeter une adresse réelle mal formée à la
// marge (même esprit que demo-lead).
export const EMAIL_RE = /^[^\s@]+@[^\s@,;]+\.[a-z]{2,}$/i;
/* Identifiants et jetons du module : tous des UUID. Une seule expression, ici,
   plutôt qu'une copie par fonction - le repo a déjà payé le prix de trois
   validateurs de code ville divergents. */
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const STATUT_KEYS = ['nouveau', 'pris_en_compte', 'en_cours', 'resolu', 'rejete', 'hors_competence', 'doublon'];
// Statuts qui clôturent un signalement (déclenchent closed_at, donc le départ
// du compte à rebours d'anonymisation)
export const STATUTS_CLOS = new Set(['resolu', 'rejete', 'hors_competence', 'doublon']);
// Types d'événements montrés au public et à l'habitant sur sa page de suivi ;
// les autres (retrait_demande, depublication, suppression) restent internes
export const PUBLIC_EVENT_TYPES = new Set(['creation', 'statut', 'publication']);

/* Colonnes d'un signalement qu'un navigateur a le droit de voir. Miroir exact
   des privilèges par colonne accordés à `authenticated` en base, et de
   COLONNES de admin-src/src/lib/donnees/signalements.js. Toute réponse d'API qui
   renvoie une ligne DOIT passer par cette projection : le serveur travaille
   avec la clé de service, qui voit aussi email, ip_hash et les jetons. */
export const TEAM_COLUMNS = 'id,ville,reference,category_key,statut_key,description,'
  + 'photo_path,photo_url,lat,lng,adresse,email_confirmed,published,doublon_de,'
  + 'created_at,updated_at,confirmed_at,closed_at,anonymized_at';

/* Délai au terme duquel un dépôt jamais confirmé est purgé. Exporté : la
   fonction planifiée l'applique, le message de confirmation l'annonce. */
export const PURGE_AFTER_DAYS = 7;

/* Série de dépôts depuis un même navigateur avec la même adresse : tant qu'un
   dépôt de moins d'une heure attend sa confirmation, le suivant ne déclenche
   pas de nouvel email, le lien déjà envoyé le transmettra aussi. Au-delà, un
   nouvel email part (le premier a pu se perdre) ; chacun des liens transmet
   tout ce qui attend. */
export const LOT_FENETRE_MINUTES = 60;

export const BUCKET_PHOTOS = 'participer-photos';
// Les photos publiées sont copiées dans le bucket public existant, sous un
// préfixe dédié : une URL stable, servie comme n'importe quel asset
export const BUCKET_PUBLIC = 'uploads';
export const PHOTO_MIMES = new Set(['image/webp', 'image/jpeg', 'image/png']);
export const PHOTO_MAX_BYTES = 4 * 1024 * 1024;

/* ─── Réponses ─── */

// GET publics (config, geojson, detail) : ouverts comme les agrégateurs GeoJSON
export const PUBLIC_GET_CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

export const jsonResp = (status, body, headers = PUBLIC_GET_CORS) => reponseJson(status, body, headers);

/**
 * Début commun des dépôts publics sans compte (submit, retrait) : CORS,
 * méthode POST, corps JSON et champ piège. Un humain ne voit pas le champ
 * `website`, un robot le remplit : on lui répond comme si tout allait bien,
 * sans rien enregistrer.
 * @returns {Promise<{ reponse: Response } | { cors: Object, body: Object }>}
 *   `reponse` quand la requête s'arrête là
 */
export async function lireDepotPublic(req) {
  const cors = { ...getCorsHeaders(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (req.method === 'OPTIONS') return { reponse: preflightResp(cors) };
  if (req.method !== 'POST') return { reponse: jsonResp(405, { error: 'Méthode non autorisée' }, cors) };
  let body;
  try {
    body = await req.json();
  } catch {
    return { reponse: jsonResp(400, { error: 'Corps de requête invalide' }, cors) };
  }
  if (String(body?.website || '').trim()) return { reponse: jsonResp(200, { ok: true }, cors) };
  return { cors, body };
}

export function publicStorageUrl(path) {
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET_PUBLIC}/${path}`;
}

/* ─── Contexte d'une ville ─── */

/**
 * Charge le contexte du module pour une ville : activation + réglages.
 * @returns {Promise<{enabled: boolean, settings: Object|null}>}
 */
export async function loadContext(ville) {
  const [modules, settings] = await Promise.all([
    svcSelect('city_modules', {
      select: 'enabled', ville: `eq.${ville}`, module_key: 'eq.participer', limit: '1',
    }),
    svcSelect('participer_settings', { select: '*', ville: `eq.${ville}`, limit: '1' }),
  ]);
  return { enabled: modules[0]?.enabled === true, settings: settings[0] || null };
}

export function loadCategories(ville, { enabledOnly = false } = {}) {
  const params = {
    select: 'category_key,label,icon_class,color,help_text,sort_order,enabled',
    ville: `eq.${ville}`,
    order: 'sort_order.asc',
  };
  if (enabledOnly) params.enabled = 'eq.true';
  return svcSelect('participer_categories', params);
}

export function loadStatuts(ville) {
  return svcSelect('participer_statuts', {
    select: 'statut_key,label,color,sort_order,notify',
    ville: `eq.${ville}`,
    order: 'sort_order.asc',
  });
}

/** Réglages exposables au public : jamais l'email de la mairie ni les quotas. */
export function publicSettings(settings) {
  return {
    intro_text: settings?.intro_text || null,
    success_text: settings?.success_text || null,
    paused: settings?.paused === true,
    pause_message: settings?.pause_message || null,
    // La mention légale affichée à l'habitant annonce cette durée : codée en
    // dur côté navigateur, elle mentirait dès qu'une ville change son réglage.
    retention_mois: settings?.retention_mois ?? 12,
  };
}

/* ─── Sérialisation publique d'un signalement ─── */

/**
 * Propriétés servies au public pour un signalement PUBLIÉ. Whitelist stricte :
 * jamais email, ip_hash, tokens ni photo_path (bucket privé).
 */
export function publicProps(row, categories, statuts) {
  const cat = categories.find((c) => c.category_key === row.category_key);
  const st = statuts.find((s) => s.statut_key === row.statut_key);
  return {
    id: row.id,
    reference: row.reference,
    category_key: row.category_key,
    category_label: cat?.label || row.category_key,
    category_icon: cat?.icon_class || 'fa-solid fa-circle-exclamation',
    category_color: cat?.color || '#6B7280',
    statut_key: row.statut_key,
    statut_label: st?.label || row.statut_key,
    statut_color: st?.color || '#6B7280',
    description: row.description || null,
    photo_url: row.photo_url || null,
    adresse: row.adresse || null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/* ─── Événements ─── */

export async function insertEvent({
  signalementId, ville, type, oldStatut = null, newStatut = null,
  messagePublic = null, contactEmail = null, authorIpHash = null, author = null,
}) {
  await svcInsert('participer_events', {
    signalement_id: signalementId,
    ville,
    type,
    old_statut: oldStatut,
    new_statut: newStatut,
    message_public: messagePublic,
    // Données personnelles d'un tiers (demande de retrait) : colonnes dédiées,
    // jamais servies au navigateur, effacées par la passe d'anonymisation
    contact_email: contactEmail,
    author_ip_hash: authorIpHash,
    author,
  });
}

/* ─── Anti-abus ─── */

// Sel des empreintes : PARTICIPER_IP_SALT, à défaut la clé de service (jamais publique)
const sel = () => process.env.PARTICIPER_IP_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || 'op-participer';

/**
 * Hash d'IP SALÉ : un SHA-256 d'IPv4 nue se brute-force en secondes.
 */
export async function hashIp(ip) {
  return (await sha256Hex(`${sel()}:${ip || 'inconnu'}`)).slice(0, 24);
}

/**
 * Empreinte de l'identifiant qu'un navigateur tire au hasard et joint à ses
 * dépôts (UUID déjà validé). La base ne garde que l'empreinte : sans
 * l'identifiant, qui reste dans le navigateur, elle ne permet pas de déposer
 * en se faisant passer pour lui.
 */
export async function hashAppareil(appareil) {
  return (await sha256Hex(`${sel()}:appareil:${String(appareil).toLowerCase()}`)).slice(0, 32);
}

/* ─── Transmission des dépôts confirmés ─── */

export const suiviUrlOf = (ville, suiviToken) => `${SITE}/ville/${ville}/participer?participer_suivi=${suiviToken}`;

/**
 * Transmet à la collectivité un dépôt dont l'adresse est prouvée et, s'il
 * vient d'un navigateur identifié, tous les dépôts encore en attente faits
 * depuis ce navigateur avec la même adresse. Consigne l'événement de création
 * de chacun, puis expédie UN accusé à l'habitant et UNE alerte à la mairie
 * pour l'ensemble.
 *
 * Le filtre email_confirmed=false fait de l'UPDATE le point de sérialisation :
 * deux appels rapprochés (double clic, préchargement du lien par un antivirus
 * de messagerie) se partagent les lignes sans en traiter aucune deux fois.
 *
 * @param {Object} row - le dépôt de départ : id, ville, email, appareil_hash
 * @param {Object} ctx - contexte de la ville (loadContext)
 * @returns {Promise<Array>} les signalements transmis par CET appel
 */
export async function transmettreDepots(row, ctx) {
  const lot = row.appareil_hash && row.email
    ? { ville: `eq.${row.ville}`, email: `eq.${row.email}`, appareil_hash: `eq.${row.appareil_hash}` }
    : { id: `eq.${row.id}` };
  const transmis = await svcUpdate('participer_signalements', {
    ...lot,
    email_confirmed: 'eq.false',
    select: 'id,ville,reference,category_key,adresse,suivi_token,created_at',
  }, {
    email_confirmed: true,
    confirmed_at: new Date().toISOString(),
  });
  if (!transmis.length) return [];
  transmis.sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));

  for (const s of transmis) {
    await insertEvent({ signalementId: s.id, ville: s.ville, type: 'creation', newStatut: 'nouveau' });
  }

  const categories = await loadCategories(row.ville);
  const items = transmis.map((s) => ({
    reference: s.reference,
    categorie: categories.find((c) => c.category_key === s.category_key)?.label || s.category_key,
    adresse: s.adresse || null,
    suiviUrl: suiviUrlOf(s.ville, s.suivi_token),
  }));

  const notify = ctx.settings?.notify_email || null;
  await mailAccuse({ to: row.email, items, replyTo: notify, ville: row.ville });

  if (notify) {
    // L'avis nomme l'espace et l'ouvre : une adresse peut en recevoir pour plusieurs
    const [marque] = await svcSelect('city_branding', { select: 'brand_name', ville: `eq.${row.ville}`, limit: '1' }).catch(() => []);
    const carte = `la carte de ${String(marque?.brand_name || '').trim() || row.ville}`;
    const ligne = (it) => `Référence : ${it.reference} - Catégorie : ${it.categorie}${it.adresse ? ` - ${it.adresse}` : ''}`;
    await mailMairie(items.length === 1
      ? {
        to: notify,
        ville: row.ville,
        subject: `Nouveau signalement ${items[0].reference}`,
        lignes: [
          `Un nouveau signalement vient d'être confirmé sur ${carte}.`,
          ligne(items[0]),
          `Il attend votre modération avant toute publication.`,
        ],
      }
      : {
        to: notify,
        ville: row.ville,
        subject: `${items.length} nouveaux signalements`,
        lignes: [
          `${items.length} nouveaux signalements viennent d'être confirmés sur ${carte}. La même personne les a déposés à la suite.`,
          ...items.map(ligne),
          `Ils attendent votre modération avant toute publication.`,
        ],
      });
  }
  return transmis;
}

/* ─── Emails du module ───────────────────────────────────────────────────────

   Transport commun lib/mail.mjs. Expéditeur : le domaine déjà vérifié du site
   (surchargeable par PARTICIPER_MAIL_FROM), réponse routée vers la mairie
   quand son adresse est configurée. L'habitant ne voit jamais d'adresse
   d'agent, la mairie ne voit jamais l'adresse de l'habitant dans les contenus
   publics. */

const from = () => process.env.PARTICIPER_MAIL_FROM || EXPEDITEUR_DEFAUT;

/* Pourquoi la personne reçoit le message : l'habitant a déposé un signalement,
   la mairie a réglé son adresse pour recevoir ceux de sa carte. */
const PIED_HABITANT = "Vous recevez ce message parce qu'un signalement a été déposé avec cette adresse sur la "
  + "carte participative de votre collectivité. Votre adresse n'est jamais rendue publique.";

/* Une carte d'essai (isGeneratedSpace) est faite par Open Projets sans la
   commune, et aucune adresse de mairie n'y est réglée : ses messages ne
   promettent ni transmission ni suivi, et disent à qui s'adresser. */
const ESSAI = "Cette carte d'essai a été faite par Open Projets à partir de sources publiques, sans la commune : "
  + "les signalements déposés ici ne lui sont pas transmis. Pour qu'elle intervienne, contactez directement votre mairie.";
const PIED_ESSAI = "Vous recevez ce message parce qu'un signalement a été déposé avec cette adresse sur une "
  + "carte d'essai d'Open Projets. Votre adresse n'est jamais rendue publique.";
const PIED_MAIRIE = "Vous recevez ce message parce que cette adresse est réglée pour recevoir les signalements "
  + "de votre carte participative, dans les réglages du module Signalement de l'administration.";

async function expedier({ to, subject, text, titre, apercu, corps, replyTo, pied = PIED_HABITANT, sansAlerte = false }) {
  return envoyerEmail({
    to, subject, text,
    html: courriel({ module: 'participer', titre, apercu, corps: corps.join('\n'), pied }),
    from: from(),
    replyTo: replyTo ? [replyTo] : [],
    sansAlerte,
  });
}

/**
 * 1er message : lien de confirmation du dépôt. Il dit sur quelle carte et
 * dans quelle catégorie, deux faits lus en base, jamais ce que la personne a
 * écrit : son adresse n'est pas encore prouvée, et le message ne doit pas
 * porter le texte de n'importe qui vers n'importe quelle boîte.
 * `groupe` : le dépôt vient d'un navigateur identifié, le lien transmettra donc
 * aussi les autres dépôts de ce navigateur. Sans lui, la phrase qui l'annonce
 * serait fausse et n'est pas écrite.
 */
export function mailConfirmation({ to, confirmUrl, replyTo, groupe = false, ville = '', espace = null, categorie = null }) {
  const essai = isGeneratedSpace(ville);
  const ou = essai
    ? 'Vous venez de déposer un signalement sur une carte d\'essai d\'Open Projets. Pour l\'enregistrer, confirmez votre adresse'
    : 'Vous venez de déposer un signalement sur la carte participative de votre collectivité. Pour le transmettre, confirmez votre adresse';
  const faits = [
    ...(espace ? [['Carte', essai ? `${espace} (carte d'essai)` : espace]] : []),
    ...(categorie ? [['Catégorie', categorie]] : []),
  ];
  const serie = `Un seul clic suffit : ce lien ${essai ? 'enregistre' : 'transmet'} aussi les autres points que vous signalerez `
    + 'depuis le même navigateur avec cette adresse, et vous n\'aurez plus à confirmer les suivants.';
  return expedier({
    to,
    replyTo,
    sansAlerte: true,
    subject: 'Confirmez votre signalement',
    text: [
      'Bonjour,',
      '',
      `${ou} en ouvrant ce lien :`,
      confirmUrl,
      '',
      ...faits.map(([libelle, valeur]) => `${libelle} : ${valeur}`),
      ...(faits.length ? [''] : []),
      ...(essai ? [ESSAI, ''] : []),
      ...(groupe ? [serie, ''] : []),
      `Sans confirmation sous ${PURGE_AFTER_DAYS} jours, le signalement sera supprimé.`,
      "Si vous n'êtes pas à l'origine de ce dépôt, ignorez simplement ce message.",
    ].join('\n'),
    titre: 'Confirmez votre signalement',
    apercu: essai ? 'Un clic pour l\'enregistrer. Il n\'est pas transmis à la commune.' : 'Un clic pour le transmettre à votre collectivité.',
    corps: [
      texte('Bonjour,'),
      texte(`${echapper(ou)} :`),
      ...(faits.length ? [releve(faits.map(([libelle, valeur]) => [libelle, echapper(valeur)]))] : []),
      bouton(confirmUrl, 'Confirmer mon signalement'),
      ...(essai ? [encart(echapper(ESSAI))] : []),
      ...(groupe ? [texte(echapper(serie))] : []),
      texte(`Sans confirmation sous ${PURGE_AFTER_DAYS} jours, le signalement sera supprimé. Si vous n'êtes pas à l'origine de ce dépôt, ignorez simplement ce message.`),
    ],
    pied: essai ? PIED_ESSAI : PIED_HABITANT,
  });
}

/**
 * Accusé de réception des signalements transmis ensemble : référence et lien
 * de suivi de chacun. Un seul message, qu'il y en ait un ou dix. Sur une carte
 * d'essai, ils sont enregistrés sans être transmis, et aucune étape ne suivra.
 * @param {Array<{reference, categorie, adresse, suiviUrl}>} items
 */
export function mailAccuse({ to, items, replyTo, ville = '' }) {
  const essai = isGeneratedSpace(ville);
  const pied = essai ? PIED_ESSAI : PIED_HABITANT;
  const etapes = essai ? [] : ['Vous serez informé par e-mail à chaque étape de son traitement.'];
  if (items.length === 1) {
    const { reference, categorie, adresse, suiviUrl } = items[0];
    return expedier({
      to,
      replyTo,
      pied,
      subject: `Signalement ${reference} bien reçu`,
      text: [
        'Bonjour,',
        '',
        essai ? `Votre signalement est bien enregistré. Sa référence est ${reference}.` : `Votre signalement a bien été transmis. Sa référence est ${reference}.`,
        ...(essai ? [ESSAI] : []),
        essai ? 'Vous pouvez le retrouver à tout moment ici :' : 'Vous pouvez suivre son traitement à tout moment ici :',
        suiviUrl,
        ...(etapes.length ? ['', ...etapes] : []),
      ].join('\n'),
      titre: essai ? 'Votre signalement est enregistré' : 'Votre signalement est transmis',
      apercu: `Sa référence est ${reference}. ${essai ? 'Il n\'est pas transmis à la commune.' : 'Vous serez informé à chaque étape.'}`,
      corps: [
        texte('Bonjour,'),
        texte(essai ? 'Votre signalement est bien enregistré sur cette carte d\'essai.' : 'Votre signalement a bien été transmis à votre collectivité.'),
        ...(essai ? [encart(echapper(ESSAI))] : []),
        releve([
          ['Référence', `<strong>${echapper(reference)}</strong>`],
          ...(categorie ? [['Catégorie', echapper(categorie)]] : []),
          ...(adresse ? [['Lieu', echapper(adresse)]] : []),
        ]),
        bouton(suiviUrl, essai ? 'Voir mon signalement' : 'Suivre mon signalement'),
        ...etapes.map((t) => texte(t)),
      ],
    });
  }
  const precision = (it) => [it.categorie, it.adresse].filter(Boolean).join(', ');
  const etat = essai
    ? `Vos ${items.length} signalements sont bien enregistrés sur cette carte d'essai. Chacun a sa référence et sa page :`
    : `Vos ${items.length} signalements ont bien été transmis à votre collectivité. Chacun a sa référence et sa page de suivi :`;
  const etapesLot = essai ? [] : ['Vous serez informé par e-mail à chaque étape de leur traitement.'];
  return expedier({
    to,
    replyTo,
    pied,
    subject: `Vos ${items.length} signalements sont bien reçus`,
    text: [
      'Bonjour,',
      '',
      etat,
      '',
      ...items.flatMap((it) => [`${it.reference} (${precision(it)}) :`, it.suiviUrl, '']),
      ...(essai ? [ESSAI] : etapesLot),
    ].join('\n'),
    titre: `Vos ${items.length} signalements sont ${essai ? 'enregistrés' : 'transmis'}`,
    apercu: essai ? 'Ils ne sont pas transmis à la commune.' : 'Chacun a sa référence et sa page de suivi.',
    corps: [
      texte('Bonjour,'),
      texte(echapper(etat)),
      ...(essai ? [encart(echapper(ESSAI))] : []),
      releve(items.map((it) => [precision(it) || it.reference, lien(it.suiviUrl, `${essai ? 'Voir' : 'Suivre'} ${it.reference}`)])),
      ...etapesLot.map((t) => texte(t)),
    ],
  });
}

/** Notification d'un changement de statut, avec l'éventuel message de la collectivité. */
export function mailStatut({ to, reference, statutLabel, message, suiviUrl, replyTo }) {
  const msg = String(message || '').trim();
  return expedier({
    to,
    replyTo,
    subject: `Signalement ${reference} : ${statutLabel}`,
    text: [
      'Bonjour,',
      '',
      `Votre signalement ${reference} est maintenant : ${statutLabel}.`,
      ...(msg ? ['', 'Message de votre collectivité :', msg] : []),
      '',
      'Le détail et l\'historique complet :',
      suiviUrl,
    ].join('\n'),
    titre: 'Du nouveau sur votre signalement',
    apercu: `Il est maintenant : ${statutLabel}.${msg ? ' Votre collectivité vous a laissé un message.' : ''}`,
    corps: [
      texte('Bonjour,'),
      texte('Votre collectivité a fait avancer votre signalement.'),
      releve([
        ['Référence', echapper(reference)],
        ['Statut', `<strong>${echapper(statutLabel)}</strong>`],
      ]),
      ...(msg ? [texte('Message de votre collectivité :'), citation(echapper(msg).replace(/\n/g, '<br>'))] : []),
      bouton(suiviUrl, 'Voir le détail'),
    ],
  });
}

/**
 * Message interne à la mairie (nouveau signalement, alerte, demande de
 * retrait). `ville` fait ouvrir son espace à l'administration, quand le
 * compte y a droit (un compte peut en avoir plusieurs).
 */
export function mailMairie({ to, subject, lignes, ville = null }) {
  const adminUrl = `${SITE}/admin/participer/${ville && isValidCityCode(ville) ? `?espace=${encodeURIComponent(ville)}` : ''}`;
  return expedier({
    to,
    subject,
    text: [...lignes, '', 'Traiter dans votre administration :', adminUrl].join('\n'),
    titre: subject,
    apercu: lignes[0],
    corps: [
      ...lignes.map((l) => texte(echapper(l))),
      bouton(adminUrl, 'Ouvrir les signalements'),
    ],
    pied: PIED_MAIRIE,
  });
}
