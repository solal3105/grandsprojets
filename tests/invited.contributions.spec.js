// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Contributeur invité : ce que la base lui refuse.
 *
 * Ses écrans (liste filtrée sur ses projets, formulaire sans publication,
 * assistant de rédaction) sont parcourus sur la base simulée
 * (tests/unauth.administration.carte.spec.js, compte contributeur).
 */

async function waitForBoot(page, path = '/admin/') {
  await page.goto(path);
  await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
}

test.describe('2.8 - Contributions (rôle invited)', () => {

  test('2.8.10 - La base refuse à un contributeur les modules de sa ville et un dossier sans projet', async ({ page }) => {
    await waitForBoot(page);
    // Essais sans effet : rien n'est écrit tant que la base tient, et la ligne
    // est retirée aussitôt si elle ne tenait plus.
    const messages = await page.evaluate(async () => {
      const client = window.AuthModule.getClient();
      const attempt = async (table, row, match) => {
        const { error } = await client.from(table).insert(row);
        if (!error) await client.from(table).delete().match(match);
        return error?.message || 'insertion acceptée';
      };
      return [
        await attempt('city_modules',
          { ville: 'test-e2e', module_key: 'refus-attendu', label: 'Refus attendu', enabled: false },
          { ville: 'test-e2e', module_key: 'refus-attendu' }),
        await attempt('consultation_dossiers',
          { project_name: 'Refus attendu (essai)', category: 'refus-attendu', title: 'Refus attendu', pdf_url: 'https://example.invalid/refus-attendu.pdf' },
          { project_name: 'Refus attendu (essai)' }),
      ];
    });
    for (const message of messages) expect(message).toContain('row-level security');
  });

});
