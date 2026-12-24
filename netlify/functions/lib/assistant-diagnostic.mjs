/**
 * netlify/functions/lib/assistant-diagnostic.mjs
 *
 * Assistant du Diagnostic terrain dans l'administration : ce que le relais
 * (assistant-diagnostic.mjs) décide sans réseau. Le budget d'un espace, le
 * territoire de l'assistant qui couvre un espace (et la lecture de sa commune,
 * le seul appel réseau du fichier, par un fetch qu'un essai remplace), les couches de l'espace
 * telles que le moteur les lit, la mémoire d'une conversation, les jobs signés
 * et le bilan d'une réponse terminée.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

/** Réserve d'une question, en millionièmes de dollar : sa réponse, bornée par le moteur, et une marge. */
export const RESERVE_MICRO = 500_000;
/** Plafond de la réponse envoyé au moteur, en dollars. */
export const PLAFOND_REPONSE = 0.4;
/** Réserve de la carte d'une réponse, demandée une fois la réponse terminée. */
export const CARTE_MICRO = 100_000;
/** Enveloppe d'un espace pour une journée (heure de Paris), toutes ses questions comprises. */
export const ENVELOPPE_MICRO = 5_000_000;
/**
 * L'enveloppe que tient ce déploiement : ENVELOPPE_MICRO, sauf quand le site règle DIAGNOSTIC_ENVELOPPE_DOLLARS pour
 * son contexte (les aperçus des essais, jamais la production). Une valeur illisible garde l'enveloppe ordinaire.
 */
export function enveloppeDuJour(env = process.env) {
  const dollars = Number(env.DIAGNOSTIC_ENVELOPPE_DOLLARS);
  return Number.isFinite(dollars) && dollars > 0 ? Math.round(dollars * 1e6) : ENVELOPPE_MICRO;
}
/**
 * Ce que la page de l'administration sait montrer en plus d'une réponse : les trajets calculés par Mapbox, refaits sur
 * sa carte depuis leur recette (navigation), la vue de sa carte réglée par l'assistant (vue), et cette carte remontée
 * à une époque de l'IGN, photographie ou carte ancienne (epoques). Le moteur ne branche ses outils de trajet et de
 * réglage que pour une page qui les annonce (contrat du moteur, docs/contrat-administration.md).
 */
export const CAPACITES_CARTE = ['navigation', 'vue', 'epoques'];
/** Longueur maximale d'une question, en caractères (contrainte de la base). */
export const QUESTION_MAX = 2000;
/** Tours précédents donnés au moteur pour comprendre une suite. */
const MEMOIRE = 4;
/** Fichiers joints à une question, et taille maximale de l'ensemble, en caractères de JSON. */
const FICHIERS_MAX = 6, FICHIERS_TAILLE_MAX = 4_000_000, CARTE_TAILLE_MAX = 20_000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const estUuid = (v) => typeof v === 'string' && UUID.test(v);

/**
 * Le territoire de l'assistant qui couvre une commune : la commune elle-même
 * quand elle en est un, sinon son intercommunalité, sinon son département.
 * @param {{code: string, codeEpci?: string, codeDepartement?: string}|null} commune
 * @param {{ville: string, commune?: string, epci?: string, departement?: string}[]} territoires
 */
export function territoireDeLaCommune(commune, territoires) {
  if (!commune?.code) return null;
  return territoires.find((t) => t.commune === commune.code)
    || (commune.codeEpci && territoires.find((t) => t.epci === commune.codeEpci))
    || (commune.codeDepartement && territoires.find((t) => t.departement === commune.codeDepartement))
    || null;
}

/** Les attentes successives d'une lecture de geo.api.gouv.fr, toutes tenues pendant que le moteur se réveille (20 s). */
export const ATTENTES_COMMUNE = [6000, 9000];

/**
 * La commune que rend geo.api.gouv.fr à une adresse (une commune, ou une liste
 * dont elle est la première), null seulement quand il n'en connaît aucune. Une
 * réponse lente ou en erreur se redemande une fois, puis lève : l'appelant ne
 * la retient jamais comme une absence de commune (banc B12 : deux questions sur
 * douze parties ensemble refusées, l'API ayant mis plus de six secondes ; un
 * refus passager gardé une heure aurait dit l'espace sans territoire).
 * @param {string} url
 * @param {typeof fetch} [fetcher] - un faux fetch dans les essais
 */
export async function lireCommune(url, fetcher = fetch) {
  let echec = null;
  for (const attente of ATTENTES_COMMUNE) {
    try {
      const res = await fetcher(url, { signal: AbortSignal.timeout(attente) });
      if (res.status === 404) return null;
      if (res.ok) { const r = await res.json(); return Array.isArray(r) ? r[0] || null : r; }
      echec = new Error(`geo.api.gouv.fr : HTTP ${res.status}`);
    } catch (e) { echec = e; }
  }
  throw echec;
}

/**
 * Une couche de l'espace que le moteur lit : allumée, et déposée (compartiment
 * privé, ou ancien chemin public uploads/diagnostic/) ou relayée (flux Waze).
 */
export function estLue(row) {
  const ref = String(row?.source_ref || '');
  return row?.enabled !== false
    && (ref.startsWith('storage:diagnostic/') || ref.startsWith('waze:?') || /\/storage\/v1\/object\/public\/uploads\/diagnostic\//.test(ref));
}

/* ── Flux Waze for Cities ─────────────────────────────────────────────────
 * La collectivité donne le lien de son flux partenaire (il porte son jeton) ;
 * le relais le lit pour le moteur, qui ne le voit jamais. Deux couches, la
 * référence de chacune dit le lien et la partie du flux qu'elle lit. */

export const referenceWaze = (feed, part) => `waze:?${new URLSearchParams({ feed, part })}`;
/** { feed, part } d'une référence de flux Waze, null sinon. */
export function lireReferenceWaze(ref) {
  const s = String(ref || '');
  if (!s.startsWith('waze:?')) return null;
  const p = new URLSearchParams(s.slice(6));
  return { feed: p.get('feed') || '', part: p.get('part') === 'jams' ? 'jams' : 'alerts' };
}

/** Les deux couches d'un flux Waze, prêtes pour diagnostic_layers. */
export function couchesWaze(feed) {
  const couche = (part, label, popup, ai_context) => ({
    label, group_label: 'Circulation', source_type: 'url', source_ref: referenceWaze(feed, part), ai_context,
    popup: { source: 'waze', kind: 'reference', ...popup },
  });
  return [
    couche('alerts', 'Alertes Waze', { title_field: 'type', fields: ['precision', 'rue', 'commune', 'description', 'confirmations', 'signale_le'], metrics: [{ field: 'confirmations', agg: 'sum' }] },
      'Alertes signalées en temps réel par les conducteurs Waze (accidents, dangers, routes fermées, embouteillages), flux Waze for Cities de la collectivité, telles qu\'au moment de la question'),
    couche('jams', 'Ralentissements Waze', { title_field: 'rue', fields: ['commune', 'vitesse_kmh', 'retard_s', 'bloque', 'longueur_m', 'niveau'], metrics: [{ field: 'retard_s', agg: 'mean' }, { field: 'vitesse_kmh', agg: 'mean' }] },
      'Ralentissements mesurés en temps réel par Waze (vitesse, retard en secondes, longueur du bouchon entier, circulation bloquée), flux Waze for Cities de la collectivité, tels qu\'au moment de la question'),
  ];
}

/** Clé d'une couche de l'espace pour le moteur : stable tant que la couche existe. */
export const cleDeCouche = (id) => `espace_${String(id).replace(/-/g, '').slice(0, 12)}`;

const ORIGINES = { strava: 'Strava Metro', waze: 'Waze for Cities' };

/**
 * Une couche de diagnostic_layers telle que le moteur la lit. `url` est
 * l'adresse où il la télécharge (calculée par le relais : fichier public,
 * lien signé du compartiment privé, ou relais d'un flux).
 */
export function coucheDeLespace(row, url) {
  const popup = row.popup || {};
  return {
    cle: cleDeCouche(row.id),
    nom: row.label,
    groupe: row.group_label || 'Données de la collectivité',
    nature: popup.kind === 'reference' ? 'reference' : 'temoignages',
    titre: popup.title_field ?? '',
    champs: Array.isArray(popup.fields) ? popup.fields : [],
    mesures: (Array.isArray(popup.metrics) ? popup.metrics : []).map((m) => ({ champ: m.field, agregat: m.agg })),
    ...(popup.count_by ? { compter_par: popup.count_by } : {}),
    contexte: row.ai_context || row.label,
    source: ORIGINES[popup.source] || 'Données de la collectivité',
    url,
    // Un flux se relit au moins toutes les dix minutes : le moteur garde une couche tant que sa version ne change pas.
    version: lireReferenceWaze(row.source_ref) ? `${row.updated_at}@${new Date().toISOString().slice(0, 15)}` : row.updated_at,
  };
}

/** Modules Open Projets d'un espace, lus par le moteur à leurs adresses publiques (ce qui est publié seulement) ; `module` nomme le module dont vient chaque couche. */
export function couchesDesModules(origine, ville, modules) {
  const v = encodeURIComponent(ville), actifs = new Set(modules);
  return [
    actifs.has('carte') && { module: 'carte', cle: 'projets', nom: 'Projets publiés sur la carte de l\'espace', groupe: 'Open Projets', nature: 'reference', titre: 'project_name', champs: ['category', 'name', 'description'], contexte: 'Projets d\'aménagement publiés par la collectivité sur sa carte Open Projets', source: 'Open Projets', url: `${origine}/.netlify/functions/contributions-geojson?ville=${v}` },
    actifs.has('travaux') && { module: 'travaux', cle: 'travaux', nom: 'Travaux publiés par l\'espace', groupe: 'Open Projets', nature: 'reference', titre: 'project_name', champs: ['nature_travaux', 'etat', 'date_debut', 'date_fin', 'description'], contexte: 'Chantiers publiés par la collectivité sur Open Projets', source: 'Open Projets', url: `${origine}/.netlify/functions/travaux-geojson?ville=${v}` },
    actifs.has('participer') && { module: 'participer', cle: 'signalements', nom: 'Signalements des habitants', groupe: 'Open Projets', nature: 'temoignages', titre: 'category_label', champs: ['description', 'statut_label', 'adresse'], contexte: 'Signalements déposés par les habitants sur la carte Participer de l\'espace et publiés par la collectivité', source: 'Open Projets', url: `${origine}/api/participer/geojson?ville=${v}` },
    // Le moteur garde une couche par clé et version, tous espaces confondus : la clé d'un module étant la même partout,
    // sa version nomme l'espace, sinon deux espaces recevaient dans la même heure les projets du premier.
  ].filter(Boolean).map((c) => ({ ...c, version: `${ville}@${new Date().toISOString().slice(0, 13)}` }));
}

/**
 * Couches du territoire que l'espace remplace quand l'administration pose la
 * question, comme le fait le moteur : celles que la collectivité lui avait
 * confiées (origine « espace ») et ses modules Open Projets.
 */
const remplaceeParEspace = (cle, l) => l?.origine === 'espace' || cle === 'projets' || cle === 'travaux';
export const couchesDuTerritoire = (layers) => Object.fromEntries(Object.entries(layers || {}).filter(([k, l]) => !remplaceeParEspace(k, l)));

/**
 * Les jeux de données du territoire (jeux de sa description : ses couches et
 * les sources nationales chargées), sans ceux que l'espace remplace. Un moteur
 * qui ne les donne pas encore laisse undefined : la page liste alors ses couches.
 */
export const jeuxDuTerritoire = (d) => d?.jeux?.filter((j) => !remplaceeParEspace(j.cle, d.layers?.[j.cle]));

/**
 * Les couches que l'espace apporte au moteur, décrites comme celles du
 * territoire (layers de sa description) : la page nomme ainsi ses étapes, sa
 * légende et ses sources sans connaître la clé que le moteur leur donne.
 */
export function legendeDeLespace(lignes, modules, ville) {
  return Object.fromEntries(couchesDecrites(lignes, modules, ville).map((c) => [c.cle, { label: c.nom, short: c.nom, source: c.source, kind: 'donnees', origine: 'espace', nature: c.nature, ...(c.module ? { module: c.module } : {}) }]));
}

/** Les clés des couches que l'espace apporte au moteur : celles dont la carte d'accueil demande l'aperçu. */
export const clesDeLespace = (lignes, modules, ville) => couchesDecrites(lignes, modules, ville).map((c) => c.cle);

const couchesDecrites = (lignes, modules, ville) => [...lignes.filter(estLue).map((l) => coucheDeLespace(l, null)), ...couchesDesModules('', ville, modules)];

/**
 * La demande d'une question, bornée avant tout appel. Lève une erreur au
 * message lisible si elle est invalide.
 */
/**
 * La carte que la personne voit en posant la question (couches montrées,
 * partie affichée, réglages de la vue), que l'assistant lit pour la reprendre :
 * un objet de 20 000 caractères au plus, l'emprise faite de quatre nombres.
 * Autre chose : rien.
 */
export function carteAffichee(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  let texte;
  try { texte = JSON.stringify(c); } catch { return null; }
  if (texte.length > CARTE_TAILLE_MAX) return null;
  const e = c.emprise;
  if (e !== undefined && !(Array.isArray(e) && e.length === 4 && e.every(Number.isFinite))) return null;
  return JSON.parse(texte);
}

export function lireDemande(body) {
  const b = body && typeof body === 'object' ? body : {};
  const question = typeof b.question === 'string' ? b.question.trim() : '';
  if (!question) throw new Error('La question est vide.');
  if (question.length > QUESTION_MAX) throw new Error(`La question dépasse ${QUESTION_MAX} caractères.`);
  if (!estUuid(b.id) || !estUuid(b.conversation)) throw new Error('Identifiants de question invalides.');
  const tour = Number(b.tour);
  if (!Number.isInteger(tour) || tour < 1 || tour > 200) throw new Error('Numéro de tour invalide.');
  const fichiers = Array.isArray(b.fichiers) ? b.fichiers.slice(0, FICHIERS_MAX) : [];
  if (JSON.stringify(fichiers).length > FICHIERS_TAILLE_MAX) throw new Error('Les fichiers joints sont trop lourds pour une question (4 Mo au plus).');
  const zone = b.zone_tracee?.geometry?.type === 'Polygon' ? { geometry: b.zone_tracee.geometry, label: String(b.zone_tracee.label || 'Zone tracée sur la carte').slice(0, 120) } : null;
  const lieu = b.place && typeof b.place === 'object' ? { place: String(b.place.place || '').slice(0, 200), commune: b.place.commune ? String(b.place.commune).slice(0, 120) : undefined, pres_de: b.place.pres_de ? String(b.place.pres_de).slice(0, 200) : undefined } : null;
  // Le rapport de diagnostic ne se rédige que sur une zone tracée.
  return { id: b.id.toLowerCase(), conversation: b.conversation.toLowerCase(), tour, question, fichiers, zone, lieu, carte: carteAffichee(b.carte_affichee), note: b.note === true, web: b.web === true, rapport: b.rapport === true && Boolean(zone) };
}

/** Résumé d'une réponse pour la mémoire de la conversation : sans renvois aux objets. */
export const resumeDe = (answer, max = 600) => String(answer || '').replace(/\s*\[\[[^\]]+\]\]/g, '').slice(0, max);

/**
 * Ce que le moteur retient des tours précédents d'une conversation, lus dans
 * la base : les derniers tours terminés avant celui-ci.
 */
export function memoireDe(lignes, tour) {
  // Un tour resté sans réponse garde sa question : « cette part », au tour suivant, renvoie à elle.
  const sansReponse = { failed: 'Sans réponse : le calcul a échoué.', stopped: 'Sans réponse : la personne a arrêté la réponse.' }
  const faits = lignes.filter((l) => l.tour < tour && (l.status === 'complete' || sansReponse[l.status])).sort((a, b) => a.tour - b.tour).slice(-MEMOIRE);
  return { history: faits.map((l) => ({ question: l.question, zone: l.zone || undefined, answer_summary: l.status === 'complete' ? resumeDe(l.answer) : sansReponse[l.status] })) };
}

/** Bilan d'une réponse à partir de ses événements : état, coût, lieu étudié, texte. */
export function bilanDe(events) {
  let total = 0, zone = null, final = null, erreur = null;
  for (const e of events) {
    if (e.type === 'model' && Number.isFinite(e.total)) total = e.total;
    if (e.type === 'zone' && e.label) zone = e.label;
    if (e.type === 'final') final = e;
    if (e.type === 'error') erreur = e;
  }
  if (final && Number.isFinite(final.total)) total = final.total;
  const cout = Math.ceil(total * 1e6);
  if (final) return { status: 'complete', cout, zone, answer: String(final.answer || '') };
  if (erreur?.message === 'Réponse arrêtée.') return { status: 'stopped', cout, zone, answer: null };
  return { status: 'failed', cout, zone, answer: null };
}

/**
 * Vrai quand une réponse en cours a dépensé sa réserve entière : le relais
 * l'arrête alors net. Le moteur fait déjà rédiger la réponse bien avant
 * (PLAFOND_REPONSE) : c'est le garde-fou du garde-fou.
 */
export const depasseSaReserve = (events) => events.some((e) => e.type === 'model' && Number(e.total) * 1e6 >= RESERVE_MICRO);

/**
 * Jobs du moteur qui ne sont pas des questions (chiffres d'une zone tracée,
 * préchauffage) : leur identifiant porte une signature liée à l'espace, pour
 * qu'un administrateur ne lise que ceux de ses espaces.
 */
const signature = (secret, alea, ville) => createHmac('sha256', secret).update(`${alea}:${ville}`).digest('hex').slice(0, 16);
export function jobSigne(secret, ville, alea) {
  return `j-${alea}-${signature(secret, alea, ville)}`;
}
export function jobValide(secret, ville, job) {
  const m = /^j-([0-9a-f]{24})-([0-9a-f]{16})$/.exec(String(job || ''));
  if (!m) return false;
  const attendue = Buffer.from(signature(secret, m[1], ville)), recue = Buffer.from(m[2]);
  return attendue.length === recue.length && timingSafeEqual(attendue, recue);
}
