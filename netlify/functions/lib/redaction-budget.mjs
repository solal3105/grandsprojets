/**
 * Budget de la rédaction assistée (ai-generate) : ce qu'un compte peut dépenser
 * par jour pour une ville.
 *
 * Le mécanisme est celui de lib/ai-budget.mjs (reserve_diagnostic_ai puis
 * settle_diagnostic_ai, clé de service) : chaque appel réserve son coût
 * maximal avant de partir, puis règle son coût réel. L'enveloppe est celle
 * d'un compte, pour une ville et un jour, et son identifiant se déduit de ces
 * trois valeurs : le navigateur ne la choisit pas. Elle a le plafond par
 * défaut d'une enveloppe (un dollar, `diagnostic_ai_runs.limit_micro`).
 *
 * Ce module ne fait aucun appel réseau.
 */
import { createHash } from 'node:crypto';
import { reservedCost, usageCost } from './ai-budget.mjs';

/* Choisi à l'aveugle le 28/12/2026 pour remplacer gpt-4o, retiré le 14/01/2027 :
   sur trois projets réels, ses articles vont au bout et se trompent moins. */
export const MODEL = 'gpt-6-luna';
export const REASONING = { effort: 'low' };

// Tarifs standards d'OpenAI relevés le 28/12/2026, en millionièmes de dollar :
// par jeton pour le modèle, par appel pour la recherche web (ce que
// le modèle lit sur le web compte dans ses jetons d'entrée).
const PRICE = { input: 0.1, cached: 0.01, output: 0.5 };
export const SEARCH_MICRO = 10000;

// Le modèle décide du nombre de recherches. La réserve en couvre quatre ; le
// règlement compte celles qui ont eu lieu.
const SEARCHES_RESERVED = 4;

// Le raisonnement compte dans la sortie : le plafond laisse sa place en plus du
// texte, sinon un article s'arrête au milieu d'une phrase.
export const MAX_OUTPUT_TOKENS = { description: 3300, article: 3800 };

const parisDay = (date) => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(date);

/**
 * L'enveloppe du jour d'un compte pour une ville. Le même trio rend toujours
 * le même identifiant, et il change à minuit, heure de Paris.
 * @returns {string} un identifiant au format uuid
 */
export function dailyEnvelope(userId, ville, date = new Date()) {
  const h = createHash('sha256').update(`redaction:${userId}:${ville}:${parisDay(date)}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/**
 * Ce qu'un appel peut coûter au plus : ses consignes comptées en octets (un
 * jeton pèse au moins un octet), sa sortie au plafond, ses recherches.
 */
export function reserveFor(target, prompts, webSearch) {
  const bytes = new TextEncoder().encode(prompts.join('\n')).length;
  return reservedCost(bytes, MAX_OUTPUT_TOKENS[target], PRICE) + (webSearch ? SEARCHES_RESERVED * SEARCH_MICRO : 0);
}

/**
 * Ce qu'un appel a coûté : les jetons que le service déclare, et ses recherches.
 * @returns {number|null} nul si le service n'a pas rendu son décompte
 */
export function costOf(usage, searches) {
  const tokens = usageCost(usage, PRICE);
  return tokens === null ? null : tokens + searches * SEARCH_MICRO;
}
