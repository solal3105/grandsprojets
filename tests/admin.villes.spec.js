// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Villes : ce que la base refuse à un administrateur de ville.
 *
 * Le compte de la suite est un administrateur de ville (test-e2e), pas un
 * super administrateur : la base refuse qu'il crée une ville (8.0.3) et qu'il
 * écrive ce qui appartient à une autre ville ou à toutes (8.5). Chaque refus
 * est un essai sans effet : rien n'est écrit tant que la base tient, et la
 * ligne est retirée aussitôt si elle ne tenait plus.
 *
 * La page Villes elle-même (page réservée, liste, formulaire, création) est
 * parcourue sur la base simulée (tests/unauth.administration.villes.spec.js).
 * Le cycle réel « créer puis supprimer une ville » demande un vrai super
 * administrateur : il n'est pas dans la suite. Les règles elles-mêmes sont
 * rejouées sur une base locale par supabase/tests/ecritures-par-ville.sql.
 */

// Une ville qui n'existe pas et qui n'est pas celle du compte : une ligne qui
// passerait malgré tout n'apparaîtrait sur aucune carte.
const OTHER_CITY = 'test-e2e-autre';
const RLS_REFUSAL = 'row-level security';

async function waitForBoot(page, path = '/admin/') {
  await page.goto(path);
  await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
}

/**
 * Tente une insertion en appel direct, avec la session du navigateur. Rend le
 * message d'erreur de la base. Si la base laissait passer la ligne, elle est
 * retirée aussitôt (et le test échoue sur le message attendu).
 */
async function tryInsert(page, table, row, match) {
  return page.evaluate(async ({ table, row, match }) => {
    const client = window.AuthModule.getClient();
    const { error } = await client.from(table).insert(row);
    if (!error) await client.from(table).delete().match(match);
    return error?.message || 'insertion acceptée';
  }, { table, row, match });
}

test.describe('8.0 - Villes : fermé à un administrateur de ville', () => {

  test('8.0.3 - La base refuse la création d\'une ville même en appel direct', async ({ page }) => {
    await waitForBoot(page);
    const message = await tryInsert(page, 'city_branding',
      { ville: OTHER_CITY, brand_name: 'Refus attendu', logo_url: '', dark_logo_url: '', favicon_url: '' },
      { ville: OTHER_CITY });
    expect(message).toContain(RLS_REFUSAL);
    const present = await page.evaluate(async (ville) => {
      const { data } = await window.AuthModule.getClient().from('city_branding').select('ville').eq('ville', ville);
      return (data || []).length;
    }, OTHER_CITY);
    expect(present).toBe(0);
  });
});

// ─────────────────────────────────────────────────────────
// 8.5 - Chaque écriture est limitée aux villes du compte
// ─────────────────────────────────────────────────────────
test.describe('8.5 - La base refuse d\'écrire hors de sa ville', () => {

  test('8.5.1 - Catégories, modules et projets d\'une autre ville', async ({ page }) => {
    await waitForBoot(page);
    expect(await tryInsert(page, 'category_icons',
      { ville: OTHER_CITY, category: 'refus-attendu', icon_class: 'fa-solid fa-ban' },
      { ville: OTHER_CITY, category: 'refus-attendu' })).toContain(RLS_REFUSAL);
    expect(await tryInsert(page, 'city_modules',
      { ville: OTHER_CITY, module_key: 'refus-attendu', label: 'Refus attendu', enabled: false },
      { ville: OTHER_CITY, module_key: 'refus-attendu' })).toContain(RLS_REFUSAL);
    expect(await tryInsert(page, 'contribution_uploads',
      { ville: OTHER_CITY, project_name: 'Refus attendu (essai)', category: 'refus-attendu' },
      { ville: OTHER_CITY, project_name: 'Refus attendu (essai)' })).toContain(RLS_REFUSAL);
  });

  test('8.5.2 - Dossier de concertation sans projet rattaché', async ({ page }) => {
    await waitForBoot(page);
    expect(await tryInsert(page, 'consultation_dossiers',
      { project_name: 'Refus attendu (essai)', category: 'refus-attendu', title: 'Refus attendu', pdf_url: 'https://example.invalid/refus-attendu.pdf' },
      { project_name: 'Refus attendu (essai)' })).toContain(RLS_REFUSAL);
  });

  test('8.5.3 - Catalogue des boutons de la carte, commun à toutes les villes', async ({ page }) => {
    await waitForBoot(page);
    expect(await tryInsert(page, 'ui_toggles',
      { key: 'refus-attendu', icon: 'fa-solid fa-ban', label: 'Refus attendu' },
      { key: 'refus-attendu' })).toContain(RLS_REFUSAL);
  });
});
