// @ts-check
import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../netlify/functions/lib/http.mjs';

/**
 * Projets de la carte : ce que seule la vraie base peut dire.
 *
 * Les écrans de la page Carte (liste, page d'un projet, formulaire,
 * catégories) sont parcourus sur la base simulée
 * (tests/unauth.administration.carte.spec.js). Reste ici la règle du
 * stockage : le fichier d'un projet déposé par un contributeur part avec le
 * projet quand un administrateur le supprime (can_write_upload).
 */

async function waitForBoot(page, path = '/admin/') {
  await page.goto(path);
  await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
}

test.describe('2.9 - Fichiers d’une contribution supprimés avec elle', () => {
  test('2.9.1 - L’administrateur supprime la contribution d’un contributeur, fichier compris', async ({ page }) => {
    // Le contributeur dépose lui-même son tracé : le fichier lui appartient, pas à l'administrateur.
    const contributor = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    const { error: signInError } = await contributor.auth.signInWithPassword({ email: process.env.TEST_INVITED_EMAIL, password: process.env.TEST_INVITED_PASSWORD });
    expect(signInError).toBeNull();
    const name = `E2E-Stockage-${Date.now()}`;
    const path = `geojson/projects/e2e-stockage/${name.toLowerCase()}.geojson`;
    const { error: uploadError } = await contributor.storage.from('uploads').upload(path, new Blob([JSON.stringify({ type: 'FeatureCollection', features: [] })], { type: 'application/geo+json' }), { upsert: false, contentType: 'application/geo+json' });
    expect(uploadError).toBeNull();
    const url = contributor.storage.from('uploads').getPublicUrl(path).data.publicUrl;
    const { error: insertError } = await contributor.from('contribution_uploads').insert({ project_name: name, category: 'Test', ville: 'test-e2e', geojson_url: url, approved: false });
    expect(insertError).toBeNull();
    try {
      const { data: row } = await contributor.from('contribution_uploads').select('id').eq('project_name', name).single();
      // L'administrateur le supprime depuis la page Carte, comme tout le monde
      await waitForBoot(page, '/admin/contributions/');
      await page.getByLabel('Rechercher un projet par son nom ou sa description').fill(name);
      const ligne = page.locator(`#contrib-list-body li[data-id="${row.id}"]`);
      await ligne.getByRole('button', { name: `Actions du projet ${name}` }).click();
      await page.getByRole('menuitem', { name: 'Supprimer' }).click();
      await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer' }).click();
      await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'Projet supprimé' })).toBeVisible({ timeout: 15000 });
      const { data: reste } = await contributor.from('contribution_uploads').select('id').eq('id', row.id);
      expect(reste).toEqual([]);
      await expect.poll(async () => (await fetch(`${url}?v=${Date.now()}`)).status, { timeout: 10000 }).not.toBe(200);
    } finally {
      // Sans déconnexion : elle révoquerait la session des essais du contributeur qui tournent en parallèle.
      await contributor.from('contribution_uploads').delete().eq('project_name', name);
      await contributor.storage.from('uploads').remove([path]);
    }
  });
});
