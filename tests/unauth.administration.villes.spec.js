// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, journal, ecrits, messages, ESPACES } from './fixtures/administration-simulee.js';

/**
 * 20.7 - Administration en Vue : Villes (super administrateur)
 *
 * La liste des villes de la plateforme, l'espace administré, la suppression
 * et la création, sur la base simulée (tests/fixtures/administration-simulee.js).
 */

const LISTE = '/admin/villes/';
const SUPER = { role: 'global' };
const lignes = (page) => page.locator('#villes-list [role="listitem"][data-ville]');
const ligne = (page, code) => page.locator(`#villes-list [role="listitem"][data-ville="${code}"]`);
const actions = (page, nom) => page.getByRole('button', { name: `Actions de la ville ${nom}` }).click();
const espaceActif = (page) => page.evaluate(() => localStorage.getItem('adm-selected-city'));
const champErreur = (page, texte) => page.locator('[data-slot="field-error"]').filter({ hasText: texte });
const creer = (page) => page.getByRole('button', { name: 'Créer la ville' }).click();

async function supprimer(page, nom) {
  await actions(page, nom);
  await page.getByRole('menuitem', { name: 'Supprimer' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer la ville' }).click();
}

test.describe('20.7 - Villes', () => {

  test('20.7.1 - Liste rangée par nom, espace actif et administrateurs', async ({ page }) => {
    await ouvrirAdministration(page, LISTE, SUPER);
    await expect(lignes(page)).toHaveCount(ESPACES.length);
    const noms = await lignes(page).locator('[data-slot="item-title"]').allTextContents();
    expect(noms).toEqual([...noms].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' })));
    await expect(ligne(page, 'ville-exemple').getByText('Espace actif')).toBeVisible();
    await expect(ligne(page, 'ville-exemple').getByText('3 administrateurs')).toBeVisible();
    await expect(ligne(page, 'noyal').getByText('aucun administrateur')).toBeVisible();
  });

  test('20.7.2 - Recherche par nom ou code, sans accent', async ({ page }) => {
    await ouvrirAdministration(page, LISTE, SUPER);
    const recherche = page.getByLabel('Rechercher une ville par son nom ou son code');
    await recherche.fill('lyon');
    await expect(lignes(page)).toHaveCount(1);
    await recherche.fill('etienne');
    await expect(lignes(page)).toHaveCount(1);
    await expect(ligne(page, 'saint-etienne')).toBeVisible();
    await recherche.fill('zzz');
    await expect(page.getByText('Aucune ville ne correspond')).toBeVisible();
    await page.getByRole('button', { name: 'Effacer la recherche' }).first().click();
    await expect(lignes(page)).toHaveCount(ESPACES.length);
  });

  test('20.7.3 - Administrer une ville : l\'espace, le menu et le lien de la carte la suivent', async ({ page }) => {
    await ouvrirAdministration(page, LISTE, SUPER);
    await ligne(page, 'besancon').getByRole('button', { name: 'Administrer' }).click();
    await expect(messages(page).filter({ hasText: 'Vous administrez maintenant Besançon.' })).toBeVisible();
    await expect.poll(() => espaceActif(page)).toBe('besancon');
    await expect(ligne(page, 'besancon').getByText('Espace actif')).toBeVisible();
    await expect(page.getByRole('button', { name: /^Espace Besançon/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Voir la carte publique' })).toHaveAttribute('href', '/ville/besancon/carte');
  });

  test('20.7.4 - Régler la structure d\'une ville ouvre la bonne', async ({ page }) => {
    await ouvrirAdministration(page, LISTE, SUPER);
    await actions(page, 'Métropole de Lyon');
    await expect(page.getByRole('menuitem', { name: 'Voir sa carte publique' })).toHaveAttribute('href', '/ville/metropole-lyon/carte');
    await page.getByRole('menuitem', { name: 'Régler sa structure' }).click();
    await expect(page).toHaveURL(/\/admin\/structure\/$/);
    await expect(page.getByLabel('Nom de l\'espace')).toHaveValue('Métropole de Lyon');
    await expect.poll(() => espaceActif(page)).toBe('metropole-lyon');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });

  test('20.7.5 - Supprimer : annuler ne fait rien, confirmer retire la ville partout', async ({ page }) => {
    await ouvrirAdministration(page, LISTE, SUPER);
    await actions(page, 'Grenoble-Alpes Métropole');
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Supprimer Grenoble-Alpes Métropole ?');
    await expect(dialogue).toContainText('Ses projets, couches, modules et comptes restent en base.');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    expect(await ecrits(page, 'delete', 'city_branding')).toHaveLength(0);

    await supprimer(page, 'Grenoble-Alpes Métropole');
    await expect(ligne(page, 'grenoble-alpes')).toHaveCount(0);
    await expect(messages(page).filter({ hasText: 'La ville « Grenoble-Alpes Métropole » est supprimée.' })).toBeVisible();
    expect(await ecrits(page, 'delete', 'city_branding')).toEqual([['delete', 'city_branding', { ville: 'grenoble-alpes' }]]);
    // Le choix de l'espace est relu : il ne la propose plus
    await page.getByRole('button', { name: /^Espace .*Changer d'espace/ }).click();
    await expect(page.getByRole('option', { name: 'Besançon' })).toBeVisible();
    await expect(page.getByRole('option', { name: 'Grenoble-Alpes Métropole' })).toHaveCount(0);
  });

  test('20.7.6 - Une suppression refusée est dite, la ville reste', async ({ page }) => {
    await ouvrirAdministration(page, LISTE, SUPER);
    await page.evaluate(() => { window.__vRefusSuppression = true; });
    await supprimer(page, 'Noyal-Châtillon-sur-Seiche');
    await expect(messages(page).filter({ hasText: 'n\'a pas été supprimée' })).toBeVisible();
    await expect(ligne(page, 'noyal')).toHaveCount(1);
  });

  test('20.7.13 - Une suppression que la base écarte sans erreur est dite, la ville reste', async ({ page }) => {
    await ouvrirAdministration(page, LISTE, SUPER);
    // La règle d'accès écarte la ligne : la base ne supprime rien et ne lève rien
    await page.evaluate(() => { window.__ecartees = ['city_branding']; });
    await supprimer(page, 'Noyal-Châtillon-sur-Seiche');
    await expect(messages(page).filter({ hasText: 'n\'a pas été supprimée : votre compte n\'en a pas le droit, ou la suppression était déjà faite. Rechargez la page pour voir ce qui reste' })).toBeVisible();
    await expect(messages(page).filter({ hasText: 'est supprimée.' })).toHaveCount(0);
    await expect(ligne(page, 'noyal')).toHaveCount(1);
  });

  test('20.7.7 - Supprimer l\'espace administré passe sur une ville restante', async ({ page }) => {
    await ouvrirAdministration(page, LISTE, SUPER);
    await ligne(page, 'metropole-lyon').getByRole('button', { name: 'Administrer' }).click();
    await expect(ligne(page, 'metropole-lyon').getByText('Espace actif')).toBeVisible();
    await supprimer(page, 'Métropole de Lyon');
    await expect(ligne(page, 'metropole-lyon')).toHaveCount(0);
    await expect.poll(() => espaceActif(page)).toBe('agglo-exemple');
    await expect(ligne(page, 'agglo-exemple').getByText('Espace actif')).toBeVisible();
    await expect(page.getByRole('button', { name: /^Espace Agglomération exemple/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Voir la carte publique' })).toHaveAttribute('href', '/ville/agglo-exemple/carte');
  });

  test('20.7.8 - Un administrateur de ville voit une page réservée et rien n\'est lu', async ({ page }) => {
    await ouvrirAdministration(page, LISTE);
    await expect(page.getByText('Page réservée aux super administrateurs')).toBeVisible();
    await expect(page.locator('#villes-list')).toHaveCount(0);
    expect(await journal(page)).toEqual([]);
  });

  test('20.7.12 - La page réservée dit à chacun à qui s\'adresser pour régler sa ville', async ({ page }) => {
    await ouvrirAdministration(page, LISTE);
    await expect(page.getByText('Le nom, la couleur et les logos de votre ville se règlent dans la page Structure.')).toBeVisible();
    // Un contributeur n'a pas la page Structure : il s'adresse aux administrateurs de sa ville
    await ouvrirAdministration(page, LISTE, { role: 'invited' });
    await expect(page.getByText('Le nom, la couleur et les logos de votre ville sont réglés par ses administrateurs')).toBeVisible();
    await expect(page.getByText('page Structure')).toHaveCount(0);
  });

  test('20.7.9 - Liste illisible, liste vide', async ({ page }) => {
    await ouvrirAdministration(page, LISTE + '?villes=panne', SUPER);
    await expect(page.getByText('La liste ne s\'est pas chargée')).toBeVisible();
    await page.goto(LISTE + '?villes=vide');
    await expect(page.getByText('Aucune ville pour l\'instant')).toBeVisible();
  });

  test('20.7.10 - Créer une ville : champs vérifiés, puis Structure s\'ouvre sur elle', async ({ page }) => {
    await page.route('https://nominatim.openstreetmap.org/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify([
      { display_name: 'Auxerre, Yonne, Bourgogne-Franche-Comté, France', lat: '47.7982', lon: '3.5673', boundingbox: ['47.7568', '47.8341', '3.5096', '3.6418'] },
    ]) }));
    await ouvrirAdministration(page, LISTE, SUPER);
    await page.locator('#ville-create-btn').click();
    await expect(page).toHaveURL(/\/admin\/villes\/nouvelle\/$/);

    // Vide : un seul message, l'erreur sous le nom, la vue demandée
    await creer(page);
    await expect(messages(page).filter({ hasText: 'Donnez un nom à la ville.' })).toBeVisible();
    await expect(champErreur(page, 'Donnez un code à la ville.')).toHaveCount(0);
    await expect(champErreur(page, 'Placez la carte sur le territoire de la ville')).toBeVisible();

    // Le code suit le nom tant qu'on ne l'a pas écrit soi-même
    await page.getByLabel('Nom affiché').fill('Grand Besançon Métropole');
    await expect(page.locator('#ville-code')).toHaveValue('grand-besancon-metropole');
    await page.locator('#ville-code').fill('Grand Besançon');
    await page.getByLabel('Nom affiché').fill('Grand Besançon');
    await expect(page.locator('#ville-code')).toHaveValue('grand-besançon');

    // Chercher la commune place la vue
    await page.getByRole('searchbox', { name: 'Vue' }).fill('Auxerre');
    await page.getByRole('button', { name: /^Auxerre/ }).click();
    await expect(champErreur(page, 'Placez la carte sur le territoire de la ville')).toHaveCount(0);

    await creer(page);
    await expect(champErreur(page, 'Le code ne prend que des lettres minuscules')).toBeVisible();
    await page.locator('#ville-code').fill('global');
    await creer(page);
    await expect(champErreur(page, 'Ce code est réservé')).toBeVisible();
    await page.locator('#ville-code').fill('besancon');
    await creer(page);
    await expect(champErreur(page, 'Une ville porte déjà ce code')).toBeVisible();
    expect(await ecrits(page, 'insert', 'city_branding')).toHaveLength(0);
    // Le doublon que seule la base voit (23505) est dit au même endroit
    await page.locator('#ville-code').fill('grand-besancon');
    await page.evaluate(() => { window.__vDoublon = true; });
    await creer(page);
    await expect(champErreur(page, 'Une ville porte déjà ce code')).toBeVisible();
    await page.evaluate(() => { window.__vDoublon = false; });

    await creer(page);
    await expect(page).toHaveURL(/\/admin\/structure\/$/);
    const cree = (await ecrits(page, 'insert', 'city_branding')).at(-1)[2];
    expect(cree).toMatchObject({ ville: 'grand-besancon', brand_name: 'Grand Besançon', logo_url: '', primary_color: '#14AE5C' });
    expect(Math.abs(cree.center_lng - 3.5757)).toBeLessThan(0.05);
    expect(Math.abs(cree.center_lat - 47.7955)).toBeLessThan(0.05);
    expect(Number.isInteger(cree.zoom)).toBe(true);
    await expect.poll(() => espaceActif(page)).toBe('grand-besancon');
    await expect(page.getByLabel('Nom de l\'espace')).toHaveValue('Grand Besançon');
    await expect(messages(page).filter({ hasText: 'Ville créée.' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });

  test('20.7.11 - Quitter le formulaire sans créer demande confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/villes/nouvelle/', SUPER);
    await page.getByLabel('Nom affiché').fill('Brouillon');
    await page.locator('#adm-content').getByRole('link', { name: 'Villes' }).click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Quitter sans créer la ville ?');
    await dialogue.getByRole('button', { name: 'Quitter' }).click();
    await expect(page).toHaveURL(/\/admin\/villes\/$/);
  });
});
