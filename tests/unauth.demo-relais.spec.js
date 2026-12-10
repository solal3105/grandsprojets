// @ts-check
import { test, expect } from '@playwright/test';
import demoGenerate from '../netlify/functions/demo-generate.mjs';
import { LIMITE_INVOCATION_MS, verrouVivant } from '../netlify/functions/lib/demo-tranches.mjs';
import {
  ESSAIS_MAX, RELAIS_MAX, adresseDuRelais, entierPositif, relaisSuivant, relayer,
} from '../netlify/functions/lib/demo/relais.mjs';

/**
 * 0.114 - Démo : une génération va au bout même quand la page se ferme.
 *
 * Saint-Denis, 10/12/2026 : 42 projets retenus, 24 situés, les illustrations
 * commencées, puis la page quittée au bout de trois minutes. C'était le
 * navigateur qui ouvrait chaque invocation suivante : plus de page, plus de
 * suite, et le run attendait une heure qu'une autre génération le déclare
 * « interrompu ». Le serveur relaie désormais lui-même l'invocation suivante.
 *
 * La base est simulée au niveau HTTP (PostgREST), comme le relais : aucun
 * appel au réseau, à OpenAI ni à la vraie base.
 */

const ORIGINE = 'https://apercu.exemple';
const VILLE = 'essai-saint-denis-93066';
const RUN = '828dd7a5-ccce-41f9-a46b-d1e0aecfebcb';

/** Une base PostgREST et un déploiement simulés : tout ce que la fonction appelle. */
function simuler(instance) {
  const journal = { runs: [], instances: [], relais: [] };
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
    if (table === 'demo_instances' && methode === 'GET') return Response.json(instance ? [structuredClone(instance)] : []);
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

/** Appelle la fonction et lit le flux jusqu'à `quitterApres` messages (0 : la page part aussitôt). */
async function invoquer(adresse, { quitterApres = Infinity } = {}) {
  const res = await demoGenerate(new Request(`${ORIGINE}${adresse}`), {});
  const lecteur = res.body.getReader();
  const messages = [];
  let tampon = '';
  if (quitterApres === 0) {
    await lecteur.cancel();
  } else {
    for (;;) {
      const { value, done } = await lecteur.read();
      if (done) break;
      tampon += new TextDecoder().decode(value);
      for (const bloc of tampon.split('\n\n').slice(0, -1)) {
        if (bloc.startsWith('data: ')) messages.push(JSON.parse(bloc.slice(6)));
      }
      tampon = tampon.slice(tampon.lastIndexOf('\n\n') + 2);
      if (messages.length >= quitterApres) { await lecteur.cancel(); break; }
    }
  }
  return messages;
}

// Le travail continue après le départ de la page : on attend qu'il ait fini
const finDuTravail = (journal, predicat) => expect.poll(() => predicat(journal), { timeout: 5000 }).toBeTruthy();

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
    // La première invocation n'a pas de ville : un incident y attend le visiteur
    expect(relaisSuivant({ repriseDemandee: true }, { phase: 'analyse', ville: '', relais: 0, essai: 0 })).toBeNull();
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

  test('0.114.4 - RÉGRESSION Saint-Denis : page quittée en pleine phase, le serveur ouvre la suivante', async () => {
    // L'annonce s'était perdue : la phase est déjà faite, elle annonce aussitôt la suivante
    const { journal, retablir } = simuler(brouillon('draft-locate', 3000));
    try {
      await invoquer(`/api/demo-generate?phase=locate&ville=${VILLE}`, { quitterApres: 0 });
      await finDuTravail(journal, (j) => j.relais.length === 1);
      expect(journal.relais[0]).toBe(`/api/demo-generate?phase=media&ville=${VILLE}&relais=1`);
      // Le journal dit ce qui s'est passé, sans clore le run : la génération continue
      expect(journal.runs.some((r) => /page quittee pendant la phase locate, generation poursuivie/.test(r.error_message))).toBe(true);
      expect(journal.runs.some((r) => r.status === 'failed')).toBe(false);
    } finally {
      retablir();
    }
  });

  test('0.114.5 - Une page qui reste ouverte enchaîne elle-même : le serveur ne relaie rien', async () => {
    const { journal, retablir } = simuler(brouillon('draft-locate', 3000));
    try {
      const messages = await invoquer(`/api/demo-generate?phase=locate&ville=${VILLE}`, { quitterApres: 1 });
      expect(messages).toEqual([{ type: 'phase', next: 'media', ville: VILLE }]);
      await new Promise((r) => setTimeout(r, 300));
      expect(journal.relais).toEqual([]);
      expect(journal.runs).toEqual([]);
    } finally {
      retablir();
    }
  });

  test('0.114.6 - Le visiteur revenu attend la phase que mène le serveur, sans la relancer', async () => {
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

  test('0.114.7 - Un verrou rassis se relâche toujours (invocation tuée en vol)', async () => {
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
