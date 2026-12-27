// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, ecrits, messages } from './fixtures/administration-simulee.js';

/**
 * 20.5 - Administration en Vue : Utilisateurs
 *
 * L'équipe de l'espace : filtres, invitation, rôles, renvoi d'une invitation,
 * retrait d'un accès, sur la base simulée (tests/fixtures/administration-simulee.js). Cinq comptes,
 * dont deux administrateurs, un jamais connecté et un qui a aussi un autre espace.
 */

const PAGE = '/admin/utilisateurs/';
const lignes = (page) => page.locator('#users-list-body li[data-user-id]');
const ligne = (page, id) => page.locator(`#users-list-body li[data-user-id="${id}"]`);
const filtre = (page, role) => page.locator(`#users-role-filter [data-role="${role}"]`);
const invitations = async (page) => (await ecrits(page, 'fonction', 'invite-user')).map(([, , d]) => d);
const roles = async (page) => (await ecrits(page, 'rpc', 'set_profile_role')).map(([, , d]) => d);
const retraits = async (page) => (await ecrits(page, 'rpc', 'remove_profile_space')).map(([, , d]) => d);
const boutonRetrait = (page, email) => page.getByRole('button', { name: `Retirer l'accès de ${email}` });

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
    expect(await invitations(page)).toEqual([{ email: 'nouvelle.recrue@ville-exemple.fr', ville: 'ville-exemple', role: 'admin' }]);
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

  test('20.5.6 - Un contributeur qui ouvre la page par son adresse lit qu\'elle est réservée, sans rien lire de l\'équipe', async ({ page }) => {
    const lectures = [];
    page.on('request', (r) => { if (r.url().includes('/rest/v1/rpc/')) lectures.push(r.url()); });
    await ouvrirAdministration(page, PAGE, { role: 'invited' });
    await expect(page.getByRole('heading', { level: 1, name: 'Utilisateurs' })).toBeVisible();
    await expect(page.getByText('Page réservée aux administrateurs')).toBeVisible();
    await expect(page.getByText('pour inviter une personne ou changer un rôle, demandez-le à l\'un d\'eux')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Inviter une personne' })).toHaveCount(0);
    await expect(lignes(page)).toHaveCount(0);
    expect(lectures).toEqual([]);
  });

  test('20.5.7 - Le menu de rôle ne s\'offre qu\'à un administrateur, comme la garde de la base', async () => {
    const { roleFige } = await import('../admin-src/src/ecrans/utilisateurs/equipe.js');
    const voirie = { id: 'u3', role: 'invited', ville: ['ville-exemple'] };
    const compte = (role, villes) => ({ user: { id: 'moi' }, isAdmin: role === 'admin', isGlobalAdmin: role === 'admin' && villes.includes('global'), villes });
    expect(roleFige(voirie, compte('invited', ['ville-exemple']))).toBe('Seul un administrateur peut changer le rôle d\'un compte.');
    expect(roleFige(voirie, compte('admin', ['ville-exemple']))).toBe('');
    expect(roleFige(voirie, compte('admin', ['global']))).toBe('');
  });

  test('20.5.8 - Retirer l\'accès d\'une personne passe par une confirmation, puis elle quitte la liste', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await boutonRetrait(page, 'julien.martin@ville-exemple.fr').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('julien.martin@ville-exemple.fr ne pourra plus ouvrir l\'administration de Ville exemple');
    await expect(dialogue).toContainText('Ses projets restent en place.');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    expect(await retraits(page)).toHaveLength(0);
    await expect(lignes(page)).toHaveCount(5);

    await boutonRetrait(page, 'julien.martin@ville-exemple.fr').click();
    await dialogue.getByRole('button', { name: 'Retirer l\'accès' }).click();
    await expect(messages(page).filter({ hasText: 'julien.martin@ville-exemple.fr n\'a plus accès à l\'espace Ville exemple.' })).toBeVisible();
    expect(await retraits(page)).toEqual([{ p_profile: 'u2', p_ville: 'ville-exemple' }]);
    await expect(ligne(page, 'u2')).toHaveCount(0);
    await expect(lignes(page)).toHaveCount(4);
    await expect(filtre(page, 'admin')).toContainText('1');
    // Le focus ne tombe pas sur la page : il passe à la personne qui a pris la place
    await expect.poll(() => page.evaluate(() => document.activeElement?.closest('li[data-user-id]')?.dataset.userId)).toBe('u3');
  });

  test('20.5.9 - Un compte qui a d\'autres espaces se retire de celui-ci seulement', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await boutonRetrait(page, 'communication@agglo-exemple.fr').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Son accès à agglo-exemple ne change pas.');
    await dialogue.getByRole('button', { name: 'Retirer l\'accès' }).click();
    await expect(ligne(page, 'u5')).toHaveCount(0);
    expect(await page.evaluate(() => window.__base.comptes.find((c) => c.id === 'u5').ville)).toEqual(['agglo-exemple']);
  });

  test('20.5.10 - Un refus de la base se dit, et la personne reste dans la liste', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await page.route('**/rest/v1/rpc/remove_profile_space', (route) => (route.request().method() === 'OPTIONS'
      ? route.fallback()
      : route.fulfill({
        status: 403,
        headers: { 'access-control-allow-origin': '*' },
        json: { code: '42501', message: 'Seul un administrateur de cet espace peut en retirer l\'accès.' },
      })));
    await boutonRetrait(page, 'julien.martin@ville-exemple.fr').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Retirer l\'accès' }).click();
    await expect(messages(page).filter({ hasText: 'Seul un administrateur de cet espace peut en retirer l\'accès.' })).toBeVisible();
    await expect(lignes(page)).toHaveCount(5);
  });

  test('20.5.11 - Qui se retire, et ce que la confirmation annonce', async () => {
    const { retirable, texteRetrait } = await import('../admin-src/src/ecrans/utilisateurs/equipe.js');
    const compte = (role, villes) => ({ user: { id: 'moi' }, isAdmin: role === 'admin', isGlobalAdmin: role === 'admin' && villes.includes('global'), villes });
    const admin = compte('admin', ['ville-exemple']);
    const voirie = { id: 'u3', email: 'service.voirie@ville-exemple.fr', role: 'invited', ville: ['ville-exemple'], last_sign_in_at: '2026-11-30T08:00:00Z' };
    expect(retirable(voirie, admin)).toBe(true);
    expect(retirable({ ...voirie, ville: ['ville-exemple', 'agglo-exemple'] }, admin)).toBe(true);
    expect(retirable(voirie, compte('invited', ['ville-exemple']))).toBe(false);
    expect(retirable({ ...voirie, id: 'moi' }, admin)).toBe(false);
    expect(retirable({ ...voirie, role: 'admin', ville: ['global'] }, compte('admin', ['global']))).toBe(false);

    const espace = { nomEspace: 'Ville exemple', ville: 'ville-exemple' };
    expect(texteRetrait(voirie, espace)).not.toContain('Signalement');
    expect(texteRetrait(voirie, { ...espace, adresseAvis: ' Service.Voirie@ville-exemple.fr ' })).toContain('changez-la dans les réglages du Signalement');
    expect(texteRetrait({ ...voirie, last_sign_in_at: null }, espace)).not.toContain('Ses projets');
  });
});
