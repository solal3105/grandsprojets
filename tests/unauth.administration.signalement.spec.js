// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, ecrits, messages } from './fixtures/administration-simulee.js';

/**
 * 20.3 - Administration en Vue : Signalement
 *
 * La file des signalements et leur fiche, puis les catégories, les statuts et
 * les réglages du module, sur la base simulée (tests/fixtures/administration-simulee.js).
 * Dans cette base, deux signalements sont à traiter, un en cours, un clos.
 * Les files sont de grandes cartes chiffrées (`[data-tab]`), les catégories
 * des pastilles (`#pt-categories`), la carte des signalements est à côté.
 */

const lignes = (page) => page.locator('#pt-list-body [role="listitem"]');
const ligne = (page, reference) => lignes(page).filter({ hasText: reference });
const onglet = (page, valeur) => page.locator(`[data-tab="${valeur}"]`);
const actions = async (page) => (await ecrits(page, 'participer')).map(([, d]) => d);

test.describe('20.3 - Signalement', () => {

  test('20.3.1 - La file : à traiter d\'abord, les autres en onglets, une recherche', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await expect(lignes(page)).toHaveCount(2);
    await expect(onglet(page, 'a-traiter')).toContainText('2');
    await expect(onglet(page, 'en-cours')).toContainText('1');
    await expect(onglet(page, 'clos')).toContainText('1');
    await expect(onglet(page, 'tous')).toContainText('4');
    await onglet(page, 'tous').click();
    await expect(lignes(page)).toHaveCount(4);
    await page.locator('#pt-search').fill('égout');
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('SIG-2597');
  });

  test('20.3.2 - Ne pas retenir un signalement demande un mot à l\'habitant', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await ligne(page, 'SIG-2611').getByRole('button').first().click();
    const fiche = page.locator('#pt-detail');
    await expect(fiche).toBeVisible();
    await expect(fiche.getByLabel('Parcours du signalement').first()).toContainText('Reçu');
    await fiche.locator('#ptadm-statut').getByRole('radio', { name: 'Non retenu' }).click();
    await fiche.locator('#ptadm-apply').click();
    await expect(fiche.getByText('Dites à l\'habitant pourquoi son signalement n\'est pas retenu.')).toBeVisible();
    expect(await actions(page)).toHaveLength(0);

    await fiche.locator('#ptadm-message').fill('Le passage est rouvert depuis mardi.');
    await fiche.locator('#ptadm-apply').click();
    await expect(messages(page).filter({ hasText: 'Statut appliqué : l\'habitant est prévenu par courriel.' })).toBeVisible();
    expect(await actions(page)).toContainEqual({ action: 'set_statut', id: 'p0', ville: 'ville-exemple', statut_key: 'rejete', message_public: 'Le passage est rouvert depuis mardi.' });
  });

  test('20.3.3 - Publier un signalement sur la carte, après confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await onglet(page, 'en-cours').click();
    await ligne(page, 'SIG-2597').getByRole('button').first().click();
    await page.locator('#ptadm-publish').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Publier ce signalement sur la carte ?');
    await dialogue.getByRole('button', { name: 'Publier' }).click();
    await expect(messages(page).filter({ hasText: 'Signalement publié sur la carte.' })).toBeVisible();
    expect(await actions(page)).toContainEqual(expect.objectContaining({ action: 'publish', id: 'p2', ville: 'ville-exemple' }));
    await expect(page.locator('#ptadm-unpublish')).toBeVisible();
  });

  test('20.3.4 - Catégories : créer, refuser un doublon, masquer, supprimer', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/categories/');
    const liste = page.locator('#ptcat-list [role="listitem"]');
    await expect(liste).toHaveCount(3);
    await page.locator('#ptcat-add').click();
    await page.locator('#ptc-save').click();
    await expect(page.locator('#ptc-form [data-slot="field-error"]').first()).toBeVisible();

    await page.locator('#ptc-label').fill('Éclairage public en panne');
    await expect(page.locator('#ptc-key')).not.toHaveValue('');
    await page.locator('#ptc-key').fill('chantier');
    await page.locator('#ptc-save').click();
    await expect(page.locator('#ptc-form [data-slot="field-error"]')).not.toHaveCount(0);
    expect(await ecrits(page, 'insert', 'participer_categories')).toHaveLength(0);
    await page.locator('#ptc-key').fill('eclairage');
    await page.locator('#ptc-help').fill('Lampadaire éteint ou qui clignote');
    await page.locator('#ptc-save').click();
    await expect(messages(page).filter({ hasText: 'Catégorie créée.' })).toBeVisible();
    await expect(liste).toHaveCount(4);
    const [[, , cree]] = await ecrits(page, 'insert', 'participer_categories');
    expect(cree).toMatchObject({ ville: 'ville-exemple', category_key: 'eclairage', label: 'Éclairage public en panne', help_text: 'Lampadaire éteint ou qui clignote' });

    await page.locator('#ptcat-list [data-toggle]').first().click();
    await expect(messages(page).filter({ hasText: 'est masquée du formulaire.' })).toBeVisible();

    await liste.filter({ hasText: 'Éclairage public' }).getByRole('button', { name: /Actions de la catégorie/ }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Catégorie supprimée.' })).toBeVisible();
    await expect(liste).toHaveCount(3);
  });

  test('20.3.18 - Une clé prise entre-temps ailleurs, que seule la base voit, est dite sous le champ', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/categories/');
    await page.locator('#ptcat-add').click();
    await page.locator('#ptc-label').fill('Éclairage public en panne');
    await page.locator('#ptc-key').fill('eclairage');
    // Pendant ce temps, une autre page crée une catégorie de même clé
    await page.evaluate(() => window.__base.tables.participer_categories.push({ id: 'c-ailleurs', ville: 'ville-exemple', category_key: 'eclairage', label: 'Éclairage', enabled: true, sort_order: 9 }));
    await page.locator('#ptc-save').click();
    await expect(page.locator('#ptc-form [data-slot="field-error"]').filter({ hasText: 'Une autre catégorie porte déjà cette clé : choisissez-en une autre.' })).toBeVisible();
    await expect(messages(page).filter({ hasText: 'n\'a pas été enregistrée' })).toHaveCount(0);
  });

  test('20.3.5 - Statuts : renommer un statut, la file le reprend', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/statuts/');
    await page.getByRole('button', { name: 'Modifier le statut Résolu' }).click();
    await page.locator('#pts-label').fill('Réglé');
    await page.locator('#pts-notify').click();
    await page.locator('#pts-save').click();
    await expect(messages(page).filter({ hasText: 'Statut mis à jour.' })).toBeVisible();
    const [[, , egalites, maj]] = await ecrits(page, 'update', 'participer_statuts');
    expect(egalites).toEqual({ id: 's3', ville: 'ville-exemple' });
    expect(maj).toMatchObject({ label: 'Réglé', notify: false });

    await onglet(page, 'file').click();
    await onglet(page, 'clos').click();
    await expect(page.locator('#pt-list-body')).toContainText('Réglé');
  });

  test('20.3.6 - Réglages : un plafond hors des bornes est ramené, l\'enregistrement part', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/config/');
    const barre = page.getByRole('region', { name: 'Modifications non enregistrées' });
    await expect(barre).toHaveCount(0);
    await page.locator('#ptcfg-quota-email').fill('250');
    await page.locator('#ptcfg-quota-email').blur();
    await expect(page.locator('#ptcfg-quota-email')).toHaveValue('100');
    await page.getByRole('button', { name: 'Enregistrer les réglages' }).click();
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toBeVisible();
    await expect(barre).toHaveCount(0);
    const [[, , reglages]] = await ecrits(page, 'upsert', 'participer_settings');
    expect(reglages).toMatchObject({ ville: 'ville-exemple',  quota_email_jour: 100, notify_email: 'participation@ville-exemple.fr' });
  });

  test('20.3.8 - Les chiffres de la file disent ce qui presse, les pastilles filtrent par catégorie', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await expect(onglet(page, 'a-traiter')).toContainText('Le plus ancien attend depuis');
    await expect(onglet(page, 'clos')).toContainText('Un résolu');
    await expect(onglet(page, 'a-traiter')).toHaveAttribute('aria-selected', 'true');

    const pastilles = page.locator('#pt-categories');
    await expect(pastilles.locator('[data-categorie="chantier"]')).toContainText('1');
    await pastilles.locator('[data-categorie="cheminement"]').click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('SIG-2611');
    await expect(onglet(page, 'a-traiter')).toContainText('1');
    await expect(onglet(page, 'tous')).toContainText('1');

    // Rien dans cette catégorie parmi les signalements clos : la liste le dit et propose de tout montrer
    await onglet(page, 'clos').click();
    await expect(page.locator('#pt-list-body')).toContainText('Aucun signalement ne correspond');
    await page.getByRole('button', { name: 'Tout montrer' }).click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('SIG-2590');
  });

  test('20.3.9 - La carte illisible le dit, la liste reste là', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/?sig=panne');
    await expect(page.getByText('La carte ne s\'est pas chargée')).toBeVisible();
    await expect(lignes(page)).toHaveCount(2);
  });

  test('20.3.10 - Catégories et statuts disent combien de signalements ils portent', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/categories/');
    const autre = page.locator('#ptcat-list [role="listitem"]').filter({ hasText: 'Autre' });
    await expect(autre).toContainText('2 signalements');
    await expect(page.locator('#ptcat-list [role="listitem"]').filter({ hasText: 'Cheminement' })).toContainText('1 à traiter');

    await onglet(page, 'statuts').click();
    const parcours = page.locator('#ptst-list > li');
    await expect(parcours).toHaveCount(3);
    await expect(parcours.nth(0)).toContainText('Reçu');
    await expect(parcours.nth(0)).toContainText('2 signalements');
    await expect(parcours.nth(2)).toContainText('Résolu');
    await expect(parcours.nth(2)).toContainText('Un signalement');
  });

  test('20.3.7 - Un contributeur traite la file, sans les onglets de réglage', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/', { role: 'invited' });
    await expect(lignes(page)).toHaveCount(2);
    await expect(onglet(page, 'categories')).toHaveCount(0);
    await expect(onglet(page, 'reglages')).toHaveCount(0);
  });

  test('20.3.11 - La carte de la file pose les signalements en gouttes, comme la carte publique', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    const carte = page.getByRole('region', { name: 'Carte des signalements' });
    await expect.poll(() => carte.evaluate((el) => !!el.__carte?.getLayer('op-signalements-reperes')), { timeout: 15000 }).toBe(true);
    const etat = await carte.evaluate((el) => {
      const m = el.__carte;
      return { entites: m.getStyle().sources['op-signalements'].data.features.length, picto: JSON.stringify(m.getLayoutProperty('op-signalements-reperes', 'icon-image')).includes('op-picto|') };
    });
    expect(etat.entites).toBeGreaterThan(0);
    expect(etat.picto).toBe(true);
  });

  test('20.3.12 - Réglages : quitter avec des changements demande confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/config/');
    const adresse = page.locator('#ptcfg-email');
    await expect(adresse).toHaveValue('participation@ville-exemple.fr');
    await adresse.fill('accueil@ville-exemple.fr');
    await expect(page.getByRole('region', { name: 'Modifications non enregistrées' })).toBeVisible();
    await onglet(page, 'file').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Les réglages modifiés du module Signalement seront perdus.');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    await expect(page).toHaveURL(/\/admin\/participer\/config\/$/);
    await expect(adresse).toHaveValue('accueil@ville-exemple.fr');
    await onglet(page, 'file').click();
    await dialogue.getByRole('button', { name: 'Quitter' }).click();
    await expect(page).toHaveURL(/\/admin\/participer\/$/);
  });
});
