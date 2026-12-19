// @ts-check
import { test, expect } from '@playwright/test';
import {
  PAS_MS, SONDE_MS, bilanDeSonde, constats, creneauDeSonde, fenetreDesQuestions, jobDeSonde, questionEnEchec, sondeAuPassage,
} from '../netlify/functions/lib/veille-diagnostic.mjs';

/**
 * 0.123 - Diagnostic terrain : la veille qui prévient quand il ne répond plus
 *
 * Le 17/12/2026, le Diagnostic a échoué deux jours sans que personne le sache.
 * La veille (netlify/functions/diagnostic-veille-scheduled.mjs) relit chaque
 * vraie question une fois et pose une question de contrôle au moteur ; ce
 * qu'elle décide est dans lib/veille-diagnostic.mjs, essayé ici en Node.
 */

const final = { type: 'final', answer: '12 accidents.', total: 0.05 };

test.describe('0.123 - Veille du Diagnostic', () => {
  test('0.123.1 - chaque vraie question est relue une seule fois, un pas après avoir été posée', () => {
    const t0 = Date.parse('2026-12-19T17:00:00Z');
    const passages = [0, 1, 2, 3].map((k) => fenetreDesQuestions(t0 + k * PAS_MS + 4000));
    for (let k = 1; k < passages.length; k++) expect(passages[k].depuis).toBe(passages[k - 1].jusqua);
    expect(passages[0]).toEqual({ depuis: '2026-12-19T16:30:00.000Z', jusqua: '2026-12-19T16:45:00.000Z' });
  });

  test('0.123.2 - la question de contrôle part au premier passage de chaque créneau, une seule fois', () => {
    const debut = creneauDeSonde(Date.parse('2026-12-19T18:05:00Z')) * SONDE_MS;
    const passages = Array.from({ length: SONDE_MS / PAS_MS }, (_, k) => debut + k * PAS_MS + 3000);
    expect(passages.filter(sondeAuPassage)).toHaveLength(1);
    expect(jobDeSonde(creneauDeSonde(debut))).not.toBe(jobDeSonde(creneauDeSonde(debut + SONDE_MS)));
  });

  test('0.123.3 - une question de contrôle sans réponse est une panne, avec le message du moteur', () => {
    expect(bilanDeSonde([{ type: 'model', total: 0.01 }, final])).toEqual({ ok: true });
    // Sans trace : une panne seulement si la question d'avant a été posée, pas au premier passage de la veille.
    expect(bilanDeSonde(null, [final]).ok).toBe(false);
    expect(bilanDeSonde([], [final]).raison).toContain('aucune trace');
    expect(bilanDeSonde(null)).toBeNull();
    expect(bilanDeSonde([], [])).toBeNull();
    const panne = bilanDeSonde([{ type: 'model', total: 0.06 }, { type: 'error', message: 'OpenAI HTTP 400 : Missing namespace' }]);
    expect(panne.ok).toBe(false);
    expect(panne.raison).toContain('Missing namespace');
  });

  test('0.123.4 - seules les questions qui n\'ont pas abouti sont signalées', () => {
    const q = (status) => ({ status, territoire: 'dijon-metropole', ville: 'essai-diagnostic', created_at: '2026-12-19T17:00:00Z', question: 'Combien ?' });
    expect(['complete', 'stopped'].map(q).filter(questionEnEchec)).toHaveLength(0);
    expect(['failed', 'expired', 'running'].map(q).filter(questionEnEchec)).toHaveLength(3);
    expect(constats({ echecs: [], sonde: { ok: true } })).toEqual([]);
    expect(constats({ echecs: [], sonde: null })).toEqual([]);
    const lignes = constats({ echecs: [q('failed')], sonde: { ok: false, raison: 'la question de contrôle a échoué' } });
    expect(lignes).toHaveLength(2);
    expect(lignes[0]).toContain('ne répond plus');
  });
});
