/* ============================================================================
   LES APPELS AU MODÈLE DU GÉNÉRATEUR DE DÉMO

   Les modèles retenus pour chaque type de tâche, l'appel à l'API Responses
   (reprises, échéance de l'invocation, corps tronqués), la réponse
   structurée et le décompte des jetons d'une génération.
   ============================================================================ */

import { OPENAI_KEY, OPENAI_RESPONSES_URL } from '../ai-common.mjs';
import { fetchWithTimeout, sleep } from './reseau.mjs';

// La demo a sa propre cle pour que son budget reste separe de celui du reste.
// A defaut, elle suit la cle commune, lue comme la lit la redaction assistee
// (ai-common.mjs : toujours OpenAI en direct, jamais le jeton de `netlify dev`).
const DEMO_OPENAI_KEY = process.env.DEMO_OPENAI_KEY || OPENAI_KEY;
/* Le modèle de toutes les étapes, sauf le placement des projets et la
   rédaction des fiches, qui gardent chacun le leur. Choisi à l'aveugle le
   28/12/2026, avant le retrait de gpt-4o et de gpt-4.1 (14/01/2027) : les mêmes
   appels réels de Noyal-Châtillon-sur-Seiche et de Saint-Genis-Laval rejoués
   sur chaque candidat, réponses notées de 0 à 2. gpt-6-luna à raisonnement bas
   égale ou dépasse les modèles retirés, à un ou deux cas près (lecture 1,88
   contre 1,68, images 1,90 contre 1,91, recherche web 1,56 contre 0,62) et
   divise par trois le prix de l'analyse. gpt-6.1-terra ne fait pas nettement
   mieux et coûte dix fois plus par jeton. */
export const DEMO_MODEL = process.env.DEMO_MODEL || 'gpt-6-luna';

/* ─── IA : API Responses (retry réseau, appel structuré + variante streamée) ─── */

// POST vers l'API Responses, avec retry sur erreur réseau ("fetch failed") et
// backoff croissant : survit aux coupures de socket transitoires (bursts)
/* Attente conseillee par le serveur. OpenAI renvoie soit `retry-after` en
   secondes, soit `retry-after-ms` en millisecondes ; on plafonne pour ne pas
   immobiliser une invocation deja bornee en duree. */
function attenteConseillee(headers) {
  const ms = Number(headers.get('retry-after-ms'));
  if (Number.isFinite(ms) && ms > 0) return Math.min(ms, 20000);
  const s = Number(headers.get('retry-after'));
  if (Number.isFinite(s) && s > 0) return Math.min(s * 1000, 20000);
  return null;
}

/* Un appel qui n'a plus le temps de finir avant l'échéance de son étape.
   Ce n'est pas une panne de l'IA : l'étape n'est pas enregistrée et repart,
   entière, au début d'une invocation suivante. Un appelant qui sait se passer
   d'une réponse (le rapprochement garde alors chaque description, la
   sélection garde chaque opération) ne doit pas le faire pour cette raison-là,
   sinon une étape coupée dégraderait la carte au lieu d'être refaite. */
export class EcheanceAtteinte extends Error {
  constructor() {
    super("échéance de l'étape atteinte");
    this.echeanceAtteinte = true;
  }
}

/* `echeance` : heure à laquelle l'appel doit avoir rendu sa réponse, essais
   compris. Chaque essai n'a que le temps qui reste, et aucun ne part ni
   n'attend au-delà. */
export async function postOpenAI(body, timeoutMs = 120000, tries = 5, echeance = Infinity) {
  let lastErr;
  let derniereReponse = null;
  const reste = () => echeance - Date.now();
  const attendre = async (ms) => {
    if (ms >= reste()) throw new EcheanceAtteinte();
    await sleep(ms);
  };
  for (let i = 0; i < tries; i++) {
    if (reste() <= 0) throw new EcheanceAtteinte();
    try {
      const r = await fetchWithTimeout(OPENAI_RESPONSES_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${DEMO_OPENAI_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }, Math.min(timeoutMs, reste()));
      /* Cadence depassee (429) ou panne passagere (5xx) : la reponse ARRIVE,
         donc l'ancien code la rendait telle quelle et l'appelant levait
         aussitot. Une lecture de page etait alors definitivement perdue, jamais
         retentee, et la commune sortait appauvrie sans qu'aucune erreur ne le
         signale : seul le nombre de fiches trahissait le trou. Mesure du
         04/09/2026 sur un lot de generations simultanees : a quatre communes de
         front, 118 pages de mairie et 47 articles perdus de cette facon, contre
         zero a trois. Les coupures reseau, elles, etaient deja retentees plus
         bas : c'est la meme reprise, etendue aux refus qui repondent. */
      if (r.status === 429 || r.status >= 500) {
        derniereReponse = r;
        // Corps consomme pour liberer la connexion ; l'appelant ne lit que le statut
        try { await r.arrayBuffer(); } catch { /* corps deja clos */ }
        if (i === tries - 1) break;
        const attente = attenteConseillee(r.headers) ?? Math.min(1000 * 2 ** i, 8000);
        console.warn(`[demo-generate] OpenAI ${r.status}, nouvelle tentative ${i + 1}/${tries} dans ${Math.round(attente / 1000)} s`);
        await attendre(attente + Math.floor(Math.random() * 400));
        continue;
      }
      return r;
    } catch (e) {
      if (e instanceof EcheanceAtteinte || reste() <= 0) throw new EcheanceAtteinte();
      lastErr = e;
      // e.cause.code precise la nature (ECONNRESET socket, ENOTFOUND dns...)
      console.warn(`[demo-generate] OpenAI fetch échec (${e?.message}${e?.cause?.code ? '/' + e.cause.code : ''}), retry ${i + 1}/${tries}`);
      // Backoff exponentiel plafonne : sur UND_ERR_CONNECT_TIMEOUT en rafale
      // (plusieurs appels concurrents), un recul de 500 ms retombait dans la
      // meme fenetre de congestion et les 3 tentatives partaient ensemble.
      await attendre(Math.min(1000 * 2 ** i, 8000) + Math.floor(Math.random() * 400));
    }
  }
  // Toutes les tentatives epuisees sur un refus qui repond : on rend la derniere
  // reponse, l'appelant produit alors le meme message d'erreur qu'avant
  if (derniereReponse) return derniereReponse;
  throw lastErr;
}

// Coût IA : chaque appel logge ses tokens sous le nom de son schéma. Les 6
// phases étant des invocations distinctes, le total d'une génération se
// reconstitue en additionnant ces lignes dans les logs serveur.
// Cumul par invocation. Chaque phase etant une invocation distincte, le total
// d'une generation se reconstitue en additionnant les cumuls remontes dans
// stats, ce qui evite d'avoir a eplucher les logs pour chiffrer le cout.
export const _tokens = { input: 0, output: 0, appels: 0 };

/* Remise a zero en tete de chaque invocation.
   Ce compteur est de portee MODULE : sur un conteneur de fonction reutilise
   (cas courant en rafale), il cumulait depuis le demarrage du conteneur, et
   cumulerTokens reinjectait a chaque phase le total deja compte par les
   precedentes. Le seul instrument de mesure du cout annoncait deux a quatre
   fois la depense reelle. */
export function resetTokens() {
  _tokens.input = 0; _tokens.output = 0; _tokens.appels = 0;
}

export function logUsage(label, usage, model = '') {
  if (!usage) return;
  const i = usage.input_tokens ?? 0;
  const o = usage.output_tokens ?? 0;
  _tokens.input += i; _tokens.output += o; _tokens.appels += 1;
  // Le modèle et les jetons servis par le cache font le prix réel de l'appel
  console.log(`[demo-tokens] ${label} input=${i} cached=${usage.input_tokens_details?.cached_tokens ?? 0} output=${o} total=${i + o}${model ? ` model=${model}` : ''}`);
}

/* L'etat tel qu'on l'enregistre en cours d'invocation : avec la consommation
   deja faite, sans l'ajouter a l'etat lui-meme (cumulerTokens le fera une
   seule fois, en fin d'invocation). */
export function avecLesTokensEnCours(state) {
  const stats = state.stats || {};
  return {
    ...state,
    stats: {
      ...stats,
      tokens_in: (stats.tokens_in || 0) + _tokens.input,
      tokens_out: (stats.tokens_out || 0) + _tokens.output,
      appels_ia: (stats.appels_ia || 0) + _tokens.appels,
    },
  };
}

// Ajoute la consommation de CETTE invocation au cumul deja porte par l'etat
export function cumulerTokens(state) {
  if (!state) return state;
  state.stats = state.stats || {};
  state.stats.tokens_in = (state.stats.tokens_in || 0) + _tokens.input;
  state.stats.tokens_out = (state.stats.tokens_out || 0) + _tokens.output;
  state.stats.appels_ia = (state.stats.appels_ia || 0) + _tokens.appels;
  return state;
}

// Texte de sortie d'une réponse (deux emplacements possibles selon le format)
function outputTextOf(data) {
  return data.output_text
    || data.output?.flatMap((o) => o.content || []).find((c) => c.type === 'output_text')?.text
    || '';
}

// Watchdog d'inactivité : annule le flux si aucun chunk n'arrive dans idleMs
// (fetchWithTimeout ne borne que les en-têtes ; un corps figé pendrait l'invocation)
function idleCanceller(reader, idleMs = 30000) {
  let t;
  return {
    arm: () => { clearTimeout(t); t = setTimeout(() => { try { reader.cancel(); } catch { /* déjà clos */ } }, idleMs); },
    clear: () => clearTimeout(t),
  };
}

// Lit tout le corps en texte, borné par un watchdog d'inactivité
export async function readBody(r, idleMs = 30000) {
  if (!r.body) return r.text();
  const reader = r.body.getReader();
  const dec = new TextDecoder();
  const wd = idleCanceller(reader, idleMs);
  let out = '';
  try {
    wd.arm();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      wd.arm();
      out += dec.decode(value, { stream: true });
    }
  } finally { wd.clear(); }
  return out;
}

/* Réponse coupée au plafond de sortie.
   Distinguée d'une panne réseau, parce que le remède est l'inverse : rejouer à
   l'identique retombe sur la même coupure et fait payer DEUX FOIS le plus gros
   appel de la génération. Il faut relancer avec plus de place. Le cas devient
   réel maintenant que le nombre de projets n'est plus plafonné. */
class ReponseTronquee extends Error {
  constructor(schemaName) {
    super(`Réponse IA tronquée (${schemaName})`);
    this.tronquee = true;
  }
}

// Appel structuré non streamé : renvoie l'objet JSON validé (json_schema strict).
// Température basse par défaut : taches de fidélité (extraction, jugement)
/* Les modèles qui raisonnent (gpt-5 et suivants, série o) refusent le réglage
   de température : il ne leur est pas envoyé, quel que soit l'appelant. */
export const modeleQuiRaisonne = (model) => /^(gpt-[5-9]|o\d)/.test(String(model));

/* Leur effort est toujours écrit. Laissé au réglage d'usine, il est plus long
   et plus cher ; coupé, gpt-6-luna se trompe de logo et part en dizaines de
   recherches web. */
export const effortDe = (model) => (modeleQuiRaisonne(model) ? { reasoning: { effort: 'low' } } : {});
/* Le raisonnement se compte dans le plafond de sortie : il a sa propre place en
   plus de celle de la réponse, sinon il la coupe (80 jetons pour un logo, quand
   il en prend jusqu'à 850). */
const PLACE_DU_RAISONNEMENT = 4000;
export const plafondDeSortie = (model, reponse) => reponse + (modeleQuiRaisonne(model) ? PLACE_DU_RAISONNEMENT : 0);

export async function openAIStructured(input, schemaName, schema, maxTokens, timeoutMs = 120000, temperature = 0.2, model = DEMO_MODEL, tries = 5, echeance = Infinity) {
  const r = await postOpenAI({
    model,
    input,
    text: { format: { type: 'json_schema', name: schemaName, schema, strict: true } },
    max_output_tokens: plafondDeSortie(model, maxTokens),
    ...(modeleQuiRaisonne(model) ? {} : { temperature }),
    ...effortDe(model),
  }, timeoutMs, tries, echeance);
  if (!r.ok) {
    // Le corps de la reponse dit POURQUOI (image illisible, format refuse) :
    // sans lui, un refus de la vision ressemblait a une panne.
    const detail = await readBody(r).catch(() => '');
    throw new Error(`IA indisponible (${r.status}) ${String(detail).slice(0, 300)}`);
  }
  const data = JSON.parse(await readBody(r));
  logUsage(schemaName, data.usage, data.model);
  if (data.status === 'incomplete' && data.incomplete_details?.reason === 'max_output_tokens') {
    throw new ReponseTronquee(schemaName);
  }
  const text = outputTextOf(data);
  if (!text) throw new Error('Réponse IA vide');
  return JSON.parse(text);
}
