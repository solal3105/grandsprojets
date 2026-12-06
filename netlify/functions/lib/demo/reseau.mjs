/* ============================================================================
   LE RÉSEAU DU GÉNÉRATEUR DE DÉMO

   Toute lecture sortante passe par ici : délai borné, garde contre les
   adresses du réseau interne, corps de réponse borné en temps et en octets.
   ============================================================================ */

import { hostOf } from './texte.mjs';

export const FETCH_TIMEOUT_MS = 8000;
export const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; OpenProjetsDemo/1.0; +https://openprojets.com/demo/)' };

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

export async function fetchWithTimeout(url, opts = {}, ms = FETCH_TIMEOUT_MS) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

// Garde anti-SSRF : jamais de fetch sortant vers du privé/loopback. IPv4 en
// formes alternatives (décimal/hex/octal) déjà normalisées par new URL(). IPv6
// couvert : loopback ::1, unspecified ::, IPv4-mapped ::ffff:, ULA fc00::/7,
// link-local fe80::/10
// Le point final est autorise en DNS : `localhost.` resout comme `localhost`,
// et `intranet.local.` comme `intranet.local`. Sans le `\.?` chaque motif
// d'hote se contournait en ajoutant un point.
const PRIVATE_HOST_RE = /^(localhost\.?$|.*\.local\.?$|.*\.internal\.?$|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|0\.|\[?::1|\[?::$|\[?::ffff:|\[?f[cd][0-9a-f]{2}:|\[?fe[89ab][0-9a-f]:)/i;
export function isSafePublicUrl(u) {
  try {
    const p = new URL(u);
    return /^https?:$/.test(p.protocol) && !PRIVATE_HOST_RE.test(p.hostname);
  } catch { return false; }
}

/* Lecture d'un flux, bornee en TEMPS et en octets.

   Sortie en fonction a part pour deux raisons. D'abord parce que c'est ici que
   se jouait le blocage : `AbortController.abort()` NE DEBLOQUE PAS un
   `reader.read()` deja en attente quand le serveur repond en gzip sans
   content-length et ne termine jamais proprement son flux. La promesse de
   read() reste pendante POUR TOUJOURS, ni le catch ni le finally de l'appelant
   ne s'executent, et l'invocation entiere se fige. Mesure sur
   www.ploudalmezeau.fr (Node 20) : en-tetes a 201 ms, abort a 8 s, puis plus
   rien. La course ci-dessous est la seule borne reellement effective.

   Ensuite parce que `fetchCapped` refuse par construction toute adresse locale
   (garde anti-SSRF) : le cas ne serait pas atteignable depuis un test sans
   affaiblir cette garde. Ici, un lecteur de flux se fabrique a la main.

   Ce qui a deja ete lu est CONSERVE, comme au plafond d'octets : une page
   tronquee reste exploitable, une invocation figee ne l'est pas. */
export async function lireFluxBorne(reader, finLecture, maxBytes) {
  const chunks = [];
  let total = 0;
  let tronque = false;
  while (true) {
    const lu = await Promise.race([
      reader.read(),
      sleep(Math.max(0, finLecture - Date.now())).then(() => null),
    ]);
    if (!lu) {
      tronque = true;
      try { await reader.cancel(); } catch { /* flux déjà clos */ }
      break;
    }
    if (lu.done) break;
    chunks.push(lu.value);
    total += lu.value.byteLength;
    if (total >= maxBytes) { try { await reader.cancel(); } catch { /* flux déjà clos */ } break; }
  }
  return { chunks, total, tronque };
}

/* Corps JSON, borné lui aussi.

   `fetchWithTimeout` annule son minuteur DES QUE LES EN-TETES ARRIVENT : passé
   ce point, `r.json()` lit le corps sans aucune borne. Un serveur qui répond
   puis fige son flux gèle donc l'invocation entière, exactement comme le gzip
   jamais terminé de fetchCapped, mais sans même le garde-fou de l'abort.
   Toute lecture de corps du fichier passe par ici. */
export async function lireJson(r, ms = FETCH_TIMEOUT_MS, maxBytes = 8000000) {
  if (!r?.body) return r.json();
  const { chunks, total, tronque } = await lireFluxBorne(r.body.getReader(), Date.now() + ms, maxBytes);
  if (tronque) throw new Error(`corps JSON interrompu apres ${ms} ms (${total} o lus)`);
  const buf = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) { buf.set(c, offset); offset += c.byteLength; }
  return JSON.parse(new TextDecoder().decode(buf));
}

// Fetch borné en temps ET en octets pendant toute la lecture du corps
// (fetchWithTimeout ne couvre que les en-têtes : un serveur lent ou une
// réponse géante pouvait bloquer la fonction ou saturer la mémoire)
export async function fetchCapped(url, opts = {}, ms = FETCH_TIMEOUT_MS, maxBytes = 500000, asBuffer = false) {
  if (!isSafePublicUrl(url)) return null;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  const finLecture = Date.now() + ms;
  try {
    const r = await fetch(url, { ...opts, signal: ctrl.signal });
    // Revalide l'hôte final : une redirection a pu mener vers du privé
    if (!r.ok || !r.body || !isSafePublicUrl(r.url)) return null;
    const { chunks, total, tronque } = await lireFluxBorne(r.body.getReader(), finLecture, maxBytes);
    if (tronque) console.warn(`[demo-generate] lecture interrompue apres ${ms} ms sur ${hostOf(url)} (${total} o lus)`);
    const buf = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) { buf.set(c, offset); offset += c.byteLength; }
    const capped = buf.buffer.slice(0, Math.min(total, maxBytes));
    return {
      url: r.url,
      headers: r.headers,
      data: asBuffer ? capped : new TextDecoder('utf-8', { fatal: false }).decode(capped),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
