// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, simulerAdministration, ecrits, depose, messages, table, STOCKAGE } from './fixtures/administration-simulee.js';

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
    test.skip(!(await nombre.isVisible({ timeout: 8000 }).catch(() => false)), 'carte indisponible dans ce navigateur (WebGL absent)');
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
    expect(await ecrits(page, 'update', 'contribution_uploads')).toEqual([['update', 'contribution_uploads', { id: '101' }, { approved: true }]]);
    await expect(lignes(page)).toHaveCount(1);
    await expect(onglet(page, 'pending')).toContainText('1');

    await ligne(page, 102).getByRole('button', { name: 'Actions du projet Piste cyclable de la route de Lyon' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('« Piste cyclable de la route de Lyon » sera supprimé définitivement');
    await dialogue.getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Projet supprimé' })).toBeVisible();
    expect(await ecrits(page, 'delete', 'contribution_uploads')).toEqual([['delete', 'contribution_uploads', { id: '102' }]]);
    // Ses fichiers partent avec lui, avant sa ligne
    expect(await ecrits(page, 'retrait', 'uploads')).toEqual([['retrait', 'uploads', ['geojson/projects/102.geojson']]]);
    await expect(lignes(page)).toHaveCount(0);
    await expect(page.getByText('Rien à valider')).toBeVisible();
  });

  test('20.2.21 - Une suppression que la base écarte sans erreur est dite, et le projet reste', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await onglet(page, 'pending').click();
    // La règle d'accès écarte la ligne : la base ne supprime rien et ne lève rien
    await page.evaluate(() => { window.__ecartees = ['contribution_uploads']; });
    await ligne(page, 102).getByRole('button', { name: 'Actions du projet Piste cyclable de la route de Lyon' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Le projet n\'a pas pu être supprimé : votre compte n\'en a pas le droit, ou la suppression était déjà faite. Rechargez la page pour voir ce qui reste' })).toBeVisible();
    await expect(messages(page).filter({ hasText: 'Projet supprimé' })).toHaveCount(0);
    await expect(ligne(page, 102)).toHaveCount(1);
  });

  test('20.2.3 - La page d\'un projet le retire de la carte', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await ligne(page, 103).getByRole('link', { name: 'Sentier des coteaux' }).click();
    await expect(page).toHaveURL(/\/admin\/contributions\/103\/$/);
    await expect(page.getByRole('heading', { name: 'Sentier des coteaux', level: 1 })).toBeVisible();
    await page.locator('#sp-toggle-approve').click();
    await expect(messages(page).filter({ hasText: 'Projet retiré de la carte' })).toBeVisible();
    expect(await ecrits(page, 'update', 'contribution_uploads')).toEqual([['update', 'contribution_uploads', { id: '103' }, { approved: false }]]);
  });

  test('20.2.4 - Créer un projet : ce qui manque est dit, puis il est publié avec son tracé', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await page.locator('#contrib-new').click();
    await expect(page).toHaveURL(/\/admin\/contributions\/nouveau\/$/);
    await page.locator('#cw-submit').click();
    await expect(messages(page).filter({ hasText: 'Il manque le nom, la catégorie et l\'emplacement du projet.' })).toBeVisible();
    expect(await ecrits(page, 'insert', 'contribution_uploads')).toHaveLength(0);

    await page.locator('#cw-name').fill('Halle gourmande du marché');
    await page.locator('#cw-cat-pills').getByText('Urbanisme', { exact: true }).click();
    await page.locator('#cw-geojson-file').setInputFiles(TRACE);
    await expect(page.locator('#cw-geojson-name')).toHaveText('trace.geojson');
    await page.locator('#cw-official-url').fill('ville-exemple.fr/halle');
    await page.locator('#cw-submit').click();
    await expect(page.locator('[data-slot="field-error"]').filter({ hasText: 'commence par https:// ou http://.' })).toBeVisible();
    await page.locator('#cw-official-url').fill('https://ville-exemple.fr/halle');
    await page.locator('#cw-submit').click();

    await expect(messages(page).filter({ hasText: /^Projet (publié sur la carte|enregistré, pas encore sur la carte)$/ })).toBeVisible();
    const [[, , cree]] = await ecrits(page, 'insert', 'contribution_uploads');
    expect(cree).toMatchObject({ project_name: 'Halle gourmande du marché', category: 'urbanisme', ville: 'ville-exemple', official_url: 'https://ville-exemple.fr/halle' });
    // Le tracé est déposé dans le stockage, puis son adresse est écrite sur le projet
    const [[, , chemin, type]] = await ecrits(page, 'depot', 'uploads');
    expect(chemin).toMatch(/^geojson\/projects\/urbanisme\/.+\.geojson$/);
    expect(type).toBe('application/geo+json');
    expect(JSON.parse(await depose(page, 'uploads', chemin)).features).toHaveLength(1);
    const adresses = (await ecrits(page, 'update', 'contribution_uploads')).map((l) => l[3].geojson_url).filter(Boolean);
    expect(adresses).toEqual([`${STOCKAGE}/uploads/${chemin}`]);
  });

  test('20.2.5 - Un contributeur propose un projet, et ne modifie pas celui d\'un autre', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/', { role: 'invited' });
    await expect(page.locator('#cw-publish')).toHaveCount(0);
    await page.locator('#cw-name').fill('Banc devant la médiathèque');
    await page.locator('#cw-cat-pills').getByText('Urbanisme', { exact: true }).click();
    await page.locator('#cw-geojson-file').setInputFiles(TRACE);
    await page.locator('#cw-submit').click();
    // Rien ne prévient les administrateurs : le message le dit, sans promettre une relecture
    await expect(messages(page).filter({ hasText: 'Projet proposé : il attend dans « À valider » qu\'un administrateur de l\'espace le publie. Prévenez-le, aucun message ne lui est envoyé.' })).toBeVisible();

    await page.goto('/admin/contributions/modifier/103/');
    await expect(messages(page).filter({ hasText: 'Vous ne pouvez modifier que les projets que vous avez proposés.' })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/contributions\/103\/$/);
  });

  test('20.2.12 - L\'assistant de rédaction écrit pour ce projet et cet espace, et dit un refus du serveur', async ({ page }) => {
    const demandes = [];
    let refus = false;
    await page.route('**/api/ai-generate', (route) => {
      demandes.push({ corps: route.request().postDataJSON(), jeton: route.request().headers().authorization });
      if (refus) {
        return route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: 'Vous avez atteint la limite du jour de la rédaction assistée pour cette structure.' }) });
      }
      return route.fulfill({
        contentType: 'text/event-stream',
        body: ['data: {"status":"searching"}', 'data: {"content":"La halle accueille "}', 'data: {"content":"douze étals de producteurs."}', 'data: [DONE]', ''].join('\n'),
      });
    });
    await ouvrirAdministration(page, '/admin/contributions/nouveau/');
    const panneau = page.getByRole('dialog', { name: 'Assistant de rédaction' });

    // Sans nom ni catégorie, l'assistant dit ce qui lui manque et ne part pas
    await page.locator('.cp-trigger').first().click();
    await expect(panneau).toContainText('Donnez d\'abord un nom et une catégorie au projet');
    await expect(panneau.locator('.cp-generate')).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(panneau).toHaveCount(0);

    await page.locator('#cw-name').fill('Halle gourmande du marché');
    await page.locator('#cw-cat-pills').getByText('Urbanisme', { exact: true }).click();
    await page.locator('#cw-official-url').fill('https://ville-exemple.fr/halle');
    await page.locator('.cp-trigger').first().click();
    await panneau.getByRole('button', { name: 'Proposer une description' }).click();
    await expect(panneau.getByRole('region', { name: 'Proposition de l\'assistant' })).toHaveText('La halle accueille douze étals de producteurs.');
    expect(demandes).toEqual([{
      corps: {
        project_name: 'Halle gourmande du marché', category: 'Urbanisme', description: '',
        official_url: 'https://ville-exemple.fr/halle', city: 'ville-exemple', target: 'description', web_search: true,
      },
      jeton: 'Bearer jeton-factice',
    }]);
    // Rien n'entre dans la fiche sans un clic sur Insérer
    await expect(page.locator('#cw-description')).toHaveValue('');
    await panneau.getByRole('button', { name: 'Insérer la description' }).click();
    await expect(panneau).toHaveCount(0);
    await expect(page.locator('#cw-description')).toHaveValue('La halle accueille douze étals de producteurs.');

    // Le serveur refuse (limite du jour) : le panneau le dit, la fiche ne change pas
    refus = true;
    await page.locator('.cp-trigger').first().click();
    await panneau.getByRole('button', { name: 'Proposer une autre version' }).click();
    await expect(panneau).toContainText('La rédaction n\'a pas abouti : Vous avez atteint la limite du jour de la rédaction assistée pour cette structure.');
    expect(demandes[1].corps.description).toBe('La halle accueille douze étals de producteurs.');
    await expect(page.locator('#cw-description')).toHaveValue('La halle accueille douze étals de producteurs.');
  });

  test('20.2.13 - Le nom, la description et l\'article d\'un projet restent du texte, jamais du code', async ({ page }) => {
    const PIEGE = '<img src=x onerror="window.__piege=1">Kiosque <b>gras</b>';
    // L'article d'un projet passe par MarkdownUtils : script et attributs d'événement en sortent
    await page.route('**/uploads/md/projects/**', (route) => route.fulfill({
      contentType: 'text/markdown',
      body: '## Le projet\n\n<script>window.__piege = 1</script><img src="x" onerror="window.__piege = 1"> Le chantier se déroule en trois phases.\n',
    }));
    await ouvrirAdministration(page, '/admin/contributions/nouveau/');
    await page.locator('#cw-name').fill(PIEGE);
    await page.locator('#cw-cat-pills').getByText('Urbanisme', { exact: true }).click();
    await page.locator('#cw-description').fill(PIEGE);
    await page.locator('#cw-geojson-file').setInputFiles(TRACE);
    await page.locator('#cw-submit').click();
    await expect(messages(page).filter({ hasText: /^Projet / })).toBeVisible();

    // La page du projet, puis la liste, sans recharger : la base simulée vit dans la page
    const ecran = page.locator('#adm-content');
    await expect(page).toHaveURL(/\/admin\/contributions\/\d+\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(PIEGE);
    await expect(ecran).toContainText(`${PIEGE}`);
    await expect(ecran.locator('img[src="x"], b')).toHaveCount(0);

    await page.getByRole('navigation', { name: 'Pages de l\'administration' }).getByRole('link', { name: 'Carte' }).click();
    const ligneDuPiege = lignes(page).filter({ hasText: 'Kiosque' });
    await expect(ligneDuPiege).toContainText(PIEGE);
    await expect(ligneDuPiege.locator('img[src="x"], b')).toHaveCount(0);

    await ligne(page, 101).getByRole('link', { name: 'Réaménagement de la place de la Mairie' }).click();
    const article = page.locator('.article-projet');
    // Rendu pour de vrai (un titre), pas recopié en texte faute de bibliothèque
    await expect(article.locator('h2')).toHaveText('Le projet');
    await expect(article).toContainText('Le chantier se déroule en trois phases.');
    await expect(article.locator('script, [onerror]')).toHaveCount(0);
    expect(await page.evaluate(() => window.__piege)).toBeUndefined();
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
    expect((await ecrits(page, 'insert', 'category_icons')).map((l) => l[2].category)).toEqual(['culture']);
    await expect(page.locator('#cat-list > li')).toHaveCount(5);
  });

  test('20.2.14 - La carte de la liste dessine les projets comme la carte publique, Mapbox livré avec l\'administration', async ({ page }) => {
    const externes = [];
    page.on('request', (r) => { if (/unpkg\.com|cdn\.jsdelivr\.net\/npm\/mapbox|api\.mapbox\.com\/mapbox-gl-js/.test(r.url())) externes.push(r.url()); });
    await ouvrirAdministration(page, '/admin/contributions/');
    const carte = page.getByRole('region', { name: 'Carte des projets de la liste' });
    // Les couches communes (lib/carte/projets.js) sont posées, avec les vingt-quatre projets de l'onglet
    // Mapbox refuse de décrire un style encore en chargement : zéro projet tant qu'il charge
    await expect.poll(() => carte.evaluate((el) => {
      try { return el.__carte.getStyle().sources['op-projets'].data.features.length; } catch { return 0; }
    }), { timeout: 15000 }).toBeGreaterThanOrEqual(24);
    const etat = await carte.evaluate((el) => {
      const m = el.__carte;
      const entites = m.getStyle().sources['op-projets'].data.features;
      return { aValider: new Set(entites.filter((f) => f.properties.aValider).map((f) => f.properties.id)).size, reperes: !!m.getLayer('op-projets-repere') && !!m.getSource('op-projets-reperes'), trace: !!m.getLayer('op-projet-trace') };
    });
    expect(etat).toEqual({ aValider: 2, reperes: true, trace: true });
    // Survoler une ligne de la liste dessine le tracé de son projet par-dessus les autres
    await lignes(page).first().hover();
    await expect.poll(() => carte.evaluate((el) => el.__carte.getStyle().sources['op-projet-choisi'].data.features.length)).toBeGreaterThan(0);
    expect(externes).toEqual([]);
  });

  test('20.2.36 - Des catégories lues après la carte redonnent aux projets leur couleur et leur repère', async ({ page }) => {
    await simulerAdministration(page);
    // Les catégories attendent que la carte ait dessiné les projets, comme sur un réseau lent
    let livrer;
    const dessinee = new Promise((r) => { livrer = r; });
    await page.route('**/rest/v1/category_icons**', async (route) => { await dessinee; await route.fallback(); });
    await page.goto('/admin/contributions/');
    const carte = page.getByRole('region', { name: 'Carte des projets de la liste' });
    const couches = () => carte.evaluate((el) => {
      try { return el.__carte.getStyle().layers.map((c) => c.id).filter((id) => /^op-projets-(repere$|ligne-)/.test(id)); } catch { return []; }
    });
    // Sans catégorie, chaque projet a déjà son repère ; Mapbox refusait cette couche, et la carte restait sans repère
    await expect.poll(couches, { timeout: 15000 }).toEqual(['op-projets-ligne-autres', 'op-projets-repere']);
    livrer();
    await expect.poll(couches, { timeout: 15000 }).toContain('op-projets-ligne-0');
    expect(await couches()).toContain('op-projets-repere');
  });

  test('20.2.15 - Sans espace ouvert, la carte ne s\'ouvre pas et n\'accuse pas le navigateur', async ({ page }) => {
    // Un super administrateur sur une plateforme qui n'a encore aucun espace
    // (un compte rattaché à aucun espace a son propre écran : 20.14.7)
    await simulerAdministration(page, { role: 'global' });
    await page.addInitScript(() => {
      window.__base.tables.profiles[0].ville = ['global'];
      window.__base.tables.city_branding = [];
    });
    await page.goto('/admin/contributions/');
    await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
    await expect(page.getByRole('button', { name: /^Espace / })).toHaveAttribute('aria-label', 'Espace Aucun espace');
    const carte = page.getByRole('region', { name: 'Carte des projets de la liste' });
    await expect(carte).toBeVisible();
    await expect(page.getByText('Ce navigateur ne sait pas dessiner la carte')).toHaveCount(0);
    expect(await carte.evaluate((el) => !!el.__carte)).toBe(false);
  });

  test('20.2.16 - Une base qui ne répond pas n\'est pas un espace sans projet : la liste le dit, puis se relit', async ({ page }) => {
    await simulerAdministration(page);
    // Les lectures des projets échouent, le reste de la base répond (la dernière route posée passe devant la base simulée)
    const PROJETS = /\/rest\/v1\/contribution_uploads\?/;
    const panne = (route) => (route.request().method() === 'GET'
      ? route.fulfill({ status: 503, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ message: 'upstream connect error' }) })
      : route.fallback());
    await page.route(PROJETS, panne);
    await page.goto('/admin/contributions/');
    await expect(page.getByText('La liste ne s\'est pas chargée')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('Aucun projet pour l\'instant')).toHaveCount(0);
    // La carte ne compte pas ce qu'elle n'a pas pu lire
    await expect(page.locator('#contrib-carte-nombre')).toHaveCount(0);

    await page.unroute(PROJETS, panne);
    await page.getByRole('button', { name: 'Réessayer' }).click();
    await expect(lignes(page)).toHaveCount(20);
    await expect(page.getByText('La liste ne s\'est pas chargée')).toHaveCount(0);
  });

  test('20.2.17 - Renommer une catégorie vers un nom pris entre-temps ne déplace aucun projet', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/categories/');
    await expect(page.locator('#cat-list > li')).toHaveCount(4);
    // Pendant que la page est ouverte, quelqu'un d'autre crée « Culture » et y range un projet
    await page.evaluate(() => {
      const { tables } = window.__base;
      tables.category_icons.push({ ...tables.category_icons[0], category: 'culture', display_order: 50 });
      tables.contribution_uploads.push({ ...tables.contribution_uploads.find((p) => p.id === 103), id: 300, project_name: 'Fresque du gymnase', category: 'culture' });
    });
    await page.getByRole('button', { name: 'Actions de la catégorie Urbanisme' }).click();
    await page.getByRole('menuitem', { name: 'Modifier' }).click();
    await page.locator('#cat-name').fill('Culture');
    await page.locator('#cat-form-submit').click();
    await expect(page.locator('#cat-form-card [data-slot="field-error"]').filter({ hasText: 'porte déjà ce nom' })).toBeVisible();
    // Chaque projet garde sa catégorie, les deux catégories restent
    expect(await ecrits(page, 'update', 'contribution_uploads')).toEqual([]);
    const projets = (await table(page, 'contribution_uploads')).filter((p) => [101, 300].includes(p.id));
    expect(projets.map((p) => [p.id, p.category])).toEqual([[101, 'urbanisme'], [300, 'culture']]);
    expect((await table(page, 'category_icons')).map((c) => c.category).sort()).toEqual(['culture', 'mobilité', 'patrimoine', 'urbanisme', 'vélo']);
  });

  test('20.2.18 - Les documents d\'un projet sont les siens, jamais ceux d\'un homonyme, et partent avec lui', async ({ page }) => {
    await simulerAdministration(page);
    // Un homonyme du « Sentier des coteaux », et quatre documents : deux du sentier (dont un qui porte
    // encore son ancien nom), un de l'homonyme, un ancien qui n'a que le nom du sentier, dans une autre casse
    await page.addInitScript((stockage) => {
      const { tables } = window.__base;
      const sentier = tables.contribution_uploads.find((p) => p.id === 103);
      tables.contribution_uploads.push({ ...sentier, id: 300, category: 'urbanisme', created_at: new Date().toISOString(), cover_url: null });
      const piece = (id, contribution_id, project_name, category, title) => ({ id, contribution_id, project_name, category, title, pdf_url: `${stockage}/uploads/pdf/${id}.pdf` });
      tables.consultation_dossiers.push(
        piece(900, 103, 'Sentier des coteaux', 'patrimoine', 'Plan du sentier'),
        piece(901, 103, 'Chemin des coteaux', 'patrimoine', 'Délibération du conseil'),
        piece(902, 300, 'Sentier des coteaux', 'urbanisme', 'Permis d\'aménager'),
        piece(903, null, 'sentier des coteaux', 'patrimoine', 'Étude historique'),
      );
    }, STOCKAGE);
    const documents = page.locator('[data-slot="card"]').filter({ has: page.getByRole('heading', { name: 'Documents', level: 2 }) }).locator('li');
    await page.goto('/admin/contributions/300/');
    await expect(documents).toHaveText(['Permis d\'aménager']);
    await page.goto('/admin/contributions/103/');
    await expect(documents).toHaveText(['Délibération du conseil', 'Étude historique', 'Plan du sentier']);

    // Supprimer le sentier emporte ses documents et leurs fichiers, pas ceux de l'homonyme
    await page.getByRole('navigation', { name: 'Pages de l\'administration' }).getByRole('link', { name: 'Carte' }).click();
    await ligne(page, 103).getByRole('button', { name: 'Actions du projet Sentier des coteaux' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Projet supprimé' })).toBeVisible();
    expect((await table(page, 'consultation_dossiers')).map((d) => d.id)).toEqual([902]);
    const [[, , retires]] = await ecrits(page, 'retrait', 'uploads');
    expect(retires.filter((f) => f.startsWith('pdf/')).sort()).toEqual(['pdf/900.pdf', 'pdf/901.pdf', 'pdf/903.pdf']);
  });

  test('20.2.25 - Un ancien document que montre aussi la copie du projet sur une autre carte y reste quand on supprime celui-ci', async ({ page }) => {
    await simulerAdministration(page);
    // La copie du « Sentier des coteaux » sur la carte de l'agglomération, et un ancien document qui n'a que leur nom et leur catégorie
    await page.addInitScript((stockage) => {
      const { tables } = window.__base;
      const sentier = tables.contribution_uploads.find((p) => p.id === 103);
      tables.contribution_uploads.push({ ...sentier, id: 301, ville: 'agglo-exemple', created_at: new Date().toISOString(), cover_url: null });
      tables.consultation_dossiers.push({ id: 904, contribution_id: null, project_name: 'Sentier des coteaux', category: sentier.category, title: 'Étude historique', pdf_url: `${stockage}/uploads/pdf/904.pdf` });
    }, STOCKAGE);
    const documents = page.locator('[data-slot="card"]').filter({ has: page.getByRole('heading', { name: 'Documents', level: 2 }) }).locator('li');
    await page.goto('/admin/contributions/103/');
    await expect(documents).toHaveText(['Étude historique']);

    await page.getByRole('navigation', { name: 'Pages de l\'administration' }).getByRole('link', { name: 'Carte' }).click();
    await ligne(page, 103).getByRole('button', { name: 'Actions du projet Sentier des coteaux' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Projet supprimé' })).toBeVisible();
    expect((await table(page, 'consultation_dossiers')).map((d) => d.id)).toContain(904);
    const retraits = await ecrits(page, 'retrait', 'uploads');
    expect(retraits.flatMap(([, , retires]) => retires)).not.toContain('pdf/904.pdf');
  });

  test('20.2.19 - Supprimer une catégorie qui porte un seul projet le dit au singulier', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/categories/');
    await page.getByRole('button', { name: 'Actions de la catégorie Patrimoine' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await expect(page.getByRole('alertdialog')).toContainText('« Patrimoine » sera supprimée. Son projet reste enregistré, mais la carte ne le range plus dans aucune catégorie');
  });

  test('20.2.20 - Enregistrer un projet sans rien y changer n\'écrit rien, et le dit', async ({ page }) => {
    // Le projet a un article : l'éditeur qui s'ouvre dessus n'est pas un changement
    await ouvrirAdministration(page, '/admin/contributions/modifier/101/');
    await expect(page.locator('#cw-name')).toHaveValue('Réaménagement de la place de la Mairie');
    await page.locator('#cw-submit').click();
    await expect(messages(page).filter({ hasText: 'Aucune modification à enregistrer : le projet reste tel quel.' })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/contributions\/101\/$/);
    expect(await ecrits(page, 'update', 'contribution_uploads')).toEqual([]);
    expect(await ecrits(page, 'depot')).toEqual([]);
  });

  test('20.2.22 - Quitter la liste pendant que sa carte s\'anime ne lève aucune erreur', async ({ page }) => {
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    await ouvrirAdministration(page, '/admin/contributions/');
    await page.locator('#contrib-new').click();
    await expect(page).toHaveURL(/\/admin\/contributions\/nouveau\/$/);
    // Les couches de la carte quittée finissent leur arrivée en moins de deux secondes
    await page.waitForTimeout(2000);
    expect(erreurs).toEqual([]);
  });

  test('20.2.23 - Un tracé KML ou GPX refusé dit comment s\'en sortir', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/');
    await page.locator('#cw-geojson-file').setInputFiles({ name: 'trace.kml', mimeType: 'application/vnd.google-earth.kml+xml', buffer: Buffer.from('<kml xmlns="http://www.opengis.net/kml/2.2"/>') });
    await expect(messages(page).filter({ hasText: 'Convertissez d\'abord un tracé KML ou GPX en GeoJSON, par exemple avec votre logiciel de cartographie, ou dessinez l\'emplacement dans l\'onglet Dessiner.' })).toBeVisible();
    await expect(page.locator('#cw-geojson-name')).toHaveCount(0);
  });

  test('20.2.24 - Un projet que la base ne sert pas n\'est pas un projet supprimé : sa page le dit, puis se relit', async ({ page }) => {
    await simulerAdministration(page);
    // Une passerelle en panne (502), que le client ne relit pas : un 503, il le relit trois fois à la garde de l'adresse puis à la page
    const PROJET = /\/rest\/v1\/contribution_uploads\?.*id=eq\.101/;
    const panne = (route) => (route.request().method() === 'GET'
      ? route.fulfill({ status: 502, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ message: 'upstream connect error' }) })
      : route.fallback());
    await page.route(PROJET, panne);
    await page.goto('/admin/contributions/101/');
    await expect(page.getByText('Le projet ne s\'est pas chargé')).toBeVisible();
    await expect(page.getByText('le serveur n\'a pas pu traiter la demande. Réessayez dans quelques instants.')).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/contributions\/101\/$/);
    await expect(messages(page).filter({ hasText: 'introuvable' })).toHaveCount(0);

    await page.unroute(PROJET, panne);
    await page.getByRole('button', { name: 'Réessayer' }).click();
    await expect(page.getByRole('heading', { name: 'Réaménagement de la place de la Mairie' })).toBeVisible();
  });

  test('20.2.26 - L\'article se quitte au clavier : Tab sort d\'un paragraphe, décale dans une liste, et Échap puis Tab sort de partout', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/');
    await page.locator('#cw-md-toggle').focus();
    await page.keyboard.press('Enter');
    const zone = page.getByRole('textbox', { name: 'Article du projet' });
    await expect(zone).toBeFocused();
    await expect(zone).toHaveAccessibleDescription(/Échap puis Tab sort de l'éditeur\.$/);
    await page.keyboard.type('Le chantier commence en mars.');
    // Tab passe à la suite (les documents) sans rien écrire, Maj+Tab revient
    await page.keyboard.press('Tab');
    await expect(page.locator('#cw-add-doc')).toBeFocused();
    await expect(zone).toHaveText('Le chantier commence en mars.');
    await page.keyboard.press('Shift+Tab');
    await expect(zone).toBeFocused();
    // Dans une liste, Tab garde son rôle : il décale l'élément
    await page.keyboard.press('Enter');
    await page.locator('#cw-editor button.bullet-list').focus();
    await page.keyboard.press('Enter');
    await expect(zone).toBeFocused();
    await page.keyboard.type('premier');
    await page.keyboard.press('Enter');
    await page.keyboard.type('second');
    await page.keyboard.press('Tab');
    await expect(zone).toBeFocused();
    await expect(zone.locator('ul ul li')).toHaveText('second');
    // Échap puis Tab sort, même d'une liste
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await expect(page.locator('#cw-add-doc')).toBeFocused();
  });

  test('20.2.31 - L\'article qui s\'ouvre avec la page ne prend pas le focus au champ où l\'on écrit déjà', async ({ page }) => {
    // L'éditeur arrive après le formulaire : on le retient le temps que Thomas commence à écrire
    let lacher;
    const retenu = new Promise((r) => { lacher = r; });
    await page.route('**/admin/assets/*.js', async (route) => {
      const reponse = await route.fetch();
      const corps = await reponse.text();
      if (corps.includes('moveCursorToStart')) await retenu;
      await route.fulfill({ response: reponse, body: corps });
    });
    await ouvrirAdministration(page, '/admin/contributions/modifier/101/');
    const nom = page.locator('#cw-name');
    await nom.focus();
    lacher();
    await expect(page.locator('#cw-editor .toastui-editor-ww-container .ProseMirror')).toBeVisible();
    await page.waitForTimeout(300);
    await expect(nom).toBeFocused();
  });

  test('20.2.27 - Le tracé se dessine au clavier, la carte visant le point : Espace pose, Entrée termine, et le focus ne tombe jamais sur la page', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/');
    const carte = page.locator('#cw-map canvas');
    const barre = page.locator('#cw-draw-toolbar');
    const consigne = barre.locator('[aria-live]');
    await expect(carte).toBeVisible();
    // Point : le focus va à la carte, la consigne dit les touches, un viseur montre le centre
    await barre.locator('[data-tool="marker"]').focus();
    await page.keyboard.press('Enter');
    await expect(carte).toBeFocused();
    await expect(consigne).toHaveText('Point. Visez avec les flèches, puis Espace pose le point au centre de la carte.');
    await expect(page.locator('#cw-draw-viseur')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press(' ');
    await expect(barre).toContainText('1 point');
    await expect(carte).toBeFocused();
    // Ligne : Espace pose chaque point, Entrée termine
    await barre.locator('[data-tool="line"]').focus();
    await page.keyboard.press('Enter');
    await expect(carte).toBeFocused();
    await page.keyboard.press(' ');
    await expect(consigne).toHaveText('Ligne. 1 point posé, il en faut au moins 2. Espace pose le suivant au centre de la carte.');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press(' ');
    await expect(consigne).toHaveText('Ligne. 2 points posés. Espace en pose un autre, Entrée termine.');
    await page.keyboard.press('Enter');
    await expect(barre).toContainText('1 point et 1 ligne');
    await expect(carte).toBeFocused();
    // Terminer ou abandonner par un bouton de la barre : le focus revient à l'outil
    await barre.locator('[data-tool="polygon"]').focus();
    await page.keyboard.press('Enter');
    for (const fleche of ['ArrowUp', 'ArrowLeft', 'ArrowDown']) { await page.keyboard.press(' '); await page.keyboard.press(fleche); }
    await page.locator('#cw-draw-finish-btn').focus();
    await page.keyboard.press('Enter');
    await expect(barre).toContainText('1 point, 1 ligne et 1 zone');
    await expect(barre.locator('[data-tool="polygon"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await page.locator('#cw-draw-cancel-tool').focus();
    await page.keyboard.press('Enter');
    await expect(barre.locator('[data-tool="polygon"]')).toBeFocused();
    // À la souris, la consigne et le geste ne changent pas
    await barre.locator('[data-tool="marker"]').click();
    await expect(consigne).toHaveText('Point. Cliquez sur la carte pour poser le point.');
    await expect(page.locator('#cw-draw-viseur')).toHaveCount(0);
    await carte.click({ position: { x: 80, y: 80 } });
    await expect(barre).toContainText('2 points, 1 ligne et 1 zone');
  });

  test('20.2.28 - Importer un tracé au clavier laisse le focus sur le fichier lu, qui se dit, puis sur la zone de dépôt', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/');
    await page.getByRole('tab', { name: 'Dessiner' }).focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Tab');
    const depot = page.locator('#cw-geojson-drop');
    await expect(depot).toBeFocused();
    // Le fichier choisi (le sélecteur du système ne se pilote pas ici) est lu pendant que la zone a le focus
    await page.locator('#cw-geojson-file').setInputFiles(TRACE);
    const retirer = page.getByRole('button', { name: 'Retirer le fichier et son tracé' });
    await expect(retirer).toBeFocused();
    await expect(retirer).toHaveAccessibleDescription('trace.geojson 1 point, visible sur la carte ci-dessous');
    await page.keyboard.press('Enter');
    await expect(depot).toBeFocused();
  });

  test('20.2.29 - Publier ou supprimer un projet depuis sa ligne laisse le focus dans la liste, et Publier dit quel projet', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    await ligne(page, 101).getByRole('button', { name: 'Publier Réaménagement de la place de la Mairie sur la carte' }).focus();
    await page.keyboard.press('Enter');
    await expect(messages(page).filter({ hasText: 'Projet publié sur la carte' })).toBeVisible();
    await expect(ligne(page, 101).getByRole('link', { name: 'Réaménagement de la place de la Mairie' })).toBeFocused();
    // Supprimer par le menu de la ligne : la confirmation, puis le projet qui prend sa place (ou le précédent, en bas de page)
    const ids = await lignes(page).evaluateAll((l) => l.map((x) => x.dataset.id));
    const voisin = ids[ids.indexOf('101') + 1] || ids[ids.indexOf('101') - 1];
    await ligne(page, 101).getByRole('button', { name: 'Actions du projet Réaménagement de la place de la Mairie' }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(ligne(page, 101)).toHaveCount(0);
    await expect(ligne(page, voisin).getByRole('link')).toBeFocused();
  });

  test('20.2.30 - Remonter une catégorie aux flèches garde le focus sur sa poignée, cran après cran', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/categories/');
    const poignees = page.locator('#cat-list').getByRole('button', { name: /^Déplacer / });
    await expect(poignees).toHaveCount(4);
    const derniere = await poignees.nth(3).getAttribute('aria-label');
    const nom = derniere.match(/^Déplacer (.+), 4e sur 4/)[1];
    await poignees.nth(3).focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp');
    await expect(page.locator('#cat-list').getByRole('button', { name: `Déplacer ${nom}, 1e sur 4. Flèches haut et bas pour changer sa place.` })).toBeFocused();
    await expect(messages(page).filter({ hasText: 'Ordre enregistré' })).toBeVisible();
  });

  test('20.2.32 - L\'erreur d\'un champ lui est rattachée, et le focus va au premier champ en erreur', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/');
    const nomProjet = page.getByLabel('Nom du projet');
    const pastilles = page.getByRole('group', { name: 'Catégorie du projet' });
    await page.locator('#cw-submit').click();
    await expect(nomProjet).toBeFocused();
    await expect(nomProjet).toHaveAttribute('aria-invalid', 'true');
    await expect(nomProjet).toHaveAccessibleDescription('Donnez un nom au projet.');
    await expect(pastilles).toHaveAttribute('aria-invalid', 'true');
    await expect(pastilles).toHaveAccessibleDescription('Choisissez la catégorie du projet.');
    // Un seul message dit ce qui manque : les erreurs des champs ne s'annoncent pas toutes à la fois
    await expect(messages(page).filter({ hasText: 'Il manque le nom, la catégorie et l\'emplacement du projet.' })).toBeVisible();
    await expect(page.locator('[data-slot="field-error"][role="alert"]')).toHaveCount(0);
    // Le nom donné, le focus va aux pastilles de la catégorie
    await nomProjet.fill('Belvédère du parc');
    await expect(nomProjet).toHaveAccessibleDescription('Affiché sur la carte et en titre de la fiche publique.');
    await page.locator('#cw-submit').click();
    await expect(pastilles.getByRole('button').first()).toBeFocused();
    await pastilles.getByRole('button').first().click();
    await expect(pastilles).toHaveAccessibleDescription('Elle donne au projet son icône et sa couleur sur la carte.');
    await expect(pastilles).toHaveAttribute('aria-invalid', 'false');
  });

  test('20.2.33 - Zoomé à 200 %, le bouton collant ne cache pas ce qui a le focus ; à 400 %, il ne colle plus', async ({ page }) => {
    // Un portable de 1280 × 720 zoomé à 200 % montre 640 × 360 px CSS
    await page.setViewportSize({ width: 640, height: 360 });
    await ouvrirAdministration(page, '/admin/contributions/nouveau/');
    const interrupteur = page.getByRole('switch', { name: 'Publier sur la carte' });
    // Sous la largeur d'un ordinateur, le seul bouton d'enregistrement visible est celui qui colle au bas de l'écran
    const collant = page.locator('button:visible', { hasText: 'Publier le projet' });
    // L'interrupteur posé juste sous le bouton collant, Thomas y arrive au clavier
    await interrupteur.focus();
    await page.keyboard.press('Shift+Tab');
    await interrupteur.evaluate((el) => el.scrollIntoView({ block: 'end' }));
    await page.keyboard.press('Tab');
    await expect(interrupteur).toBeFocused();
    const [champ, bouton] = await Promise.all([interrupteur.boundingBox(), collant.boundingBox()]);
    expect(champ.y + champ.height).toBeLessThanOrEqual(bouton.y);
    // À 400 % (320 × 180), le bouton reste en fin de page
    await page.setViewportSize({ width: 320, height: 180 });
    await page.getByLabel('Nom du projet').focus();
    await expect.poll(async () => (await collant.boundingBox())?.y).toBeGreaterThan(180);
  });

  test('20.2.34 - Les boutons de pagination portent leur nom en français', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/');
    const suivante = page.getByRole('button', { name: 'Page suivante' });
    await expect(page.getByRole('button', { name: 'Page précédente' })).toBeDisabled();
    await suivante.click();
    await expect(page.getByRole('button', { name: 'Page précédente' })).toBeEnabled();
    await expect(page.getByRole('button', { name: /Previous|Next/ })).toHaveCount(0);
  });

  test('20.2.35 - Un contributeur lit avant de proposer qu\'aucun message ne prévient l\'administrateur', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/contributions/nouveau/', { role: 'invited' });
    // La consigne ne vit pas que dans le message qui s'efface après l'envoi
    await expect(page.locator('#cw-sect-publish')).toContainText('Aucun message ne le prévient : dites-lui que votre projet l\'attend.');
  });
});
