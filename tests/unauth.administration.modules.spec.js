// @ts-check
import { test, expect } from '@playwright/test';
import { ICONES_DE_DEPART, iconeDeLaGamme } from '../admin-src/src/lib/icone-choisie.js';
import { ouvrirAdministration, journal, messages, table } from './fixtures/administration-simulee.js';

/**
 * 20.8 - Administration en Vue : Modules (super administrateur)
 *
 * Les modules d'un espace, ceux de sa carte publique et Diagnostic terrain,
 * réservé à ses administrateurs : allumer, ranger, renommer, supprimer,
 * ajouter, sur la base simulée (tests/fixtures/administration-simulee.js).
 * Chaque écriture ne porte que ce qu'elle change.
 */

const PAGE = '/admin/modules/';
const SUPER = { role: 'global' };
const cles = (page) => page.locator('#mod-list-body [role="listitem"]').evaluateAll((l) => l.map((x) => x.dataset.key));
const ligne = (page, cle) => page.locator(`#mod-list-body [role="listitem"][data-key="${cle}"]`);
const interrupteur = (page, nom) => page.getByRole('switch', { name: `Proposer ${nom} sur la carte publique` });
const actions = (page, nom) => page.getByRole('button', { name: `Actions du module ${nom}` }).click();

/** La dernière écriture du module `cle`, une fois qu'il y en a `n` : la ligne ajoutée, ou les seules colonnes changées. */
async function ecrit(page, cle, n = 1) {
  const duModule = async () => (await journal(page))
    .filter(([op, t, ligne]) => t === 'city_modules' && ['insert', 'update'].includes(op) && ligne.module_key === cle)
    .map(([op, , ligne, colonnes]) => (op === 'insert' ? ligne : colonnes));
  await expect.poll(async () => (await duModule()).length).toBe(n);
  return (await duModule()).at(-1);
}
const enBase = async (page, cle) => (await table(page, 'city_modules')).find((m) => m.module_key === cle);
/** Ce qu'une autre page, ou une autre personne, change pendant que celle-ci reste ouverte. */
const changerAilleurs = (page, cle, champs) => page.evaluate(([k, c]) => {
  const m = window.__base.tables.city_modules.find((x) => x.module_key === k);
  Object.assign(m, c, { config: { ...m.config, ...c.config } });
}, [cle, champs]);
const quand = expect.any(String);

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
    expect(await ecrit(page, 'participer')).toEqual({ enabled: true, updated_at: quand });
    expect(await enBase(page, 'participer')).toMatchObject({ enabled: true, label: 'Signaler', sort_order: 2, config: { photos: true } });
    await expect(messages(page).filter({ hasText: 'Module Signaler allumé' })).toBeVisible();
    await expect(interrupteur(page, 'Signaler')).toHaveAttribute('aria-checked', 'true');

    await page.evaluate(() => { window.__modRefus = true; });
    await interrupteur(page, 'Carte').click();
    await expect(messages(page).filter({ hasText: 'Le module Carte n\'a pas été éteint : votre compte n\'en a pas le droit.' })).toBeVisible();
    await expect(interrupteur(page, 'Carte')).toHaveAttribute('aria-checked', 'true');
  });

  test('20.8.15 - RÉGRESSION : allumer Signalement sans adresse où les recevoir le dit aussitôt', async ({ page }) => {
    await ouvrirAdministration(page, `${PAGE}?sig=sans-adresse`, SUPER);
    await interrupteur(page, 'Signaler').click();
    await expect(messages(page).last()).toContainText('aucune adresse ne reçoit ses signalements');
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
    expect(await ecrit(page, 'participer')).toEqual({ sort_order: 1, updated_at: quand });
    expect(await ecrit(page, 'travaux')).toEqual({ sort_order: 2, updated_at: quand });
    // Les réglages propres au module restent en place
    expect((await enBase(page, 'travaux')).config).toMatchObject({ color: '#E8590C', layers_to_display: ['travaux'] });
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
    expect(await ecrit(page, 'travaux')).toEqual({ label: 'Travaux', icon_class: 'fa-solid fa-helmet-safety', updated_at: quand });
    expect(await enBase(page, 'travaux')).toMatchObject({ label: 'Travaux', sort_order: 1, config: { color: '#E8590C' } });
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
    await expect(messages(page).filter({ hasText: 'Le module Signaler n\'a pas été supprimé : votre compte n\'en a pas le droit.' })).toBeVisible();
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
    const refus = page.getByText('votre compte n\'en a pas le droit. Rechargez la page pour voir vos droits à jour.');
    await expect(refus).toBeVisible();
    // La phrase de la base, sans majuscule pour suivre « … : », en prend une seule dans l'état vide
    expect(await refus.evaluate((p) => getComputedStyle(p, '::first-letter').textTransform)).toBe('uppercase');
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

  test('20.8.9 - Un réglage fait ailleurs pendant que la page est ouverte reste : renommer n\'écrit que le nom et l\'icône', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await expect(interrupteur(page, 'Chantiers')).toHaveAttribute('aria-checked', 'true');
    // Pendant ce temps, Travaux est éteint et passe sur un flux, depuis une autre page
    await changerAilleurs(page, 'travaux', { enabled: false, config: { source_type: 'url', url: 'https://data.ville-exemple.fr/chantiers.geojson', color: '#1D4ED8' } });
    await actions(page, 'Chantiers');
    await page.getByRole('menuitem', { name: 'Modifier le nom et l\'icône' }).click();
    await page.getByLabel('Nom affiché').fill('Travaux en ville');
    await page.locator('#mod-submit').click();
    await expect(messages(page).filter({ hasText: 'Module Travaux en ville enregistré.' })).toBeVisible();
    expect(await ecrit(page, 'travaux')).toEqual({ label: 'Travaux en ville', icon_class: 'fa-solid fa-helmet-safety', updated_at: quand });
    expect(await enBase(page, 'travaux')).toMatchObject({ label: 'Travaux en ville', enabled: false, config: { source_type: 'url', color: '#1D4ED8' } });
    // La ligne montre la base, pas la lecture d'avant
    await expect(interrupteur(page, 'Travaux en ville')).toHaveAttribute('aria-checked', 'false');
  });

  test('20.8.10 - Un module ajouté entre-temps ailleurs n\'est pas écrasé : la liste est relue', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await expect.poll(() => cles(page)).toEqual(['carte', 'travaux', 'participer']);
    // La liste lue, le module est ajouté depuis une autre page
    await page.evaluate(() => window.__base.tables.city_modules.push({ ville: 'ville-exemple', module_key: 'diagnostic', label: 'Diagnostic', icon_class: 'fa-solid fa-magnifying-glass-chart', sort_order: 3, enabled: false, config: { ouvert: true } }));
    await page.locator('#mod-add-btn').click();
    await page.locator('#mod-add-dialog button[data-key="diagnostic"]').click();
    await expect(messages(page).filter({ hasText: 'Le module Diagnostic terrain était déjà dans l\'espace : la liste vient d\'être relue.' })).toBeVisible();
    await expect.poll(() => cles(page)).toEqual(['carte', 'travaux', 'participer', 'diagnostic']);
    expect(await enBase(page, 'diagnostic')).toMatchObject({ label: 'Diagnostic', enabled: false, config: { ouvert: true } });
  });

  test('20.8.11 - La page réservée ne parle des réglages de Travaux qu\'à qui peut les ouvrir', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await expect(page.getByText('Les réglages propres à chaque module restent dans sa page, comme Travaux.')).toBeVisible();
    await ouvrirAdministration(page, PAGE, { role: 'invited' });
    await expect(page.getByText('Ajouter, retirer ou renommer un module de la carte publique se demande à un super administrateur.')).toBeVisible();
    await expect(page.getByText('comme Travaux')).toHaveCount(0);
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

  test('20.8.13 - Un module porte l\'icône de la gamme tant que l\'espace n\'en a pas choisi une autre', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await expect(ligne(page, 'travaux').locator('img')).toBeVisible();
    await actions(page, 'Chantiers');
    await page.getByRole('menuitem', { name: 'Modifier le nom et l\'icône' }).click();
    const reprendre = page.getByRole('button', { name: 'Reprendre l\'icône d\'origine du module' });
    await expect(reprendre).toBeHidden();
    await page.getByRole('group', { name: 'Icônes' }).getByRole('button', { name: 'Marteau' }).click();
    await expect(reprendre).toBeVisible();
    await page.locator('#mod-submit').click();
    expect(await ecrit(page, 'travaux')).toMatchObject({ icon_class: 'fa-solid fa-hammer' });
    await expect(ligne(page, 'travaux').locator('i.fa-hammer')).toBeVisible();
    await expect(ligne(page, 'travaux').locator('img')).toHaveCount(0);

    // Le choix se rend d'un bouton
    await actions(page, 'Chantiers');
    await page.getByRole('menuitem', { name: 'Modifier le nom et l\'icône' }).click();
    await reprendre.click();
    await page.locator('#mod-submit').click();
    expect(await ecrit(page, 'travaux', 2)).toMatchObject({ icon_class: 'fa-solid fa-helmet-safety' });
    await expect(ligne(page, 'travaux').locator('img')).toBeVisible();
  });

  test('20.8.14 - L\'icône de départ se reconnaît sous ses deux écritures', () => {
    for (const [cle, depart] of Object.entries(ICONES_DE_DEPART)) {
      expect(iconeDeLaGamme(cle, depart)).toBe(true);
      expect(iconeDeLaGamme(cle, depart.replace('fa-solid', 'fas'))).toBe(true);
      expect(iconeDeLaGamme(cle, '')).toBe(true);
      expect(iconeDeLaGamme(cle, 'fa-solid fa-music')).toBe(false);
    }
    // Un module que la gamme ne connaît pas garde l'icône de sa ligne
    expect(iconeDeLaGamme('inconnu', 'fa-solid fa-map')).toBe(false);
  });
});
