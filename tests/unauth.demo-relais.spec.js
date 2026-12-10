// @ts-check
import { test, expect } from '@playwright/test';
import demoGenerate from '../netlify/functions/demo-generate.mjs';
import { reprendreLesGenerations } from '../netlify/functions/demo-reprise-scheduled.mjs';
import { LIMITE_INVOCATION_MS, verrouVivant } from '../netlify/functions/lib/demo-tranches.mjs';
import {
  ESSAIS_MAX, RELAIS_MAX, SILENCE_MS, adresseDuRelais, entierPositif, generationsSansPage, relaisSuivant, relayer,
} from '../netlify/functions/lib/demo/relais.mjs';

/**
 * 0.114 - Démo : une génération va au bout même quand la page se ferme.
 *
 * Saint-Denis, 10/12/2026 : 42 projets retenus, 24 situés, les illustrations
 * commencées, puis la page quittée au bout de trois minutes. C'était le
 * navigateur qui ouvrait chaque invocation suivante : plus de page, plus de
 * suite, et le run attendait une heure qu'une autre génération le déclare
 * « interrompu ». Un brouillon resté silencieux est désormais repris par la
 * tâche de chaque minute, et l'invocation relayée ouvre elle-même la suivante.
 *
 * La base est simulée au niveau HTTP (PostgREST), comme le relais : aucun
 * appel au réseau, à OpenAI ni à la vraie base.
 */

const ORIGINE = 'https://apercu.exemple';
const VILLE = 'essai-saint-denis-93066';
const RUN = '828dd7a5-ccce-41f9-a46b-d1e0aecfebcb';

/** Une base PostgREST et un déploiement simulés : tout ce que la fonction appelle. */
function simuler(instance) {
  const journal = { runs: [], instances: [], relais: [], lectures: [] };
  const fetchReel = globalThis.fetch;
  globalThis.fetch = async (entree, init = {}) => {
    const url = new URL(String(entree));
    const methode = init.method || 'GET';
    if (url.origin === ORIGINE) {
      journal.relais.push(url.pathname + url.search);
      return new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(': ping\n\n')); } }), {
        status: 200, headers: { 'Content-Type': 'text/event-stream' },
      });
    }
    const table = url.pathname.split('/rest/v1/')[1];
    const corps = init.body ? JSON.parse(String(init.body)) : null;
    if (table === 'demo_instances' && methode === 'GET') {
      journal.lectures.push(url.search);
      // La tâche de reprise ne lit que l'heure et le run du brouillon
      if (url.searchParams.get('select')?.includes('vu:')) {
        return Response.json([{ ville: instance.ville, status: instance.status, created_at: instance.created_at, vu: instance.payload._vuLe, run: instance.payload.run }]);
      }
      return Response.json(instance ? [structuredClone(instance)] : []);
    }
    if (table === 'demo_instances' && methode === 'PATCH') {
      journal.instances.push(corps);
      Object.assign(instance, corps);
      return new Response(null, { status: 204 });
    }
    if (table === 'demo_runs' && methode === 'PATCH') {
      journal.runs.push(corps);
      return new Response(null, { status: 204 });
    }
    if (table === 'demo_runs' && methode === 'GET') {
      return new Response('[]', { status: 200, headers: { 'content-range': '0-0/0' } });
    }
    throw new Error(`appel inattendu ${methode} ${url}`);
  };
  return { journal, retablir: () => { globalThis.fetch = fetchReel; } };
}

/** L'état d'un brouillon de Saint-Denis, localisation finie. */
function brouillon(status, vuIlYaMs = 0) {
  return {
    ville: VILLE,
    commune_nom: 'Saint-Denis',
    commune_insee: '93066',
    status,
    created_at: new Date(Date.now() - 180000).toISOString(),
    payload: { run: { id: RUN, startedAt: Date.now() - 180000 }, commune: { nom: 'Saint-Denis' }, _vuLe: Date.now() - vuIlYaMs },
  };
}

/** Appelle la fonction comme une page qui reste ouverte, et rend ses messages. */
async function invoquer(adresse) {
  const res = await demoGenerate(new Request(`${ORIGINE}${adresse}`), {});
  const texte = await res.text();
  return texte.split('\n\n').filter((b) => b.startsWith('data: ')).map((b) => JSON.parse(b.slice(6)));
}

test.describe('0.114 - Démo : la génération continue quand la page se ferme', () => {
  test.beforeAll(() => { process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle-de-service-simulee'; });
  test.afterAll(() => { delete process.env.SUPABASE_SERVICE_ROLE_KEY; });

  test('0.114.1 - La suite annoncée est relayée, une reprise passagère deux fois au plus', () => {
    const courant = { phase: 'media', ville: VILLE, relais: 0, essai: 0 };
    expect(relaisSuivant({ suite: { next: 'redact', ville: VILLE } }, courant))
      .toEqual({ phase: 'redact', ville: VILLE, relais: 1, essai: 0 });
    // Une tranche inachevée redemande la même phase : c'est une suite comme une autre
    expect(relaisSuivant({ suite: { next: 'media', ville: VILLE } }, { ...courant, essai: 2 }))
      .toEqual({ phase: 'media', ville: VILLE, relais: 1, essai: 0 });
    expect(relaisSuivant({ repriseDemandee: true }, courant)).toEqual({ phase: 'media', ville: VILLE, relais: 1, essai: 1 });
    expect(relaisSuivant({ repriseDemandee: true }, { ...courant, essai: ESSAIS_MAX })).toBeNull();
    expect(relaisSuivant({}, courant)).toBeNull();
    // Une boucle s'arrête d'elle-même
    expect(relaisSuivant({ suite: { next: 'redact', ville: VILLE } }, { ...courant, relais: RELAIS_MAX })).toBeNull();
  });

  test('0.114.2 - Le relais vise le même déploiement et raccroche dès que la suite a démarré', async () => {
    expect(adresseDuRelais(ORIGINE, { phase: 'redact', ville: VILLE, relais: 3, essai: 0 }))
      .toBe(`${ORIGINE}/api/demo-generate?phase=redact&ville=${VILLE}&relais=3`);
    let annule = false;
    const ok = await relayer('https://x/api', async () => new Response(new ReadableStream({ cancel() { annule = true; } })));
    expect(ok).toBe(true);
    expect(annule).toBe(true);
    expect(await relayer('https://x/api', async () => { throw new Error('réseau'); })).toBe(false);
    expect(entierPositif('4')).toBe(4);
    for (const v of [null, '', '-2', '1.5', 'abc']) expect(entierPositif(v)).toBe(0);
  });

  test('0.114.3 - Un verrou de phase est vivant le temps d\'une invocation, pas plus', () => {
    const maintenant = Date.now();
    expect(verrouVivant(brouillon('running-draft-media', 2000), maintenant)).toBe(true);
    expect(verrouVivant(brouillon('running-draft-media', LIMITE_INVOCATION_MS + 30000), maintenant)).toBe(false);
  });

  test('0.114.4 - Un brouillon silencieux n\'a plus de page : la reprise ouvre sa phase, un verrou vivant attend', () => {
    const maintenant = Date.now();
    const ligne = (status, silenceMs) => ({
      ville: `essai-${status}`, status, created_at: new Date(maintenant - silenceMs - 60000).toISOString(), vu: maintenant - silenceMs, run: { id: RUN },
    });
    expect(generationsSansPage([
      ligne('draft-locate', SILENCE_MS + 1000), // la page n'a pas ouvert les illustrations
      ligne('draft-ai', 3000), // la page vient d'annoncer, elle ouvre la suite
      ligne('running-draft-media', 20000), // une invocation travaille
      ligne('running-draft', LIMITE_INVOCATION_MS + 30000), // une invocation tuée en vol
      ligne('draft', 20 * 60000), // abandonné : le prochain visiteur repart de zéro
      ligne('ready', SILENCE_MS + 1000),
    ], maintenant)).toEqual([
      { ville: 'essai-draft-locate', phase: 'media', runId: RUN },
      { ville: 'essai-running-draft', phase: 'redact', runId: RUN },
    ]);
  });

  test('0.114.5 - RÉGRESSION Saint-Denis : page quittée, le serveur reprend puis enchaîne seul', async () => {
    // Localisation finie, la page partie depuis une minute : personne n'a ouvert les illustrations
    const { journal, retablir } = simuler(brouillon('draft-locate', 60000));
    try {
      const repris = await reprendreLesGenerations(ORIGINE);
      expect(repris).toEqual([{ ville: VILLE, phase: 'media', runId: RUN }]);
      expect(journal.relais).toEqual([`/api/demo-generate?phase=media&ville=${VILLE}&relais=1`]);
      expect(journal.runs.at(-1).error_message).toBe('page quittee avant la phase media, generation poursuivie par le serveur');
      // La tâche ne lit que l'heure et le run, jamais le brouillon entier
      expect(new URLSearchParams(journal.lectures[0]).get('select')).toBe('ville,status,created_at,vu:payload->_vuLe,run:payload->run');
    } finally {
      retablir();
    }
  });

  test('0.114.6 - Une invocation relayée ouvre la suivante ; celle d\'une page, jamais', async () => {
    // L'annonce s'était perdue : la phase est déjà faite, elle annonce aussitôt la suivante
    let simulation = simuler(brouillon('draft-locate', 3000));
    try {
      const messages = await invoquer(`/api/demo-generate?phase=locate&ville=${VILLE}&relais=4`);
      expect(messages).toEqual([{ type: 'phase', next: 'media', ville: VILLE }]);
      expect(simulation.journal.relais).toEqual([`/api/demo-generate?phase=media&ville=${VILLE}&relais=5`]);
    } finally {
      simulation.retablir();
    }
    simulation = simuler(brouillon('draft-locate', 3000));
    try {
      await invoquer(`/api/demo-generate?phase=locate&ville=${VILLE}`);
      expect(simulation.journal.relais).toEqual([]);
      expect(simulation.journal.runs).toEqual([]);
    } finally {
      simulation.retablir();
    }
  });

  test('0.114.7 - Le visiteur revenu attend la phase que mène le serveur, sans la relancer', async () => {
    // Le serveur travaille sur les illustrations depuis vingt secondes
    const instance = brouillon('running-draft-media', 20000);
    const { journal, retablir } = simuler(instance);
    try {
      const messages = await invoquer(`/api/demo-generate?phase=media&ville=${VILLE}`);
      expect(messages).toHaveLength(1);
      expect(messages[0]).toMatchObject({ type: 'error', kind: 'occupe', retryable: true });
      // Le verrou tient : la même phase ne part pas une seconde fois
      expect(instance.status).toBe('running-draft-media');
      expect(journal.instances).toEqual([]);
      expect(journal.relais).toEqual([]);
    } finally {
      retablir();
    }
  });

  test('0.114.8 - Un verrou rassis se relâche toujours (invocation tuée en vol)', async () => {
    const instance = brouillon('running-draft-media', LIMITE_INVOCATION_MS + 30000);
    const { journal, retablir } = simuler(instance);
    try {
      // La première écriture relâche le verrou, la suivante le reprend pour travailler
      await invoquer(`/api/demo-generate?phase=media&ville=${VILLE}`);
      expect(journal.instances[0]).toEqual({ status: 'draft-locate' });
    } finally {
      retablir();
    }
  });
});
