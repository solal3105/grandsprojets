// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Référencement : le réglage city_branding.indexable, que seul un super
 * administrateur change (garde city_indexing_guard, journal city_indexing_log).
 *
 * Le compte de la suite est un administrateur de ville (test-e2e) : la base
 * refuse son écriture quoi qu'il arrive (19.1.3) et lui cache le journal
 * (19.1.4). L'écran lui-même (page réservée, liste, recherche, bascule) est
 * parcouru sur la base simulée (tests/unauth.administration.*.spec.js) ; ses
 * calculs et ses textes sont essayés sans écran
 * (tests/unauth.referencement-modele.spec.js).
 */

async function waitForBoot(page, path = '/admin/') {
  await page.goto(path);
  await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
}

/** Lecture directe en base avec la session du navigateur (client Supabase de l'admin). */
async function readIndexable(page, ville) {
  return page.evaluate(async (v) => {
    const client = window.AuthModule.getClient();
    const { data } = await client.from('city_branding').select('indexable').eq('ville', v).single();
    return data?.indexable;
  }, ville);
}

test.describe('19.1 - Référencement : fermé à un administrateur de ville', () => {

  test('19.1.3 - La base refuse le changement même en appel direct (garde)', async ({ page }) => {
    await waitForBoot(page);
    // test-e2e est retiré des moteurs : proposer l'espace serait un vrai changement.
    // Si la garde tombait, la ligne basculerait pour de bon : le test le verrait
    // à la lecture qui suit, et la valeur serait à remettre à la main.
    const result = await page.evaluate(async () => {
      const client = window.AuthModule.getClient();
      const { error } = await client
        .from('city_branding')
        .update({ indexable: true })
        .eq('ville', 'test-e2e')
        .select('ville, indexable');
      return { message: error?.message || null, code: error?.code || null };
    });
    expect(result.message, JSON.stringify(result)).toContain('super administrateur');
    expect(await readIndexable(page, 'test-e2e')).toBe(false);
  });

  test('19.1.4 - Le journal est invisible, la vue d\'ensemble lisible sans le dernier changement', async ({ page }) => {
    await waitForBoot(page);
    const { logCount, logError, row, rowError } = await page.evaluate(async () => {
      const client = window.AuthModule.getClient();
      const log = await client.from('city_indexing_log').select('id');
      const overview = await client.from('city_indexing_overview').select('*').eq('ville', 'test-e2e').single();
      return {
        logCount: (log.data || []).length,
        logError: log.error?.message || null,
        row: overview.data,
        rowError: overview.error?.message || null,
      };
    });
    expect(logError).toBeNull();
    expect(logCount).toBe(0);
    expect(rowError).toBeNull();
    expect(row.ville).toBe('test-e2e');
    expect(row.indexable).toBe(false);
    expect(typeof row.fiches_publiques).toBe('number');
    // Le dernier changement vient du journal : la RLS le cache à ce compte
    expect(row.last_changed_at).toBeNull();
    expect(row.last_changed_by_email).toBeNull();
  });
});
