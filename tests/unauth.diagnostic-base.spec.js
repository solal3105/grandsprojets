// @ts-check
import { test, expect } from '@playwright/test';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { CARTE_MICRO, ENVELOPPE_MICRO, RESERVE_MICRO } from '../netlify/functions/lib/assistant-diagnostic.mjs';
import { ESSAI } from '../netlify/functions/lib/essai-diagnostic.mjs';

/**
 * 0.103 - Diagnostic terrain : la base de l'assistant
 *
 * Les migrations de l'assistant sont rejouées dans un PostgreSQL embarqué
 * (PGlite), après celle de l'ancien outil, avec la même règle
 * is_admin_for_ville qu'en production :
 * - 20261204090000_assistant_diagnostic.sql : les questions d'un espace, lues
 *   par ses administrateurs, et l'enveloppe du jour tenue par la base ;
 * - 20261204100000_ancien_diagnostic_retire.sql : le retrait de l'ancien
 *   outil (dossiers en lecture seule, copies nationales retirées, flux Waze
 *   relus par le relais) ;
 * - 20261205200000_anciens_dossiers_diagnostic_retires.sql : les dossiers de
 *   l'ancien outil retirés, une fois archivés ;
 * - 20261207090000_essai_diagnostic.sql : l'essai public, ses visiteurs et
 *   leur crédit, tenu par la même réservation.
 * Le relais appelle ces fonctions avec la clé de service, comme ici. PGlite
 * n'a qu'une connexion : deux réservations n'y sont jamais simultanées, le
 * verrou qui les range se lit dans la migration.
 */

const COMPTES = {
  adminVille: { id: '00000000-0000-4000-8000-000000000001', role: 'admin', ville: ['ville-exemple'] },
  autreAdmin: { id: '00000000-0000-4000-8000-000000000002', role: 'admin', ville: ['ville-exemple'] },
  contributeur: { id: '00000000-0000-4000-8000-000000000003', role: 'invited', ville: ['ville-exemple'] },
  adminAilleurs: { id: '00000000-0000-4000-8000-000000000004', role: 'admin', ville: ['autre-ville'] },
};
const MIGRATIONS = { ancien: '20260721000000_diagnostic_terrain.sql', assistant: '20261204090000_assistant_diagnostic.sql', retrait: '20261204100000_ancien_diagnostic_retire.sql', dossiers: '20261205200000_anciens_dossiers_diagnostic_retires.sql', essai: '20261207090000_essai_diagnostic.sql' };

async function base(...migrations) {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls; -- comme sur Supabase
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create function storage.foldername(name text) returns text[] language sql immutable
      as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    create table public.profiles (id uuid primary key, role text, ville text[]);
    grant usage on schema auth, public to anon, authenticated, service_role;
    grant select on public.profiles to authenticated;
    -- Comme sur Supabase : les tables du schéma public sont ouvertes aux rôles de l'API, les règles de lecture décident
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  `);
  for (const c of Object.values(COMPTES)) {
    await db.query('insert into auth.users values ($1)', [c.id]);
    await db.query('insert into public.profiles values ($1, $2, $3)', [c.id, c.role, c.ville]);
  }
  for (const m of migrations) await db.exec(readFileSync(`supabase/migrations/${MIGRATIONS[m]}`, 'utf8'));
  return db;
}

/** Une requête jouée par un compte (ou par le relais, clé de service), puis annulée. */
async function en(db, qui, sql, params = []) {
  await db.exec('begin');
  try {
    await db.exec(`set local role ${qui === 'relais' ? 'service_role' : qui ? 'authenticated' : 'anon'}`);
    await db.query("select set_config('test.uid', $1, true)", [qui && qui !== 'relais' ? COMPTES[qui].id : '']);
    return (await db.query(sql, params)).rows;
  } finally {
    await db.exec('rollback');
  }
}

/** Le relais réserve une question, comme `POST /api/diagnostic/question`. */
async function reserver(db, ville = 'ville-exemple', { id = randomUUID(), reserve = RESERVE_MICRO } = {}) {
  const r = await db.query('select public.reserve_diagnostic_question($1, $2, 1, $3, $4, $5, $6, $7, $8) as value', [id, randomUUID(), ville, COMPTES.adminVille.id, 'Combien d\'accidents ?', 'ville-exemple-territoire', reserve, ENVELOPPE_MICRO]);
  return { id, ...r.rows[0].value };
}
const regler = async (db, id, status, cout, reponse = null) => (await db.query('select public.settle_diagnostic_question($1, $2, $3, $4, $5) as value', [id, status, cout, 'Abords de la gare', reponse])).rows[0].value;
const reserverCarte = async (db, id) => (await db.query('select public.reserve_diagnostic_carte($1, $2, $3) as value', [id, CARTE_MICRO, ENVELOPPE_MICRO])).rows[0].value;
const engage = async (db, ville = 'ville-exemple') => Number((await db.query('select public.diagnostic_engage_micro($1) as value', [ville])).rows[0].value);
const ligne = async (db, id) => (await db.query('select status, cost_micro, carte_cost_micro, carte_demandee_at, zone, answer from public.diagnostic_questions where id = $1', [id])).rows[0];

test.describe('0.103 - Diagnostic terrain : base de l\'assistant', () => {

  test('0.103.1 - L\'enveloppe du jour se remplit de réserves, puis refuse, sans toucher aux autres espaces', async () => {
    const db = await base('ancien', 'assistant');
    const pleines = Math.floor(ENVELOPPE_MICRO / RESERVE_MICRO);
    for (let i = 1; i <= pleines; i++) expect(await reserver(db)).toMatchObject({ status: 'reserved', engage_micro: i * RESERVE_MICRO });
    expect(await reserver(db)).toMatchObject({ status: 'budget', engage_micro: pleines * RESERVE_MICRO, limit_micro: ENVELOPPE_MICRO });
    expect((await db.query('select count(*)::int as n from public.diagnostic_questions')).rows[0].n).toBe(pleines);
    expect(await reserver(db, 'autre-ville')).toMatchObject({ status: 'reserved' });
    await db.close();
  });

  test('0.103.2 - Une question réglée ne compte que ce qu\'elle a coûté, une seule fois', async () => {
    const db = await base('ancien', 'assistant');
    const q = await reserver(db);
    expect(await regler(db, q.id, 'complete', 31_000, 'Trois accidents.')).toBe(true);
    expect(await ligne(db, q.id)).toMatchObject({ status: 'complete', cost_micro: 31_000, zone: 'Abords de la gare', answer: 'Trois accidents.' });
    // Un second règlement ne change rien
    expect(await regler(db, q.id, 'failed', 0)).toBe(false);
    expect(await engage(db)).toBe(31_000);
    // Un coût inconnu compte la réserve entière
    const inconnue = await reserver(db);
    await regler(db, inconnue.id, 'failed', null);
    expect(await engage(db)).toBe(31_000 + RESERVE_MICRO);
    await expect(regler(db, q.id, 'running', 0)).rejects.toThrow('Règlement invalide');
    await expect(regler(db, q.id, 'complete', -1)).rejects.toThrow('Règlement invalide');
    await db.close();
  });

  test('0.103.3 - Une question restée en cours vingt minutes expire avec sa réserve, un règlement tardif la corrige', async () => {
    const db = await base('ancien', 'assistant');
    const perdue = await reserver(db);
    await db.query('update public.diagnostic_questions set created_at = now() - interval \'21 minutes\' where id = $1', [perdue.id]);
    const recente = await reserver(db);
    expect(await ligne(db, perdue.id)).toMatchObject({ status: 'expired', cost_micro: RESERVE_MICRO });
    expect((await ligne(db, recente.id)).status).toBe('running');
    expect(await regler(db, perdue.id, 'complete', 12_000, 'Réponse arrivée tard.')).toBe(true);
    expect(await ligne(db, perdue.id)).toMatchObject({ status: 'complete', cost_micro: 12_000 });
    await db.close();
  });

  test('0.103.4 - Les questions d\'hier, à l\'heure de Paris, ne comptent plus', async () => {
    const db = await base('ancien', 'assistant');
    const hier = await reserver(db);
    await regler(db, hier.id, 'complete', 4_000_000);
    await db.query(`update public.diagnostic_questions set created_at = (date_trunc('day', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris') - interval '1 minute' where id = $1`, [hier.id]);
    expect(await engage(db)).toBe(0);
    expect(await reserver(db)).toMatchObject({ status: 'reserved', engage_micro: RESERVE_MICRO });
    await db.close();
  });

  test('0.103.5 - La carte d\'une réponse réserve son coût une fois, et seulement s\'il reste de quoi la payer', async () => {
    const db = await base('ancien', 'assistant');
    const q = await reserver(db);
    // Pas de carte pour une réponse en cours, ni pour une question inconnue
    expect(await reserverCarte(db, q.id)).toBe('introuvable');
    expect(await reserverCarte(db, randomUUID())).toBe('introuvable');
    await regler(db, q.id, 'complete', 30_000, 'Trois accidents.');
    expect(await reserverCarte(db, q.id)).toBe('reserved');
    expect(await ligne(db, q.id)).toMatchObject({ carte_cost_micro: CARTE_MICRO, carte_demandee_at: expect.any(Date) });
    expect(await reserverCarte(db, q.id)).toBe('deja');
    expect(await engage(db)).toBe(30_000 + CARTE_MICRO);
    // Le coût réel remplace la réserve (écrit par le relais avec la carte)
    await db.query('update public.diagnostic_questions set carte = \'{}\'::jsonb, carte_cost_micro = 8000 where id = $1', [q.id]);
    expect(await engage(db)).toBe(38_000);
    // Enveloppe pleine : la carte suivante n'est pas demandée
    const derniere = await reserver(db);
    await regler(db, derniere.id, 'complete', ENVELOPPE_MICRO - 38_000 - CARTE_MICRO + 1, 'Une longue réponse.');
    expect(await reserverCarte(db, derniere.id)).toBe('budget');
    expect((await ligne(db, derniere.id)).carte_demandee_at).toBeNull();
    await db.close();
  });

  test('0.103.6 - Les questions d\'un espace se lisent par ses administrateurs, et ne s\'écrivent que par le relais', async () => {
    const db = await base('ancien', 'assistant');
    const ici = await reserver(db), ailleurs = await reserver(db, 'autre-ville');
    const lues = async (qui) => (await en(db, qui, 'select id from public.diagnostic_questions order by ville')).map((r) => r.id);
    // L'historique est commun aux administrateurs de l'espace, quel que soit l'auteur
    expect(await lues('adminVille')).toEqual([ici.id]);
    expect(await lues('autreAdmin')).toEqual([ici.id]);
    expect(await lues('adminAilleurs')).toEqual([ailleurs.id]);
    expect(await lues('contributeur')).toEqual([]);
    await expect(lues(null)).rejects.toThrow('permission denied');
    // Rien ne s'écrit ni ne se réserve depuis le navigateur
    await expect(en(db, 'adminVille', 'update public.diagnostic_questions set cost_micro = 0')).rejects.toThrow('permission denied');
    await expect(en(db, 'adminVille', 'delete from public.diagnostic_questions')).rejects.toThrow('permission denied');
    for (const appel of [
      'select public.reserve_diagnostic_question(gen_random_uuid(), gen_random_uuid(), 1, \'ville-exemple\', null, \'q\', \'t\', 1, 999999999)',
      `select public.settle_diagnostic_question('${ici.id}', 'complete', 0, null, null)`,
      `select public.reserve_diagnostic_carte('${ici.id}', 1, 999999999)`,
      'select public.diagnostic_engage_micro(\'ville-exemple\')',
    ]) await expect(en(db, 'adminVille', appel)).rejects.toThrow('permission denied');
    // Le relais, lui, réserve et règle
    expect(await en(db, 'relais', `select public.settle_diagnostic_question('${ici.id}', 'complete', 0, null, null) as ok`)).toEqual([{ ok: true }]);
    await db.close();
  });

  test('0.103.7 - Le retrait de l\'ancien outil : dossiers en lecture seule, copies nationales retirées, flux Waze relus par le relais', async () => {
    const db = await base('ancien', 'assistant');
    const dossier = async (qui) => en(db, qui, 'insert into public.diagnostic_reports (ville, title) values (\'ville-exemple\', \'Gare\') returning id');
    expect(await dossier('adminVille')).toHaveLength(1);
    await db.query('insert into public.diagnostic_reports (id, ville, title) values ($1, \'ville-exemple\', \'Ancien dossier\')', ['6f1c2d3e-4a5b-4c6d-8e7f-90a1b2c3d4e5']);
    const couche = (label, source_type, source_ref, popup) => db.query('insert into public.diagnostic_layers (ville, label, source_type, source_ref, popup) values (\'ville-exemple\', $1, $2, $3, $4)', [label, source_type, source_ref, popup]);
    await couche('Accidents (copie)', 'storage', 'diagnostic/ville-exemple/baac.geojson.gz', { source: 'baac' });
    await couche('Baromètre (copie)', 'url', 'https://exemple.fr/fub.geojson', { source: 'fub' });
    await couche('Contributions', 'internal', 'contributions', {});
    await couche('Comptages de la ville', 'storage', 'diagnostic/ville-exemple/comptages.geojson.gz', { kind: 'reference', metrics: [{ field: 'passages', agg: 'sum' }] });
    await couche('Waze : ralentissements', 'url', '/api/sources/waze?feed=https%3A%2F%2Fwww.waze.com%2Ffeed&part=jams', { kind: 'reference', metrics: [{ field: 'longueur_m', agg: 'sum' }, { field: 'retard_s', agg: 'mean' }] });

    await db.exec(readFileSync(`supabase/migrations/${MIGRATIONS.retrait}`, 'utf8'));
    const couches = (await db.query('select label, source_ref, popup from public.diagnostic_layers order by label')).rows;
    expect(couches.map((c) => c.label)).toEqual(['Comptages de la ville', 'Waze : ralentissements']);
    expect(couches[1]).toMatchObject({ source_ref: 'waze:?feed=https%3A%2F%2Fwww.waze.com%2Ffeed&part=jams', popup: { kind: 'reference', metrics: [{ field: 'retard_s', agg: 'mean' }] } });
    // Les dossiers se lisent toujours, sans plus s'écrire ni se supprimer
    expect(await en(db, 'adminVille', 'select title from public.diagnostic_reports where title = \'Ancien dossier\'')).toHaveLength(1);
    await expect(dossier('adminVille')).rejects.toThrow('row-level security');
    expect(await en(db, 'adminVille', 'delete from public.diagnostic_reports returning id')).toHaveLength(0);
    expect(await en(db, 'adminVille', 'update public.diagnostic_reports set title = \'x\' returning id')).toHaveLength(0);
    // Rejouée, la migration ne casse rien
    await db.exec(readFileSync(`supabase/migrations/${MIGRATIONS.retrait}`, 'utf8'));
    expect((await db.query('select count(*)::int as n from public.diagnostic_layers')).rows[0].n).toBe(2);
    // Puis les dossiers eux-mêmes se retirent, une fois archivés, sans toucher aux données de l'assistant
    for (let i = 0; i < 2; i++) await db.exec(readFileSync(`supabase/migrations/${MIGRATIONS.dossiers}`, 'utf8'));
    expect((await db.query('select to_regclass(\'public.diagnostic_reports\') as t')).rows[0].t).toBeNull();
    expect((await db.query('select count(*)::int as n from public.diagnostic_layers')).rows[0].n).toBe(2);
    await db.close();
  });
});

/** Le relais ouvre l'essai d'un visiteur, comme `POST /api/diagnostic/essai/commencer`. */
const commencer = async (db, origine = 'a'.repeat(24)) => (await db.query('select public.commencer_essai_diagnostic($1, $2) as value', [origine, ESSAI.parOrigine])).rows[0].value;
/** Le relais réserve une question d'essai, avec la limite du visiteur (`POST /api/diagnostic/question`). */
async function reserverEssai(db, essai, limite = ESSAI.credit) {
  const id = randomUUID();
  const r = await db.query('select public.reserve_diagnostic_question($1, $2, 1, $3, null, $4, $5, $6, $7, $8, $9) as value', [id, randomUUID(), ESSAI.espace, 'Combien d\'accidents ?', 'ville-exemple-territoire', RESERVE_MICRO, ESSAI.enveloppe, essai, limite]);
  return { id, ...r.rows[0].value };
}
const engageEssai = async (db, essai) => Number((await db.query('select public.diagnostic_essai_engage_micro($1) as value', [essai])).rows[0].value);
const confirmer = async (db, essai, email) => (await db.query('select public.confirmer_essai_diagnostic($1, $2) as value', [essai, email])).rows[0].value;

test.describe('0.103 - Diagnostic terrain : base de l\'essai public', () => {

  test('0.103.8 - Une première réponse qui dépasse le crédit s\'affiche, puis la question suivante est refusée ; une adresse confirmée le porte plus haut', async () => {
    const db = await base('ancien', 'assistant', 'essai');
    const v = await commencer(db);
    const q = await reserverEssai(db, v);
    expect(q.status).toBe('reserved');
    // La réponse coûte 21 centimes : plus que le crédit sans adresse, elle est réglée et gardée telle quelle
    expect(await regler(db, q.id, 'complete', 210_000, 'Trois accidents.')).toBe(true);
    expect(await engageEssai(db, v)).toBe(210_000);
    expect(await reserverEssai(db, v)).toMatchObject({ status: 'credit', engage_micro: 210_000, limit_micro: ESSAI.credit });
    // Une question en cours compte sa réserve entière tant qu'elle n'est pas réglée
    const w = await commencer(db);
    expect((await reserverEssai(db, w)).status).toBe('reserved');
    expect(await engageEssai(db, w)).toBe(RESERVE_MICRO);
    expect((await reserverEssai(db, w)).status).toBe('credit');
    // Adresse confirmée : la limite passée par le relais est celle du crédit confirmé
    expect(await confirmer(db, v, 'Camille.Durand@Ville.fr')).toBe(v);
    expect((await reserverEssai(db, v, ESSAI.creditConfirme)).status).toBe('reserved');
    expect((await db.query('select ville, user_id, essai_id from public.diagnostic_questions where id = $1', [q.id])).rows[0]).toEqual({ ville: ESSAI.espace, user_id: null, essai_id: v });
    await db.close();
  });

  test('0.103.9 - L\'enveloppe du jour de l\'essai plafonne tous ses visiteurs, et l\'appel du relais d\'un espace ne change pas', async () => {
    const db = await base('ancien', 'assistant', 'essai');
    const pleines = Math.floor(ESSAI.enveloppe / RESERVE_MICRO);
    for (let i = 0; i < pleines; i++) expect((await reserverEssai(db, await commencer(db, String(i).padStart(24, '0')))).status).toBe('reserved');
    expect(await reserverEssai(db, await commencer(db))).toMatchObject({ status: 'budget', limit_micro: ESSAI.enveloppe });
    // Le relais d'un espace appelle toujours la réservation avec ses neuf arguments
    expect(await reserver(db)).toMatchObject({ status: 'reserved', engage_micro: RESERVE_MICRO });
    await expect(reserverEssai(db, await commencer(db, 'b'.repeat(24)), 0)).rejects.toThrow('Crédit d\'essai invalide');
    await db.close();
  });

  test('0.103.10 - Un même réseau ouvre un nombre borné d\'essais par jour ; un visiteur sans adresse absent trente jours est effacé', async () => {
    const db = await base('ancien', 'assistant', 'essai');
    const ouverts = [];
    for (let i = 0; i < ESSAI.parOrigine; i++) ouverts.push(await commencer(db));
    expect(ouverts.every(Boolean)).toBe(true);
    expect(await commencer(db)).toBeNull();
    expect(await commencer(db, 'c'.repeat(24))).toEqual(expect.any(String));
    // Hier : le réseau rouvre des essais
    await db.query('update public.diagnostic_essais set created_at = now() - interval \'25 hours\'');
    expect(await commencer(db)).toEqual(expect.any(String));
    // Trente jours plus tard : le visiteur sans adresse est effacé (ses questions restent), l'adresse confirmée reste sans son origine
    const [sansAdresse, avecAdresse] = ouverts;
    const q = await reserverEssai(db, sansAdresse);
    await confirmer(db, avecAdresse, 'camille@ville.fr');
    await db.query('update public.diagnostic_essais set created_at = now() - interval \'31 days\', vu_at = now() - interval \'31 days\' where id = any($1)', [[sansAdresse, avecAdresse]]);
    await commencer(db, 'd'.repeat(24));
    const restants = (await db.query('select id, origine from public.diagnostic_essais where id = any($1)', [[sansAdresse, avecAdresse]])).rows;
    expect(restants).toEqual([{ id: avecAdresse, origine: null }]);
    expect((await db.query('select essai_id from public.diagnostic_questions where id = $1', [q.id])).rows[0].essai_id).toBeNull();
    await db.close();
  });

  test('0.103.11 - Une adresse confirmée ne donne qu\'un crédit : un autre appareil retrouve le visiteur qui l\'a confirmée', async () => {
    const db = await base('ancien', 'assistant', 'essai');
    const premier = await commencer(db), second = await commencer(db);
    expect(await confirmer(db, premier, 'camille@ville.fr')).toBe(premier);
    // Le même lien rouvert : le même visiteur
    expect(await confirmer(db, premier, 'camille@ville.fr')).toBe(premier);
    // La même adresse confirmée depuis un autre essai rend le premier visiteur, sans ouvrir de second crédit
    expect(await confirmer(db, second, ' CAMILLE@ville.fr ')).toBe(premier);
    expect((await db.query('select email from public.diagnostic_essais where id = $1', [second])).rows[0].email).toBeNull();
    // Un visiteur qui a confirmé une adresse n'en confirme pas une autre ; un visiteur inconnu non plus
    expect(await confirmer(db, premier, 'autre@ville.fr')).toBeNull();
    expect(await confirmer(db, randomUUID(), 'inconnu@ville.fr')).toBeNull();
    await db.close();
  });

  test('0.103.12 - Les visiteurs de l\'essai et leurs fonctions ne s\'ouvrent qu\'au relais ; leurs questions ne se lisent pas depuis un espace', async () => {
    const db = await base('ancien', 'assistant', 'essai');
    const v = await commencer(db);
    await reserverEssai(db, v);
    for (const qui of [null, 'adminVille']) {
      await expect(en(db, qui, 'select * from public.diagnostic_essais')).rejects.toThrow('permission denied');
      for (const appel of [
        'select public.commencer_essai_diagnostic(\'' + 'e'.repeat(24) + '\', 10)',
        `select public.confirmer_essai_diagnostic('${v}', 'a@b.fr')`,
        `select public.diagnostic_essai_engage_micro('${v}')`,
      ]) await expect(en(db, qui, appel)).rejects.toThrow('permission denied');
    }
    expect(await en(db, 'adminVille', 'select id from public.diagnostic_questions')).toEqual([]);
    expect(await en(db, 'relais', 'select count(*)::int as n from public.diagnostic_essais')).toEqual([{ n: 1 }]);
    await db.close();
  });
});
