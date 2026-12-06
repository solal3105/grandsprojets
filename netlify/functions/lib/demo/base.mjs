/* ============================================================================
   LA BASE DU GÉNÉRATEUR DE DÉMO

   Le brouillon d'une génération (demo_instances), le journal des tentatives
   (demo_runs), le quota du jour et les écritures de l'espace créé.
   ============================================================================ */

import { SUPABASE_URL } from '../http.mjs';
import { serviceHeaders } from '../supabase-service.mjs';
import { corpsJson, fetchWithTimeout, lireJson } from './reseau.mjs';

/* ─── Écriture Supabase ─── */

export async function uploadToStorage(path, body, contentType) {
  const r = await fetchWithTimeout(`${SUPABASE_URL}/storage/v1/object/uploads/${path}`, {
    method: 'POST',
    headers: { ...serviceHeaders(), 'Content-Type': contentType, 'x-upsert': 'true' },
    body,
  });
  if (!r.ok) throw new Error(`Storage ${r.status} sur ${path}`);
  return `${SUPABASE_URL}/storage/v1/object/public/uploads/${path}`;
}

export async function insertRows(table, rows, { returning = false, onConflict = null } = {}) {
  // onConflict : indispensable pour l'idempotence quand la cible du conflit
  // n'est pas la PK (city_modules, consultation_dossiers)
  const url = `${SUPABASE_URL}/rest/v1/${table}${onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : ''}`;
  const r = await fetchWithTimeout(url, {
    method: 'POST',
    headers: {
      ...serviceHeaders(),
      Prefer: `resolution=merge-duplicates${returning ? ',return=representation' : ''}`,
    },
    body: corpsJson(rows),
  });
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    throw new Error(`Insertion ${table} : ${r.status} ${t.slice(0, 200)}`);
  }
  return returning ? lireJson(r) : null;
}

export async function deleteWhere(table, params) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const r = await fetchWithTimeout(url.toString(), { method: 'DELETE', headers: serviceHeaders() });
  if (!r.ok) throw new Error(`Suppression ${table} : ${r.status}`);
}

export async function updateInstance(ville, patch) {
  // Toute écriture du brouillon date son activité : voir ageDuBrouillonMin
  const corps = patch.payload ? { ...patch, payload: { ...patch.payload, _vuLe: Date.now() } } : patch;
  const r = await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/demo_instances?ville=eq.${encodeURIComponent(ville)}`, {
    method: 'PATCH',
    headers: serviceHeaders(),
    body: corpsJson(corps),
  });
  if (!r.ok) throw new Error(`Mise à jour demo_instances : ${r.status}`);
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
  const url = new URL(`${SUPABASE_URL}/rest/v1/demo_runs`);
  url.searchParams.set('select', 'id');
  url.searchParams.set('started_at', `gte.${today}`);
  // Les runs que la plateforme a interrompus ne sont pas des tentatives du
  // visiteur : voir RUN_PHASE_INTERROMPU. Le `is.null` est indispensable, un
  // `neq` seul ecarterait aussi toutes les lignes sans phase.
  url.searchParams.set('or', `(phase.is.null,phase.neq.${RUN_PHASE_INTERROMPU})`);
  if (filterCol) url.searchParams.set(filterCol, `eq.${filterVal}`);
  const r = await fetchWithTimeout(url.toString(), {
    headers: { ...serviceHeaders(), Prefer: 'count=exact', Range: '0-0' },
  });
  const range = r.headers.get('content-range') || '0/0';
  return parseInt(range.split('/')[1] || '0', 10);
}

export async function getInstance(where) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/demo_instances`);
  url.searchParams.set('select', 'ville,commune_nom,commune_insee,status,payload,created_at');
  for (const [k, v] of Object.entries(where)) url.searchParams.set(k, `eq.${v}`);
  const r = await fetchWithTimeout(url.toString(), { headers: serviceHeaders() });
  if (!r.ok) return null;
  const rows = await lireJson(r);
  return rows[0] || null;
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
   closeRun : sa ligne reste `running` pour toujours et le journal ment, en
   melangeant les onglets fermes en cours de route et les generations que la
   plateforme a interrompues. Balayage a l'ouverture de chaque generation, sur
   les lignes assez vieilles pour qu'aucune invocation ne puisse encore les
   tenir. Comme tout le journal : jamais bloquant. */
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
    const url = new URL(`${SUPABASE_URL}/rest/v1/demo_runs`);
    url.searchParams.set('status', 'eq.running');
    url.searchParams.set('started_at', `lt.${limite}`);
    const r = await fetchWithTimeout(url.toString(), {
      method: 'PATCH',
      headers: { ...serviceHeaders(), Prefer: 'return=representation' },
      body: corpsJson({
        status: 'failed',
        phase: RUN_PHASE_INTERROMPU,
        error_message: 'generation interrompue : invocation terminee avant la fin de la phase',
        ended_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }),
    });
    if (!r.ok) return;
    const rows = await lireJson(r).catch(() => []);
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
    const r = await fetchWithTimeout(`${SUPABASE_URL}/rest/v1/demo_runs?id=eq.${encodeURIComponent(runId)}`, {
      method: 'PATCH',
      headers: serviceHeaders(),
      body: corpsJson({ ...patch, updated_at: new Date().toISOString() }),
    });
    if (!r.ok) console.warn(`[demo-generate] journal: mise à jour ${r.status}`);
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
