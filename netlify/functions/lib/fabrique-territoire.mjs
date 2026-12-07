/**
 * La préparation des données d'un territoire que l'assistant ne couvre pas encore, lancée par un super
 * administrateur depuis Diagnostic terrain. C'est une exécution de la tâche GitHub « Ajouter un territoire » du dépôt
 * du moteur (`.github/workflows/ajouter-territoire.yml` de diagnostic-assistant) : le territoire de la commune y est
 * déclaré, fabriqué, rangé dans la base, publié, puis mis en ligne. Le titre de chaque exécution porte le code INSEE
 * de la commune : c'est par lui que le relais retrouve celle d'un espace.
 *
 * Le relais la lance et la suit avec un jeton GitHub réservé à cela (`FABRIQUE_GITHUB_TOKEN` : droits Actions en
 * lecture et écriture sur le seul dépôt du moteur), jamais envoyé au navigateur. Sans lui, rien ne se lance et la
 * page garde son message d'avant (écrire à l'équipe).
 */

export const DEPOT = 'solal3105/diagnostic-assistant';
export const TACHE = 'ajouter-territoire.yml';
const API = 'https://api.github.com';

/** Le titre que la tâche donne à une exécution (son `run-name`). */
export const titreDe = (commune) => `Préparer la commune ${commune}`;
export const estCodeCommune = (code) => /^(\d{5}|2[AB]\d{3})$/.test(String(code || ''));

/**
 * Les étapes que montre la page, chacune rattachée à l'étape de la tâche qui la fait (son `name`). La mise en ligne
 * est sautée quand le territoire était déjà déclaré : elle compte alors comme faite.
 */
export const ETAPES = [
  { cle: 'declarer', tache: 'Déclarer le territoire' },
  { cle: 'fabriquer', tache: 'Fabriquer le territoire' },
  { cle: 'publier', tache: 'Mettre en ligne' },
];

const ATTENTE = new Set(['queued', 'waiting', 'pending', 'requested']);

/**
 * Ce que la page montre d'une exécution et de ses tâches (réponses de l'API de GitHub) :
 * { etat: attente | en_cours | termine | echec, debut, fin, etapes: [{ cle, etat: a_venir | en_cours | fait | echec }], journal }.
 */
export function etatDeLaPreparation(run, jobs = []) {
  const etat = run.status === 'completed' ? (run.conclusion === 'success' ? 'termine' : 'echec')
    : ATTENTE.has(run.status) ? 'attente' : 'en_cours';
  const pas = jobs.flatMap((j) => j.steps || []);
  const etapes = ETAPES.map(({ cle, tache }) => {
    const p = pas.find((s) => s.name === tache);
    if (!p || p.status === 'queued' || p.status === 'pending') return { cle, etat: etat === 'termine' ? 'fait' : 'a_venir' };
    if (p.status !== 'completed') return { cle, etat: 'en_cours' };
    return { cle, etat: p.conclusion === 'success' || p.conclusion === 'skipped' ? 'fait' : 'echec' };
  });
  // Une exécution arrêtée avant ses étapes (machine refusée, annulée) : l'échec se dit sur la première non faite.
  if (etat === 'echec' && !etapes.some((e) => e.etat === 'echec')) {
    const i = etapes.findIndex((e) => e.etat !== 'fait');
    if (i >= 0) etapes[i] = { ...etapes[i], etat: 'echec' };
  }
  return {
    etat,
    debut: run.run_started_at || run.created_at || null,
    fin: run.status === 'completed' ? run.updated_at || null : null,
    etapes,
    journal: run.html_url || null,
  };
}

/** La préparation qui vient d'être demandée, avant que GitHub ne liste son exécution. */
export const preparationDemandee = (maintenant = new Date()) => ({
  etat: 'attente', debut: maintenant.toISOString(), fin: null, etapes: ETAPES.map(({ cle }) => ({ cle, etat: 'a_venir' })), journal: null,
});

export const fabriqueConfiguree = (env = process.env) => Boolean(env.FABRIQUE_GITHUB_TOKEN);

/**
 * Le client de la tâche : `derniere(commune)` rend l'état de sa dernière exécution (null s'il n'y en a aucune),
 * `lancer(commune)` en demande une. Une réponse de GitHub en erreur lève, avec son statut.
 */
export function creerFabrique({ token = process.env.FABRIQUE_GITHUB_TOKEN, depot = DEPOT, fetcher = fetch } = {}) {
  async function github(chemin, init = {}) {
    const r = await fetcher(`${API}/repos/${depot}${chemin}`, {
      ...init,
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'openprojets-administration', ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw Object.assign(new Error(`GitHub a répondu ${r.status}.`), { statut: r.status });
    return r.status === 204 ? null : r.json();
  }

  return {
    async derniere(commune) {
      const { workflow_runs: runs = [] } = await github(`/actions/workflows/${TACHE}/runs?event=workflow_dispatch&per_page=50`);
      const run = runs.find((r) => r.display_title === titreDe(commune));
      if (!run) return null;
      const { jobs = [] } = run.status === 'queued' ? {} : await github(`/actions/runs/${run.id}/jobs`);
      return etatDeLaPreparation(run, jobs);
    },
    async lancer(commune) {
      if (!estCodeCommune(commune)) throw Object.assign(new Error('Code de commune invalide.'), { statut: 400 });
      await github(`/actions/workflows/${TACHE}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main', inputs: { commune } }) });
    },
  };
}
