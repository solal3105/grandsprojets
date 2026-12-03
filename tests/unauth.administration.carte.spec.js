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
    await page.locator('#contrib-filter-cat [data-categorie="mobilité"]').click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(ligne(page, 104)).toBeVisible();
    // Un second clic sur la même pastille revient à toutes les catégories
    await page.locator('#contrib-filter-cat [data-categorie="mobilité"]').click();
    await expect(lignes(page)).toHaveCount(20);
  });

  test('20.2.7 - Les pastilles de catégorie comptent les projets de l\'onglet ouvert', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    const pastille = (cle) => page.locator(`#contrib-filter-cat [data-categorie="${cle}"]`);
    await expect(pastille('vélo')).toContainText('21');
    await expect(page.locator('#contrib-filter-cat').getByRole('button', { name: /Toutes/ })).toContainText('24');
    await onglet(page, 'pending').click();
    await expect(pastille('vélo')).toContainText('1');
    await expect(pastille('urbanisme')).toContainText('1');
    await expect(pastille('patrimoine')).toContainText('0');
    await expect(page.locator('#contrib-filter-cat').getByRole('button', { name: /Toutes/ })).toContainText('2');
    // Seul ce qui attend une validation porte un état dans la liste
    await onglet(page, '').click();
    await expect(ligne(page, 101).getByText('À valider')).toBeVisible();
    await expect(ligne(page, 103).getByText('À valider')).toHaveCount(0);
  });

  test('20.2.11 - La carte montre tous les projets de l\'onglet, pas seulement la page de la liste', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await expect(lignes(page)).toHaveCount(20);
    const nombre = page.locator('#contrib-carte-nombre');
    test.skip(!(await nombre.isVisible({ timeout: 8000 }).catch(() => false)), 'carte indisponible dans ce navigateur (MapLibre ou WebGL absent)');
    await expect(nombre).toHaveText('24 projets');
    // Changer de page ne change pas la carte
    await page.locator('#contrib-pagination').getByText('2', { exact: true }).click();
    await expect(lignes(page)).toHaveCount(4);
    await expect(nombre).toHaveText('24 projets');
    // L'onglet et la catégorie, eux, la filtrent
    await onglet(page, 'pending').click();
    await expect(nombre).toHaveText('2 projets');
    await onglet(page, '').click();
    await page.locator('#contrib-filter-cat [data-categorie="mobilité"]').click();
    await expect(nombre).toHaveText('1 projet');
  });

  test('20.2.8 - Sur un écran étroit, la liste laisse la place à la carte des projets', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await ouvrirAdministration(page, '/admin/contributions/');
    await expect(page.locator('#contrib-list-body')).toBeVisible();
    await page.getByRole('button', { name: 'Sur la carte' }).click();
    await expect(page.locator('#contrib-list-body')).toHaveCount(0);
    // La carte, ou, sans WebGL, ce qu'elle dit de son absence
    await expect(page.getByRole('region', { name: 'Carte des projets de la liste' }).or(page.getByText('La carte n\'a pas pu s\'afficher'))).toBeVisible();
    await expect(page.locator('#contrib-pagination')).toBeVisible();
    await page.getByRole('button', { name: 'En liste' }).click();
    await expect(lignes(page)).toHaveCount(20);
  });

  test('20.2.9 - La page d\'un projet dit ce que contient sa fiche, et mène à ce qui manque', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/104/');
    const fiche = page.getByRole('list', { name: 'Contenu de la fiche' });
    await expect(fiche).toBeVisible();
    await expect(page.getByText('3 sur 6')).toBeVisible();
    await expect(page.getByText('Publié sur la carte', { exact: true })).toBeVisible();
    await fiche.locator('[data-repere="article"]').click();
    await expect(page).toHaveURL(/\/admin\/contributions\/modifier\/104\/#cw-sect-article$/);
    await expect(page.locator('#cw-name')).toHaveValue('Nouvelle ligne de bus vers la gare');
  });

  test('20.2.10 - Un contributeur lit la fiche du projet d\'un autre sans lien vers le formulaire', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/103/', { role: 'invited' });
    const fiche = page.getByRole('list', { name: 'Contenu de la fiche' });
    await expect(fiche).toBeVisible();
    await expect(fiche.getByRole('button')).toHaveCount(0);
    await expect(page.locator('#sp-toggle-approve')).toHaveCount(0);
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
