/**
 * netlify/functions/lib/supabase-service.mjs
 *
 * Accès à Supabase avec la clé de service, pour les fonctions serveur qui
 * écrivent ce que le navigateur ne peut pas écrire : lectures et écritures
 * PostgREST, appels de fonctions de base, fichiers du stockage. La clé ne
 * quitte jamais le serveur.
 */
import { SUPABASE_URL } from './http.mjs';

export function hasServiceKey() {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function serviceHeaders(extra = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...extra };
}

async function pgError(r, contexte) {
  const txt = await r.text().catch(() => '');
  throw new Error(`[supabase] ${contexte} ${r.status} :: ${txt.slice(0, 200)}`);
}

/** SELECT PostgREST. `params` = { select, ville: 'eq.x', ... } passés tels quels. */
export async function svcSelect(table, params) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), { headers: serviceHeaders() });
  if (!r.ok) await pgError(r, `select ${table}`);
  return r.json();
}

/**
 * INSERT PostgREST. Rend les lignes créées, sauf avec `{ returning: false }`.
 * `onConflict` (colonne unique) fait de l'insertion une mise à jour de la ligne existante.
 */
export async function svcInsert(table, rows, { returning = true, onConflict } = {}) {
  const prefer = [returning ? 'return=representation' : 'return=minimal', ...(onConflict ? ['resolution=merge-duplicates'] : [])];
  const conflit = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}${conflit}`, {
    method: 'POST',
    headers: serviceHeaders({ Prefer: prefer.join(',') }),
    body: JSON.stringify(Array.isArray(rows) ? rows : [rows]),
  });
  if (!r.ok) await pgError(r, `insert ${table}`);
  return returning ? r.json() : null;
}

/**
 * UPDATE PostgREST filtré. Rend les lignes modifiées.
 * `filters.select` projette la représentation renvoyée : sans lui, PostgREST
 * rend TOUTES les colonnes vues par la clé de service, jetons compris.
 */
export async function svcUpdate(table, filters, patch) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  for (const [k, v] of Object.entries(filters)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), {
    method: 'PATCH',
    headers: serviceHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(patch),
  });
  if (!r.ok) await pgError(r, `update ${table}`);
  return r.json();
}

/** DELETE PostgREST filtré. */
export async function svcDelete(table, filters) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  for (const [k, v] of Object.entries(filters)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), { method: 'DELETE', headers: serviceHeaders() });
  if (!r.ok) await pgError(r, `delete ${table}`);
}

/** COUNT exact sans rapatrier les lignes. */
export async function svcCount(table, filters) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  url.searchParams.set('select', 'id');
  for (const [k, v] of Object.entries(filters)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), {
    headers: serviceHeaders({ Prefer: 'count=exact', Range: '0-0' }),
  });
  if (!r.ok) await pgError(r, `count ${table}`);
  return parseInt((r.headers.get('content-range') || '0/0').split('/')[1] || '0', 10);
}

/** Appel RPC PostgREST (fonctions SQL). */
export async function svcRpc(fn, args) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: serviceHeaders(),
    body: JSON.stringify(args),
  });
  if (!r.ok) await pgError(r, `rpc ${fn}`);
  return r.json();
}

/* ─── Comptes (Supabase Auth) ─── */

/**
 * Fabrique le jeton d'un lien de connexion (`invite` ou `magiclink`) sans rien
 * envoyer : c'est nous qui l'envoyons, vers notre page de connexion. Une
 * invitation crée le compte, d'où l'identifiant rendu.
 */
export async function authLien(type, email) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/generate_link`, {
    method: 'POST',
    headers: serviceHeaders(),
    body: JSON.stringify({ type, email }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || !data?.hashed_token) throw new Error(`generate_link ${r.status} ${String(data?.msg || data?.error_description || '').slice(0, 120)}`);
  return { id: data.id, jeton: data.hashed_token, type: data.verification_type || type };
}

/** Supprime un compte de Supabase Auth. */
export async function authSupprimer(id) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE', headers: serviceHeaders() });
  if (!r.ok) await pgError(r, 'suppression du compte');
}

/* ─── Storage ─── */

export async function storageUpload(bucket, path, bytes, contentType) {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: { ...serviceHeaders(), 'Content-Type': contentType, 'x-upsert': 'true' },
    body: bytes,
  });
  if (!r.ok) await pgError(r, `storage upload ${bucket}/${path}`);
}

export async function storageDownload(bucket, path) {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`, {
    headers: serviceHeaders(),
  });
  if (!r.ok) await pgError(r, `storage download ${bucket}/${path}`);
  return { bytes: Buffer.from(await r.arrayBuffer()), contentType: r.headers.get('content-type') || 'image/webp' };
}

/** Supprime une liste de chemins. Ne lève pas : un orphelin Storage n'est pas bloquant. */
export async function storageDelete(bucket, paths) {
  if (!paths.length) return;
  try {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}`, {
      method: 'DELETE',
      headers: serviceHeaders(),
      body: JSON.stringify({ prefixes: paths }),
    });
    if (!r.ok) console.warn(`[supabase] storage delete ${bucket} ${r.status}`);
  } catch (e) {
    console.warn('[supabase] storage delete ::', e?.message);
  }
}

/** URL signée temporaire sur le bucket privé (consultation avant modération). */
export async function storageSignedUrl(bucket, path, expiresIn = 600) {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${bucket}/${path}`, {
    method: 'POST',
    headers: serviceHeaders(),
    body: JSON.stringify({ expiresIn }),
  });
  if (!r.ok) await pgError(r, `storage sign ${bucket}/${path}`);
  const { signedURL } = await r.json();
  return `${SUPABASE_URL}/storage/v1${signedURL}`;
}

/**
 * Une fonction serveur ne télécharge une adresse lue dans la base que si elle
 * désigne un fichier public de notre stockage, là où l'administration dépose
 * tracés et couches (relevé du 10/11/2026 : c'est le cas de toutes les lignes
 * des projets et des travaux). Aucune autre adresse n'est suivie au nom d'une
 * ligne de la base.
 */
const STORAGE_PUBLIC = new URL('/storage/v1/object/public/', SUPABASE_URL);
export function isStoredFile(address) {
  try {
    const url = new URL(String(address ?? ''));
    return url.origin === STORAGE_PUBLIC.origin && url.pathname.startsWith(STORAGE_PUBLIC.pathname);
  } catch {
    return false;
  }
}
