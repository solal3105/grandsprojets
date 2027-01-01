// @ts-check
import { test, expect } from '@playwright/test';
import { PGlite } from '@electric-sql/pglite';
import { getStore } from '@netlify/blobs';
import { BlobsServer } from '@netlify/blobs/server';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sauvegarder } from '../netlify/functions/sauvegarde-fichiers-scheduled.mjs';
import {
  GARDE_CORBEILLE, aRemettre, cleDe, comparer, compartimentsVides, constatsDeSauvegarde, lireCle,
} from '../netlify/functions/lib/sauvegarde-fichiers.mjs';

/**
 * 0.126 - La sauvegarde des fichiers du stockage
 *
 * sauvegarde-fichiers-scheduled.mjs joué dans Node avec le vrai Netlify Blobs en
 * local (son serveur d'essai) et un faux projet Supabase : aucune requête réelle ne
 * part. La migration 20270102150000_sauvegarde_fichiers.sql rejouée dans PGlite.
 */

const HEURE = 60 * 60 * 1000;
const JOUR = 24 * HEURE;
const MIDI = Date.parse('2027-01-10T12:00:00Z');
const PHOTO = { compartiment: 'participer-photos', nom: 'lyon/photo d’arbre.jpg', version: MIDI - JOUR, type: 'image/jpeg', contenu: 'une photo' };
const ARRETE = { compartiment: 'op-chantier-documents', nom: 'dossier-1/arrete.pdf', version: MIDI - 2 * JOUR, type: 'application/pdf', contenu: 'un arrêté signé' };
const PLAN = { compartiment: 'op-chantier-documents', nom: 'dossier-2/plan.pdf', version: MIDI - 3 * JOUR, type: 'application/pdf', contenu: 'un plan' };

test.describe('0.126 - Sauvegarde des fichiers : ce qu’il y a à faire', () => {
  test('0.126.1 - Une copie porte le compartiment, le chemin et la version de son fichier', () => {
    const fichier = { compartiment: 'uploads', nom: 'pdfs/compte rendu @ mairie@2.pdf', version: 1_767_225_600_000 };
    expect(lireCle(cleDe(fichier))).toEqual(fichier);
    expect(lireCle('etat')).toBeNull();
  });

  test('0.126.2 - Se copient les fichiers neufs et les fichiers remplacés ; une copie sans fichier attend trente jours', () => {
    const remplace = { ...ARRETE, version: MIDI };
    const vieille = cleDe(PLAN);
    const bilan = comparer([PHOTO, remplace], [cleDe(PHOTO), cleDe(ARRETE), vieille, 'etat'], { [vieille]: new Date(MIDI - GARDE_CORBEILLE - HEURE).toISOString() }, MIDI);
    expect(bilan.aCopier).toEqual([remplace]);
    expect(bilan.corbeille).toEqual({ [cleDe(ARRETE)]: new Date(MIDI).toISOString(), [vieille]: expect.any(String) });
    expect(bilan.aEffacer).toEqual([vieille]);
    // Le fichier revenu sort de la corbeille
    expect(comparer([PLAN], [vieille], { [vieille]: '2026-01-01T00:00:00Z' }, MIDI)).toEqual({ aCopier: [], corbeille: {}, aEffacer: [] });
  });

  test('0.126.3 - Une restauration remet la dernière version de ce qui manque, sous le dossier demandé', () => {
    const copies = [cleDe(ARRETE), cleDe({ ...ARRETE, version: MIDI }), cleDe(PLAN), cleDe(PHOTO), 'etat'];
    const lues = (demande, presents) => aRemettre(demande, presents, copies).map(cleDe).sort();
    expect(lues({ compartiment: 'op-chantier-documents', dossier: '' }, [])).toEqual([cleDe({ ...ARRETE, version: MIDI }), cleDe(PLAN)].sort());
    expect(lues({ compartiment: 'op-chantier-documents', dossier: 'dossier-2/' }, [])).toEqual([cleDe(PLAN)]);
    expect(lues({ compartiment: 'op-chantier-documents', dossier: '' }, [{ ...PLAN, version: 1 }])).toEqual([cleDe({ ...ARRETE, version: MIDI })]);
  });

  test('0.126.4 - Un courriel part pour un retard de plus d’un jour, un compartiment vidé ou une copie abîmée, et pour rien d’autre', () => {
    const sain = { etat: { enRetardDepuis: null }, reste: 0, vides: [], essai: { ok: true }, maintenant: MIDI };
    expect(constatsDeSauvegarde(sain)).toEqual([]);
    expect(constatsDeSauvegarde({ ...sain, reste: 12, etat: { enRetardDepuis: new Date(MIDI - 3 * HEURE).toISOString() } })).toEqual([]);
    expect(constatsDeSauvegarde({
      ...sain, reste: 1, etat: { enRetardDepuis: new Date(MIDI - 30 * HEURE).toISOString() }, vides: ['image'], essai: { ok: false, raison: 'illisible' },
    })).toEqual([
      '1 fichier attend sa copie depuis plus d\'un jour.',
      'Le dossier « image » du stockage ne contient plus aucun fichier, alors que la sauvegarde en garde.',
      'Une copie relue au hasard n\'est plus bonne : illisible.',
    ]);
    expect(compartimentsVides([PHOTO], [cleDe(PHOTO), cleDe(ARRETE), 'etat'])).toEqual(['op-chantier-documents']);
  });
});

test.describe('0.126 - Sauvegarde des fichiers : copier, perdre, remettre', () => {
  test.describe.configure({ mode: 'serial' });

  const demandes = [];
  const courriels = [];
  const appelsBlobs = [];
  /** Le stockage de Supabase : chemin encodé, contenu. */
  let stockage = new Map();
  let fichiers = [];
  let serveur;
  let depot;
  let fetchDOrigine;
  const env = { ...process.env };

  const ranger = (...liste) => {
    fichiers = liste;
    stockage = new Map(liste.map((f) => [`${f.compartiment}/${f.nom}`, f]));
  };

  test.beforeAll(async () => {
    serveur = new BlobsServer({ directory: mkdtempSync(join(tmpdir(), 'sauvegarde-')), onRequest: ({ url }) => appelsBlobs.push(url) });
    const { port } = await serveur.start();
    const adresse = `http://localhost:${port}`;
    process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: adresse, uncachedEdgeURL: adresse, siteID: 'site', token: 'jeton' })).toString('base64');
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle-de-service';
    process.env.RESEND_API_KEY = 'cle-resend';
    depot = getStore({ name: 'sauvegarde-fichiers', region: 'eu-central-1', consistency: 'strong' });

    fetchDOrigine = globalThis.fetch;
    globalThis.fetch = async (cible, init = {}) => {
      const url = new URL(cible instanceof Request ? cible.url : String(cible));
      if (url.hostname === 'localhost') return fetchDOrigine(cible, init);
      if (url.pathname === '/rest/v1/rpc/fichiers_a_sauvegarder') {
        return Response.json(fichiers.map(({ contenu, ...f }) => ({ ...f, octets: Buffer.byteLength(contenu) })));
      }
      if (url.pathname === '/rest/v1/fichiers_restaurations') {
        if (init.method !== 'PATCH') return Response.json(demandes.filter((d) => !d.faite_le));
        Object.assign(demandes.find((d) => `eq.${d.id}` === url.searchParams.get('id')), JSON.parse(init.body));
        return new Response(null, { status: 204 });
      }
      const objet = decodeURIComponent(url.pathname).replace('/storage/v1/object/', '');
      if (url.pathname.startsWith('/storage/v1/object/')) {
        if (init.method !== 'POST') return stockage.has(objet) ? new Response(stockage.get(objet).contenu) : new Response('absent', { status: 404 });
        expect(init.headers['x-upsert'], 'un fichier présent ne se remplace jamais').toBe('false');
        const [compartiment, ...nom] = objet.split('/');
        ranger(...fichiers, { compartiment, nom: nom.join('/'), version: MIDI + 2 * HEURE, type: init.headers['Content-Type'], contenu: Buffer.from(init.body).toString() });
        return Response.json({});
      }
      if (url.hostname === 'api.resend.com') {
        courriels.push(JSON.parse(init.body));
        return Response.json({ id: 'envoi' });
      }
      throw new Error(`appel inattendu : ${url}`);
    };
  });

  test.afterAll(async () => {
    globalThis.fetch = fetchDOrigine;
    for (const cle of ['NETLIFY_BLOBS_CONTEXT', 'SUPABASE_SERVICE_ROLE_KEY', 'RESEND_API_KEY']) {
      if (env[cle] === undefined) delete process.env[cle]; else process.env[cle] = env[cle];
    }
    await serveur.stop();
  });

  test('0.126.5 - Le premier passage copie tout, à Francfort, et le suivant ne recopie rien', async () => {
    ranger(PHOTO, ARRETE, PLAN);
    expect(await sauvegarder(undefined, MIDI)).toEqual({ copies: 3, reste: 0, corbeille: 0 });
    expect(await depot.get(cleDe(PHOTO))).toBe('une photo');
    expect((await depot.getMetadata(cleDe(ARRETE))).metadata).toMatchObject({ type: 'application/pdf', sha256: expect.stringMatching(/^[0-9a-f]{64}$/) });
    expect(appelsBlobs.length).toBeGreaterThan(0);
    expect(appelsBlobs.filter((url) => !url.includes('eu-central-1')), 'une requête sans région irait aux États-Unis').toEqual([]);

    expect(await sauvegarder(undefined, MIDI + HEURE)).toEqual({ copies: 0, reste: 0, corbeille: 0 });
    expect(courriels).toEqual([]);
  });

  test('0.126.6 - Un fichier que le stockage ne rend pas reste en attente, et finit par s’annoncer', async () => {
    const perdu = { ...PLAN, nom: 'dossier-3/illisible.pdf', contenu: 'absent du stockage' };
    fichiers = [PHOTO, ARRETE, PLAN, perdu];
    expect(await sauvegarder(undefined, MIDI + 2 * HEURE)).toMatchObject({ copies: 0, reste: 1 });
    expect(courriels).toEqual([]);
    await sauvegarder(undefined, MIDI + 30 * HEURE);
    expect(courriels).toHaveLength(1);
    expect(courriels[0].subject).toBe('Alerte : la sauvegarde des fichiers a un problème');
    expect(courriels[0].text).toContain('1 fichier attend sa copie depuis plus d\'un jour.');
    courriels.length = 0;
  });

  test('0.126.7 - Des fichiers effacés par erreur reviennent à l’identique, et seulement ceux qu’on demande', async () => {
    ranger(PHOTO); // les deux documents de Chantiers ont disparu
    expect(await sauvegarder(undefined, MIDI + 31 * HEURE)).toMatchObject({ copies: 0, reste: 0, corbeille: 2 });

    demandes.push({ id: 1, compartiment: 'op-chantier-documents', dossier: 'dossier-1/', faite_le: null, fichiers: 0 });
    await sauvegarder(undefined, MIDI + 32 * HEURE);
    expect(demandes[0]).toMatchObject({ fichiers: 1, faite_le: expect.any(String) });
    expect([...stockage.keys()].sort()).toEqual(['op-chantier-documents/dossier-1/arrete.pdf', 'participer-photos/lyon/photo d’arbre.jpg']);
    expect(stockage.get('op-chantier-documents/dossier-1/arrete.pdf')).toMatchObject({ contenu: 'un arrêté signé', type: 'application/pdf' });
  });

  test('0.126.8 - Une copie abîmée ne repart pas, et le contrôle du jour la signale', async () => {
    ranger();
    await depot.set(cleDe(PHOTO), 'contenu changé', { metadata: { sha256: '0'.repeat(64), type: 'image/jpeg' } });
    for (const { key } of (await depot.list()).blobs) if (key !== cleDe(PHOTO) && key !== 'etat') await depot.delete(key);
    demandes.push({ id: 2, compartiment: 'participer-photos', dossier: '', faite_le: null, fichiers: 0 });
    await sauvegarder(undefined, MIDI + 60 * HEURE);
    expect(demandes[1]).toMatchObject({ fichiers: 0, faite_le: null });
    expect(stockage.size).toBe(0);
    expect(courriels).toHaveLength(1);
    expect(courriels[0].text).toMatch(/Une copie relue au hasard n'est plus bonne/);
    expect(courriels[0].text).toContain('« participer-photos » du stockage ne contient plus aucun fichier');
  });

  test('0.126.9 - Une copie sans fichier s’efface au bout de trente jours', async () => {
    await sauvegarder(undefined, MIDI + 60 * HEURE + GARDE_CORBEILLE + JOUR);
    expect((await depot.list()).blobs.map((b) => b.key)).toEqual(['etat']);
  });
});

test.describe('0.126 - Sauvegarde des fichiers : la base', () => {
  /** Une base avec le stockage de Supabase réduit à ce que la migration lit. */
  async function base() {
    const db = new PGlite();
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema storage;
      create table storage.objects (bucket_id text, name text, updated_at timestamptz default now(), metadata jsonb);
      insert into storage.objects values
        ('op-chantier-documents', 'd1/essai-de-sol.pdf', '2027-01-01T00:00:00.5Z', '{"size": 12, "mimetype": "application/pdf"}'),
        ('uploads', 'demo/grenoble/parc.jpg', '2026-12-01', '{"size": 3, "mimetype": "image/jpeg"}'),
        ('uploads', 'demo/essai-crest/halle.jpg', '2026-12-01', '{"size": 3, "mimetype": "image/jpeg"}'),
        ('uploads', 'pdfs/dossier', '2026-12-01', null);
    `);
    await db.exec(readFileSync('supabase/migrations/20270102150000_sauvegarde_fichiers.sql', 'utf8'));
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

  test('0.126.10 - La liste prend tout sauf les dossiers des cartes d’essai, pour la clé de service seule', async () => {
    const db = await base();
    const [{ liste }] = await en(db, 'service_role', 'select public.fichiers_a_sauvegarder() as liste');
    expect(liste).toEqual([
      { compartiment: 'op-chantier-documents', nom: 'd1/essai-de-sol.pdf', version: 1798761600500, octets: 12, type: 'application/pdf' },
      { compartiment: 'uploads', nom: 'demo/grenoble/parc.jpg', version: expect.any(Number), octets: 3, type: 'image/jpeg' },
    ]);
    for (const role of ['anon', 'authenticated']) {
      await expect(en(db, role, 'select public.fichiers_a_sauvegarder()'), role).rejects.toThrow(/permission denied/);
    }
  });

  test('0.126.11 - Aucun rôle de l’API n’ouvre de restauration ; la fonction lit les demandes et note ce qu’elle a fait', async () => {
    const db = await base();
    await db.query("insert into public.fichiers_restaurations (compartiment) values ('image')");
    for (const role of ['anon', 'authenticated']) {
      await expect(en(db, role, 'select * from public.fichiers_restaurations'), role).rejects.toThrow(/permission denied/);
    }
    for (const role of ['anon', 'authenticated', 'service_role']) {
      await expect(en(db, role, "insert into public.fichiers_restaurations (compartiment) values ('uploads')"), role).rejects.toThrow(/permission denied/);
    }
    expect(await en(db, 'service_role', "update public.fichiers_restaurations set fichiers = 2, faite_le = now() returning compartiment, dossier, fichiers"))
      .toEqual([{ compartiment: 'image', dossier: '', fichiers: 2 }]);
  });
});
