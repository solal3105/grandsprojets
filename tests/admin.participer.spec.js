// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Signalement : ce que la base sert à un compte connecté.
 *
 * Les écrans du module (file, catégories, statuts, réglages) sont parcourus
 * sur la base simulée (tests/unauth.administration.signalement.spec.js) ; le
 * contrat des fonctions publiques est couvert par unauth.participer.spec.js.
 * Reste ici ce que seule la vraie base peut dire : les colonnes privées d'un
 * signalement ne sont jamais servies, même à l'administrateur de la ville.
 */

async function waitForBoot(page, path = '/admin/') {
  await page.goto(path);
  await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
}

test.describe('17.1 - Signalements : colonnes privées', () => {
  test('17.1.3 - La base refuse de servir email et jetons à un compte connecté', async ({ page }) => {
    await waitForBoot(page);
    const res = await page.evaluate(async () => {
      const client = window.AuthModule?.getClient();
      const out = {};
      for (const col of ['email', 'ip_hash', 'suivi_token', 'confirm_token']) {
        const { error } = await client.from('participer_signalements').select(col).limit(1);
        out[col] = Boolean(error);
      }
      const { error: safeErr } = await client.from('participer_signalements').select('id,reference').limit(1);
      out.lectureNormale = !safeErr;
      return out;
    });
    expect(res).toEqual({ email: true, ip_hash: true, suivi_token: true, confirm_token: true, lectureNormale: true });
  });
});
