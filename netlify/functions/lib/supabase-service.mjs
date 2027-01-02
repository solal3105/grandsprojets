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

/* L'erreur porte le statut de la réponse : un appelant distingue ainsi un
   refus de la base (statut présent) d'une panne du réseau ou d'un délai
   dépassé (aucun statut). */
async function pgError(r, contexte) {
  const txt = await r.text().catch(() => '');
  const erreur = new Error(`[supabase] ${contexte} ${r.status} :: ${txt.slice(0, 200)}`);
  erreur.status = r.status;
  throw erreur;
}

/* Corps JSON destiné à PostgreSQL, débarrassé de l'octet NUL.

   PostgreSQL refuse U+0000 dans `text` comme dans `jsonb` : SQLSTATE 22P05,
   « cannot be converted to text ». Or une page de mairie en ramène : relevé
   sur www.villeurbanne.fr, un seul NUL dans le texte collecté faisait rejeter
   TOUT l'insert du brouillon en 400. La collecte était bonne, les 32 pages
   étaient lues, et la génération mourait à l'écriture, sans rien laisser.

   Le nettoyage se fait sur la chaîne SERIALISEE : JSON.stringify échappe le
   NUL en six caracteres ASCII, donc un seul remplacement couvre tous les
   champs, a toutes les profondeurs, pour toutes les tables, sans parcourir
   l'objet. Le faire champ par champ laisserait passer le prochain.

   Ne jamais ecrire d'octet NUL litteral dans ce commentaire : il rendrait le
   fichier binaire pour grep et les outils de diff. */
/* Meme logique pour les caracteres COUPES EN DEUX. Un emoji occupe deux
   unites UTF-16 ; une troncature au caractere pres (extrait de 1 800 signes
   autour d'une citation, echantillon de gabarit, index des visuels) peut n'en
   garder qu'une moitie. JSON.stringify l'ecrit alors \\udXXX, que PostgreSQL
   refuse en jsonb (22P02, « Unicode low surrogate must follow a high
   surrogate ») : c'est un 400 sur l'ecriture du brouillon, identique a chaque
   reprise puisque l'etat est le meme. Constate le 10/11/2026 sur
   Noyal-Chatillon-sur-Seiche : deux echecs de suite a la meme tranche de
   lecture, puis abandon de la generation. Chaque moitie orpheline devient le
   caractere de remplacement, avant la serialisation. */
const MOITIE_ORPHELINE_RE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;
const sansMoitieOrpheline = (cle, v) => (typeof v === 'string' ? v.replace(MOITIE_ORPHELINE_RE, '\uFFFD') : v);
export const corpsJson = (valeur) => JSON.stringify(valeur, sansMoitieOrpheline).replace(/\\u0000/g, '');

/* Options communes : `delai` (ms) abandonne la requête au-delà, en-têtes et
   corps compris. Sans lui, la requête attend autant que le réseau. */
const avecDelai = (delai) => (delai ? { signal: AbortSignal.timeout(delai) } : {});

/** SELECT PostgREST. `params` = { select, ville: 'eq.x', ... } passés tels quels. */
export async function svcSelect(table, params, { delai } = {}) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), { headers: serviceHeaders(), ...avecDelai(delai) });
  if (!r.ok) await pgError(r, `select ${table}`);
  return r.json();
}

/**
 * INSERT PostgREST. Rend les lignes créées, sauf avec `{ returning: false }`.
 * `fusion` fait de l'insertion une mise à jour de la ligne existante, repérée
 * par la clé primaire ou par `onConflict` (colonne unique), qui l'implique.
 */
export async function svcInsert(table, rows, { returning = true, onConflict, fusion = Boolean(onConflict), delai } = {}) {
  const prefer = [returning ? 'return=representation' : 'return=minimal', ...(fusion ? ['resolution=merge-duplicates'] : [])];
  const conflit = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}${conflit}`, {
    method: 'POST',
    headers: serviceHeaders({ Prefer: prefer.join(',') }),
    body: corpsJson(Array.isArray(rows) ? rows : [rows]),
    ...avecDelai(delai),
  });
  if (!r.ok) await pgError(r, `insert ${table}`);
  return returning ? r.json() : null;
}

/**
 * UPDATE PostgREST filtré. Rend les lignes modifiées, sauf avec
 * `{ returning: false }` (un gros document écrit n'est pas relu).
 * `filters.select` projette la représentation renvoyée : sans lui, PostgREST
 * rend TOUTES les colonnes vues par la clé de service, jetons compris.
 */
export async function svcUpdate(table, filters, patch, { returning = true, delai } = {}) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  for (const [k, v] of Object.entries(filters)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), {
    method: 'PATCH',
    headers: serviceHeaders({ Prefer: returning ? 'return=representation' : 'return=minimal' }),
    body: corpsJson(patch),
    ...avecDelai(delai),
  });
  if (!r.ok) await pgError(r, `update ${table}`);
  return returning ? r.json() : null;
}

/** DELETE PostgREST filtré. */
export async function svcDelete(table, filters, { delai } = {}) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  for (const [k, v] of Object.entries(filters)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), { method: 'DELETE', headers: serviceHeaders(), ...avecDelai(delai) });
  if (!r.ok) await pgError(r, `delete ${table}`);
}

/** COUNT exact sans rapatrier les lignes. */
export async function svcCount(table, filters, { delai } = {}) {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${table}`);
  url.searchParams.set('select', 'id');
  for (const [k, v] of Object.entries(filters)) url.searchParams.set(k, v);
  const r = await fetch(url.toString(), {
    headers: serviceHeaders({ Prefer: 'count=exact', Range: '0-0' }),
    ...avecDelai(delai),
  });
  if (!r.ok) await pgError(r, `count ${table}`);
  return parseInt((r.headers.get('content-range') || '0/0').split('/')[1] || '0', 10);
}

/** Appel RPC PostgREST (fonctions SQL). */
export async function svcRpc(fn, args) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: serviceHeaders(),
    body: corpsJson(args),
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

/** `remplacer: false` refuse d'écrire par-dessus un fichier qui existe déjà. */
export async function storageUpload(bucket, path, bytes, contentType, { delai, remplacer = true } = {}) {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: { ...serviceHeaders(), 'Content-Type': contentType, 'x-upsert': String(remplacer) },
    body: bytes,
    ...avecDelai(delai),
  });
  if (!r.ok) await pgError(r, `storage upload ${bucket}/${path}`);
}

export async function storageDownload(bucket, path, { delai } = {}) {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`, {
    headers: serviceHeaders(),
    ...avecDelai(delai),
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
