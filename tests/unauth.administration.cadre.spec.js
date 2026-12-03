// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, COMPTE } from './fixtures/administration-simulee.js';

/**
 * 20.1 - Administration en Vue (?vue=1) : le cadre
 *
 * Le menu latéral, l'espace sur lequel on travaille, le compte et le lien de
 * la carte publique, sur une base simulée (tests/fixtures/administration-simulee.js) :
 * aucun compte réel, la suite tourne sans identifiants.
 */

const menu = (page) => page.getByRole('navigation', { name: 'Pages de l\'administration' });
const choixEspace = (page) => page.getByRole('button', { name: /^Espace / });

async function changerEspace(page, nom) {
  await choixEspace(page).click();
  await page.getByRole('option', { name: nom }).click();
}

test.describe('20.1 - Cadre de l\'administration en Vue', () => {

  test('20.1.1 - Changer d\'espace : le lien de la carte, l\'espace affiché et la page suivent', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/', { role: 'global' });
    const lienCarte = page.getByRole('link', { name: 'Voir la carte publique' });
    await expect(lienCarte).toHaveAttribute('href', '/ville/ville-exemple/carte');
    await expect(page.getByLabel('Nom de l\'espace')).toHaveValue('Ville exemple');

    // Besançon précède la Métropole de Lyon dans la liste : le lien ne doit
    // ni rester sur l'espace d'avant, ni prendre le premier de la liste
    await changerEspace(page, 'Métropole de Lyon');
    await expect(lienCarte).toHaveAttribute('href', '/ville/metropole-lyon/carte');
    await expect(choixEspace(page)).toHaveAttribute('aria-label', /^Espace Métropole de Lyon/);
    await expect(page.getByLabel('Nom de l\'espace')).toHaveValue('Métropole de Lyon');

    await changerEspace(page, 'Besançon');
    await expect(lienCarte).toHaveAttribute('href', '/ville/besancon/carte');
    await expect(page.getByLabel('Nom de l\'espace')).toHaveValue('Besançon');
  });

  test('20.1.2 - L\'espace choisi est gardé au rechargement', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/', { role: 'global' });
    await changerEspace(page, 'Métropole de Lyon');
    await expect(page.getByLabel('Nom de l\'espace')).toHaveValue('Métropole de Lyon');
    await page.reload();
    await expect(choixEspace(page)).toHaveAttribute('aria-label', /^Espace Métropole de Lyon/);
    await expect(page.getByLabel('Nom de l\'espace')).toHaveValue('Métropole de Lyon');
    await expect(page.getByRole('link', { name: 'Voir la carte publique' })).toHaveAttribute('href', '/ville/metropole-lyon/carte');
  });

  for (const { role, libelle, pages } of [
    { role: 'invited', libelle: 'Contributeur', pages: ['Carte', 'Signalement'] },
    { role: 'admin', libelle: 'Administrateur', pages: ['Carte', 'Signalement', 'Travaux', 'Diagnostic terrain', 'Utilisateurs', 'Structure'] },
    { role: 'global', libelle: 'Super administrateur', pages: ['Carte', 'Signalement', 'Travaux', 'Diagnostic terrain', 'Utilisateurs', 'Structure', 'Modules', 'Villes', 'Référencement'] },
  ]) {
    test(`20.1.3 - Le menu et le compte d'un ${libelle.toLowerCase()}`, async ({ page }) => {
      await ouvrirAdministration(page, '/admin/contributions/', { role });
      await expect(menu(page).getByRole('link')).toHaveText(pages);
      const compte = page.getByRole('button', { name: 'Mon compte' });
      await expect(compte).toContainText(COMPTE.email);
      await expect(compte).toContainText(libelle);
    });
  }

  test('20.1.4 - Le menu ouvre la page et la marque comme ouverte', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await expect(menu(page).getByRole('link', { name: 'Carte' })).toHaveAttribute('aria-current', 'page');
    await menu(page).getByRole('link', { name: 'Utilisateurs' }).click();
    await expect(page).toHaveURL(/\/admin\/utilisateurs\/$/);
    await expect(menu(page).getByRole('link', { name: 'Utilisateurs' })).toHaveAttribute('aria-current', 'page');
    await expect(menu(page).getByRole('link', { name: 'Carte' })).not.toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('heading', { name: 'Utilisateurs', level: 1 })).toBeVisible();
  });

  test('20.1.5 - Le menu se replie et s\'en souvient', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await expect(page.locator('html')).not.toHaveClass(/adm-menu-replie/);
    // Le bouton en tête du menu (le bord du menu, qui fait de même, n'est pas un arrêt du clavier)
    await page.locator('[data-sidebar="trigger"]:visible').click();
    await expect(page.locator('html')).toHaveClass(/adm-menu-replie/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/adm-menu-replie/);
    // Replié, une page s'ouvre encore par son icône
    await menu(page).getByRole('link', { name: 'Structure' }).click();
    await expect(page).toHaveURL(/\/admin\/structure\/$/);
  });

  test('20.1.6 - Le thème se change depuis le compte', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    const theme = await page.locator('html').getAttribute('data-theme');
    await page.getByRole('button', { name: 'Mon compte' }).click();
    await page.getByRole('menuitem', { name: /Passer en mode/ }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', theme || 'light');
  });

  test('20.1.7 - Sur téléphone, la barre du haut ouvre le menu et le choix d\'une page le referme', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await ouvrirAdministration(page, '/admin/contributions/');
    await expect(menu(page)).toBeHidden();
    await page.getByRole('button', { name: 'Ouvrir ou fermer le menu' }).click();
    await expect(menu(page)).toBeVisible();
    await menu(page).getByRole('link', { name: 'Signalement' }).click();
    await expect(page).toHaveURL(/\/admin\/participer\/$/);
    await expect(menu(page)).toBeHidden();
  });

  test('20.1.8 - ?vue=0 rend l\'ancienne administration', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await expect(page.locator('html')).toHaveClass(/adm-vue/);
    await page.goto('/admin/contributions/?vue=0');
    await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
    await expect(page.locator('html')).not.toHaveClass(/adm-vue/);
    await expect(menu(page)).toHaveCount(0);
  });
});
