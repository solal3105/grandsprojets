// @ts-check
import { test, expect } from '@playwright/test';
import { ETAPES, creerFabrique, estCodeCommune, etatDeLaPreparation, fabriqueConfiguree, preparationDemandee, titreDe } from '../netlify/functions/lib/fabrique-territoire.mjs';

/**
 * 0.113 - Diagnostic terrain : la préparation des données d'un territoire nouveau
 *
 * Un super administrateur lance, depuis la page d'un espace qu'aucun
 * territoire ne couvre, la tâche GitHub « Ajouter un territoire » du dépôt du
 * moteur ; le relais la retrouve par le code de la commune dans son titre et
 * en traduit l'état pour la page (lib/fabrique-territoire.mjs). Essayé ici en
 * Node, GitHub simulé.
 */

const run = (champs = {}) => ({
  id: 7, display_title: titreDe('25056'), status: 'in_progress', conclusion: null, created_at: '2026-12-07T21:00:00Z', run_started_at: '2026-12-07T21:00:05Z',
  updated_at: '2026-12-07T21:09:00Z', html_url: 'https://github.com/solal3105/diagnostic-assistant/actions/runs/7', ...champs,
});
const pas = (...etats) => [{ steps: [{ name: 'Set up job', status: 'completed', conclusion: 'success' }, ...ETAPES.map((e, i) => ({ name: e.tache, ...etats[i] }))] }];
const fait = { status: 'completed', conclusion: 'success' }, encours = { status: 'in_progress', conclusion: null }, attend = { status: 'pending', conclusion: null };

test.describe('0.113 - Préparation d\'un territoire nouveau', () => {
  test('0.113.1 - Une exécution qui tourne : chaque étape de la page suit l\'étape de la tâche qui la fait', () => {
    const p = etatDeLaPreparation(run(), pas(fait, encours, attend));
    expect(p.etat).toBe('en_cours');
    expect(p.etapes).toEqual([{ cle: 'declarer', etat: 'fait' }, { cle: 'fabriquer', etat: 'en_cours' }, { cle: 'publier', etat: 'a_venir' }]);
    expect(p.debut).toBe('2026-12-07T21:00:05Z');
    expect(p.fin).toBeNull();
    expect(p.journal).toMatch(/actions\/runs\/7$/);
  });

  test('0.113.2 - Une exécution en file d\'attente, puis terminée : la mise en ligne sautée (territoire déjà déclaré) compte comme faite', () => {
    expect(etatDeLaPreparation(run({ status: 'queued' }), []).etat).toBe('attente');
    const p = etatDeLaPreparation(run({ status: 'completed', conclusion: 'success' }), pas(fait, fait, { status: 'completed', conclusion: 'skipped' }));
    expect(p.etat).toBe('termine');
    expect(p.etapes.every((e) => e.etat === 'fait')).toBe(true);
    expect(p.fin).toBe('2026-12-07T21:09:00Z');
  });

  test('0.113.3 - Un échec se dit sur l\'étape arrêtée, ou sur la première non faite quand la tâche s\'arrête avant ses étapes', () => {
    expect(etatDeLaPreparation(run({ status: 'completed', conclusion: 'failure' }), pas(fait, { status: 'completed', conclusion: 'failure' }, { status: 'completed', conclusion: 'skipped' })).etapes)
      .toEqual([{ cle: 'declarer', etat: 'fait' }, { cle: 'fabriquer', etat: 'echec' }, { cle: 'publier', etat: 'fait' }]);
    const annulee = etatDeLaPreparation(run({ status: 'completed', conclusion: 'cancelled' }), []);
    expect(annulee.etat).toBe('echec');
    expect(annulee.etapes[0]).toEqual({ cle: 'declarer', etat: 'echec' });
  });

  test('0.113.4 - La préparation qui vient d\'être demandée attend, toutes ses étapes à venir', () => {
    const p = preparationDemandee(new Date('2026-12-07T21:00:00Z'));
    expect(p).toEqual({ etat: 'attente', debut: '2026-12-07T21:00:00.000Z', fin: null, etapes: ETAPES.map(({ cle }) => ({ cle, etat: 'a_venir' })), journal: null });
  });

  test('0.113.5 - Le client de la tâche : retrouve l\'exécution de la commune par son titre, et lance la tâche sur main', async () => {
    const appels = [];
    const fetcher = async (url, init = {}) => {
      appels.push({ url, methode: init.method || 'GET', corps: init.body ? JSON.parse(init.body) : null, jeton: init.headers?.Authorization });
      if (url.includes('/dispatches')) return new Response(null, { status: 204 });
      if (url.includes('/runs?')) return Response.json({ workflow_runs: [run({ id: 9, display_title: titreDe('69123') }), run()] });
      if (url.endsWith('/runs/7/jobs')) return Response.json({ jobs: pas(fait, encours, attend) });
      return new Response('{}', { status: 404 });
    };
    const fabrique = creerFabrique({ token: 'jeton-essai', fetcher });
    const p = await fabrique.derniere('25056');
    expect(p?.etat).toBe('en_cours');
    expect(appels[0].url).toBe('https://api.github.com/repos/solal3105/diagnostic-assistant/actions/workflows/ajouter-territoire.yml/runs?event=workflow_dispatch&per_page=50');
    expect(appels[0].jeton).toBe('Bearer jeton-essai');
    expect(await fabrique.derniere('01001')).toBeNull();

    await fabrique.lancer('25056');
    expect(appels.at(-1)).toMatchObject({ methode: 'POST', corps: { ref: 'main', inputs: { commune: '25056' } } });
    expect(appels.at(-1).url).toMatch(/\/actions\/workflows\/ajouter-territoire\.yml\/dispatches$/);
    // Un code qui n'est pas celui d'une commune ne part pas
    await expect(fabrique.lancer('25056; rm')).rejects.toMatchObject({ statut: 400 });
    expect(appels.filter((a) => a.methode === 'POST')).toHaveLength(1);
  });

  test('0.113.6 - Une réponse de GitHub en erreur lève avec son statut ; sans jeton, la fabrique n\'est pas branchée', async () => {
    const fabrique = creerFabrique({ token: 'x', fetcher: async () => new Response('{}', { status: 401 }) });
    await expect(fabrique.derniere('25056')).rejects.toMatchObject({ statut: 401 });
    expect(fabriqueConfiguree({})).toBe(false);
    expect(fabriqueConfiguree({ FABRIQUE_GITHUB_TOKEN: 'x' })).toBe(true);
    expect(['25056', '2A004', '97411'].every(estCodeCommune)).toBe(true);
    expect(['2505', 'abcde', '25056 '].some(estCodeCommune)).toBe(false);
  });
});
