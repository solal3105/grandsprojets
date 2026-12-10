/**
 * Netlify Function: assistant-diagnostic
 * Relais entre la page Diagnostic terrain de l'administration et le moteur de
 * l'assistant (lib/assistant-moteur.mjs). Le navigateur ne parle jamais au
 * moteur : le relais vérifie que le compte administre l'espace, tient le budget
 * de l'espace en base (diagnostic_questions, réserve puis règlement), donne au
 * moteur les données de l'espace et garde chaque réponse terminée dans le
 * compartiment privé « diagnostic » (<ville>/questions/<id>.json.gz).
 *
 * Il sert aussi l'essai public (/diagnostic/essai/, lib/essai-diagnostic.mjs) :
 * un visiteur sans compte, reconnu à son témoin, pose ses questions sur le
 * territoire qu'il a choisi (`territoire=` au lieu de `ville=`), dans la
 * limite de son crédit, tenu par la base. Les routes essai/* ouvrent l'essai.
 *
 *   GET  /api/diagnostic/territoire?ville=     territoire de l'espace, ses données, ses modules ({ module: false } si Diagnostic terrain est éteint)
 *   GET  /api/diagnostic/apercu?ville=         aperçu de la carte d'accueil
 *   GET  /api/diagnostic/contour?ville=        contours des communes du territoire
 *   POST /api/diagnostic/question              pose une question (réserve, puis lance le moteur)
 *   GET  /api/diagnostic/evenements?id=&depuis= suit une réponse ; la règle quand elle se termine
 *   POST /api/diagnostic/arret?id=             arrête une réponse
 *   POST /api/diagnostic/carte                 demande la carte d'une réponse terminée
 *   GET  /api/diagnostic/carte?id=             lit cette carte
 *   POST /api/diagnostic/zone                  chiffres d'une zone tracée (calcul sans modèle)
 *   POST /api/diagnostic/prechauffer           charge le territoire avant la première question
 *   GET  /api/diagnostic/job?ville=&job=       suit un calcul sans question (zone, préchauffage)
 *   POST /api/diagnostic/waze                  relie le flux Waze for Cities de l'espace ({ feed })
 *   GET  /api/diagnostic/preparation?ville=    préparation des données d'un espace qu'aucun territoire ne couvre ({ preparation, peutLancer })
 *   POST /api/diagnostic/preparation           la lance (super administrateur, lib/fabrique-territoire.mjs)
 *   GET  /api/diagnostic/couche?ville=&id=     pour le moteur seul (clé partagée) : un flux de l'espace en GeoJSON
 *   GET  /api/diagnostic/questions             essai : les questions du visiteur (?conversation= pour une conversation)
 *   GET  /api/diagnostic/essai/territoires     essai : les territoires couverts, rangés par département
 *   GET  /api/diagnostic/essai/communes?nom=   essai : les communes de ce nom, et le territoire qui couvre chacune
 *   GET  /api/diagnostic/essai/etat            essai : le crédit du visiteur (null sans témoin)
 *   POST /api/diagnostic/essai/commencer       essai : ouvre l'essai du visiteur (pose son témoin ; { neuf: true } en ouvre un autre)
 *   POST /api/diagnostic/essai/adresse         essai : envoie le lien qui confirme son adresse ({ email, territoire })
 *   POST /api/diagnostic/essai/confirmer       essai : confirme l'adresse du lien ({ jeton }), sur n'importe quel appareil
 */
import { gzipSync, gunzipSync } from 'node:zlib';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isValidCityCode, errResp, getAuthedUser, isAdminForVille, isGlobalAdmin } from './lib/http.mjs';
import { svcSelect, svcInsert, svcUpdate, svcDelete, svcRpc, storageUpload, storageDownload, storageSignedUrl, isStoredFile } from './lib/supabase-service.mjs';
import { isAllowedFeedUrl, alertsToGeoJSON, jamsToGeoJSON } from './lib/waze-feed.mjs';
import { creerMoteur, cleAdministration, moteurConfigure } from './lib/assistant-moteur.mjs';
import {
  RESERVE_MICRO, PLAFOND_REPONSE, CARTE_MICRO, enveloppeDuJour, CAPACITES_CARTE, estUuid, territoireDeLaCommune, lireCommune, cleDeCouche, coucheDeLespace, jeuxDuTerritoire,
  couchesDesModules, couchesDuTerritoire, legendeDeLespace, clesDeLespace, estLue, couchesWaze, lireReferenceWaze, lireDemande, memoireDe, bilanDe, jobSigne, jobValide,
  depasseSaReserve,
} from './lib/assistant-diagnostic.mjs';
import { ESSAI, LIMITS, temoin, visiteurDuTemoin, lireJetonAdresse, creditDe, limiteDe, demanderConfirmation, garderLEssai, origineDuStand } from './lib/essai-diagnostic.mjs';
import { communesCouvertes, territoiresRanges } from './lib/essai-territoires.mjs';
import { creerFabrique, fabriqueConfiguree, preparationDemandee } from './lib/fabrique-territoire.mjs';
import { ipHashOf, reservePublicMail } from './lib/public-mail.mjs';
import { envoyerEmail } from './lib/mail.mjs';

const BUCKET = 'diagnostic';
const MODULE = 'diagnostic';
const eteint = () => erreur(403, 'Diagnostic terrain n\'est pas allumé pour cet espace. Un super administrateur l\'allume dans la page Modules.');
const cheminReponse = (ville, id) => `${ville}/questions/${id}.json.gz`;
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });
const erreur = (status, message) => errResp(status, message, { 'Cache-Control': 'no-store' });
/** L'enveloppe du jour d'un espace : celle de l'essai plafonne toutes les questions des visiteurs, les autres prennent celle du déploiement. */
const enveloppeDe = (ville) => (ville === ESSAI.espace ? ESSAI.enveloppe : enveloppeDuJour());
/** Ce à quoi un calcul sans question est lié : l'espace de l'administrateur, ou le visiteur de l'essai. */
const proprietaire = (qui) => (qui.essai ? `essai:${qui.essai.id}` : qui.ville);

// Comptes vérifiés, gardés une minute par instance : une réponse se suit par
// une lecture par seconde, qui ne refait pas chaque fois le tour de Supabase.
const comptes = new Map();
async function administrateur(req, ville) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const cle = `${token}:${ville}`, vu = comptes.get(cle);
  if (vu && vu.jusqua > Date.now()) return vu.user;
  const user = await getAuthedUser(req);
  const ok = Boolean(user) && await isAdminForVille(user, ville);
  if (comptes.size > 500) comptes.clear();
  comptes.set(cle, { user: ok ? user : null, jusqua: Date.now() + 60_000 });
  return ok ? user : null;
}

// Visiteurs de l'essai, gardés trente secondes par instance pour la même raison. Une question relit le sien
// (`frais`) : la limite de son crédit dépend de son adresse, qu'il vient peut-être de confirmer.
const visiteurs = new Map();
async function visiteur(req, { frais = false } = {}) {
  const lu = visiteurDuTemoin(cleAdministration(), req.headers.get('cookie'));
  if (!lu) return null;
  const { id, stand } = lu;
  const vu = visiteurs.get(id);
  if (!frais && vu && vu.jusqua > Date.now()) return vu.ligne && { ...vu.ligne, stand };
  const [ligne = null] = await svcSelect('diagnostic_essais', { select: 'id,email,email_confirme_at', id: `eq.${id}` });
  if (visiteurs.size > 2000) visiteurs.clear();
  visiteurs.set(id, { ligne, jusqua: Date.now() + 30_000 });
  // Le stand est dans le témoin, signé : la base ne le garde pas
  return ligne && { ...ligne, stand };
}

/** Ce que la page de l'essai montre du crédit d'un visiteur. */
const creditDuVisiteur = async (v) => creditDe(v, Number(await svcRpc('diagnostic_essai_engage_micro', { p_essai: v.id })));

/**
 * Une question lue avec la session du compte (la base ne la rend qu'aux administrateurs de son espace), ou
 * pour un visiteur de l'essai, l'une des siennes.
 */
async function questionVisible(req, id, essai = null) {
  if (!estUuid(id)) return null;
  const select = 'id,ville,essai_id,question,status,carte,carte_demandee_at,created_at';
  if (essai) return (await svcSelect('diagnostic_questions', { select, id: `eq.${id}`, essai_id: `eq.${essai.id}` }))[0] || null;
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/diagnostic_questions?id=eq.${id}&select=${select}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return (await res.json())[0] || null;
}

// Territoires du moteur et commune de chaque espace, gardés une heure par instance.
const memo = new Map();
async function retenu(cle, calcul) {
  const vu = memo.get(cle);
  if (vu && vu.jusqua > Date.now()) return vu.valeur;
  const valeur = await calcul();
  memo.set(cle, { valeur, depuis: Date.now(), jusqua: Date.now() + 3_600_000 });
  return valeur;
}
/** La valeur gardée a-t-elle plus de `age` ms ? */
const ancien = (cle, age) => Date.now() - (memo.get(cle)?.depuis ?? 0) > age;

/**
 * La commune d'un espace : son code INSEE (city_branding.insee), sinon la
 * commune au centre de sa carte. Rend null si ni l'un ni l'autre ne la donne.
 */
async function communeDe(ville) {
  const [b] = await svcSelect('city_branding', { select: 'insee,center_lat,center_lng', ville: `eq.${ville}` });
  const champs = 'fields=code,nom,codeEpci,codeDepartement';
  const url = b?.insee ? `https://geo.api.gouv.fr/communes/${encodeURIComponent(b.insee)}?${champs}`
    : Number.isFinite(b?.center_lat) && Number.isFinite(b?.center_lng) ? `https://geo.api.gouv.fr/communes?lat=${b.center_lat}&lon=${b.center_lng}&${champs}` : null;
  return url ? lireCommune(url) : null;
}

/** Le module Diagnostic terrain est-il allumé pour l'espace ? Lu à chaque appel : un module s'allume ou s'éteint aussitôt. */
async function moduleAllume(ville) {
  const lignes = await svcSelect('city_modules', { select: 'module_key', ville: `eq.${ville}`, module_key: `eq.${MODULE}`, enabled: 'eq.true' });
  return lignes.length > 0;
}

/** Le territoire du moteur où l'on questionne : celui qui couvre l'espace, ou celui qu'a choisi le visiteur de l'essai. */
async function territoireDe(moteur, { ville, essai, territoire }) {
  if (essai) return (await retenu('territoires', () => moteur.territoires())).find((t) => t.ville === territoire) || null;
  const [commune, territoires] = await Promise.all([
    retenu(`commune:${ville}`, () => communeDe(ville)),
    retenu('territoires', () => moteur.territoires()),
  ]);
  const t = territoireDeLaCommune(commune, territoires);
  // Aucun territoire : il vient peut-être d'être préparé (lib/fabrique-territoire.mjs). La liste est relue, une fois par minute au plus.
  if (t || !commune?.code || !ancien('territoires', 60_000)) return t;
  memo.delete('territoires');
  return territoireDeLaCommune(commune, await retenu('territoires', () => moteur.territoires()));
}

/** Couches de l'espace pour le moteur : ses fichiers et flux, puis ses modules Open Projets. */
async function couchesPourMoteur(origine, ville) {
  const [lignes, modules] = await Promise.all([
    svcSelect('diagnostic_layers', { select: 'id,label,group_label,source_type,source_ref,popup,ai_context,updated_at', ville: `eq.${ville}`, enabled: 'eq.true', order: 'sort_order.asc' }),
    svcSelect('city_modules', { select: 'module_key', ville: `eq.${ville}`, enabled: 'eq.true' }),
  ]);
  const couches = [];
  for (const l of lignes.filter(estLue)) {
    const ref = String(l.source_ref || '');
    let url = null;
    if (ref.startsWith('storage:diagnostic/')) url = await storageSignedUrl(BUCKET, ref.slice('storage:diagnostic/'.length), 900);
    else if (isStoredFile(ref)) url = ref;
    else if (lireReferenceWaze(ref)) url = `${origine}/api/diagnostic/couche?ville=${encodeURIComponent(ville)}&id=${l.id}`;
    if (url) couches.push(coucheDeLespace(l, url));
  }
  return [...couches, ...couchesDesModules(origine, ville, modules.map((m) => m.module_key))];
}

/** Le contenu d'un flux Waze for Cities ; une erreur au message lisible si le lien n'en est pas un ou ne répond pas. */
async function lireFluxWaze(feed) {
  if (!isAllowedFeedUrl(feed)) throw Object.assign(new Error('Ce lien n\'est pas un flux Waze for Cities : l\'adresse attendue est sur waze.com, dans la partie PartnerHub de votre compte partenaire.'), { statut: 400 });
  let res;
  try {
    res = await fetch(feed, { headers: { 'User-Agent': 'OpenProjets/1.0 (+https://openprojets.com)' }, signal: AbortSignal.timeout(20000) });
  } catch {
    throw Object.assign(new Error('Le flux Waze ne répond pas. Réessayez dans quelques instants.'), { statut: 502 });
  }
  if (!res.ok) throw Object.assign(new Error(`Waze a répondu ${res.status} : vérifiez que le lien est complet et toujours actif.`), { statut: 502 });
  return res.json().catch(() => { throw Object.assign(new Error('Ce lien ne rend pas un flux Waze lisible. Copiez de nouveau l\'adresse du flux en JSON depuis PartnerHub.'), { statut: 502 }); });
}

/** Règle une réponse terminée : ses événements sont gardés, puis son coût réel est inscrit. */
async function regler(moteur, ville, id) {
  const events = await moteur.tous(id);
  const bilan = bilanDe(events);
  await storageUpload(BUCKET, cheminReponse(ville, id), gzipSync(JSON.stringify(events)), 'application/gzip');
  await svcRpc('settle_diagnostic_question', { p_id: id, p_status: bilan.status, p_cost: bilan.cout, p_zone: bilan.zone, p_answer: bilan.answer });
  return { status: bilan.status };
}

const ROUTES = {
  async 'GET territoire'({ moteur, ville, qui }) {
    const t = await territoireDe(moteur, qui);
    if (!t) return json({ territoire: null });
    const [description, lignes, modules] = await Promise.all([
      moteur.territoire(t.ville),
      svcSelect('diagnostic_layers', { select: 'id,label,group_label,source_type,source_ref,popup,ai_context,enabled,created_at,updated_at', ville: `eq.${ville}`, order: 'sort_order.asc' }),
      svcSelect('city_modules', { select: 'module_key,label', ville: `eq.${ville}`, enabled: 'eq.true' }),
    ]);
    const cles = modules.map((m) => m.module_key);
    return json({
      territoire: { ...description, layers: { ...couchesDuTerritoire(description.layers), ...legendeDeLespace(lignes, cles, ville) }, jeux: jeuxDuTerritoire(description) },
      // L'adresse d'une couche reste ici : celle d'un flux Waze porte le jeton de la collectivité.
      espace: { couches: lignes.map(({ source_ref: _ref, ...l }) => ({ ...l, cle: cleDeCouche(l.id), lue: estLue({ ...l, source_ref: _ref }) })), modules },
    });
  },

  async 'GET apercu'({ moteur, ville, req, qui }) {
    const t = await territoireDe(moteur, qui);
    if (!t) return erreur(404, 'Aucun territoire de l\'assistant ne couvre cet espace.');
    const [lignes, modules] = await Promise.all([
      svcSelect('diagnostic_layers', { select: 'id,label,source_ref,popup,enabled', ville: `eq.${ville}` }),
      svcSelect('city_modules', { select: 'module_key', ville: `eq.${ville}`, enabled: 'eq.true' }),
    ]);
    const corps = JSON.stringify(await moteur.apercu(t.ville, { espace: ville, cles: clesDeLespace(lignes, modules.map((m) => m.module_key), ville) }));
    if (!/\bgzip\b/.test(req.headers.get('accept-encoding') || '')) return new Response(corps, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=600' } });
    return new Response(gzipSync(corps), { headers: { 'Content-Type': 'application/json', 'Content-Encoding': 'gzip', 'Cache-Control': 'private, max-age=600' } });
  },

  async 'GET contour'({ moteur, qui }) {
    const t = await territoireDe(moteur, qui);
    if (!t) return erreur(404, 'Aucun territoire de l\'assistant ne couvre cet espace.');
    return json(await moteur.contour(t.ville), 200, { 'Cache-Control': 'private, max-age=3600' });
  },

  async 'POST question'({ moteur, ville, user, body, origine, qui, req }) {
    let d;
    try { d = lireDemande(body); } catch (e) { return erreur(400, e.message); }
    const t = await territoireDe(moteur, qui);
    if (!t) return erreur(409, 'L\'assistant n\'a pas encore de données pour le territoire de cet espace.');
    const essai = qui.essai && await visiteur(req, { frais: true });
    const tours = await svcSelect('diagnostic_questions', { select: 'id,ville,essai_id,territoire,tour,question,status,zone,answer', conversation_id: `eq.${d.conversation}` });
    if (tours.some((r) => r.ville !== ville || (r.essai_id || null) !== (essai?.id || null))) return erreur(403, 'Cette conversation appartient à un autre espace.');
    if (essai && tours.some((r) => r.territoire !== t.ville)) return erreur(409, 'Cette conversation porte sur un autre territoire. Posez votre question dans une nouvelle conversation.');
    // La même question renvoyée (le navigateur rejoue l'envoi quand la réponse s'est perdue en route, Dijon 10/12) :
    // elle est déjà réservée et lancée, la page n'a plus qu'à la suivre.
    if (tours.some((r) => r.id === d.id)) return json({ id: d.id }, 202);
    const reserve = await svcRpc('reserve_diagnostic_question', {
      p_id: d.id, p_conversation: d.conversation, p_tour: d.tour, p_ville: ville, p_user: user?.id || null,
      p_question: d.question, p_territoire: t.ville, p_reserve: RESERVE_MICRO, p_limit: enveloppeDe(ville),
      ...(essai ? { p_essai: essai.id, p_limit_essai: limiteDe(essai) } : {}),
    });
    if (reserve.status === 'credit') {
      return erreur(402, essai.email_confirme_at || essai.stand ? 'Vous avez utilisé tout votre essai. Pour aller plus loin, demandez une démonstration.'
        : 'Votre essai gratuit est terminé. Confirmez votre adresse e-mail pour continuer.');
    }
    if (reserve.status === 'budget') {
      return erreur(429, essai ? 'L\'essai a reçu beaucoup de questions aujourd\'hui. Il reprend demain.' : 'L\'espace a posé toutes les questions de la journée. Les questions reprennent demain.');
    }
    const { history } = memoireDe(tours, d.tour);
    try {
      await moteur.lancer({
        job: d.id, territoire: t.ville, conversation: d.conversation, tour: d.tour,
        question: d.question, history, plafond: PLAFOND_REPONSE, capacites: CAPACITES_CARTE,
        ...(d.lieu ? { place: d.lieu } : {}), ...(d.zone ? { zone_tracee: d.zone } : {}),
        ...(d.carte ? { carte_affichee: d.carte } : {}),
        ...(d.fichiers.length ? { fichiers: d.fichiers } : {}), ...(d.note ? { document: 'pdf' } : {}), ...(d.web ? { web: true } : {}), ...(d.rapport ? { rapport: true } : {}),
        espace: { couches: await couchesPourMoteur(origine, ville) },
      });
    } catch (e) {
      console.error('[assistant-diagnostic] lancement', e.message);
      await svcRpc('settle_diagnostic_question', { p_id: d.id, p_status: 'failed', p_cost: 0, p_zone: null, p_answer: null });
      return erreur(502, 'L\'assistant ne répond pas pour le moment. Réessayez dans une minute.');
    }
    return json({ id: d.id }, 202);
  },

  // Une réponse se lit par morceaux : `depuis` est le premier morceau que la page n'a pas encore. Une réponse déjà
  // réglée (ici, ou par une autre page entre deux lectures) se rend en entier, marquée complete : la page repart de là.
  async 'GET evenements'({ moteur, req, url, qui }) {
    const q = await questionVisible(req, url.searchParams.get('id'), qui.essai);
    if (!q) return erreur(404, 'Question introuvable.');
    if (q.status !== 'running' && q.status !== 'expired') {
      const events = await lireReponse(q.ville, q.id) ?? await moteur.tous(q.id);
      return json({ events, done: true, complete: true, status: q.status });
    }
    const r = await moteur.evenements(q.id, Math.max(0, Number(url.searchParams.get('depuis')) || 0));
    // Une réponse qui dépasse sa réserve est arrêtée net : le moteur la borne déjà, ceci ne devrait jamais servir.
    if (!r.done && depasseSaReserve(r.events || [])) await moteur.arreter(q.id).catch(() => {});
    if (!r.done) return json({ events: r.events || [], done: false, next: r.next ?? 0, status: 'running' });
    const fin = await regler(moteur, q.ville, q.id);
    return json({ events: r.events || [], done: true, next: r.next ?? 0, status: fin.status });
  },

  async 'POST arret'({ moteur, req, url, qui }) {
    const q = await questionVisible(req, url.searchParams.get('id'), qui.essai);
    if (!q) return erreur(404, 'Question introuvable.');
    if (q.status === 'running') await moteur.arreter(q.id);
    return new Response(null, { status: 204 });
  },

  async 'POST carte'({ moteur, req, body, qui }) {
    const q = await questionVisible(req, body?.id, qui.essai);
    if (!q || q.status !== 'complete') return erreur(404, 'Réponse introuvable ou pas encore terminée.');
    if (q.carte) return json({ carte: q.carte });
    if (!q.essai_id && !await moduleAllume(q.ville)) return eteint();
    const composer = {
      question: String(q.question).slice(0, 2000), reponse: String(body.reponse || '').slice(0, 4000),
      cites: (Array.isArray(body.cites) ? body.cites : []).map(String).slice(0, 40),
      couches: Array.isArray(body.couches) ? body.couches.slice(0, 30) : [],
      deja_dessine: (Array.isArray(body.deja_dessine) ? body.deja_dessine : []).map(String).slice(0, 20),
    };
    if (JSON.stringify(composer).length > 200_000) return erreur(413, 'Description de la carte trop longue.');
    // La carte réserve son coût dans l'enveloppe de l'espace avant de partir, une seule fois
    const prise = await svcRpc('reserve_diagnostic_carte', { p_id: q.id, p_reserve: CARTE_MICRO, p_limit: enveloppeDe(q.ville) });
    if (prise === 'budget') return erreur(429, 'L\'espace a dépensé son budget de la journée : la carte de cette réponse ne sera pas dessinée.');
    if (prise === 'reserved') await moteur.lancer({ job: `${q.id}-carte`, composer });
    return json({ en_cours: true }, 202);
  },

  async 'GET carte'({ moteur, req, url, qui }) {
    const q = await questionVisible(req, url.searchParams.get('id'), qui.essai);
    if (!q) return erreur(404, 'Réponse introuvable.');
    if (q.carte || !q.carte_demandee_at) return json({ carte: q.carte || null });
    const r = await moteur.evenements(`${q.id}-carte`, 0);
    const fait = (r.events || []).find((e) => e.type === 'carte');
    if (fait) {
      const { type: _type, cout, ...carte } = fait;
      // Le coût réel remplace la réserve ; une carte qui ne le dit pas garde sa réserve entière
      await svcUpdate('diagnostic_questions', { id: `eq.${q.id}`, carte: 'is.null', select: 'id' }, { carte, carte_cost_micro: Number.isFinite(cout) ? Math.ceil(cout * 1e6) : CARTE_MICRO });
      return json({ carte });
    }
    if (r.done) return json({ carte: null, echec: true });
    return json({ en_cours: true });
  },

  async 'POST zone'({ moteur, ville, body, origine, qui }) {
    const geometry = body?.geometry;
    if (geometry?.type !== 'Polygon' || JSON.stringify(geometry).length > 200_000) return erreur(400, 'Zone invalide.');
    const t = await territoireDe(moteur, qui);
    if (!t) return erreur(409, 'L\'assistant n\'a pas encore de données pour le territoire de cet espace.');
    const job = jobSigne(cleAdministration(), proprietaire(qui), randomBytes(12).toString('hex'));
    await moteur.lancer({ job, territoire: t.ville, chiffres_zone: { geometry }, espace: { couches: await couchesPourMoteur(origine, ville) } });
    return json({ job }, 202);
  },

  async 'POST prechauffer'({ moteur, ville, origine, qui }) {
    const t = await territoireDe(moteur, qui);
    if (!t) return json({ job: null });
    const job = jobSigne(cleAdministration(), proprietaire(qui), randomBytes(12).toString('hex'));
    // Le moteur calcule aussi l'aperçu des couches de l'espace pour la carte d'accueil, que la page relit une fois prête.
    await moteur.lancer({ job, territoire: t.ville, prechauffer: true, espace: { id: ville, couches: await couchesPourMoteur(origine, ville) } });
    return json({ job }, 202);
  },

  // Relie le flux Waze for Cities de l'espace : le lien est lu une fois, puis ses deux couches remplacent celles d'un flux relié avant.
  async 'POST waze'({ ville, user, body }) {
    const feed = String(body?.feed || '').trim();
    let data;
    try { data = await lireFluxWaze(feed); } catch (e) { return erreur(e.statut || 502, e.message); }
    const anciennes = (await svcSelect('diagnostic_layers', { select: 'id,source_ref', ville: `eq.${ville}` })).filter((l) => lireReferenceWaze(l.source_ref));
    await svcInsert('diagnostic_layers', couchesWaze(feed).map((c) => ({ ...c, ville, enabled: true, created_by: user.id })));
    if (anciennes.length) await svcDelete('diagnostic_layers', { id: `in.(${anciennes.map((l) => l.id).join(',')})`, ville: `eq.${ville}` });
    return json({ alertes: alertsToGeoJSON(data).features.length, ralentissements: jamsToGeoJSON(data).features.length });
  },

  // La préparation des données d'un espace qu'aucun territoire ne couvre (lib/fabrique-territoire.mjs) : la dernière
  // lancée pour sa commune, que tous ses administrateurs suivent, et si le compte peut en lancer une.
  async 'GET preparation'({ ville, user }) {
    const commune = fabriqueConfiguree() ? await retenu(`commune:${ville}`, () => communeDe(ville)) : null;
    if (!commune?.code) return json({ preparation: null, peutLancer: false });
    const [preparation, peutLancer] = await Promise.all([creerFabrique().derniere(commune.code), isGlobalAdmin(user)]);
    return json({ preparation, peutLancer });
  },

  // La lance : un super administrateur, pour un espace qu'aucun territoire ne couvre ; une préparation qui tourne déjà est rendue telle quelle.
  async 'POST preparation'({ moteur, ville, user, qui }) {
    if (!fabriqueConfiguree()) return erreur(503, 'La préparation des territoires n\'est pas branchée sur ce site.');
    if (!await isGlobalAdmin(user)) return erreur(403, 'Seul un super administrateur d\'Open Projets prépare les données d\'un territoire.');
    const commune = await retenu(`commune:${ville}`, () => communeDe(ville));
    if (!commune?.code) return erreur(409, 'La commune de cet espace est introuvable : son code INSEE manque.');
    if (await territoireDe(moteur, qui)) return erreur(409, 'Un territoire de l\'assistant couvre déjà cet espace. Rechargez la page.');
    const fabrique = creerFabrique();
    const derniere = await fabrique.derniere(commune.code);
    if (derniere && (derniere.etat === 'attente' || derniere.etat === 'en_cours')) return json({ preparation: derniere });
    await fabrique.lancer(commune.code);
    return json({ preparation: preparationDemandee() }, 202);
  },

  // Les questions d'un visiteur de l'essai sur le territoire ouvert (l'administration les lit dans la base, avec la session du compte).
  async 'GET questions'({ url, qui }) {
    if (!qui.essai) return erreur(404, 'Route inconnue.');
    const conversation = url.searchParams.get('conversation');
    const filtre = estUuid(conversation) ? { conversation_id: `eq.${conversation}`, order: 'tour.asc' } : { order: 'created_at.desc', limit: String(Math.min(300, Math.max(1, Number(url.searchParams.get('limit')) || 60))) };
    return json(await svcSelect('diagnostic_questions', {
      select: 'id,conversation_id,tour,question,status,zone,created_at,finished_at', essai_id: `eq.${qui.essai.id}`, territoire: `eq.${qui.territoire}`, ...filtre,
    }));
  },

  async 'GET job'({ moteur, url, qui }) {
    const job = url.searchParams.get('job');
    if (!jobValide(cleAdministration(), proprietaire(qui), job)) return erreur(404, 'Calcul introuvable.');
    const r = await moteur.evenements(job, Math.max(0, Number(url.searchParams.get('depuis')) || 0));
    return json({ events: r.events || [], done: Boolean(r.done), next: r.next ?? 0 });
  },
};

/** Les réponses gardées dans le compartiment privé ; null si elle n'y est pas (encore). */
async function lireReponse(ville, id) {
  try { return JSON.parse(gunzipSync((await storageDownload(BUCKET, cheminReponse(ville, id))).bytes).toString('utf8')); }
  catch { return null; }
}

/** Le moteur lit un flux de l'espace (Waze) : la clé partagée remplace la session. */
async function coucheDuMoteur(req, url) {
  const attendue = Buffer.from(cleAdministration()), recue = Buffer.from(req.headers.get('x-cle-administration') || '');
  if (attendue.length < 32 || recue.length !== attendue.length || !timingSafeEqual(attendue, recue)) return erreur(403, 'Réservé au moteur de l\'assistant.');
  const ville = url.searchParams.get('ville'), id = url.searchParams.get('id');
  if (!isValidCityCode(ville) || !estUuid(id)) return erreur(400, 'Couche invalide.');
  const [l] = await svcSelect('diagnostic_layers', { select: 'source_ref', id: `eq.${id}`, ville: `eq.${ville}` });
  const ref = lireReferenceWaze(l?.source_ref);
  if (!ref) return erreur(404, 'Flux introuvable.');
  let data;
  try { data = await lireFluxWaze(ref.feed); } catch (e) { return erreur(e.statut || 502, e.message); }
  return json(ref.part === 'jams' ? jamsToGeoJSON(data) : alertsToGeoJSON(data));
}

/* ── L'essai public ──────────────────────────────────────────────────────────
 * Ce que la page /diagnostic/essai/ demande avant et autour des questions : les
 * territoires couverts, la commune cherchée, le crédit du visiteur, son
 * témoin, et la confirmation de son adresse. */
const ESSAI_ROUTES = {
  async 'GET essai/territoires'({ moteur }) {
    return json(await retenu('essai:territoires', async () => territoiresRanges(await retenu('territoires', () => moteur.territoires()))), 200, { 'Cache-Control': 'public, max-age=600' });
  },

  async 'GET essai/communes'({ moteur, url }) {
    const nom = String(url.searchParams.get('nom') || '').trim().slice(0, 80);
    if (nom.length < 2) return json([]);
    return json(await communesCouvertes(nom, await retenu('territoires', () => moteur.territoires())));
  },

  async 'GET essai/etat'({ req }) {
    const v = await visiteur(req, { frais: true });
    return json({ credit: v ? await creditDuVisiteur(v) : null });
  },

  // `neuf` (la tablette d'un stand) : un nouvel essai, sauf si celui de l'appareil n'a encore servi à personne
  // (garderLEssai). Un essai ouvert par l'écran du salon est celui du stand : plus de crédit et son propre
  // compte par réseau (choix de Solal, 10/12/2026 : pas de clé à penser sur ses tablettes). L'arrêt de chaque
  // question à sa réserve et l'enveloppe du jour de l'essai tiennent pour tous.
  async 'POST essai/commencer'({ req, body, context, local }) {
    const neuf = body?.neuf === true, deja = await visiteur(req, { frais: true });
    const stand = neuf;
    const questions = neuf && deja ? (await svcSelect('diagnostic_questions', { select: 'id', essai_id: `eq.${deja.id}`, limit: '1' })).length : 0;
    if (garderLEssai({ neuf, stand, visiteur: deja, questions })) return json({ credit: await creditDuVisiteur(deja) });
    const origine = await ipHashOf(context?.ip);
    const id = await svcRpc('commencer_essai_diagnostic', stand
      ? { p_origine: origineDuStand(origine), p_max_origine: ESSAI.parOrigineStand }
      : { p_origine: origine, p_max_origine: ESSAI.parOrigine });
    if (!id) return erreur(429, 'Beaucoup d\'essais ont été ouverts depuis ce réseau aujourd\'hui. Revenez demain, ou demandez une démonstration.');
    return json({ credit: creditDe({ id, stand }, 0) }, 200, { 'Set-Cookie': temoin(cleAdministration(), id, { local, stand }) });
  },

  async 'POST essai/adresse'({ req, body, context }) {
    const v = await visiteur(req, { frais: true });
    if (!v) return erreur(403, 'Ouvrez d\'abord l\'essai sur cette page.');
    if (v.email_confirme_at) return erreur(409, 'Votre adresse est déjà confirmée.');
    const ipHash = await ipHashOf(context?.ip);
    const r = await demanderConfirmation(
      { secret: cleAdministration(), essai: v.id, email: body?.email, territoire: body?.territoire, origine: req.headers.get('origin') || '', site: req.url },
      {
        reserver: (email) => reservePublicMail({ kind: 'essai-diagnostic', ipHash, email, limits: LIMITS }),
        envoyer: ({ a, objet, texte, html }) => envoyerEmail({ to: a, subject: objet, text: texte, html }),
      },
    );
    if (r.issue === 'echec') console.error(`[assistant-diagnostic] essai/adresse :: ${r.detail}`);
    if (r.issue === 'invalide') return erreur(400, 'Cette adresse e-mail ne semble pas valide.');
    if (r.issue === 'plafond') return erreur(429, 'Trop de liens ont été demandés pour cette adresse aujourd\'hui. Réessayez demain.');
    if (r.issue === 'echec') return erreur(502, 'Le message n\'est pas parti. Réessayez dans une minute.');
    return json({ envoye: true });
  },

  async 'POST essai/confirmer'({ body, local }) {
    const lu = lireJetonAdresse(cleAdministration(), body?.jeton);
    if (!lu) return erreur(400, 'Ce lien n\'est plus valable. Demandez-en un autre depuis l\'essai.');
    const id = await svcRpc('confirmer_essai_diagnostic', { p_essai: lu.essai, p_email: lu.email });
    if (!id) return erreur(409, 'Cet essai a déjà confirmé une autre adresse.');
    visiteurs.delete(id);
    const [v] = await svcSelect('diagnostic_essais', { select: 'id,email,email_confirme_at', id: `eq.${id}` });
    return json({ credit: await creditDuVisiteur(v) }, 200, { 'Set-Cookie': temoin(cleAdministration(), id, { local }) });
  },
};

// Les routes que sert le témoin d'un visiteur de l'essai : jamais les données d'un espace ni son flux Waze.
const POUR_LE_VISITEUR = new Set(['territoire', 'apercu', 'contour', 'question', 'evenements', 'arret', 'carte', 'zone', 'prechauffer', 'job', 'questions']);
// Les routes qui portent un identifiant de question s'appuient sur la base pour l'autorisation ; les autres nomment l'espace.
const PAR_QUESTION = new Set(['evenements', 'arret', 'carte']);

/**
 * Qui demande : un administrateur de l'espace `ville` (sa session), ou un visiteur de l'essai (son témoin), qui
 * nomme le territoire choisi. Rend { ville, user, essai, territoire }, ou la réponse qui refuse.
 */
async function demandeur(req, url, body, route) {
  if (!req.headers.get('authorization')) {
    const essai = POUR_LE_VISITEUR.has(route) ? await visiteur(req) : null;
    if (!essai) return erreur(403, 'Réservé aux administrateurs de cet espace.');
    const territoire = String(url.searchParams.get('territoire') || body?.territoire || '');
    if (!PAR_QUESTION.has(route) && !/^[a-z0-9-]{1,80}$/.test(territoire)) return erreur(400, 'Territoire invalide.');
    return { ville: ESSAI.espace, user: null, essai, territoire };
  }
  if (PAR_QUESTION.has(route)) return { ville: null, user: null, essai: null };
  const ville = String(url.searchParams.get('ville') || body?.ville || '');
  if (!isValidCityCode(ville)) return erreur(400, 'Espace invalide.');
  const user = await administrateur(req, ville);
  if (!user) return erreur(403, 'Réservé aux administrateurs de cet espace.');
  return { ville, user, essai: null };
}

export default async function handler(req, context) {
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/diagnostic\//, '');
  if (route === 'couche' && req.method === 'GET') return coucheDuMoteur(req, url);
  const cle = `${req.method} ${route}`;
  const action = ROUTES[cle] || ESSAI_ROUTES[cle];
  if (!action) return erreur(404, 'Route inconnue.');
  if (!moteurConfigure() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return erreur(503, 'L\'assistant n\'est pas encore configuré sur ce site.');
  const body = req.method === 'POST' && req.headers.get('content-type')?.includes('application/json') ? await req.json().catch(() => null) : null;
  // En local (netlify dev, http), le témoin ne peut pas exiger https
  const local = ['localhost', '127.0.0.1'].includes(url.hostname);
  try {
    if (ESSAI_ROUTES[cle]) return await action({ moteur: creerMoteur(), req, url, body, context, local });
    const qui = await demandeur(req, url, body, route);
    if (qui instanceof Response) return qui;
    // Diagnostic terrain est un module de l'espace, allumé dans la page Modules comme les autres.
    if (qui.user && !await moduleAllume(qui.ville)) {
      return route === 'territoire' ? json({ territoire: null, module: false })
        : eteint();
    }
    return await action({ moteur: creerMoteur(), req, url, body, ...qui, qui, origine: url.origin });
  } catch (e) {
    console.error(`[assistant-diagnostic] ${route}`, e.message);
    return erreur(502, 'L\'assistant ne répond pas pour le moment. Réessayez dans une minute.');
  }
}

export const config = { path: '/api/diagnostic/*' };
