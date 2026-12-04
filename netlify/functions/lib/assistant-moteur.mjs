/**
 * netlify/functions/lib/assistant-moteur.mjs
 *
 * Le moteur de l'assistant du Diagnostic terrain vu du relais : un site à part
 * (ASSISTANT_URL), qui reconnaît l'administration à une clé partagée
 * (CLE_ADMINISTRATION, la même des deux côtés, jamais envoyée au navigateur).
 * Une question y est calculée en arrière-plan, puis ses événements se lisent
 * par morceaux.
 */

const base = () => (process.env.ASSISTANT_URL || '').replace(/\/$/, '');
export const cleAdministration = () => process.env.CLE_ADMINISTRATION || '';
/** L'attente d'une lecture qui peut réveiller le moteur, sous la limite d'une fonction Netlify (26 s). */
const REVEIL = 20000
export const moteurConfigure = () => Boolean(base() && cleAdministration().length >= 32);

/**
 * @param {typeof fetch} [fetcher] - un faux fetch dans les essais
 */
export function creerMoteur(fetcher = fetch) {
  const appel = async (chemin, { method = 'GET', body, cle = true, timeout = 9000 } = {}) => {
    const res = await fetcher(`${base()}${chemin}`, {
      method,
      headers: { ...(cle ? { 'x-cle-administration': cleAdministration() } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeout),
    });
    if (!res.ok && res.status !== 202) throw Object.assign(new Error(`moteur ${chemin.split('?')[0]} : HTTP ${res.status}`), { status: res.status });
    return res;
  };
  const json = async (chemin, options) => (await appel(chemin, options)).json();
  return {
    // Un moteur endormi met plus de neuf secondes à rendre son premier territoire : ces deux lectures l'attendent.
    territoires: () => json('/api/administration/territoires', { timeout: REVEIL }),
    territoire: (t) => json(`/api/administration/territoire?ville=${encodeURIComponent(t)}`, { timeout: REVEIL }),
    /** Aperçu de la carte d'accueil, avec celui des couches de l'espace (`espace` : son code, `cles` : ses couches) calculé au préchauffage. */
    apercu: (t, { espace, cles = [] } = {}) => json(`/api/administration/apercu?ville=${encodeURIComponent(t)}`, { method: 'POST', body: { espace, cles } }),
    contour: (t) => json(`/api/contour?territoire=${encodeURIComponent(t)}`, { cle: false }),
    /** Lance un calcul en arrière-plan (question, carte, chiffres d'une zone, préchauffage) : le moteur répond 202. */
    lancer: (body) => appel('/.netlify/functions/ask-background', { method: 'POST', body }),
    /** Événements d'un calcul à partir du morceau `depuis` : { events, done, next }. */
    evenements: (job, depuis = 0) => json(`/api/events?job=${encodeURIComponent(job)}&from=${depuis}`, { cle: false }),
    /** Tous les événements d'un calcul (le moteur rend d'un coup tous les morceaux demandés). */
    tous: async (job) => (await json(`/api/events?job=${encodeURIComponent(job)}&from=0`, { cle: false })).events || [],
    arreter: (job) => appel(`/api/stop?job=${encodeURIComponent(job)}`, { method: 'POST', cle: false }),
  };
}
