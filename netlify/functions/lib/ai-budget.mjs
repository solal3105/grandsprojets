/**
 * Dépenses d'IA tenues en base : chaque appel réserve son coût maximal avant
 * de partir, puis règle son coût réel (fonctions reserve_diagnostic_ai et
 * settle_diagnostic_ai, clé de service ; elles portent le nom du premier
 * outil qui s'en est servi). La rédaction assistée s'en sert
 * (lib/redaction-budget.mjs) avec son enveloppe et son tarif.
 *
 * Les tarifs sont en millionièmes de dollar par jeton :
 * { input, cached, output }.
 */
import { SUPABASE_URL } from './http.mjs';

/** Ce qu'un appel a coûté d'après le décompte du service ; null s'il ne l'a pas rendu. */
export function usageCost(usage, price) {
  if (!usage || !Number.isInteger(usage.input_tokens) || !Number.isInteger(usage.output_tokens) || usage.input_tokens < 0 || usage.output_tokens < 0) return null;
  const cached = Math.max(0, Math.min(usage.input_tokens, usage.input_tokens_details?.cached_tokens || 0));
  return Math.ceil((usage.input_tokens - cached) * price.input + cached * price.cached + usage.output_tokens * price.output);
}

/** Ce qu'un appel peut coûter au plus : une petite marge sur le comptage, aucune remise de cache présumée. */
export function reservedCost(tokens, maximum, price) {
  return Math.ceil((tokens + 64) * price.input + maximum * price.output);
}

/** Le magasin qui réserve et règle en base. Sans clé de service, aucun appel ne part. */
export function createBudgetStore() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw Object.assign(new Error('Le suivi des dépenses d\'IA doit être configuré avant tout appel. Contactez l\'administrateur.'), { code: 'configuration', retryable: false });
  const rpc = async (name, body) => {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    if (!response.ok) throw Object.assign(new Error('Le suivi des dépenses d\'IA est indisponible. Réessayez plus tard.'), { code: 'accounting', retryable: false });
    return response.json();
  };
  return { reserve: (body) => rpc('reserve_diagnostic_ai', body), settle: (body) => rpc('settle_diagnostic_ai', body) };
}
