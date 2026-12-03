// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Contrat du relais SSE de la rédaction assistée (/api/ai-generate), dans
 * netlify/functions/lib/ai-common.mjs.
 *
 * Le flux réel n'est pas testable de bout en bout (il faudrait une vraie réponse
 * OpenAI), et les essais de l'administration simulent l'adresse côté navigateur :
 * le code serveur n'était donc couvert par rien. Ici on alimente le relais avec
 * un flux OpenAI synthétique et on vérifie les événements produits, événement
 * par événement : avec le câblage de ai-generate, puis avec un câblage minimal
 * qui ne relaie que le texte, pour les chemins génériques du relais (erreur en
 * cours de flux, fin unique, délai dépassé, clôture).
 *
 * Ces tests tournent en Node (pas de navigateur) : le projet `unauth` fournit
 * juste un contexte d'exécution.
 */

/** Fabrique une fausse réponse OpenAI en streaming à partir de lignes SSE. */
function fauxFluxOpenAI(evenements) {
  const corps = evenements.map(e => (e === '[DONE]' ? 'data: [DONE]\n\n' : `data: ${JSON.stringify(e)}\n\n`)).join('');
  const octets = new TextEncoder().encode(corps);
  return {
    body: new ReadableStream({
      start(controller) {
        // Découpage en petits morceaux : force le relais à gérer les lignes
        // coupées au milieu, comme le fait un vrai flux réseau.
        for (let i = 0; i < octets.length; i += 7) controller.enqueue(octets.slice(i, i + 7));
        controller.close();
      },
    }),
  };
}

/** Consomme la réponse SSE produite par le relais et retourne les événements. */
async function lireSSE(response) {
  const texte = await response.text();
  return texte
    .split('\n\n')
    .map(b => b.replace(/^data: /, '').trim())
    .filter(Boolean)
    .map(d => (d === '[DONE]' ? '[DONE]' : JSON.parse(d)));
}

/** Reproduit le câblage de ai-generate.mjs autour du relais partagé. */
function relaisGeneration(relay, flux) {
  let chunkCount = 0;
  let timedOut = false;
  return {
    resultat: relay(flux, {
      tag: 'test-generate',
      corsHeaders: {},
      setReader: () => {},
      clearTimeoutFn: () => {},
      onEvent: async (ev, emit) => {
        if (ev.type === 'response.output_item.added' && ev.item?.type === 'web_search_call') {
          await emit({ status: 'searching' });
        }
        if (ev.type === 'response.output_text.delta' && ev.delta) {
          chunkCount++;
          await emit({ content: ev.delta });
        }
        if (ev.type === 'response.output_text.done' && ev.annotations?.length) {
          const seen = new Set();
          const sources = ev.annotations
            .filter(a => a.type === 'url_citation' && a.url?.startsWith('http'))
            .map(a => ({ url: a.url, title: a.title || null }))
            .filter(x => { if (seen.has(x.url)) return false; seen.add(x.url); return true; })
            .slice(0, 5);
          if (sources.length) await emit({ sources });
        }
      },
      onTimeoutMessage: () => (timedOut && chunkCount === 0) ? 'Génération interrompue (délai dépassé) - réessayez.' : null,
    }),
    marquerTimeout: () => { timedOut = true; },
  };
}

/** Câblage minimal autour du relais : le texte seul. */
function relaisMinimal(relay, flux, { timedOut = false } = {}) {
  return relay(flux, {
    tag: 'test-minimal',
    corsHeaders: {},
    setReader: () => {},
    clearTimeoutFn: () => {},
    onEvent: async (ev, emit) => {
      if (ev.type === 'response.output_text.delta' && ev.delta) await emit({ content: ev.delta });
    },
    onTimeoutMessage: () => timedOut ? 'Réponse interrompue (délai dépassé). Réessayez.' : null,
  });
}

/* Import STATIQUE volontaire (pattern de unauth.demo-mail.spec.js) : depuis
   que ai-common importe lib/http.mjs, l'import dynamique en beforeAll fait
   échouer le transformateur de Playwright (« exports is not defined in ES
   module scope »), alors que le graphe statique se compile correctement. */
import { relayOpenAIStream as relay, friendlyAIError } from '../netlify/functions/lib/ai-common.mjs';

test.describe('0.30 - Relais SSE de la rédaction assistée', () => {

  test('0.30.1 - ai-generate : recherche, texte, sources, fin', async () => {
    const flux = fauxFluxOpenAI([
      { type: 'response.output_item.added', item: { type: 'web_search_call' } },
      { type: 'response.output_text.delta', delta: 'Bonjour ' },
      { type: 'response.output_text.delta', delta: 'le monde' },
      { type: 'response.output_text.done', annotations: [
        { type: 'url_citation', url: 'https://a.fr', title: 'A' },
        { type: 'url_citation', url: 'https://a.fr', title: 'doublon' },
        { type: 'url_citation', url: 'https://b.fr', title: null },
      ] },
      { type: 'response.completed' },
    ]);

    const evts = await lireSSE(relaisGeneration(relay, flux).resultat);

    expect(evts).toEqual([
      { status: 'searching' },
      { content: 'Bonjour ' },
      { content: 'le monde' },
      { sources: [{ url: 'https://a.fr', title: 'A' }, { url: 'https://b.fr', title: null }] },
      '[DONE]',
    ]);
  });

  test('0.30.2 - Texte en morceaux puis fin', async () => {
    const flux = fauxFluxOpenAI([
      { type: 'response.output_text.delta', delta: '{"resume":' },
      { type: 'response.output_text.delta', delta: '"ok"}' },
      { type: 'response.completed' },
    ]);

    const evts = await lireSSE(relaisMinimal(relay, flux));

    expect(evts).toEqual([{ content: '{"resume":' }, { content: '"ok"}' }, '[DONE]']);
    // Le JSON reconstitué doit être lisible d'un seul tenant.
    const json = evts.filter(e => e.content).map(e => e.content).join('');
    expect(JSON.parse(json)).toEqual({ resume: 'ok' });
  });

  test('0.30.3 - Une erreur OpenAI en cours de flux est traduite en français', async () => {
    const flux = fauxFluxOpenAI([
      { type: 'response.output_text.delta', delta: 'debut' },
      { type: 'error', error: { code: 'insufficient_quota', message: 'You exceeded your quota' } },
      { type: 'response.output_text.delta', delta: 'JAMAIS' },
    ]);

    const evts = await lireSSE(relaisMinimal(relay, flux));

    expect(evts[0]).toEqual({ content: 'debut' });
    expect(evts[1].error).toContain('Nous n’avons plus accès au service d’intelligence artificielle.');
    expect(evts[2]).toBe('[DONE]');
    expect(JSON.stringify(evts)).not.toContain('JAMAIS');
  });

  test('0.30.4 - [DONE] n\'est jamais émis deux fois', async () => {
    const flux = fauxFluxOpenAI([
      { type: 'response.output_text.delta', delta: 'x' },
      { type: 'response.completed' },
      '[DONE]',
    ]);
    const evts = await lireSSE(relaisMinimal(relay, flux));
    expect(evts.filter(e => e === '[DONE]')).toHaveLength(1);
  });

  test('0.30.5 - Timeout sans contenu : le client est prévenu, pas laissé en silence', async () => {
    const vide = fauxFluxOpenAI([]);
    const evts = await lireSSE(relaisMinimal(relay, vide, { timedOut: true }));
    expect(evts[0].error).toContain('délai dépassé');
    expect(evts[evts.length - 1]).toBe('[DONE]');
  });

  test('0.30.6 - friendlyAIError traduit chaque cas en français, sans nommer notre outillage', async () => {
    expect(friendlyAIError(429, '{}')).toContain('Trop de demandes');
    expect(friendlyAIError(401, '{}')).toContain('nous connecter');
    expect(friendlyAIError(404, '{}')).toContain('ne répond pas comme attendu');
    expect(friendlyAIError(503, '{}')).toContain('momentanément indisponible');
    expect(friendlyAIError(0, JSON.stringify({ error: { code: 'insufficient_quota' } }))).toContain('plus accès');
    // Aucun message affiché ne nomme notre outillage ni ne demande une action impossible à l'agent.
    const interne = /passerelle|clé API|Netlify|OpenAI|facturation|HTTP |limite de débit|modèle/i;
    for (const statut of [0, 400, 401, 402, 403, 404, 429, 500, 503]) {
      expect(friendlyAIError(statut, '{}')).not.toMatch(interne);
    }
    expect(friendlyAIError(400, '{}')).toBe('La demande a été refusée. Réessayez.');
  });

  test('0.30.7 - La clôture est appelée une fois, quelle que soit la sortie, avant la fermeture du flux', async () => {
    /* C'est là qu'un appelant règle ce qu'il a réservé (rédaction assistée) :
       une sortie qui l'éviterait laisserait une réserve jamais réglée. */
    const sorties = {
      'fin normale': [{ type: 'response.output_text.delta', delta: 'x' }, { type: 'response.completed' }],
      'arrêt demandé par l’appelant': [{ type: 'response.output_text.delta', delta: 'x' }, { type: 'response.incomplete' }],
      'erreur du service en cours de flux': [{ type: 'error', error: { code: 'server_error' } }],
      'flux coupé sans événement de fin': [{ type: 'response.output_text.delta', delta: 'x' }],
      'flux vide': [],
    };
    for (const [nom, evenements] of Object.entries(sorties)) {
      let clotures = 0;
      let texteAvantCloture = null;
      const recu = [];
      const res = relay(fauxFluxOpenAI(evenements), {
        tag: 'test-cloture',
        corsHeaders: {},
        setReader: () => {},
        clearTimeoutFn: () => {},
        onEvent: async (ev, emit) => {
          if (ev.type === 'response.output_text.delta') { recu.push(ev.delta); await emit({ content: ev.delta }); }
          if (ev.type === 'response.incomplete') return 'stop';
        },
        onTimeoutMessage: () => null,
        onClose: async () => { clotures++; texteAvantCloture = recu.join(''); },
      });
      const evts = await lireSSE(res);
      expect(clotures, nom).toBe(1);
      expect(evts[evts.length - 1], nom).toBe('[DONE]');
      expect(texteAvantCloture, nom).toBe(evenements.some(e => e.delta) ? 'x' : '');
    }
  });

  test('0.30.8 - Une clôture qui échoue ne retient pas le flux', async () => {
    const res = relay(fauxFluxOpenAI([{ type: 'response.output_text.delta', delta: 'x' }, { type: 'response.completed' }]), {
      tag: 'test-cloture',
      corsHeaders: {},
      setReader: () => {},
      clearTimeoutFn: () => {},
      onEvent: async (ev, emit) => { if (ev.delta) await emit({ content: ev.delta }); },
      onTimeoutMessage: () => null,
      onClose: async () => { throw new Error('base injoignable'); },
    });
    expect(await lireSSE(res)).toEqual([{ content: 'x' }, '[DONE]']);
  });
});
