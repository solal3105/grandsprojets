// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, journal, messages } from './fixtures/administration-simulee.js';

/**
 * 20.2 - Administration en Vue : Carte (section contributions)
 *
 * Les projets de l'espace (liste, page d'un projet, formulaire) et leurs
 * catégories, sur la base simulée (tests/fixtures/administration-simulee.js).
 * Dans cette base, deux projets attendent leur validation, dont un proposé par
 * le compte connecté, et vingt-deux sont publiés.
 */

const TRACE = { name: 'trace.geojson', mimeType: 'application/geo+json', buffer: Buffer.from(JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [4.835, 45.764] } }] })) };
const lignes = (page) => page.locator('#contrib-list-body li[data-id]');
const ligne = (page, id) => page.locator(`#contrib-list-body li[data-id="${id}"]`);
const onglet = (page, statut) => page.locator(`#contrib-tabs [data-status="${statut}"]`);
const ecrits = async (page, type) => (await journal(page)).filter((l) => l[0] === type);

test.describe('20.2 - Carte', () => {

  test('20.2.1 - Liste : onglets, pages, recherche et filtre de catégorie', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await expect(lignes(page)).toHaveCount(20);
    await expect(onglet(page, '')).toContainText('24');
    await expect(onglet(page, 'pending')).toContainText('2');
    await page.locator('#contrib-pagination').getByText('2', { exact: true }).click();
    await expect(lignes(page)).toHaveCount(4);

    await onglet(page, 'pending').click();
    await expect(lignes(page)).toHaveCount(2);
    await onglet(page, '').click();
    await page.getByLabel('Rechercher un projet par son nom ou sa description').fill('coteaux');
    await expect(lignes(page)).toHaveCount(1);
    await expect(ligne(page, 103)).toBeVisible();
    await page.getByLabel('Rechercher un projet par son nom ou sa description').fill('');
    await page.locator('#contrib-filter-cat').click();
    await page.getByRole('option', { name: 'Mobilité' }).click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(ligne(page, 104)).toBeVisible();
  });

  test('20.2.2 - Publier un projet depuis la liste, le supprimer après confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await onglet(page, 'pending').click();
    await ligne(page, 101).locator('[data-action="approve"]').click();
    await expect(messages(page).filter({ hasText: 'Projet publié sur la carte' })).toBeVisible();
    expect(await ecrits(page, 'approve')).toEqual([['approve', 101, true]]);
    await expect(lignes(page)).toHaveCount(1);
    await expect(onglet(page, 'pending')).toContainText('1');

    await ligne(page, 102).getByRole('button', { name: 'Actions du projet Piste cyclable de la route de Lyon' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('« Piste cyclable de la route de Lyon » sera supprimé définitivement');
    await dialogue.getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Projet supprimé' })).toBeVisible();
    expect(await ecrits(page, 'delete')).toEqual([['delete', 102]]);
    await expect(lignes(page)).toHaveCount(0);
    await expect(page.getByText('Rien à valider')).toBeVisible();
  });

  test('20.2.3 - La page d\'un projet le retire de la carte', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await ligne(page, 103).getByRole('link', { name: 'Sentier des coteaux' }).click();
    await expect(page).toHaveURL(/\/admin\/contributions\/103\/$/);
    await expect(page.getByRole('heading', { name: 'Sentier des coteaux', level: 1 })).toBeVisible();
    await page.locator('#sp-toggle-approve').click();
    await expect(messages(page).filter({ hasText: 'Projet retiré de la carte' })).toBeVisible();
    expect(await ecrits(page, 'approve')).toEqual([['approve', 103, false]]);
  });

  test('20.2.4 - Créer un projet : ce qui manque est dit, puis il est publié avec son tracé', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await page.locator('#contrib-new').click();
    await expect(page).toHaveURL(/\/admin\/contributions\/nouveau\/$/);
    await page.locator('#cw-submit').click();
    await expect(messages(page).filter({ hasText: 'Il manque le nom, la catégorie et l\'emplacement du projet.' })).toBeVisible();
    expect(await ecrits(page, 'create')).toHaveLength(0);

    await page.locator('#cw-name').fill('Halle gourmande du marché');
    await page.locator('#cw-cat-pills').getByText('Urbanisme', { exact: true }).click();
    await page.locator('#cw-geojson-file').setInputFiles(TRACE);
    await expect(page.locator('#cw-geojson-name')).toHaveText('trace.geojson');
    await page.locator('#cw-official-url').fill('ville-exemple.fr/halle');
    await page.locator('#cw-submit').click();
    await expect(page.locator('[data-slot="field-error"]').filter({ hasText: 'commence par https://' })).toBeVisible();
    await page.locator('#cw-official-url').fill('https://ville-exemple.fr/halle');
    await page.locator('#cw-submit').click();

    await expect(messages(page).filter({ hasText: /^Projet (publié sur la carte|enregistré, pas encore sur la carte)$/ })).toBeVisible();
    const [[, id, nom, categorie]] = await ecrits(page, 'create');
    expect([nom, categorie]).toEqual(['Halle gourmande du marché', 'urbanisme']);
    expect(await ecrits(page, 'geojson')).toEqual([['geojson', id, 1]]);
  });

  test('20.2.5 - Un contributeur propose un projet, et ne modifie pas celui d\'un autre', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/', { role: 'invited' });
    await expect(page.locator('#cw-publish')).toHaveCount(0);
    await page.locator('#cw-name').fill('Banc devant la médiathèque');
    await page.locator('#cw-cat-pills').getByText('Urbanisme', { exact: true }).click();
    await page.locator('#cw-geojson-file').setInputFiles(TRACE);
    await page.locator('#cw-submit').click();
    await expect(messages(page).filter({ hasText: 'Projet proposé : un administrateur de l\'espace va le relire.' })).toBeVisible();

    await page.goto('/admin/contributions/modifier/103/?vue=1');
    await expect(messages(page).filter({ hasText: 'Vous ne pouvez modifier que les projets que vous avez proposés.' })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/contributions\/103\/$/);
  });

  test('20.2.6 - Catégories en onglet : un nom est demandé, puis la catégorie est créée', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/categories/');
    await expect(page.locator('#cat-list > li')).toHaveCount(4);
    await page.locator('#cat-add-btn').click();
    await page.locator('#cat-form-submit').click();
    await expect(page.locator('#cat-form-card [data-slot="field-error"]').filter({ hasText: 'Donnez un nom à la catégorie.' })).toBeVisible();
    await page.locator('#cat-name').fill('Mobilité');
    await page.locator('#cat-form-submit').click();
    await expect(page.locator('#cat-form-card [data-slot="field-error"]').filter({ hasText: 'porte déjà ce nom' })).toBeVisible();
    await page.locator('#cat-name').fill('Culture');
    await page.locator('#cat-form-submit').click();
    await expect(messages(page).filter({ hasText: 'Catégorie créée' })).toBeVisible();
    expect(await ecrits(page, 'cat-create')).toEqual([['cat-create', 'culture']]);
    await expect(page.locator('#cat-list > li')).toHaveCount(5);
  });
});
