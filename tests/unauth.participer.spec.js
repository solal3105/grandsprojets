// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Module Signalement (clé technique participer) - les endpoints publics.
 * L'écran du module sur la carte est parcouru par unauth.carte.spec.js
 * (section 0.7 : liste, détail, dépôt, garde-fous du formulaire, série de
 * points).
 *
 * Ce que ces tests garantissent :
 *  - les endpoints publics valident leurs entrées et, surtout, ne servent
 *    JAMAIS une donnée personnelle (email, hash d'IP, jetons) - test de fuite.
 *
 * Ville dédiée `test-e2e` : module activé + catégories/statuts seedés.
 * Aucun test ne fait de dépôt valide : un vrai dépôt enverrait un email et
 * créerait une ligne en production.
 *
 * NON testable ici (WebGL/flux email) : le placement du point par clic carte,
 * le parcours complet dépôt → confirmation → modération.
 */

const CITY = 'test-e2e';
const API = '/api/participer';

/* Les fonctions participer ont besoin de SUPABASE_SERVICE_ROLE_KEY. En prod
   elle est toujours là ; en local `netlify dev` ne l'injecte pas (même
   limite connue que demo-generate). Les tests qui en dépendent SAUTENT alors
   explicitement au lieu d'échouer - ajouter la clé dans `.env` pour les
   exécuter en local. */
let _serviceOk = null;
async function serviceConfigured(request) {
  if (_serviceOk === null) {
    const r = await request.get(`${API}/config?ville=${CITY}`);
    _serviceOk = r.status() === 200;
  }
  return _serviceOk;
}

const SKIP_MSG = 'SUPABASE_SERVICE_ROLE_KEY absente du contexte local - ajouter la clé dans .env';

test.describe('16.2 Participer - endpoints publics', () => {

  test('16.2.1 config sert l\'activation, les catégories et les statuts', async ({ request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    const r = await request.get(`${API}/config?ville=${CITY}`);
    expect(r.status()).toBe(200);
    const body = await r.json();
    expect(body.enabled).toBe(true);
    expect(body.categories.length).toBeGreaterThanOrEqual(1);
    expect(body.statuts).toHaveLength(7);
    // Les réglages exposés sont la whitelist publique, rien d'autre
    expect(body.settings).not.toHaveProperty('notify_email');
    expect(body.settings).not.toHaveProperty('quota_ip_jour');
  });

  test('16.2.2 config refuse une ville invalide', async ({ request }) => {
    const r = await request.get(`${API}/config?ville=<script>`);
    expect(r.status()).toBe(400);
  });

  test('16.2.3 submit refuse un email invalide', async ({ request }) => {
    const r = await request.post(`${API}/submit`, {
      data: { ville: CITY, category_key: 'chantier', lat: 45.7, lng: 4.8, email: 'pas-un-email' },
    });
    expect(r.status()).toBe(400);
  });

  test('16.2.4 submit refuse une catégorie inconnue', async ({ request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    const r = await request.post(`${API}/submit`, {
      data: { ville: CITY, category_key: 'inexistante', lat: 45.7, lng: 4.8, email: 'habitant@example.org' },
    });
    expect(r.status()).toBe(400);
  });

  test('16.2.4b submit refuse un identifiant de navigateur qui n\'est pas un UUID', async ({ request }) => {
    const r = await request.post(`${API}/submit`, {
      data: {
        ville: CITY, category_key: 'chantier', lat: 45.7, lng: 4.8,
        email: 'habitant@example.org', appareil: 'eq.x,or=(1)',
      },
    });
    expect(r.status()).toBe(400);
  });

  test('16.2.5 submit avec honeypot rempli répond ok sans rien créer', async ({ request }) => {
    const r = await request.post(`${API}/submit`, {
      data: {
        ville: CITY, category_key: 'chantier', lat: 45.7, lng: 4.8,
        email: 'robot@example.org', website: 'https://spam.example',
      },
    });
    expect(r.status()).toBe(200);
    expect((await r.json()).ok).toBe(true);
  });

  test('16.2.6 geojson ne fuit JAMAIS une donnée personnelle', async ({ request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    const r = await request.get(`${API}/geojson?ville=${CITY}`);
    expect(r.status()).toBe(200);
    const raw = await r.text();
    const body = JSON.parse(raw);
    expect(body.type).toBe('FeatureCollection');
    // Test de fuite : aucune de ces clés ne doit exister dans la réponse
    for (const interdit of ['"email"', 'ip_hash', 'confirm_token', 'suivi_token', 'photo_path']) {
      expect(raw).not.toContain(interdit);
    }
  });

  test('16.2.7 detail valide ses paramètres', async ({ request }) => {
    test.skip(!(await serviceConfigured(request)), SKIP_MSG);
    expect((await request.get(`${API}/detail?token=pas-un-uuid`)).status()).toBe(400);
    expect((await request.get(`${API}/detail?ville=${CITY}&id=00000000-0000-4000-8000-000000000000`)).status()).toBe(404);
  });

  test('16.2.8 update exige une authentification', async ({ request }) => {
    const r = await request.post(`${API}/update`, {
      data: { action: 'set_statut', ville: CITY, id: '00000000-0000-4000-8000-000000000000', statut_key: 'resolu' },
    });
    expect(r.status()).toBe(401);
  });

  test('16.2.9 retrait exige un motif', async ({ request }) => {
    const r = await request.post(`${API}/retrait`, {
      data: { ville: CITY, id: '00000000-0000-4000-8000-000000000000' },
    });
    expect(r.status()).toBe(400);
  });
});
