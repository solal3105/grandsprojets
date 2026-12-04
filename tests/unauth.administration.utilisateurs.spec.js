// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, ecrits, messages } from './fixtures/administration-simulee.js';

/**
 * 20.5 - Administration en Vue : Utilisateurs
 *
 * L'équipe de l'espace : filtres, invitation, rôles, renvoi d'une invitation,
 * sur la base simulée (tests/fixtures/administration-simulee.js). Cinq comptes,
 * dont deux administrateurs, un jamais connecté et un qui a aussi un autre espace.
 */

const PAGE = '/admin/utilisateurs/';
const lignes = (page) => page.locator('#users-list-body li[data-user-id]');
const ligne = (page, id) => page.locator(`#users-list-body li[data-user-id="${id}"]`);
const filtre = (page, role) => page.locator(`#users-role-filter [data-role="${role}"]`);
const invitations = async (page) => (await ecrits(page, 'fonction', 'invite-user')).map(([, , d]) => d);
const roles = async (page) => (await ecrits(page, 'rpc', 'set_profile_role')).map(([, , d]) => d);

test.describe('20.5 - Utilisateurs', () => {

  test('20.5.1 - L\'équipe, ses filtres par rôle et la recherche', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await expect(lignes(page)).toHaveCount(5);
    await expect(filtre(page, 'admin')).toContainText('2');
    await expect(filtre(page, 'invited')).toContainText('3');
    await filtre(page, 'admin').click();
    await expect(lignes(page)).toHaveCount(2);
    await filtre(page, 'never').click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('agent.urbanisme@ville-exemple.fr');
    await filtre(page, 'all').click();
    await page.getByLabel('Rechercher une personne par son adresse').fill('voirie');
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('service.voirie@ville-exemple.fr');
  });

  test('20.5.2 - Inviter une personne dans l\'espace, avec son rôle', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await page.locator('#users-invite-btn').click();
    await page.locator('#invite-email').fill('nouvelle.recrue@ville-exemple.fr');
    await page.locator('[data-invite-role="admin"]').click();
    await page.locator('#invite-submit').click();
    await expect(messages(page).filter({ hasText: 'Invitation envoyée à nouvelle.recrue@ville-exemple.fr.' })).toBeVisible();
    expect(await invitations(page)).toEqual([{ email: 'nouvelle.recrue@ville-exemple.fr', ville: 'ville-exemple', role: 'admin', redirectUrl: new URL(page.url()).origin }]);
    await expect(lignes(page)).toHaveCount(6);
  });

  test('20.5.3 - Changer un rôle passe par une confirmation', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    const role = page.getByRole('button', { name: /^Rôle de julien\.martin@ville-exemple\.fr/ });
    await role.click();
    await page.getByRole('menuitem', { name: /^Contributeur/ }).click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('pourra toujours proposer des projets');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    expect(await roles(page)).toHaveLength(0);

    await role.click();
    await page.getByRole('menuitem', { name: /^Contributeur/ }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Passer en contributeur' }).click();
    await expect(messages(page).filter({ hasText: 'julien.martin@ville-exemple.fr est maintenant contributeur.' })).toBeVisible();
    expect(await roles(page)).toEqual([{ p_profile: 'u2', p_role: 'invited' }]);
    await expect(filtre(page, 'admin')).toContainText('1');
  });

  test('20.5.4 - Le rôle d\'un compte qui a d\'autres espaces ne se change pas d\'ici', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    const compte = ligne(page, 'u5');
    await expect(compte).toContainText('Seul un super administrateur peut changer son rôle.');
    await expect(compte.getByRole('button', { name: /^Rôle de / })).toHaveCount(0);
  });

  test('20.5.5 - Renvoyer l\'invitation d\'une personne jamais connectée', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await page.getByRole('button', { name: 'Renvoyer l\'invitation à agent.urbanisme@ville-exemple.fr' }).click();
    await expect(messages(page).filter({ hasText: 'agent.urbanisme@ville-exemple.fr' })).toBeVisible();
    expect(await invitations(page)).toEqual([expect.objectContaining({ email: 'agent.urbanisme@ville-exemple.fr', ville: 'ville-exemple', role: 'invited' })]);
  });
});
