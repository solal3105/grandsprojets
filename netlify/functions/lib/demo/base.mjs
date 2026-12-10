/* ============================================================================
   LA BASE DU GÉNÉRATEUR DE DÉMO

   Le brouillon d'une génération (demo_instances), le journal des tentatives
   (demo_runs), le quota du jour et les écritures de l'espace créé.
   ============================================================================ */

import { SUPABASE_URL } from '../http.mjs';
import {
  storageUpload, svcCount, svcDelete, svcInsert, svcSelect, svcUpdate,
} from '../supabase-service.mjs';
import { FETCH_TIMEOUT_MS } from './reseau.mjs';

/* Chaque appel à la base est borné comme les autres lectures du générateur :
   une base qui ne répond plus ne fige pas l'invocation. */
const BORNE = { delai: FETCH_TIMEOUT_MS };

/* Une réponse en erreur de la base rend `valeur` ; une panne du réseau ou un
   délai dépassé lève toujours. */
const siLaBaseRefuse = (valeur) => (e) => { if (e.status) return valeur; throw e; };

/* ─── Écriture Supabase ─── */

export async function uploadToStorage(path, body, contentType) {
  await storageUpload('uploads', path, body, contentType, BORNE);
  return `${SUPABASE_URL}/storage/v1/object/public/uploads/${path}`;
}

// Toujours en fusion : une reprise réécrit la ligne existante, repérée par la
// clé primaire, ou par `onConflict` quand la cible du conflit n'est pas la
// clé primaire (city_modules, consultation_dossiers)
export async function insertRows(table, rows, { returning = false, onConflict = null } = {}) {
  return svcInsert(table, rows, { returning, onConflict: onConflict || undefined, fusion: true, ...BORNE });
}

export async function deleteWhere(table, params) {
  await svcDelete(table, params, BORNE);
}

export async function updateInstance(ville, patch) {
  // Toute écriture du brouillon date son activité : voir ageDuBrouillonMin
  const corps = patch.payload ? { ...patch, payload: { ...patch.payload, _vuLe: Date.now() } } : patch;
  await svcUpdate('demo_instances', { ville: `eq.${ville}` }, corps, { returning: false, ...BORNE });
}

/* Compte le TRAVAIL du jour, pas les communes.
   Le compteur portait sur `demo_instances`, dont la ligne est SUPPRIMÉE avant
   d'être réinsérée à chaque redémarrage de zéro : relancer vingt fois la même
   commune laissait le compteur à 1. Depuis qu'un bouton « Refaire le
   recensement » existe à l'écran, c'était une porte ouverte. `demo_runs` est en
   ajout seul : une ligne par tentative, donc une unité de quota par tentative,
   qu'elle aboutisse ou non. */
export async function countToday(filterCol, filterVal) {
  const today = new Date().toISOString().slice(0, 10);
  const filtres = {
    started_at: `gte.${today}`,
    // Les runs que la plateforme a interrompus ne sont pas des tentatives du
    // visiteur : voir RUN_PHASE_INTERROMPU. Le `is.null` est indispensable, un
    // `neq` seul ecarterait aussi toutes les lignes sans phase.
    or: `(phase.is.null,phase.neq.${RUN_PHASE_INTERROMPU})`,
    ...(filterCol ? { [filterCol]: `eq.${filterVal}` } : {}),
  };
  return svcCount('demo_runs', filtres, BORNE).catch(siLaBaseRefuse(0));
}

export async function getInstance(where) {
  const filtres = { select: 'ville,commune_nom,commune_insee,status,payload,created_at' };
  for (const [k, v] of Object.entries(where)) filtres[k] = `eq.${v}`;
  const rows = await svcSelect('demo_instances', filtres, BORNE).catch(siLaBaseRefuse([]));
  return rows[0] || null;
}

/* Les fiches déjà créées d'un espace (rejeu d'une carte, reprise de la
   création) et ce qui le marque : son logo et sa couleur. */
export function fichesDeLEspace(ville, select, delai = FETCH_TIMEOUT_MS) {
  return svcSelect('contribution_uploads', { select, ville: `eq.${ville}`, order: 'id.asc' }, { delai });
}
export function marqueDeLEspace(ville, delai = FETCH_TIMEOUT_MS) {
  return svcSelect('city_branding', { select: 'logo_url,primary_color', ville: `eq.${ville}` }, { delai });
}

/* ─── Journal des générations (demo_runs) ───────────────────────────────────

   `demo_instances` porte l'ETAT COURANT d'une commune, et le chemin
   « redémarrage de zéro » supprime sa ligne : seuls les succès survivaient.
   Impossible, donc, de savoir combien de visiteurs se sont pris un mur, sur
   quelle étape, ni combien de temps une démo prend réellement.

   `demo_runs` est un journal en ajout seul : une ligne par tentative, ouverte
   en `running`, close en `ready` ou `failed`. Une ligne restée `running` est
   elle-même une information : le visiteur a fermé l'onglet en cours de route.

   Règle : la télémétrie ne casse JAMAIS la démo. Tout est en try/catch, un
   journal indisponible ne doit pas coûter une génération. */

/* Une invocation tuee en vol (mur de duree, coupure reseau) n'atteint jamais
   closeRun : sa ligne reste `running` pour toujours et le journal ment.
   Balayage a l'ouverture de chaque generation, sur les lignes SILENCIEUSES
   depuis assez longtemps pour qu'aucune invocation ne puisse encore les tenir.
   Le silence se lit a `updated_at`, que chaque phase rafraichit : juge sur
   `started_at`, une metropole qui travaillait depuis plus de dix minutes etait
   declaree perdue en pleine course. Comme tout le journal : jamais bloquant. */
const RUN_PERIME_MIN = 10;
/* Marqueur des runs clos par le balayage. Il sert AUSSI de filtre au quota :
   une invocation tuee par la plateforme n'a rien consomme (zero appel modele)
   et n'est pas une tentative de plus du visiteur, c'est la MEME tentative que
   le navigateur relance tout seul. La compter revenait a punir le visiteur
   d'une panne interne : huit relances automatiques sur une commune brulaient
   la moitie du quota d'une adresse IP. Le garde-fou anti-abus reste entier :
   les tentatives reelles, elles, comptent toujours. */
const RUN_PHASE_INTERROMPU = 'interrompu';

export async function sweepStaleRuns() {
  try {
    const limite = new Date(Date.now() - RUN_PERIME_MIN * 60000).toISOString();
    const rows = await svcUpdate('demo_runs', { status: 'eq.running', updated_at: `lt.${limite}`, select: 'id' }, {
      status: 'failed',
      phase: RUN_PHASE_INTERROMPU,
      error_message: `generation sans nouvelle depuis ${RUN_PERIME_MIN} minutes`,
      ended_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, BORNE).catch(siLaBaseRefuse([]));
    if (rows.length) console.log(`[demo-generate] journal: ${rows.length} run(s) perime(s) clos en echec`);
  } catch (e) {
    console.warn('[demo-generate] journal: balayage impossible ::', e?.message);
  }
}

export async function createRun(fields) {
  try {
    const rows = await insertRows('demo_runs', [fields], { returning: true });
    return rows?.[0]?.id || null;
  } catch (e) {
    console.warn('[demo-generate] journal: ouverture impossible ::', e?.message);
    return null;
  }
}

export async function patchRun(runId, patch) {
  if (!runId) return;
  try {
    await svcUpdate('demo_runs', { id: `eq.${runId}` }, { ...patch, updated_at: new Date().toISOString() }, { returning: false, ...BORNE })
      .catch((e) => { if (!e.status) throw e; console.warn(`[demo-generate] journal: mise à jour ${e.status}`); });
  } catch (e) {
    console.warn('[demo-generate] journal: mise à jour impossible ::', e?.message);
  }
}

// Clôture d'un run, en succès ou en échec. `startedAt` permet de calculer la
// durée RÉELLE d'une génération, celle que personne ne mesurait : le
// duration_ms de demo_instances ne couvrait que la dernière étape.
export async function closeRun(runId, status, { phase, error, projectsCount, startedAt } = {}) {
  if (!runId) return;
  const now = Date.now();
  await patchRun(runId, {
    status,
    ...(phase ? { phase } : {}),
    ...(error ? { error_message: String(error).slice(0, 500) } : {}),
    ...(projectsCount != null ? { projects_count: projectsCount } : {}),
    ended_at: new Date(now).toISOString(),
    ...(startedAt ? { duration_ms: Math.max(0, now - startedAt) } : {}),
  });
}
