// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, ecrits, journal, messages, table } from './fixtures/administration-simulee.js';

/**
 * 20.6 - Administration en Vue : Structure
 *
 * Nom, logos, boutons de la carte, espaces du sélecteur, fond et couleur, sur
 * la base simulée (tests/fixtures/administration-simulee.js). Un
 * enregistrement n'écrit que les colonnes changées.
 */

const SVG = { name: 'icone.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#14AE5C"/></svg>') };
const TEXTE = { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('pas une image') };

const barre = (page) => page.getByText('Modifications non enregistrées');
const enregistrer = (page) => page.getByRole('button', { name: 'Enregistrer les modifications' }).click();
const nom = (page) => page.getByLabel('Nom de l\'espace');
const champErreur = (page, texte) => page.locator('[data-slot="field-error"]').filter({ hasText: texte });
const menu = (page) => page.getByRole('navigation', { name: 'Pages de l\'administration' });
/** Ce qu'une autre page, ou une autre personne, change dans la marque de l'espace pendant la visite. */
const changerAilleurs = (page, champs) => page.evaluate((c) => Object.assign(window.__base.tables.city_branding.find((m) => m.ville === 'ville-exemple'), c), champs);
const marque = async (page) => (await table(page, 'city_branding')).find((m) => m.ville === 'ville-exemple');

/** La dernière écriture de la structure, une fois qu'il y en a `n`. */
async function derniereEcriture(page, n) {
  await expect.poll(async () => (await ecrits(page, 'update', 'city_branding')).length).toBe(n);
  const [, , egalites, corps] = (await ecrits(page, 'update', 'city_branding')).at(-1);
  expect(egalites).toEqual({ ville: 'ville-exemple' });
  return corps;
}

test.describe('20.6 - Structure', () => {

  test('20.6.1 - Lecture de la structure de l\'espace', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await expect(nom(page)).toHaveValue('Ville exemple');
    await expect(page.locator('img[alt="Logo de l\'espace sur fond clair"]')).toBeVisible();
    await expect(page.locator('img[alt="Logo de l\'espace sur fond sombre"]')).toBeVisible();
    await expect(page.locator('#st-enabled-cities li')).toHaveCount(2);
    await expect(page.locator('#st-enabled-cities').getByText('Agglomération exemple')).toBeVisible();
    await expect(barre(page)).toHaveCount(0);
    await expect(page.locator('#st-map-link')).toHaveAttribute('href', /\/ville\/ville-exemple\/carte$/);
  });

  test('20.6.2 - Annuler rétablit, retirer puis garder un logo ne laisse rien à enregistrer', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await nom(page).fill('Autre nom');
    await expect(barre(page)).toBeVisible();
    await page.getByRole('button', { name: 'Annuler les modifications' }).click();
    await expect(nom(page)).toHaveValue('Ville exemple');
    await expect(barre(page)).toHaveCount(0);

    await page.locator('#st-sect-logos figure').nth(1).getByRole('button', { name: 'Retirer' }).click();
    await expect(page.getByText('L\'image actuelle sera retirée à l\'enregistrement.')).toBeVisible();
    await expect(barre(page)).toBeVisible();
    await page.getByRole('button', { name: 'La garder' }).click();
    await expect(barre(page)).toHaveCount(0);
  });

  test('20.6.3 - Nouveau logo et nouveau nom : enregistrés, repris par le menu', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await page.locator('#st-logo').setInputFiles(TEXTE);
    await expect(messages(page).filter({ hasText: 'L\'image doit être un fichier PNG, SVG, WebP ou JPG.' })).toBeVisible();

    await page.locator('#st-logo').setInputFiles(SVG);
    await expect(page.getByText('icone.svg')).toBeVisible();
    await nom(page).fill('Ville modèle');
    await enregistrer(page);
    await expect(messages(page).filter({ hasText: 'Structure enregistrée.' })).toBeVisible();
    const d = await derniereEcriture(page, 1);
    // Seuls le nom et le logo changés partent : le reste de la marque n'est pas réécrit
    expect(Object.keys(d).sort()).toEqual(['brand_name', 'logo_url']);
    expect(d.brand_name).toBe('Ville modèle');
    expect(d.logo_url).toMatch(/^https:\/\/wqqsuybmyqemhojsamgq\.supabase\.co\/storage\/v1\/object\/public\/uploads\/branding\/ville-exemple\/logo-\d+\.\w+$/);
    expect(await marque(page)).toMatchObject({ dark_logo_url: '/img/logos/square_white-4.png', primary_color: '#1B5FA8', enabled_cities: ['ville-exemple', 'agglo-exemple'] });
    await expect(barre(page)).toHaveCount(0);
    await expect(page.locator('[data-sidebar="sidebar"]').getByText('Ville modèle').first()).toBeVisible();
  });

  test('20.6.4 - Espaces du sélecteur : code inconnu, doublon, liste vide refusés', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    const champ = page.getByLabel('Ajouter un espace');
    await champ.fill('inconnu');
    await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await expect(champErreur(page, 'Aucun espace ne porte le code « inconnu ».')).toBeVisible();
    await champ.fill('Agglo-Exemple');
    await champ.press('Enter');
    await expect(champErreur(page, 'Cet espace est déjà dans la liste.')).toBeVisible();
    await champ.fill('besancon');
    await champ.press('Enter');
    await expect(page.locator('#st-enabled-cities').getByText('Besançon')).toBeVisible();
    await expect(champ).toHaveValue('');

    for (const espace of ['Ville exemple', 'Agglomération exemple', 'Besançon']) {
      await page.getByRole('button', { name: `Retirer ${espace} du sélecteur` }).click();
    }
    await enregistrer(page);
    await expect(champErreur(page, 'Ajoutez au moins un espace, ou masquez le sélecteur d\'espace.')).toBeVisible();
    expect(await ecrits(page, 'update', 'city_branding')).toHaveLength(0);

    // Masquer le sélecteur vide sa liste
    await page.locator('#st-toggle-city').click();
    await expect(page.getByLabel('Ajouter un espace')).toHaveCount(0);
    await enregistrer(page);
    const d = await derniereEcriture(page, 1);
    // Les boutons gardent l'ordre du catalogue, et celui qu'il ne connaît pas reste
    expect(d.enabled_toggles).toEqual(['filters', 'basemap', 'theme', 'search', 'location', 'info', 'contribute']);
    expect(d.enabled_cities).toBeNull();
  });

  test('20.6.5 - Fond de carte et couleur', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await page.locator('#st-basemap').click();
    await page.getByRole('option', { name: 'Crépuscule' }).click();
    await page.locator('#st-color-picker').fill('#f5e663');
    await expect(page.locator('#st-color-warning')).toBeVisible();
    await enregistrer(page);
    let d = await derniereEcriture(page, 1);
    expect(d.default_basemap).toBe('mapbox-sombre');
    expect(d.primary_color).toBe('#F5E663');
    await expect(barre(page)).toHaveCount(0);

    await page.locator('#st-basemap').click();
    await page.getByRole('option', { name: 'Celui de la plateforme (Couleur)' }).click();
    await page.locator('#st-color-picker').fill('#1b5fa8');
    await expect(page.locator('#st-color-warning')).toHaveCount(0);
    await enregistrer(page);
    d = await derniereEcriture(page, 2);
    expect(d.default_basemap).toBeNull();
  });

  test('20.6.6 - Un refus de la base est dit, la nouvelle tentative n\'envoie l\'image qu\'une fois', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await page.locator('#st-favicon').setInputFiles(SVG);
    await page.evaluate(() => { window.__stRefus = true; });
    await enregistrer(page);
    // Dit en français, avec quoi faire, jamais dans l'anglais de Postgres
    await expect(messages(page).filter({ hasText: 'La structure n\'a pas été enregistrée : votre compte n\'en a pas le droit. Rechargez la page pour voir vos droits à jour' })).toBeVisible();
    await expect(messages(page).filter({ hasText: 'row-level security' })).toHaveCount(0);
    await expect(barre(page)).toBeVisible();

    await page.evaluate(() => { window.__stRefus = false; });
    await enregistrer(page);
    const d = await derniereEcriture(page, 2);
    expect(d.favicon_url).toMatch(/\/uploads\/branding\/ville-exemple\/favicon-\d+\.svg$/);
    const depots = (await ecrits(page, 'depot', 'uploads')).filter((l) => l[2].startsWith('branding/ville-exemple/favicon-'));
    expect(depots).toEqual([['depot', 'uploads', d.favicon_url.split('/uploads/')[1], 'image/svg+xml']]);
  });

  test('20.6.7 - Lecture en échec, puis Réessayer', async ({ page }) => {
    await page.addInitScript(() => { window.__stEnPanne = true; });
    await ouvrirAdministration(page, '/admin/structure/');
    await expect(page.getByText('La structure ne s\'est pas chargée')).toBeVisible();
    await expect(nom(page)).toHaveCount(0);
    await page.evaluate(() => { window.__stEnPanne = false; });
    await page.getByRole('button', { name: 'Réessayer' }).click();
    await expect(nom(page)).toHaveValue('Ville exemple');
  });

  test('20.6.8 - Catalogue de boutons illisible : les boutons de l\'espace sont gardés tels quels', async ({ page }) => {
    await page.addInitScript(() => { window.__stSansBoutons = true; });
    await ouvrirAdministration(page, '/admin/structure/');
    await expect(page.getByText('La liste des boutons ne s\'est pas chargée.')).toBeVisible();
    await nom(page).fill('Ville modèle');
    await enregistrer(page);
    const d = await derniereEcriture(page, 1);
    expect(d).toEqual({ brand_name: 'Ville modèle' });
    expect((await marque(page)).enabled_toggles).toEqual(['filters', 'basemap', 'theme', 'search', 'location', 'city', 'info', 'contribute']);
  });

  test('20.6.9 - Un réglage fait ailleurs pendant la visite reste : la page relit la marque et n\'écrit que ce qui change', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await expect(nom(page)).toHaveValue('Ville exemple');
    // On passe sur une autre page ; pendant ce temps, la couleur change ailleurs
    await menu(page).getByRole('link', { name: 'Utilisateurs' }).click();
    await expect(page).toHaveURL(/\/admin\/utilisateurs\/$/);
    await changerAilleurs(page, { primary_color: '#1D4ED8' });
    await menu(page).getByRole('link', { name: 'Structure' }).click();
    await expect(page.locator('#st-color-picker')).toHaveValue('#1d4ed8');

    // La page reste ouverte ; le logo change ailleurs, on ne change que le nom
    await changerAilleurs(page, { logo_url: '/img/logos/autre.png' });
    await nom(page).fill('Ville exemple (mairie)');
    await enregistrer(page);
    await expect(messages(page).filter({ hasText: 'Structure enregistrée.' })).toBeVisible();
    expect(await derniereEcriture(page, 1)).toEqual({ brand_name: 'Ville exemple (mairie)' });
    expect(await marque(page)).toMatchObject({ brand_name: 'Ville exemple (mairie)', primary_color: '#1D4ED8', logo_url: '/img/logos/autre.png' });
  });

  test('20.6.10 - Le nom de l\'espace ne s\'efface pas', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    await nom(page).fill('   ');
    await enregistrer(page);
    await expect(champErreur(page, 'Donnez un nom à l\'espace.')).toBeVisible();
    await expect(messages(page).filter({ hasText: 'Donnez un nom à l\'espace.' })).toBeVisible();
    await expect(nom(page)).toBeFocused();
    expect(await ecrits(page, 'update', 'city_branding')).toHaveLength(0);
    await nom(page).fill('Ville exemple (mairie)');
    await expect(champErreur(page, 'Donnez un nom')).toHaveCount(0);
    await enregistrer(page);
    expect(await derniereEcriture(page, 1)).toEqual({ brand_name: 'Ville exemple (mairie)' });
  });

  test('20.6.11 - Quitter la page avec des changements demande confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/utilisateurs/');
    await menu(page).getByRole('link', { name: 'Structure' }).click();
    await nom(page).fill('Brouillon');
    const dialogue = page.getByRole('alertdialog');
    // Par le menu : Annuler garde la page et sa saisie
    await menu(page).getByRole('link', { name: 'Utilisateurs' }).click();
    await expect(dialogue).toContainText('Quitter sans enregistrer ?');
    await expect(dialogue).toContainText('Les changements faits sur la structure seront perdus.');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    await expect(page).toHaveURL(/\/admin\/structure\/$/);
    await expect(nom(page)).toHaveValue('Brouillon');
    // Par le retour du navigateur, puis en confirmant
    await page.goBack();
    await expect(dialogue).toContainText('Quitter sans enregistrer ?');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    await expect(page).toHaveURL(/\/admin\/structure\/$/);
    await expect(nom(page)).toHaveValue('Brouillon');
    await menu(page).getByRole('link', { name: 'Utilisateurs' }).click();
    await dialogue.getByRole('button', { name: 'Quitter' }).click();
    await expect(page).toHaveURL(/\/admin\/utilisateurs\/$/);
    expect(await ecrits(page, 'update', 'city_branding')).toHaveLength(0);
  });

  test('20.6.12 - Un contributeur qui ouvre la page par son adresse lit qu\'elle est réservée, et rien n\'est écrit', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/', { role: 'invited' });
    await expect(page.getByText('Page réservée aux administrateurs', { exact: true })).toBeVisible();
    await expect(page.getByText('Le nom, les logos, la couleur et la carte de l\'espace sont réglés par ses administrateurs')).toBeVisible();
    await expect(nom(page)).toHaveCount(0);
    expect(await journal(page)).toEqual([]);
  });

  test('20.6.13 - La recherche d\'un lieu dit quand le service ne répond pas, et ne propose pas deux fois le même lieu', async ({ page }) => {
    const recherche = page.getByRole('searchbox', { name: 'Vue' });
    const panne = page.locator('#st-map-search-resultats').getByText('La recherche de lieux ne répond pas. Déplacez la carte à la main, ou réessayez dans un instant.');
    await ouvrirAdministration(page, '/admin/structure/');
    // Coupure réseau, puis service en erreur : la liste le dit au lieu de rester muette
    await page.route('https://nominatim.openstreetmap.org/**', (r) => r.abort('internetdisconnected'));
    await recherche.fill('Lorient');
    await expect(panne).toBeVisible();
    await page.route('https://nominatim.openstreetmap.org/**', (r) => r.fulfill({ status: 503, body: 'Service Unavailable' }));
    await recherche.fill('Quimper');
    await expect(panne).toBeVisible();
    // Le service répond la commune deux fois (son contour et son point) : un seul choix
    await page.route('https://nominatim.openstreetmap.org/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify([
      { display_name: 'Vannes, Morbihan, Bretagne, France métropolitaine, 56000, France', lat: '47.6586', lon: '-2.7599', boundingbox: ['47.6290', '47.6880', '-2.8070', '-2.6980'] },
      { display_name: 'Vannes, Morbihan, Bretagne, France métropolitaine, France', lat: '47.6559', lon: '-2.7603', boundingbox: ['47.6359', '47.6759', '-2.7803', '-2.7403'] },
      { display_name: 'Vannes-le-Châtel, Meurthe-et-Moselle, Grand Est, France métropolitaine, France', lat: '48.5689', lon: '5.7881' },
    ]) }));
    await recherche.fill('Vannes');
    await expect(page.getByRole('button', { name: /^Vannes/ })).toHaveCount(2);
    await expect(page.getByRole('button', { name: 'Vannes Morbihan, Bretagne' })).toHaveCount(1);
    await expect(panne).toHaveCount(0);
  });

  test('20.6.14 - Enregistrer au clavier depuis la barre laisse le focus dans la page, sur le dernier champ avant elle', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    const nom = page.locator('#st-brand-name');
    await nom.focus();
    await page.keyboard.press('End');
    await page.keyboard.type(' (essai)');
    const enregistrer = page.getByRole('button', { name: 'Enregistrer les modifications' });
    await enregistrer.focus();
    await page.keyboard.press('Enter');
    await expect(messages(page).filter({ hasText: 'Structure enregistrée.' })).toBeVisible();
    await expect(enregistrer).toHaveCount(0);
    // Le focus est resté dans le formulaire, juste avant la place de la barre : le Tab suivant n'y repart pas du menu
    const ou = await page.evaluate(() => ({ corps: document.activeElement === document.body, dansLaPage: !!document.activeElement?.closest('main') }));
    expect(ou).toEqual({ corps: false, dansLaPage: true });
  });

  test('20.6.15 - Les boutons d\'une image disent laquelle, et la recherche d\'un lieu annonce ce qu\'elle trouve', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/structure/');
    // Trois images sur la page : trois paires de boutons qui ne se confondent pas
    await expect(page.getByRole('button', { name: 'Remplacer : Logo de l\'espace sur fond sombre' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retirer : Icône d\'onglet de l\'espace' })).toBeVisible();
    // Le champ n'est pas une liste déroulante : il ne se dit pas ouvert ou fermé
    const recherche = page.getByRole('searchbox', { name: 'Vue' });
    await expect(recherche).not.toHaveAttribute('aria-expanded');
    await page.route('https://nominatim.openstreetmap.org/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify([
      { display_name: 'Vannes, Morbihan, Bretagne, France', lat: '47.6586', lon: '-2.7599' },
      { display_name: 'Vannes-le-Châtel, Meurthe-et-Moselle, Grand Est, France', lat: '48.5689', lon: '5.7881' },
    ]) }));
    await recherche.fill('Vannes');
    await expect(page.locator('[aria-live="polite"]').filter({ hasText: '2 lieux trouvés : choisissez dans la liste qui suit le champ, ou appuyez sur Entrée pour aller au premier.' })).toHaveCount(1);
  });
});
