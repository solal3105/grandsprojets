// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, journal, messages } from './fixtures/administration-simulee.js';

/**
 * 20.4 - Administration en Vue : Travaux
 *
 * Les chantiers de l'espace (liste, création, modification) et les réglages
 * du module, sur la base simulée (tests/fixtures/administration-simulee.js).
 */

const TRACE = { name: 'trace.geojson', mimeType: 'application/geo+json', buffer: Buffer.from(JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[4.83, 45.76], [4.84, 45.765]] } }] })) };
const lignes = (page) => page.locator('#travaux-list-body [role="listitem"]');
const champErreur = (page, texte) => page.locator('[data-slot="field-error"]').filter({ hasText: texte });
const barre = (page) => page.getByText('Modifications non enregistrées');
const ecrits = async (page, type) => (await journal(page)).filter((l) => l[0] === type);

test.describe('20.4 - Travaux', () => {

  test('20.4.1 - Créer un chantier : champs vérifiés, tracé importé, publié', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/');
    await page.locator('#tw-new').click();
    await expect(page).toHaveURL(/\/admin\/travaux\/nouveau\/$/);
    const publier = page.getByRole('button', { name: 'Publier le chantier' });
    await publier.click();
    await expect(messages(page).filter({ hasText: 'Il manque le nom et l\'emplacement du chantier' })).toBeVisible();
    await expect(champErreur(page, 'Donnez un nom au chantier.')).toBeVisible();
    await expect(champErreur(page, 'Dessinez')).toBeVisible();

    await page.getByLabel('Nom du chantier').fill('Reprise des trottoirs, rue Garibaldi');
    await page.getByLabel('Nature des travaux').fill('Voirie');
    await page.locator('[data-val="a_venir"]').click();
    await page.getByLabel('Début').fill('2027-03-10');
    await page.getByLabel('Fin').fill('2027-02-01');
    await page.locator('#cw-geojson-file').setInputFiles(TRACE);
    await expect(champErreur(page, 'Donnez un nom')).toHaveCount(0);
    await publier.click();
    await expect(champErreur(page, 'La fin ne peut pas précéder le début.')).toBeVisible();
    await page.getByLabel('Fin').fill('2027-06-30');
    await publier.click();

    await expect(messages(page).filter({ hasText: 'Chantier publié sur la carte.' })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/travaux\/$/);
    expect(await journal(page)).toContainEqual(['tw-geojson', 1]);
    const [, cree] = (await ecrits(page, 'tw-create'))[0];
    expect(cree).toMatchObject({ name: 'Reprise des trottoirs, rue Garibaldi', etat: 'a_venir', approved: true, date_debut: '2027-03-10', date_fin: '2027-06-30' });
    expect(cree.geojson_url).toMatch(/^https:\/\//);
    await expect(page.getByText('Reprise des trottoirs, rue Garibaldi')).toBeVisible();
  });

  test('20.4.2 - Modifier un chantier : annuler rétablit, enregistrer sans republier le retire', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/00000000-aaaa-4bbb-8ccc-000000000000/');
    const nom = page.getByLabel('Nom du chantier');
    await expect(nom).toHaveValue('Réfection de la chaussée, rue de la République');
    await expect(barre(page)).toHaveCount(0);
    await nom.fill('Autre nom');
    await expect(barre(page)).toBeVisible();
    await page.getByRole('button', { name: 'Annuler les modifications' }).click();
    await expect(nom).toHaveValue('Réfection de la chaussée, rue de la République');
    await expect(barre(page)).toHaveCount(0);

    await page.getByLabel('Description').fill('Circulation alternée de 9 h à 16 h.');
    await page.locator('#tw-publish').click();
    await page.getByRole('button', { name: 'Enregistrer et retirer de la carte' }).click();
    await expect(messages(page).filter({ hasText: 'Modifications enregistrées, chantier retiré de la carte.' })).toBeVisible();
    const [, id, maj] = (await ecrits(page, 'tw-update'))[0];
    expect(id).toBe('00000000-aaaa-4bbb-8ccc-000000000000');
    expect(maj).toMatchObject({ approved: false, description: 'Circulation alternée de 9 h à 16 h.' });
    expect(maj.last_update).toBeTruthy();
    // Le tracé n'a pas changé : il n'est pas renvoyé
    expect(await ecrits(page, 'tw-geojson')).toHaveLength(0);
  });

  test('20.4.3 - Liste : valider, supprimer, chercher', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/');
    await page.locator('[data-status="pending"]').click();
    await expect(lignes(page)).toHaveCount(1);
    await page.locator('[data-action="approve"]').first().click();
    await expect(messages(page).filter({ hasText: 'Chantier publié sur la carte.' })).toBeVisible();
    await expect(lignes(page)).toHaveCount(0);

    await page.locator('[data-status=""]').click();
    await page.getByRole('button', { name: 'Actions du chantier Rénovation de la place des Terreaux' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('« Rénovation de la place des Terreaux » disparaît');
    await dialogue.getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Chantier supprimé.' })).toBeVisible();
    await expect(page.getByText('Rénovation de la place des Terreaux')).toHaveCount(0);

    await page.getByRole('searchbox').fill('reseaux');
    await expect(lignes(page)).toHaveCount(1);
    await page.getByRole('searchbox').fill('zzz');
    await expect(page.getByText('Aucun chantier ne correspond')).toBeVisible();
  });

  test('20.4.4 - Réglages : passer à un flux open data garde le nom, la place et la couleur du module', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/config/');
    await page.locator('[data-source="url"]').click();
    await expect(page.getByText('Les chantiers saisis ici ne paraîtront plus sur la carte')).toBeVisible();
    const enregistrer = page.getByRole('button', { name: 'Enregistrer les réglages' });
    await enregistrer.click();
    await expect(champErreur(page, 'Donnez')).toBeVisible();
    await page.getByLabel('Adresse du flux GeoJSON').fill('ftp://exemple');
    await enregistrer.click();
    await expect(champErreur(page, 'https')).toBeVisible();
    await page.getByLabel('Adresse du flux GeoJSON').fill('https://data.ville-exemple.fr/chantiers.geojson');
    await page.locator('[data-layer="arrêts de bus"]').click();
    await enregistrer.click();
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toBeVisible();
    const [, cle, module] = (await ecrits(page, 'module'))[0];
    expect(cle).toBe('travaux');
    expect(module).toMatchObject({ label: 'Chantiers', sort_order: 1, config: { source_type: 'url', color: '#E8590C', layers_to_display: ['travaux', 'arrêts de bus'] } });
    await expect(barre(page)).toHaveCount(0);

    // Les chantiers de l'espace passent en lecture seule
    await page.locator('[data-tab="chantiers"]').click();
    await expect(page.getByText('La carte publique lit les chantiers d\'un flux open data')).toBeVisible();
    await expect(page.locator('#tw-new')).toHaveCount(0);
    await expect(page.locator('[data-action="edit"]')).toHaveCount(0);
    await expect(page.locator('#travaux-list-body a')).toHaveCount(0);
  });

  test('20.4.5 - Avec un flux, l\'adresse de création ramène à la liste', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/nouveau/?tw=flux');
    await expect(page).toHaveURL(/\/admin\/travaux\/(\?.*)?$/);
  });

  test('20.4.6 - Module jamais réglé : l\'activer depuis le bandeau', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/?tw=absent');
    await expect(page.getByText('Le module Travaux n\'est pas activé')).toBeVisible();
    await page.getByRole('button', { name: 'Activer le module' }).click();
    await expect(page).toHaveURL(/\/admin\/travaux\/config\//);
    await page.getByRole('switch', { name: 'Afficher le module Travaux' }).click();
    await page.getByRole('button', { name: 'Enregistrer les réglages' }).click();
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toBeVisible();
    const [, , module] = (await ecrits(page, 'module'))[0];
    expect(module).toMatchObject({ enabled: true, label: 'Travaux' });
    await page.locator('[data-tab="chantiers"]').click();
    await expect(page.locator('#travaux-list-body')).toBeVisible();
    await expect(page.locator('#tw-banner')).toHaveCount(0);
  });
});
