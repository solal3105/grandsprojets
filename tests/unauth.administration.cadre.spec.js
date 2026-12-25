// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, simulerAdministration, messages, COMPTE } from './fixtures/administration-simulee.js';

/**
 * 20.1 - Administration : le cadre
 *
 * Le menu latéral, l'espace sur lequel on travaille, le compte et le lien de
 * la carte publique, sur une base simulée (tests/fixtures/administration-simulee.js) :
 * aucun compte réel, la suite tourne sans identifiants.
 */

const menu = (page) => page.getByRole('navigation', { name: 'Pages de l\'administration' });
const choixEspace = (page) => page.getByRole('button', { name: /^Espace / });
const espaceOuvert = (page, nom) => expect(choixEspace(page)).toHaveAttribute('aria-label', new RegExp(`^Espace ${nom}`));
const attendreOuverture = (page) => page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
// Le dernier espace choisi dans le navigateur, par un autre onglet ou une visite précédente
const dernierEspace = (page, code) => page.addInitScript((c) => localStorage.setItem('adm-selected-city', c), code);

async function changerEspace(page, nom) {
  await choixEspace(page).click();
  await page.getByRole('option', { name: nom }).click();
}

test.describe('20.1 - Cadre de l\'administration', () => {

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
    { role: 'invited', libelle: 'Contributeur', pages: ['Carte', 'Signalement', 'Chantiers'] },
    { role: 'admin', libelle: 'Administrateur', pages: ['Carte', 'Signalement', 'Travaux', 'Diagnostic terrain', 'Chantiers', 'Utilisateurs', 'Structure'] },
    { role: 'global', libelle: 'Super administrateur', pages: ['Carte', 'Signalement', 'Travaux', 'Diagnostic terrain', 'Chantiers', 'Utilisateurs', 'Structure', 'Modules', 'Villes', 'Référencement'] },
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
    const menuLateral = page.locator('[data-slot="sidebar"][data-state]');
    await expect(menuLateral).toHaveAttribute('data-state', 'expanded');
    // Le bouton en tête du menu (le bord du menu, qui fait de même, n'est pas un arrêt du clavier)
    await page.locator('[data-sidebar="trigger"]:visible').click();
    await expect(menuLateral).toHaveAttribute('data-state', 'collapsed');
    await page.reload();
    await expect(menuLateral).toHaveAttribute('data-state', 'collapsed');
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

  test('20.1.9 - Les couleurs : agir à l\'encre, la couleur au module et à l\'espace', async ({ page }) => {
    // Une couleur calculée sans teinte : gris, noir ou blanc (oklch ou rgb selon le navigateur)
    const sansTeinte = (couleur) => {
      const ok = couleur.match(/^oklch\(\S+ (\S+)/)
      if (ok) return Number(ok[1]) < 0.01
      const [r, g, b] = couleur.match(/[\d.]+/g).map(Number)
      return Math.max(r, g, b) - Math.min(r, g, b) < 6
    }
    const fond = (loc) => loc.evaluate((el) => getComputedStyle(el).backgroundColor)
    const texte = (loc) => loc.evaluate((el) => getComputedStyle(el).color)

    // Le bouton principal est à l'encre, pas au vert de Chantiers ; la page porte la couleur de son module
    await ouvrirAdministration(page, '/admin/contributions/', { role: 'global' });
    expect(sansTeinte(await fond(page.locator('#contrib-new')))).toBe(true);
    await expect(page.locator('header [data-module="carte"]')).toBeVisible();

    // Dans le menu, chaque page de module porte l'icône de son module, chargée
    for (const nom of ['Carte', 'Travaux', 'Signalement', 'Chantiers']) {
      const icone = page.getByRole('navigation', { name: 'Pages de l\'administration' }).getByRole('link', { name: nom, exact: false }).first().locator('img');
      await expect.poll(() => icone.evaluate((img) => img.naturalWidth), nom).toBeGreaterThan(0);
    }

    // Une file à traiter n'est pas une alerte : sans retard, pas d'orange
    await page.goto('/admin/participer/');
    await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
    await expect(page.locator('header [data-module="participer"]')).toBeVisible();
    const tuile = page.locator('[data-tab="a-traiter"] > span:first-child > span');
    await expect(tuile).toBeVisible();
    expect(sansTeinte(await texte(tuile))).toBe(true);

    // Un espace sans logo montre ses initiales sur sa couleur, la seule place de cette couleur
    await changerEspace(page, 'Agglomération exemple');
    const vignette = page.locator('#adm-espace-vignette');
    await expect(vignette).toHaveText('AE');
    await expect.poll(() => fond(vignette)).toBe('rgb(27, 95, 168)');
    expect(await texte(vignette)).toBe('rgb(255, 255, 255)');
  });

  test('20.1.10 - Chantiers, dans le menu de tous, ouvre son application dans un nouvel onglet', async ({ page }) => {
    for (const role of ['invited', 'admin', 'global']) {
      await ouvrirAdministration(page, '/admin/contributions/', { role });
      const lien = menu(page).getByRole('link', { name: 'Chantiers' });
      await expect(lien).toHaveAttribute('href', 'https://openprojets-chantiers.com/app/');
      await expect(lien).toHaveAttribute('target', '_blank');
      await expect(lien).not.toHaveAttribute('aria-current', 'page');
    }
  });

  test('20.1.11 - Le compte ouvre l\'aide sur la rubrique de la page ouverte, dans un nouvel onglet', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await page.getByRole('button', { name: 'Mon compte' }).click();
    const aide = page.getByRole('menuitem', { name: 'Aide sur cette page' });
    await expect(aide).toHaveAttribute('href', '/aide#signalement');
    await expect(aide).toHaveAttribute('target', '_blank');
    await page.keyboard.press('Escape');
    await menu(page).getByRole('link', { name: 'Structure' }).click();
    await page.getByRole('button', { name: 'Mon compte' }).click();
    await expect(page.getByRole('menuitem', { name: 'Aide sur cette page' })).toHaveAttribute('href', '/aide#espace');
  });

  test('20.1.8 - Une adresse inconnue mène à la Carte, marquée dans le menu', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/page-inconnue/');
    await expect(page).toHaveURL(/\/admin\/contributions\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Carte' })).toBeVisible();
    await expect(menu(page).getByRole('link', { name: 'Carte' })).toHaveAttribute('aria-current', 'page');
  });
  test('20.1.12 - Un onglet resté ouvert pendant une mise en ligne recharge la page demandée', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    // L'ancienne version demande un morceau que le site ne sert plus : comme en
    // ligne, la réécriture de /admin/* rend la page HTML à sa place
    let perdu = true;
    await page.route('**/admin/assets/TravauxEcran-*.js', (route) => {
      if (!perdu) return route.continue();
      perdu = false;
      return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Administration</title>' });
    });
    await menu(page).getByRole('link', { name: 'Travaux' }).click();
    await expect(page).toHaveURL(/\/admin\/travaux\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Travaux' })).toBeVisible();
    expect(perdu).toBe(false);
  });

  test('20.1.13 - Un compte illisible à l\'ouverture le dit, au lieu d\'ouvrir une administration amputée', async ({ page }) => {
    await simulerAdministration(page, { role: 'global' });
    // Une erreur 500 : supabase-js réessaie un 503 pendant sept secondes avant de la rendre
    await page.route(/\/rest\/v1\/profiles\?/, (route) => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ code: 'PGRST000', message: 'Service Unavailable', details: null, hint: null }) }));
    await page.goto('/admin/contributions/');
    const accueil = page.locator('#adm-splash');
    await expect(accueil).toContainText('L\'administration ne s\'est pas ouverte.');
    await expect(accueil).toContainText('Votre compte n\'a pas pu être lu. Réessayez dans un instant ; si cela continue, déconnectez-vous puis reconnectez-vous.');
    // Réessayer rouvre la page demandée ; se déconnecter est l'issue quand cela continue (vague 2, compte, n° 11)
    await expect(accueil.getByRole('link', { name: 'Réessayer' })).toHaveAttribute('href', /\/admin\/contributions\/$/);
    await expect(accueil.getByRole('link', { name: 'Se déconnecter' })).toHaveAttribute('href', '/logout/');
    await expect(menu(page)).toHaveCount(0);
  });

  test('20.1.14 - Un espace gardé qui n\'existe plus ne se rouvre pas', async ({ page }) => {
    // Une ville supprimée depuis la visite précédente
    await dernierEspace(page, 'rouvray');
    const lectures = [];
    page.on('request', (r) => { if (r.url().includes('/rest/v1/contribution_uploads')) lectures.push(r.url()); });
    await ouvrirAdministration(page, '/admin/contributions/', { role: 'global' });
    await espaceOuvert(page, 'Ville exemple');
    await expect(page.locator('#contrib-list-body li[data-id]')).toHaveCount(20);
    expect(lectures.filter((u) => u.includes('rouvray'))).toEqual([]);
    expect(await page.evaluate(() => localStorage.getItem('adm-selected-city'))).toBe('ville-exemple');
  });

  test('20.1.15 - Un contributeur de deux espaces les choisit par leur nom', async ({ page }) => {
    await simulerAdministration(page, { role: 'invited' });
    await page.addInitScript(() => { window.__base.tables.profiles[0].ville = ['ville-exemple', 'agglo-exemple']; });
    await page.goto('/admin/contributions/');
    await attendreOuverture(page);
    await choixEspace(page).click();
    await expect(page.getByRole('option')).toContainText(['Ville exemple', 'Agglomération exemple']);
  });

  test('20.1.16 - Changer d\'espace depuis la page d\'un projet ramène à la liste du nouvel espace', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/102/', { role: 'global' });
    await expect(page.getByRole('heading', { level: 1, name: 'Piste cyclable de la route de Lyon' })).toBeVisible();
    await changerEspace(page, 'Besançon');
    await expect(page).toHaveURL(/\/admin\/contributions\/$/);
    await espaceOuvert(page, 'Besançon');
    await expect(page.getByRole('heading', { level: 1, name: 'Carte' })).toBeVisible();
  });

  test('20.1.17 - La page d\'un projet s\'ouvre dans l\'espace du projet, quel que soit le dernier espace choisi', async ({ page }) => {
    await dernierEspace(page, 'besancon');
    await ouvrirAdministration(page, '/admin/contributions/modifier/102/', { role: 'global' });
    await espaceOuvert(page, 'Ville exemple');
    await expect(page.getByLabel('Nom du projet')).toHaveValue('Piste cyclable de la route de Lyon');
    // Les catégories proposées sont celles de son espace : la sienne n'y est pas « supprimée »
    await expect(page.locator('#cw-cat-pills [data-cat]')).toHaveCount(4);
    await expect(page.locator('#cw-cat-pills')).not.toContainText('supprimée');
  });

  test('20.1.18 - Deux onglets : chacun garde son espace, au rechargement aussi', async ({ page, context }) => {
    await ouvrirAdministration(page, '/admin/contributions/', { role: 'global' });
    const autre = await context.newPage();
    await ouvrirAdministration(autre, '/admin/contributions/', { role: 'global' });
    await changerEspace(autre, 'Besançon');
    await espaceOuvert(autre, 'Besançon');
    await page.reload();
    await attendreOuverture(page);
    await espaceOuvert(page, 'Ville exemple');
    // Un nouvel onglet reprend le dernier espace choisi
    const nouvel = await context.newPage();
    await ouvrirAdministration(nouvel, '/admin/contributions/', { role: 'global' });
    await espaceOuvert(nouvel, 'Besançon');
  });

  test('20.1.19 - Le projet d\'un espace que le compte n\'a pas ne s\'ouvre pas sous le sien', async ({ page }) => {
    await simulerAdministration(page, { role: 'invited' });
    // Un projet de Besançon, lisible par tous comme les autres projets
    await page.addInitScript(() => {
      const projets = window.__base.tables.contribution_uploads;
      projets.push({ ...projets.find((p) => p.id === 103), id: 900, ville: 'besancon', project_name: 'Projet de Besançon' });
    });
    await page.goto('/admin/contributions/900/');
    await expect(messages(page).filter({ hasText: 'Ce projet appartient à un autre espace, que votre compte ne peut pas ouvrir. Pour y accéder, demandez à un administrateur de cet espace de vous inviter.' })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/contributions\/$/);
    await espaceOuvert(page, 'Ville exemple');
    await expect(page.getByText('Projet de Besançon')).toHaveCount(0);
  });

  test('20.1.20 - Changer d\'espace pendant une saisie demande confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/', { role: 'global' });
    const nom = page.getByLabel('Nom du projet');
    await nom.fill('Belvédère du parc');
    await changerEspace(page, 'Besançon');
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Quitter sans enregistrer ?');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    await espaceOuvert(page, 'Ville exemple');
    await expect(nom).toHaveValue('Belvédère du parc');
    await changerEspace(page, 'Besançon');
    await dialogue.getByRole('button', { name: 'Quitter' }).click();
    await espaceOuvert(page, 'Besançon');
    await expect(nom).toHaveValue('');

    // Sur la page d'un projet, rester garde la page et l'espace du projet
    await page.goto('/admin/contributions/modifier/102/');
    await attendreOuverture(page);
    await espaceOuvert(page, 'Ville exemple');
    await nom.fill('Piste cyclable prolongée');
    await changerEspace(page, 'Besançon');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    await expect(page).toHaveURL(/\/admin\/contributions\/modifier\/102\/$/);
    await espaceOuvert(page, 'Ville exemple');
    await expect(nom).toHaveValue('Piste cyclable prolongée');
  });

  test('20.1.21 - Changer de page se dit : le titre de l\'onglet, le focus sur le titre de la page, et un lien vers le contenu', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await expect(page).toHaveTitle('Carte - Administration - Open Projets');
    // Le premier arrêt du clavier mène au contenu, par-dessus le menu : le lien paraît quand il a le focus
    const evitement = page.getByRole('link', { name: 'Aller au contenu' });
    await expect(evitement).not.toBeInViewport();
    await page.keyboard.press('Tab');
    await expect(evitement).toBeFocused();
    await expect(evitement).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Carte', level: 1 })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Nouveau projet' })).toBeFocused();
    // Le lien suivi part avec la page : le focus va au titre de la nouvelle, que l'onglet porte aussi
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Nouveau projet', level: 1 })).toBeFocused();
    await expect(page).toHaveTitle('Nouveau projet - Administration - Open Projets');
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Nom du projet')).toBeFocused();
    // Par le menu de même, et le retour du navigateur aussi
    await menu(page).getByRole('link', { name: 'Utilisateurs' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Utilisateurs', level: 1 })).toBeFocused();
    await expect(page).toHaveTitle('Utilisateurs - Administration - Open Projets');
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Nouveau projet', level: 1 })).toBeFocused();
    // Un onglet de la section garde le focus : la page reste la même
    await menu(page).getByRole('link', { name: 'Carte' }).click();
    await page.getByRole('tab', { name: 'Projets' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/\/admin\/contributions\/categories\/$/);
    await expect(page.getByRole('tab', { name: 'Catégories' })).toBeFocused();
    await expect(page).toHaveTitle('Carte - Administration - Open Projets');
  });

  test('20.1.22 - Le logo, le compte et les espaces se nomment par ce qu\'ils affichent', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/', { role: 'global' });
    // Une commande vocale les trouve par leur texte visible (WCAG 2.5.3)
    await expect(page.getByRole('link', { name: /^Open Projets Administration\s*, retour au site$/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mon compte' })).toHaveAccessibleName(`Mon compte : ${COMPTE.email} Super administrateur`);
    // Les initiales d'un espace sont une vignette : le lecteur d'écran lit son nom seul
    await choixEspace(page).click();
    await expect(page.getByRole('option', { name: 'Métropole de Lyon', exact: true })).toBeVisible();
  });

  test('20.1.23 - Zoomé à 400 %, la barre du haut défile avec la page au lieu d\'en garder le tiers', async ({ page }) => {
    const barre = page.locator('header').filter({ has: page.getByRole('button', { name: 'Ouvrir ou fermer le menu' }) });
    // Un portable de 1280 × 720 zoomé à 400 % montre 320 × 180 px CSS
    await page.setViewportSize({ width: 320, height: 180 });
    await ouvrirAdministration(page, '/admin/contributions/');
    await page.mouse.wheel(0, 300);
    await expect.poll(async () => (await barre.boundingBox())?.y ?? 0).toBeLessThan(0);
    // Sur un téléphone, elle reste en haut de l'écran
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(async () => (await barre.boundingBox())?.y).toBe(0);
  });
});
