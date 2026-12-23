// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, journal, ecrits, messages } from './fixtures/administration-simulee.js';

/**
 * 20.8 - Administration en Vue : Modules (super administrateur)
 *
 * Les modules d'un espace, ceux de sa carte publique et Diagnostic terrain,
 * réservé à ses administrateurs : allumer, ranger, renommer, supprimer,
 * ajouter, sur la base simulée (tests/fixtures/administration-simulee.js).
 */

const PAGE = '/admin/modules/';
const SUPER = { role: 'global' };
const cles = (page) => page.locator('#mod-list-body [role="listitem"]').evaluateAll((l) => l.map((x) => x.dataset.key));
const ligne = (page, cle) => page.locator(`#mod-list-body [role="listitem"][data-key="${cle}"]`);
const interrupteur = (page, nom) => page.getByRole('switch', { name: `Proposer ${nom} sur la carte publique` });
const actions = (page, nom) => page.getByRole('button', { name: `Actions du module ${nom}` }).click();

/** La dernière écriture du module `cle`, une fois qu'il y en a `n`. */
async function ecrit(page, cle, n = 1) {
  const duModule = async () => (await ecrits(page, 'upsert', 'city_modules')).filter((l) => l[2].module_key === cle);
  await expect.poll(async () => (await duModule()).length).toBe(n);
  return (await duModule()).at(-1)[2];
}

test.describe('20.8 - Modules', () => {

  test('20.8.1 - Liste dans l\'ordre des boutons de la carte', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await expect.poll(() => cles(page)).toEqual(['carte', 'travaux', 'participer']);
    await expect(ligne(page, 'participer').getByText('Éteint : la carte publique ne le propose pas.')).toBeVisible();
    await expect(ligne(page, 'carte').getByText('La carte des projets de l\'espace')).toBeVisible();
    // Les modules de la carte sont tous là : seul Diagnostic terrain reste à ajouter
    await page.locator('#mod-add-btn').click();
    await expect(page.locator('#mod-add-dialog button[data-key]')).toHaveCount(1);
    await expect(page.locator('#mod-add-dialog button[data-key="diagnostic"]')).toContainText('Diagnostic terrain');
  });

  test('20.8.2 - Allumer garde les réglages, un refus laisse l\'interrupteur tel quel', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await interrupteur(page, 'Signaler').click();
    const e = await ecrit(page, 'participer');
    expect(e).toMatchObject({ enabled: true, label: 'Signaler', sort_order: 2, config: { photos: true } });
    await expect(messages(page).filter({ hasText: 'Module Signaler allumé' })).toBeVisible();
    await expect(interrupteur(page, 'Signaler')).toHaveAttribute('aria-checked', 'true');

    await page.evaluate(() => { window.__modRefus = true; });
    await interrupteur(page, 'Carte').click();
    await expect(messages(page).filter({ hasText: 'n\'a pas été éteint' })).toBeVisible();
    await expect(interrupteur(page, 'Carte')).toHaveAttribute('aria-checked', 'true');
  });

  test('20.8.3 - Ranger : le premier ne monte pas, le dernier ne descend pas', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await actions(page, 'Carte');
    await expect(page.getByRole('menuitem', { name: 'Monter d\'un rang' })).toHaveAttribute('data-disabled', '');
    await page.keyboard.press('Escape');
    await actions(page, 'Signaler');
    await expect(page.getByRole('menuitem', { name: 'Descendre d\'un rang' })).toHaveAttribute('data-disabled', '');
    await page.getByRole('menuitem', { name: 'Monter d\'un rang' }).click();
    await expect.poll(() => cles(page)).toEqual(['carte', 'participer', 'travaux']);
    expect((await ecrit(page, 'participer')).sort_order).toBe(1);
    const travaux = await ecrit(page, 'travaux');
    expect(travaux.sort_order).toBe(2);
    // Les réglages propres au module voyagent avec lui
    expect(travaux.config).toMatchObject({ color: '#E8590C', layers_to_display: ['travaux'] });
  });

  test('20.8.4 - Renommer : nom vide refusé, réglages gardés', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await actions(page, 'Chantiers');
    await page.getByRole('menuitem', { name: 'Modifier le nom et l\'icône' }).click();
    await expect(page.getByLabel('Nom affiché')).toHaveValue('Chantiers');
    await page.getByLabel('Nom affiché').fill('');
    await page.locator('#mod-submit').click();
    await expect(page.locator('[data-slot="field-error"]').filter({ hasText: 'Donnez un nom au module.' })).toBeVisible();
    await page.getByLabel('Nom affiché').fill('Travaux');
    await page.locator('#mod-submit').click();
    const e = await ecrit(page, 'travaux');
    expect(e).toMatchObject({ label: 'Travaux', sort_order: 1, config: { color: '#E8590C' } });
    await expect(page.locator('#mod-form')).toBeHidden();
    await expect(ligne(page, 'travaux').getByText('Travaux', { exact: true })).toBeVisible();
  });

  test('20.8.5 - Supprimer : un refus rendu par l\'API est dit, puis la suppression rend l\'ajout possible', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    const supprimer = async () => {
      await actions(page, 'Signaler');
      await page.getByRole('menuitem', { name: 'Supprimer' }).click();
      await expect(page.getByRole('alertdialog')).toContainText('Pour le masquer seulement, éteignez-le.');
      await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer le module' }).click();
    };
    await page.evaluate(() => { window.__modRefusSuppression = true; });
    await supprimer();
    await expect(messages(page).filter({ hasText: 'n\'a pas été supprimé' })).toBeVisible();
    await expect(ligne(page, 'participer')).toHaveCount(1);

    await page.evaluate(() => { window.__modRefusSuppression = false; });
    await supprimer();
    await expect(ligne(page, 'participer')).toHaveCount(0);
    expect(await journal(page)).toContainEqual(['delete', 'city_modules', { ville: 'ville-exemple', module_key: 'participer' }]);

    // Seuls les modules manquants sont proposés ; il revient avec son modèle, à la fin
    await page.locator('#mod-add-btn').click();
    await expect(page.locator('#mod-add-dialog button[data-key]')).toHaveCount(2);
    await page.locator('#mod-add-dialog button[data-key="participer"]').click();
    const e = await ecrit(page, 'participer');
    expect(e).toMatchObject({ label: 'Signalement', icon_class: 'fa-solid fa-bullhorn', enabled: true, sort_order: 2 });
    // Les statuts et catégories de départ du Signalement sont créés avec lui
    await expect.poll(() => journal(page)).toContainEqual(['rpc', 'participer_seed_ville', { p_ville: 'ville-exemple' }]);
    await expect(messages(page).filter({ hasText: 'Module Signalement ajouté' })).toBeVisible();
    await expect.poll(() => cles(page)).toEqual(['carte', 'travaux', 'participer']);
  });

  test('20.8.6 - Espace sans module, lecture en échec', async ({ page }) => {
    await ouvrirAdministration(page, PAGE + '?mod=vide', SUPER);
    await expect(page.getByText('Aucun module', { exact: true })).toBeVisible();
    await page.addInitScript(() => { window.__modPanne = true; });
    await page.goto(PAGE);
    await expect(page.getByText('Les modules ne se sont pas chargés')).toBeVisible();
    await expect(page.locator('#mod-add-btn')).toHaveCount(0);
  });

  test('20.8.7 - Un administrateur de ville voit une page réservée et rien n\'est lu', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await expect(page.getByText('Page réservée aux super administrateurs')).toBeVisible();
    expect(await journal(page)).toEqual([]);
  });
  test('20.8.8 - Diagnostic terrain s\'ajoute comme les autres modules, et ses textes parlent des administrateurs, pas de la carte publique', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await page.locator('#mod-add-btn').click();
    await page.locator('#mod-add-dialog button[data-key="diagnostic"]').click();
    const e = await ecrit(page, 'diagnostic');
    expect(e).toMatchObject({ label: 'Diagnostic terrain', icon_class: 'fa-solid fa-magnifying-glass-chart', enabled: true, sort_order: 3, config: {} });
    await expect(messages(page).filter({ hasText: 'Module Diagnostic terrain ajouté : les administrateurs de l\'espace y ont accès.' })).toBeVisible();
    await expect.poll(() => cles(page)).toEqual(['carte', 'travaux', 'participer', 'diagnostic']);
    await expect(ligne(page, 'diagnostic')).toContainText('L\'assistant qui répond aux administrateurs');

    const ouvrirAuxAdministrateurs = page.getByRole('switch', { name: 'Ouvrir Diagnostic terrain aux administrateurs de l\'espace' });
    await ouvrirAuxAdministrateurs.click();
    expect(await ecrit(page, 'diagnostic', 2)).toMatchObject({ enabled: false });
    await expect(messages(page).filter({ hasText: 'Module Diagnostic terrain éteint : les administrateurs de l\'espace n\'y ont plus accès.' })).toBeVisible();
    await expect(ligne(page, 'diagnostic')).toContainText('Éteint : les administrateurs de l\'espace n\'y ont pas accès.');

    await actions(page, 'Diagnostic terrain');
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await expect(page.getByRole('alertdialog')).toContainText('questions posées, fichiers déposés');
  });

  test('20.8.12 - Une suppression que la base écarte sans erreur ne passe pas pour faite', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await page.evaluate(() => { window.__ecartees = ['city_modules']; });
    await actions(page, 'Signaler');
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer le module' }).click();
    await expect(messages(page).filter({ hasText: 'Le module Signaler n\'a pas été supprimé : votre compte n\'en a pas le droit, ou la suppression était déjà faite.' })).toBeVisible();
    await expect(ligne(page, 'participer')).toHaveCount(1);
    await expect(messages(page).filter({ hasText: 'Module Signaler supprimé.' })).toHaveCount(0);
  });
});
