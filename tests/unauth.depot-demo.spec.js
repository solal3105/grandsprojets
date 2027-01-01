// @ts-check
import { test, expect } from '@playwright/test';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { deposer, lireChemin, OCTETS_MAX } from '../supabase/functions/depot-demo/depot.mjs';

/**
 * 0.100 - Dépôt des fichiers d'un espace préparé par Open Projets
 *
 * La fonction Supabase depot-demo (supabase/functions/depot-demo/depot.mjs)
 * jouée dans Node avec un faux projet Supabase : aucune requête réelle ne
 * part. Les migrations 20261214200000_depot_demo.sql et
 * 20270102090000_depot_tout_espace.sql rejouées dans PGlite.
 */

const BASE = 'https://projet.supabase.test';
const JETON = 'a'.repeat(64);
const EMPREINTE = createHash('sha256').update(JETON).digest('hex');

test.describe('0.100 - Dépôt des fichiers d’un espace préparé par Open Projets', () => {

  test('0.100.1 - Seuls les deux dossiers d’un espace reçoivent un fichier', () => {
    expect(lireChemin('uploads/demo/essai-crest/couvertures/halle.jpg'))
      .toEqual({ compartiment: 'uploads', espace: 'essai-crest', nom: 'demo/essai-crest/couvertures/halle.jpg', type: 'image/jpeg' });
    expect(lireChemin('travaux-geojson/essai-crest/rue-de-la-paix.geojson'))
      .toEqual({ compartiment: 'travaux-geojson', espace: 'essai-crest', nom: 'essai-crest/rue-de-la-paix.geojson', type: 'application/geo+json' });
    expect(lireChemin('uploads/demo/grenoble/carte/parc.jpg').espace).toBe('grenoble');
    expect(lireChemin('uploads/demo/essai-crest/articles/Halle.MD').type).toBe('text/markdown; charset=utf-8');

    for (const chemin of [
      'uploads/demo/Metropole_Lyon/a.jpg', // pas un code d'espace
      'uploads/branding/essai-crest/logo.png', // hors du dossier demo/
      'uploads/essai-crest/a.jpg',
      'image/demo/essai-crest/a.jpg', // autre compartiment
      'uploads/demo/essai-crest', // pas de fichier
      'uploads/demo/essai-crest/../essai-autre/a.jpg',
      'uploads/demo/essai-crest/..a.jpg',
      'uploads/demo/essai-crest//a.jpg',
      'uploads/demo/essai-crest/.cache.jpg',
      'uploads/demo/essai-crest/un fichier.jpg',
      '/uploads/demo/essai-crest/a.jpg',
      '',
      null,
    ]) expect(lireChemin(chemin).erreur, String(chemin)).toBeTruthy();

    for (const nom of ['page.html', 'image.svg', 'script.js', 'sans-extension']) {
      expect(lireChemin(`uploads/demo/essai-crest/${nom}`).erreur, nom).toMatch(/Type refusé/);
    }
  });

  /** Un faux projet Supabase : un jeton ouvert pour essai-crest, un stockage, le journal. */
  function projet({ jetons = [{ id: 'j1', espace: 'essai-crest' }], deja = [] } = {}) {
    const etat = { stockes: [], notes: [], lectures: [] };
    const fetch = async (url, init = {}) => {
      const adresse = String(url);
      expect(init.headers?.Authorization).toBe('Bearer cle-de-service');
      if (adresse.startsWith(`${BASE}/rest/v1/depot_demo_jetons?`)) {
        const q = new URL(adresse).searchParams;
        etat.lectures.push(q);
        return new Response(JSON.stringify(q.get('empreinte') === `eq.${EMPREINTE}` ? jetons : []));
      }
      if (adresse.startsWith(`${BASE}/storage/v1/object/`)) {
        const nom = adresse.slice(`${BASE}/storage/v1/object/`.length);
        expect(init.headers['x-upsert']).toBe('false');
        if (deja.includes(nom)) return new Response('{"error":"Duplicate","message":"The resource already exists"}', { status: 400 });
        etat.stockes.push({ nom, type: init.headers['Content-Type'], octets: init.body.byteLength });
        return new Response('{}');
      }
      if (adresse === `${BASE}/rest/v1/depot_demo_fichiers`) {
        etat.notes.push(JSON.parse(init.body));
        return new Response(null, { status: 201 });
      }
      throw new Error(`appel inattendu : ${adresse}`);
    };
    return { etat, appeler: (chemin, { jeton = JETON, corps = 'contenu', methode = 'PUT', type = 'text/html' } = {}) => deposer(
      new Request(`${BASE}/functions/v1/depot-demo?chemin=${encodeURIComponent(chemin)}`, {
        method: methode,
        headers: { ...(jeton ? { 'x-jeton-depot': jeton } : {}), 'content-type': type },
        ...(methode === 'PUT' ? { body: corps } : {}),
      }),
      { base: BASE, cle: 'cle-de-service', fetch },
    ) };
  }

  test('0.100.2 - Un fichier déposé est en ligne, typé par son extension, et noté', async () => {
    const { etat, appeler } = projet();
    const r = await appeler('uploads/demo/essai-crest/articles/halle.md', { corps: '# La halle' });
    expect(r.status).toBe(201);
    expect(await r.json()).toEqual({
      chemin: 'uploads/demo/essai-crest/articles/halle.md',
      url: `${BASE}/storage/v1/object/public/uploads/demo/essai-crest/articles/halle.md`,
      octets: 10,
    });
    // Le type déclaré par l'appel (text/html) n'est pas repris
    expect(etat.stockes).toEqual([{ nom: 'uploads/demo/essai-crest/articles/halle.md', type: 'text/markdown; charset=utf-8', octets: 10 }]);
    expect(etat.notes).toEqual([{ jeton_id: 'j1', espace: 'essai-crest', chemin: 'uploads/demo/essai-crest/articles/halle.md', octets: 10 }]);
    // Le jeton n'est cherché que par son empreinte, et seulement s'il n'a pas expiré
    expect(etat.lectures[0].get('expire_at')).toMatch(/^gt\.\d{4}-/);
  });

  test('0.100.3 - Sans jeton valable pour cet espace, rien n’est écrit', async () => {
    const cas = [
      [{ jeton: null }, 401],
      [{ jeton: 'b'.repeat(64) }, 401], // inconnu ou expiré : la base ne le rend pas
      [{ jeton: 'pas-un-jeton' }, 401],
      [{ methode: 'POST' }, 405],
    ];
    for (const [options, attendu] of cas) {
      const { etat, appeler } = projet();
      const r = await appeler('uploads/demo/essai-crest/a.jpg', options);
      expect(r.status, JSON.stringify(options)).toBe(attendu);
      expect(etat.stockes).toEqual([]);
    }
    const { etat, appeler } = projet();
    const r = await appeler('travaux-geojson/essai-autre/a.geojson');
    expect(r.status).toBe(403);
    expect((await r.json()).erreur).toBe('Ce jeton ne vaut que pour essai-crest');
    expect(etat.stockes).toEqual([]);
  });

  test('0.100.4 - Un fichier déjà là n’est jamais remplacé, un fichier vide ou trop gros est refusé', async () => {
    const { etat, appeler } = projet({ deja: ['uploads/demo/essai-crest/a.jpg'] });
    const r = await appeler('uploads/demo/essai-crest/a.jpg');
    expect(r.status).toBe(409);
    expect(etat.notes).toEqual([]);

    expect((await appeler('uploads/demo/essai-crest/vide.pdf', { corps: '' })).status).toBe(400);
    expect((await appeler('uploads/demo/essai-crest/gros.pdf', { corps: new Uint8Array(OCTETS_MAX + 1) })).status).toBe(413);
    expect((await appeler('uploads/demo/essai-crest/page.html')).status).toBe(400);
    expect(etat.stockes).toEqual([]);
  });

  async function base() {
    const db = new PGlite();
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls; -- comme sur Supabase
      create table public.city_branding (ville text primary key);
      insert into public.city_branding values ('essai-crest'), ('metropole-lyon');
      grant usage on schema public to anon, authenticated, service_role;
      alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
      grant execute on all functions in schema public to anon, authenticated, service_role;
    `);
    for (const migration of ['20261214200000_depot_demo', '20270102090000_depot_tout_espace']) {
      await db.exec(readFileSync(`supabase/migrations/${migration}.sql`, 'utf8'));
    }
    return db;
  }
  async function en(db, role, sql) {
    await db.exec('begin');
    try {
      await db.exec(`set local role ${role}`);
      return (await db.query(sql)).rows;
    } finally {
      await db.exec('rollback');
    }
  }

  test('0.100.5 - La base ouvre un dépôt pour un espace qui existe et n’en garde que l’empreinte', async () => {
    const db = await base();
    const { rows: [{ jeton }] } = await db.query("select public.ouvrir_depot_demo('essai-crest') as jeton");
    expect(jeton).toMatch(/^[0-9a-f]{64}$/);
    const { rows: [ligne] } = await db.query("select empreinte, espace, extract(epoch from expire_at - created_at)::int as secondes from public.depot_demo_jetons");
    expect(ligne.empreinte).toBe(createHash('sha256').update(jeton).digest('hex'));
    expect(ligne.espace).toBe('essai-crest');
    expect(ligne.secondes).toBe(3 * 3600);

    await db.query("select public.ouvrir_depot_demo('metropole-lyon')");
    await expect(db.query("select public.ouvrir_depot_demo('essai-inconnu')")).rejects.toThrow(/Espace inconnu/);
  });

  test('0.100.6 - Les rôles de l’API n’ouvrent aucun dépôt et ne lisent ni jetons ni journal', async () => {
    const db = await base();
    for (const role of ['anon', 'authenticated', 'service_role']) {
      await expect(en(db, role, "select public.ouvrir_depot_demo('essai-crest')"), role).rejects.toThrow(/permission denied/);
    }
    for (const role of ['anon', 'authenticated']) {
      await expect(en(db, role, 'select * from public.depot_demo_jetons'), role).rejects.toThrow(/permission denied/);
      await expect(en(db, role, 'select * from public.depot_demo_fichiers'), role).rejects.toThrow(/permission denied/);
    }
    // La fonction (clé de service) lit les jetons et note les fichiers, sans rien d'autre
    await db.query("select public.ouvrir_depot_demo('essai-crest')");
    expect(await en(db, 'service_role', 'select count(*)::int as n from public.depot_demo_jetons')).toEqual([{ n: 1 }]);
    await expect(en(db, 'service_role', "update public.depot_demo_jetons set expire_at = now() + interval '1 year'")).rejects.toThrow(/permission denied/);
    await expect(en(db, 'service_role', 'delete from public.depot_demo_fichiers')).rejects.toThrow(/permission denied/);
  });
});
