/**
 * netlify/functions/lib/http.mjs
 *
 * Aides HTTP communes aux fonctions Netlify : CORS restreint aux origines du
 * site, réponses JSON d'erreur, préflight, et vérification du JWT Supabase.
 * Extraites de ai-common.mjs quand le module Participer en a eu besoin à son
 * tour - ai-common les ré-exporte pour ses propres consommateurs.
 */

import { SUPABASE_URL as URL_PUBLIQUE, SUPABASE_ANON_KEY as CLE_PUBLIQUE } from '../../lib/supabase-public.mjs';

export const SUPABASE_URL = process.env.SUPABASE_URL || URL_PUBLIQUE;
export const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || CLE_PUBLIQUE;

/** Le code d'un espace : la règle de la carte et de l'administration, écrite une fois. */
export { isValidCityCode } from '../../../admin-src/src/lib/securite.js';

const ALLOWED_ORIGINS = [
  'https://openprojets.com',
  'http://localhost:3001',
  'http://localhost:8888',
];

/**
 * En-têtes CORS restreints aux origines du site.
 * @param {Request} req
 * @param {string} [methods] - méthodes annoncées au préflight
 */
export function getCorsHeaders(req, methods = 'POST, OPTIONS') {
  const origin = req.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': methods,
  };
}

/* Les formulaires publics du site (démo, estimation, adresse courte) : appelés
   par nos seules pages, jamais mis en cache. */
export const FORMULAIRE_CORS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': 'https://openprojets.com',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};

export function jsonResp(status, body, headers) {
  return new Response(JSON.stringify(body), { status, headers });
}

export function errResp(status, error, corsHeaders) {
  return jsonResp(status, { error }, { ...corsHeaders, 'Content-Type': 'application/json' });
}

/** Empreinte SHA-256 en hexadécimal d'un texte ou d'un bloc d'octets. */
export async function sha256Hex(entree) {
  const octets = typeof entree === 'string' ? new TextEncoder().encode(entree) : entree;
  const buf = await crypto.subtle.digest('SHA-256', octets);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Reponse au preflight CORS.
 * Le corps DOIT etre null : un statut 204 avec un corps, meme vide, fait lever
 * un TypeError au constructeur Response, et le preflight repond alors 500.
 */
export function preflightResp(corsHeaders) {
  return new Response(null, { status: 204, headers: corsHeaders });
}

/**
 * Vérifie le JWT Supabase de la requête.
 * @param {Request} req
 * @returns {Promise<{id: string, email: string|null, token: string}|null>} l'utilisateur, ou null
 */
export async function getAuthedUser(req) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { 'Authorization': `Bearer ${token}`, 'apikey': SUPABASE_ANON_KEY },
    });
    if (!res.ok) return null;
    const user = await res.json();
    return user?.id ? { id: user.id, email: user.email || null, token } : null;
  } catch { return null; }
}

/**
 * Charge le profil applicatif (table profiles) de l'utilisateur, sous RLS.
 * @returns {Promise<{role: string, villes: string[]}|null>}
 */
export async function getProfile(user) {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role,ville`,
      { headers: { 'Authorization': `Bearer ${user.token}`, 'apikey': SUPABASE_ANON_KEY } }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    const profile = Array.isArray(rows) ? rows[0] : null;
    if (!profile) return null;
    return { role: profile.role, villes: Array.isArray(profile.ville) ? profile.ville : [] };
  } catch { return null; }
}

const adminOf = (profile, ville) =>
  profile?.role === 'admin' && (profile.villes.includes('global') || profile.villes.includes(ville));

/**
 * L'utilisateur est-il admin de cette ville (ou admin global) ?
 * Lecture de son propre profil sous RLS.
 */
export async function isAdminForVille(user, ville) {
  return adminOf(await getProfile(user), ville);
}

/** L'utilisateur est-il super administrateur d'Open Projets (administrateur de « global ») ? */
export async function isGlobalAdmin(user) {
  const profile = await getProfile(user);
  return profile?.role === 'admin' && profile.villes.includes('global');
}

/**
 * L'utilisateur fait-il partie de l'équipe de cette ville : un de ses
 * administrateurs, ou un contributeur invité dans cette ville ?
 * Un compte sans ville n'est de l'équipe d'aucune.
 */
export async function isMemberOfVille(user, ville) {
  const profile = await getProfile(user);
  return adminOf(profile, ville) || (profile?.role === 'invited' && profile.villes.includes(ville));
}
