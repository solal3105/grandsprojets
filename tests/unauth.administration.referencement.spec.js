// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, journal, ecrits, messages, ESPACES } from './fixtures/administration-simulee.js';

/**
 * 20.9 - Administration en Vue : Référencement (super administrateur)
 *
 * Quels espaces sont proposés aux moteurs de recherche, et le journal de ces
 * choix, sur la base simulée (tests/fixtures/administration-simulee.js).
 * Dans cette base, Noyal et Saint-Étienne sont retirés des moteurs.
 */

const PAGE = '/admin/referencement/';
const SUPER = { role: 'global' };
const lignes = (page) => page.locator('#idx-list [role="listitem"]');
const ligne = (page, code) => page.locator(`#idx-list [role="listitem"][data-ville="${code}"]`);
const interrupteur = (page, nom) => page.getByRole('switch', { name: `Proposer ${nom} aux moteurs de recherche` });
const onglet = (page, filtre) => page.locator(`#idx-tabs [data-filter="${filtre}"]`);

test.describe('20.9 - Référencement', () => {

  test('20.9.1 - Liste, onglets, recherche et journal', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await expect(lignes(page)).toHaveCount(ESPACES.length);
    await expect(onglet(page, 'on')).toContainText('5');
    await expect(onglet(page, 'off')).toContainText('2');
    await expect(ligne(page, 'noyal')).toHaveAttribute('data-indexable', 'false');
    await expect(ligne(page, 'noyal')).toContainText('retiré le 20 nov. 2026 par agent@ville-exemple.fr');
    await expect(ligne(page, 'besancon')).toContainText('depuis la base');
    await expect(ligne(page, 'metropole-lyon')).toContainText('12 fiches publiques');

    await onglet(page, 'off').click();
    await expect(lignes(page)).toHaveCount(2);
    const recherche = page.getByLabel('Rechercher un espace par son nom ou son code');
    await recherche.fill('etienne');
    await expect(lignes(page)).toHaveCount(1);
    await expect(onglet(page, 'all')).toContainText('1');
    await recherche.fill('zzz');
    await expect(page.getByText('Aucun espace ne correspond')).toBeVisible();
    await page.getByRole('button', { name: 'Effacer la recherche' }).first().click();
    await onglet(page, 'all').click();
    await expect(page.locator('#idx-log li')).toHaveCount(2);
  });

  test('20.9.2 - Retirer un espace : annuler n\'écrit rien, confirmer met tout à jour', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await interrupteur(page, 'Métropole de Lyon').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Retirer Métropole de Lyon des moteurs de recherche ?');
    await expect(dialogue).toContainText('ses 12 fiches publiques');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    expect(await ecrits(page, 'update', 'city_branding')).toHaveLength(0);
    await expect(interrupteur(page, 'Métropole de Lyon')).toHaveAttribute('aria-checked', 'true');

    await interrupteur(page, 'Métropole de Lyon').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Retirer des moteurs' }).click();
    await expect(ligne(page, 'metropole-lyon')).toHaveAttribute('data-indexable', 'false');
    expect(await ecrits(page, 'update', 'city_branding')).toEqual([['update', 'city_branding', { ville: 'metropole-lyon' }, { indexable: false }]]);
    await expect(messages(page).filter({ hasText: 'L\'espace « Métropole de Lyon » est retiré des moteurs.' })).toBeVisible();
    await expect(page.locator('#idx-log li')).toHaveCount(3);
    await expect(page.locator('#idx-log li').first()).toContainText('Métropole de Lyon retiré des moteurs');
    await expect(onglet(page, 'off')).toContainText('3');
  });

  test('20.9.3 - Proposer un espace retiré', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    await interrupteur(page, 'Noyal-Châtillon-sur-Seiche').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Proposer Noyal-Châtillon-sur-Seiche aux moteurs de recherche ?');
    await dialogue.getByRole('button', { name: 'Proposer aux moteurs' }).click();
    await expect(ligne(page, 'noyal')).toHaveAttribute('data-indexable', 'true');
  });

  test('20.9.4 - Les refus de la base sont dits simplement, l\'interrupteur revient', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    const retirerBesancon = async () => {
      await interrupteur(page, 'Besançon').click();
      await page.getByRole('alertdialog').getByRole('button', { name: 'Retirer des moteurs' }).click();
    };
    await page.evaluate(() => { window.__idxRefus = true; });
    await retirerBesancon();
    await expect(messages(page).filter({ hasText: 'Le changement n\'a pas été enregistré : ce que vous modifiez a disparu, ou votre compte n\'a plus le droit d\'y toucher. Rechargez la page, puis réessayez' })).toBeVisible();
    await expect(interrupteur(page, 'Besançon')).toHaveAttribute('aria-checked', 'true');

    // La garde de la base écrit déjà en français : son message reste tel quel
    await page.evaluate(() => { window.__idxRefus = false; window.__idxGarde = true; });
    await retirerBesancon();
    await expect(messages(page).filter({ hasText: 'Le changement n\'a pas été enregistré : Seul un super administrateur peut changer les espaces proposés aux moteurs de recherche' })).toBeVisible();
  });

  test('20.9.5 - Lecture en échec, journal illisible, journal vide', async ({ page }) => {
    await ouvrirAdministration(page, PAGE + '?idx=panne', SUPER);
    await expect(page.getByText('Les espaces ne se sont pas chargés')).toBeVisible();
    await expect(page.getByText('votre compte n\'en a pas le droit. Rechargez la page pour voir vos droits à jour.')).toBeVisible();
    await expect(page.getByText('Derniers changements')).toHaveCount(0);
    await page.goto(PAGE + '?idx=journal-panne');
    await expect(lignes(page)).toHaveCount(ESPACES.length);
    await expect(page.getByText('Les derniers changements ne se sont pas chargés')).toBeVisible();
    await page.goto(PAGE + '?idx=sans-journal');
    await expect(page.getByText('Aucun changement pour l\'instant')).toBeVisible();
  });

  test('20.9.6 - Un administrateur de ville voit une page réservée et rien n\'est lu', async ({ page }) => {
    await ouvrirAdministration(page, PAGE);
    await expect(page.getByText('Page réservée aux super administrateurs')).toBeVisible();
    expect(await journal(page)).toEqual([]);
  });

  test('20.9.7 - Le changement enregistré est dit fait, même quand la relecture qui le suit est coupée', async ({ page }) => {
    await ouvrirAdministration(page, PAGE, SUPER);
    // Le réseau tombe après l'écriture : la relecture de la ligne ne répond pas
    await page.route(/\/rest\/v1\/city_indexing_overview\?.*ville=eq\./, (route) => route.abort('internetdisconnected'));
    await interrupteur(page, 'Métropole de Lyon').click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Retirer des moteurs' }).click();
    await expect(messages(page).filter({ hasText: 'L\'espace « Métropole de Lyon » est retiré des moteurs.' })).toBeVisible({ timeout: 15000 });
    await expect(messages(page).filter({ hasText: 'n\'a pas été enregistré' })).toHaveCount(0);
    await expect(interrupteur(page, 'Métropole de Lyon')).toHaveAttribute('aria-checked', 'false');
    expect(await ecrits(page, 'update', 'city_branding')).toEqual([['update', 'city_branding', { ville: 'metropole-lyon' }, { indexable: false }]]);
  });
});
