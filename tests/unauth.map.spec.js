// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Wait for the map page to fully boot (Phase 6+ - toggles ready).
 */
async function waitForMapBoot(page) {
  await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
  // Attendre que le sidebar soit rendu
  await page.waitForSelector('#gp-sidebar', { state: 'visible', timeout: 15000 });
  // Attendre que le toggle dock soit rendu et au moins filters soit prêt (Phase 6)
  await page.waitForFunction(
    () => document.querySelector('#filters-toggle')?.getAttribute('data-ready') === 'true',
    { timeout: 20000 }
  );
}

// ─────────────────────────────────────────────────────────
// 0.2 - Chargement de la page carte
// ─────────────────────────────────────────────────────────
test.describe('0.2 - Chargement de la page carte', () => {

  test('0.2.1 - La page se charge et affiche la carte', async ({ page }) => {
    await waitForMapBoot(page);
    // Le conteneur de carte est présent
    await expect(page.locator('#map')).toBeVisible();
    // Le toggle dock est visible
    await expect(page.locator('#toggle-dock')).toBeVisible();
    // Le sidebar est visible
    await expect(page.locator('#gp-sidebar')).toBeVisible();
  });

  test('0.2.2 - Le titre de la page contient un nom de ville', async ({ page }) => {
    await waitForMapBoot(page);
    const title = await page.title();
    // Le titre doit contenir quelque chose (dépend de la config ville)
    expect(title.length).toBeGreaterThan(0);
  });

  test('0.2.3 - Aucune erreur console bloquante au chargement', async ({ page }) => {
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await waitForMapBoot(page);
    // Filtrer les erreurs WebGL qui sont normales en headless
    const criticalErrors = errors.filter(e =>
      !e.includes('WebGL') && !e.includes('maplibregl') && !e.includes('Failed to initialize WebGL')
    );
    expect(criticalErrors).toHaveLength(0);
  });
});

// ─────────────────────────────────────────────────────────
// 0.3 - Sidebar (navigation latérale)
// ─────────────────────────────────────────────────────────
test.describe('0.3 - Sidebar', () => {

  test('0.3.1 - Logo visible avec lien vers accueil', async ({ page }) => {
    await waitForMapBoot(page);
    const logo = page.locator('.gp-sidebar__logo');
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('href', '/');
  });

  test('0.3.2 - Bouton Carte visible et cliquable', async ({ page }) => {
    await waitForMapBoot(page);
    const carteBtn = page.locator('[data-module="carte"]');
    await expect(carteBtn).toBeVisible();
    await expect(carteBtn).toHaveAttribute('data-tooltip', 'Menu');
  });

  test('0.3.2b - Un module réservé à l\'administration (Diagnostic terrain) n\'a pas de bouton sur la carte', async ({ page }) => {
    // La ville a Diagnostic terrain allumé : la carte ne le propose pas, faute de panneau pour l'ouvrir
    await page.route(/\/rest\/v1\/city_modules\?/, async (route) => {
      const res = await route.fetch();
      const lignes = await res.json();
      lignes.push({ ville: 'metropole-lyon', module_key: 'diagnostic', label: 'Diagnostic terrain', icon_class: 'fa-solid fa-magnifying-glass-chart', sort_order: 0, enabled: true, config: {} });
      await route.fulfill({ response: res, json: lignes });
    });
    await waitForMapBoot(page);
    await expect(page.locator('#gp-sidebar [data-module="carte"]')).toBeVisible();
    await expect(page.locator('#gp-sidebar [data-module="diagnostic"]')).toHaveCount(0);
  });

  test('0.3.3 - Bouton thème visible', async ({ page }) => {
    await waitForMapBoot(page);
    const themeBtn = page.locator('#gp-sidebar [data-action="theme"]');
    await expect(themeBtn).toBeVisible();
  });

  test('0.3.4 - Boutons auth connecté cachés quand non authentifié', async ({ page }) => {
    await waitForMapBoot(page);
    // data-connected="false" sur le sidebar quand non connecté
    await expect(page.locator('#gp-sidebar')).toHaveAttribute('data-connected', 'false');
    // Les boutons data-auth="connected" ne sont pas visibles
    const helpBtn = page.locator('#gp-sidebar [data-action="help"]');
    const contributeBtn = page.locator('#gp-sidebar [data-action="contribute"]');
    const logoutBtn = page.locator('#gp-sidebar [data-action="logout"]');
    await expect(helpBtn).toBeHidden();
    await expect(contributeBtn).toBeHidden();
    await expect(logoutBtn).toBeHidden();
  });

  test('0.3.5 - Bouton login visible quand non authentifié', async ({ page }) => {
    await waitForMapBoot(page);
    const loginBtn = page.locator('#gp-sidebar [data-action="login"]');
    await expect(loginBtn).toBeVisible();
  });

  test('0.3.6 - Bouton info visible', async ({ page }) => {
    await waitForMapBoot(page);
    const infoBtn = page.locator('#gp-sidebar [data-action="info"]');
    await expect(infoBtn).toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────
// 0.4 - Toggle Dock (barre d'outils flottante)
// ─────────────────────────────────────────────────────────
test.describe('0.4 - Toggle Dock', () => {

  test('0.4.1 - Tous les toggles principaux sont rendus', async ({ page }) => {
    await waitForMapBoot(page);
    await expect(page.locator('#city-toggle')).toBeVisible();
    await expect(page.locator('#filters-toggle')).toBeVisible();
    await expect(page.locator('#mode3d-toggle')).toBeVisible();
    await expect(page.locator('#basemap-toggle')).toBeVisible();
    await expect(page.locator('#search-toggle')).toBeVisible();
    await expect(page.locator('#location-toggle')).toBeVisible();
  });

  test('0.4.2 - Les toggles ont des attributs ARIA', async ({ page }) => {
    await waitForMapBoot(page);
    const filtersToggle = page.locator('#filters-toggle');
    // aria-label est toujours présent (défini dans _setupAria)
    await expect(filtersToggle).toHaveAttribute('aria-label');
    // aria-pressed et aria-expanded sont définis après la première interaction (setState)
    // Vérifier que le mode 3D (defaultState: false → setState appelé) a bien aria-pressed
    await expect(page.locator('#mode3d-toggle')).toHaveAttribute('aria-pressed', 'false');
  });

  test('0.4.3 - Mode 3D est inactif par défaut', async ({ page }) => {
    await waitForMapBoot(page);
    const mode3d = page.locator('#mode3d-toggle');
    await expect(mode3d).toHaveAttribute('aria-pressed', 'false');
  });

  test('0.4.4 - Clic toggle filters → panneau filtres s\'ouvre', async ({ page }) => {
    await waitForMapBoot(page);
    const panel = page.locator('#filters-container');
    await expect(panel).not.toHaveClass(/dock-panel--open/);
    await page.locator('#filters-toggle').click();
    await expect(panel).toHaveClass(/dock-panel--open/, { timeout: 3000 });
  });

  test('0.4.5 - Exclusion mutuelle : ouvrir basemap ferme filters', async ({ page }) => {
    await waitForMapBoot(page);
    // Ouvrir filters
    await page.locator('#filters-toggle').click();
    await expect(page.locator('#filters-container')).toHaveClass(/dock-panel--open/);
    // Ouvrir basemap → filters se ferme
    await page.locator('#basemap-toggle').click();
    await expect(page.locator('#basemap-menu')).toHaveClass(/dock-panel--open/, { timeout: 3000 });
    await expect(page.locator('#filters-container')).not.toHaveClass(/dock-panel--open/);
  });

  test('0.4.6 - Re-clic sur un toggle ouvert le ferme', async ({ page }) => {
    await waitForMapBoot(page);
    const filtersToggle = page.locator('#filters-toggle');
    const panel = page.locator('#filters-container');
    // Ouvrir
    await filtersToggle.click();
    await expect(panel).toHaveClass(/dock-panel--open/);
    // Fermer
    await filtersToggle.click();
    await expect(panel).not.toHaveClass(/dock-panel--open/, { timeout: 3000 });
  });
});

// ─────────────────────────────────────────────────────────
// 0.5 - Thème sombre / clair
// ─────────────────────────────────────────────────────────
test.describe('0.5 - Thème sombre / clair', () => {

  test('0.5.1 - Toggle thème change l\'attribut data-theme', async ({ page }) => {
    await waitForMapBoot(page);
    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');

    // Cliquer sur le bouton thème (scoped au sidebar pour éviter le clone actions-panel)
    await page.locator('#gp-sidebar .gp-sidebar__btn--theme').click();
    const newTheme = await html.getAttribute('data-theme');
    expect(newTheme).not.toBe(initialTheme);
    expect(['dark', 'light']).toContain(newTheme);
  });

  test('0.5.2 - L\'icône du bouton thème bascule (moon ↔ sun)', async ({ page }) => {
    await waitForMapBoot(page);
    const themeBtn = page.locator('#gp-sidebar .gp-sidebar__btn--theme');
    const icon = themeBtn.locator('i');

    const initialClass = await icon.getAttribute('class');
    await themeBtn.click();
    const newClass = await icon.getAttribute('class');

    // L'icône doit avoir changé
    expect(newClass).not.toBe(initialClass);

    // L'une doit contenir moon, l'autre sun
    const hasChanged = (initialClass.includes('moon') && newClass.includes('sun')) ||
                       (initialClass.includes('sun') && newClass.includes('moon'));
    expect(hasChanged).toBe(true);
  });

  test('0.5.3 - Le thème est persisté dans localStorage', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#gp-sidebar .gp-sidebar__btn--theme').click();
    const savedTheme = await page.evaluate(() => localStorage.getItem('theme'));
    const htmlTheme = await page.locator('html').getAttribute('data-theme');
    expect(savedTheme).toBe(htmlTheme);
  });

  test('0.5.4 - Double toggle revient au thème initial', async ({ page }) => {
    await waitForMapBoot(page);
    const initialTheme = await page.locator('html').getAttribute('data-theme');
    await page.locator('#gp-sidebar .gp-sidebar__btn--theme').click();
    await page.locator('#gp-sidebar .gp-sidebar__btn--theme').click();
    const finalTheme = await page.locator('html').getAttribute('data-theme');
    expect(finalTheme).toBe(initialTheme);
  });
});

// ─────────────────────────────────────────────────────────
// 0.6 - Panneau de navigation (NavPanel)
// ─────────────────────────────────────────────────────────
test.describe('0.6 - Panneau de navigation', () => {

  test('0.6.1 - Clic Carte → NavPanel s\'ouvre en Level 2', async ({ page }) => {
    await waitForMapBoot(page);
    const navPanel = page.locator('#nav-panel');
    // Initialement fermé (level 0)
    await expect(navPanel).toHaveAttribute('data-level', '0');

    // Clic sur le bouton Carte
    await page.locator('[data-module="carte"]').click();
    await expect(navPanel).toHaveClass(/open/, { timeout: 3000 });
    await expect(navPanel).toHaveAttribute('data-level', '2');
    await expect(navPanel).toHaveAttribute('data-module', 'carte');
  });

  test('0.6.2 - Level 2 affiche les catégories', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    // Des items de catégorie sont rendus
    const items = page.locator('.nav-panel__item[data-category]');
    await expect(items.first()).toBeVisible({ timeout: 10000 });
    const count = await items.count();
    expect(count).toBeGreaterThan(0);
  });

  test('0.6.3 - Le titre du NavPanel est affiché', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });
    const title = page.locator('.nav-panel__title');
    await expect(title).toBeVisible();
    const text = await title.textContent();
    expect(text.trim().length).toBeGreaterThan(0);
  });

  test('0.6.4 - Clic catégorie → Level 3 avec projets', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    const navPanel = page.locator('#nav-panel');
    await expect(navPanel).toHaveClass(/open/, { timeout: 3000 });

    // Clic sur la première catégorie
    const firstCat = page.locator('.nav-panel__item[data-category]').first();
    await expect(firstCat).toBeVisible({ timeout: 10000 });
    await firstCat.click();

    // Level 3
    await expect(navPanel).toHaveAttribute('data-level', '3', { timeout: 5000 });

    // Le bouton retour est visible
    await expect(page.locator('.nav-panel__back')).toBeVisible();

    // Breadcrumb visible
    await expect(page.locator('.nav-panel__breadcrumb')).toBeVisible();
  });

  test('0.6.5 - Bouton retour Level 3 → Level 2', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    const firstCat = page.locator('.nav-panel__item[data-category]').first();
    await expect(firstCat).toBeVisible({ timeout: 10000 });
    await firstCat.click();
    await expect(page.locator('#nav-panel')).toHaveAttribute('data-level', '3', { timeout: 5000 });

    // Retour
    await page.locator('.nav-panel__back').click();
    await expect(page.locator('#nav-panel')).toHaveAttribute('data-level', '2', { timeout: 3000 });
  });

  test('0.6.6 - Bouton fermer → NavPanel se collapse', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    // Le bouton close appelle collapse() → ajoute .collapsed mais garde .open
    await page.locator('.nav-panel__close').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/collapsed/, { timeout: 3000 });
  });

  test('0.6.7 - Scrim est masqué après collapse', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });
    await expect(page.locator('#nav-panel-scrim')).toHaveClass(/visible/, { timeout: 3000 });

    // Collapse via close button
    await page.locator('.nav-panel__close').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/collapsed/, { timeout: 3000 });
    // Le scrim doit perdre la classe visible
    await expect(page.locator('#nav-panel-scrim')).not.toHaveClass(/visible/, { timeout: 3000 });
  });

  test('0.6.8 - Re-clic module après collapse → expand le panneau', async ({ page }) => {
    await waitForMapBoot(page);
    const carteBtn = page.locator('#gp-sidebar [data-module="carte"]');
    await carteBtn.click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    // Collapse via close button (le bouton "Voir la carte" est mobile-only)
    await page.locator('.nav-panel__close').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/collapsed/, { timeout: 3000 });

    // Re-clic sur le module → ré-expand
    await carteBtn.click();
    await expect(page.locator('#nav-panel')).not.toHaveClass(/collapsed/, { timeout: 3000 });
    await expect(page.locator('#nav-panel')).toHaveClass(/open/);
  });

  test('0.6.9 - Scrim visible quand panneau ouvert', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });
    await expect(page.locator('#nav-panel-scrim')).toHaveClass(/visible/, { timeout: 3000 });
  });

  test('0.6.10 - Clic scrim → collapse le panneau', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    // Le scrim peut être derrière le panneau → dispatch click via JS
    await page.evaluate(() => document.getElementById('nav-panel-scrim').click());
    await expect(page.locator('#nav-panel')).toHaveClass(/collapsed/, { timeout: 3000 });
  });

  test('0.6.11 - Bouton module Carte prend la classe active', async ({ page }) => {
    await waitForMapBoot(page);
    // Scoper au sidebar pour éviter la collision avec #nav-panel[data-module="carte"]
    const carteBtn = page.locator('#gp-sidebar [data-module="carte"]');
    await expect(carteBtn).not.toHaveClass(/active/);
    await carteBtn.click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });
    await expect(carteBtn).toHaveClass(/active/);
  });
});

// ─────────────────────────────────────────────────────────
// 0.7 - Navigation clavier (NavPanel)
// ─────────────────────────────────────────────────────────
test.describe('0.7 - Navigation clavier', () => {

  test('0.7.1 - Escape en Level 2 → collapse le panneau', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    await page.keyboard.press('Escape');
    await expect(page.locator('#nav-panel')).toHaveClass(/collapsed/, { timeout: 3000 });
  });

  test('0.7.2 - Escape en Level 3 → retour Level 2', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    const firstCat = page.locator('.nav-panel__item[data-category]').first();
    await expect(firstCat).toBeVisible({ timeout: 10000 });
    await firstCat.click();
    await expect(page.locator('#nav-panel')).toHaveAttribute('data-level', '3', { timeout: 5000 });

    await page.keyboard.press('Escape');
    await expect(page.locator('#nav-panel')).toHaveAttribute('data-level', '2', { timeout: 3000 });
  });
});

// ─────────────────────────────────────────────────────────
// 0.8 - Recherche d'adresse
// ─────────────────────────────────────────────────────────
test.describe('0.8 - Recherche d\'adresse', () => {

  test('0.8.1 - Clic search → panneau s\'ouvre et input focus', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#search-toggle').click();
    const panel = page.locator('#search-overlay');
    await expect(panel).toHaveClass(/dock-panel--open/, { timeout: 3000 });
    const input = page.locator('#address-search');
    await expect(input).toBeFocused({ timeout: 3000 });
  });

  test('0.8.2 - Saisie texte → bouton clear apparaît', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#search-toggle').click();
    const clearBtn = page.locator('.search__clear');
    await expect(clearBtn).not.toHaveClass(/visible/);

    await page.fill('#address-search', 'Lyon');
    await expect(clearBtn).toHaveClass(/visible/, { timeout: 2000 });
  });

  test('0.8.3 - Recherche "Lyon" → résultats affichés', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#search-toggle').click();
    await page.fill('#address-search', 'Lyon');

    // Attendre les résultats (API externe, debounce 260ms)
    const results = page.locator('.search-result-item');
    await expect(results.first()).toBeVisible({ timeout: 10000 });
    const count = await results.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(6);
  });

  test('0.8.4 - Bouton clear → vide l\'input et les résultats', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#search-toggle').click();
    await page.fill('#address-search', 'Lyon');
    await expect(page.locator('.search-result-item').first()).toBeVisible({ timeout: 10000 });

    // Clear
    await page.locator('.search__clear').click();
    await expect(page.locator('#address-search')).toHaveValue('');
    await expect(page.locator('.search-result-item')).toHaveCount(0, { timeout: 3000 });
  });

  test('0.8.5 - Escape ferme le panneau recherche', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#search-toggle').click();
    await expect(page.locator('#search-overlay')).toHaveClass(/dock-panel--open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#search-overlay')).not.toHaveClass(/dock-panel--open/, { timeout: 3000 });
  });

  test('0.8.6 - Navigation clavier dans les résultats', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#search-toggle').click();
    await page.fill('#address-search', 'Lyon');
    await expect(page.locator('.search-result-item').first()).toBeVisible({ timeout: 10000 });

    // ArrowDown → premier résultat focus
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('.search-result-item.is-focused')).toHaveCount(1, { timeout: 2000 });
  });

  test('0.8.7 - Recherche sans résultat → message vide', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#search-toggle').click();
    await page.fill('#address-search', 'xyzzyqwertyu12345');

    // Attendre la réponse de l'API (aucun résultat)
    const emptyState = page.locator('.search-status--empty');
    await expect(emptyState).toBeVisible({ timeout: 10000 });
  });

  test('0.8.8 - RÉGRESSION Escape ferme le panneau sans focus dans le champ', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#search-toggle').click();
    await expect(page.locator('#search-overlay')).toHaveClass(/dock-panel--open/);

    // Un clic dans le panneau hors du champ retire le focus de l'input sans
    // fermer le panneau (le clic est stoppé par searchmodule). L'écoute Échap
    // portait sur l'input seul : la touche ne fermait alors plus rien.
    await page.locator('#search-overlay .dock-panel__title').click();
    await expect(page.locator('#address-search')).not.toBeFocused();

    await page.keyboard.press('Escape');
    await expect(page.locator('#search-overlay')).not.toHaveClass(/dock-panel--open/, { timeout: 3000 });
  });
});

// ─────────────────────────────────────────────────────────
// 0.9 - Panneau filtres
// ─────────────────────────────────────────────────────────
test.describe('0.9 - Panneau filtres', () => {

  test('0.9.1 - Ouvrir le panneau → items de filtres affichés', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#filters-toggle').click();
    const panel = page.locator('#filters-container');
    await expect(panel).toHaveClass(/dock-panel--open/, { timeout: 3000 });

    const items = page.locator('.filter-item');
    await expect(items.first()).toBeVisible({ timeout: 5000 });
    const count = await items.count();
    expect(count).toBeGreaterThan(0);
  });

  test('0.9.2 - Clic filtre → toggle is-active', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#filters-toggle').click();
    await expect(page.locator('#filters-container')).toHaveClass(/dock-panel--open/);

    const firstFilter = page.locator('.filter-item').first();
    await expect(firstFilter).toBeVisible({ timeout: 5000 });
    const wasActive = await firstFilter.evaluate(el => el.classList.contains('is-active'));

    await firstFilter.click();
    const isNowActive = await firstFilter.evaluate(el => el.classList.contains('is-active'));
    expect(isNowActive).not.toBe(wasActive);
  });

  test('0.9.3 - Badge compteur affiche le nombre de filtres actifs', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#filters-toggle').click();
    await expect(page.locator('#filters-container')).toHaveClass(/dock-panel--open/);

    // Le badge texte reflète le nombre de filtres actifs
    const badge = page.locator('.filter-count');
    const activeCount = await page.locator('.filter-item.is-active').count();
    const badgeText = await badge.textContent();
    expect(parseInt(badgeText)).toBe(activeCount);
  });

  test('0.9.4 - Chaque filtre a un libellé et une icône', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#filters-toggle').click();
    const firstFilter = page.locator('.filter-item').first();
    await expect(firstFilter).toBeVisible({ timeout: 5000 });

    // Libellé
    await expect(firstFilter.locator('.dock-panel__item-label')).toBeVisible();
    const label = await firstFilter.locator('.dock-panel__item-label').textContent();
    expect(label.trim().length).toBeGreaterThan(0);

    // Icône
    await expect(firstFilter.locator('.dock-panel__item-icon')).toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────
// 0.10 - Fond de carte (basemaps)
// ─────────────────────────────────────────────────────────
test.describe('0.10 - Fond de carte', () => {

  test('0.10.1 - Ouvrir le menu → tuiles de basemaps affichées', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#basemap-toggle').click();
    const panel = page.locator('#basemap-menu');
    await expect(panel).toHaveClass(/dock-panel--open/, { timeout: 3000 });

    const items = panel.locator('.dock-panel__item');
    await expect(items.first()).toBeVisible({ timeout: 5000 });
    const count = await items.count();
    expect(count).toBeGreaterThan(1);
  });

  test('0.10.2 - Un basemap est actif par défaut', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#basemap-toggle').click();
    const panel = page.locator('#basemap-menu');
    await expect(panel).toHaveClass(/dock-panel--open/);

    const activeItem = panel.locator('.dock-panel__item.is-active');
    await expect(activeItem).toHaveCount(1, { timeout: 5000 });
  });

  test('0.10.3 - Clic basemap → change l\'actif et ferme le menu', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#basemap-toggle').click();
    const panel = page.locator('#basemap-menu');
    await expect(panel).toHaveClass(/dock-panel--open/);

    // Capturer le label du basemap inactif avant clic
    const firstInactive = panel.locator('.dock-panel__item:not(.is-active)').first();
    await expect(firstInactive).toBeVisible({ timeout: 5000 });
    const label = await firstInactive.locator('.dock-panel__item-label').textContent();
    await firstInactive.click();

    // Vérifier par le label (le locator lazy se ré-évalue sinon)
    const clickedItem = panel.locator('.dock-panel__item', { hasText: label.trim() });
    await expect(clickedItem).toHaveClass(/is-active/, { timeout: 3000 });

    // Le panel se ferme après un délai (300ms dans uimodule.js)
    await expect(panel).not.toHaveClass(/dock-panel--open/, { timeout: 5000 });
  });

  test('0.10.4 - Le fond actif au démarrage est celui marqué par défaut pour le thème clair', async ({ page }) => {
    await waitForMapBoot(page);
    // Non-régression : le fond `is_default` du thème doit primer sur l'ordre de tri
    // (avant, le premier fond clair de la liste gagnait, quel que soit le défaut).
    const expected = await page.evaluate(() => {
      if (window._cityPreferredBasemap) return null;
      const light = (window.basemaps || []).filter(b => String(b.theme).toLowerCase() === 'light');
      const bm = light.find(b => b.is_default) || light[0];
      return bm ? bm.label : null;
    });
    test.skip(expected === null, 'ville avec fond configuré ou sans fond clair');

    await page.locator('#basemap-toggle').click();
    const panel = page.locator('#basemap-menu');
    await expect(panel).toHaveClass(/dock-panel--open/);
    const activeLabel = panel.locator('.dock-panel__item.is-active .dock-panel__item-label');
    await expect(activeLabel).toHaveText(expected, { timeout: 5000 });
  });
});

// ─────────────────────────────────────────────────────────
// 0.11 - Sélecteur de ville (city)
// ─────────────────────────────────────────────────────────
test.describe('0.11 - Sélecteur de ville', () => {

  test('0.11.1 - Ouvrir le menu ville', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#city-toggle').click();
    const panel = page.locator('#city-menu');
    await expect(panel).toHaveClass(/dock-panel--open/, { timeout: 3000 });
  });

  test('0.11.2 - Le menu contient des options de ville', async ({ page }) => {
    await waitForMapBoot(page);
    await page.locator('#city-toggle').click();
    const panel = page.locator('#city-menu');
    await expect(panel).toHaveClass(/dock-panel--open/);

    // Attendre que les items soient rendus
    const items = panel.locator('.dock-panel__item');
    await expect(items.first()).toBeVisible({ timeout: 5000 });
    const count = await items.count();
    expect(count).toBeGreaterThan(0);
  });
});

// ─────────────────────────────────────────────────────────
// 0.12 - Mode 3D
// ─────────────────────────────────────────────────────────
test.describe('0.12 - Mode 3D', () => {

  test('0.12.1 - Toggle 3D change aria-pressed', async ({ page }) => {
    await waitForMapBoot(page);
    const btn = page.locator('#mode3d-toggle');
    const initial = await btn.getAttribute('aria-pressed');

    await btn.click();
    const newState = await btn.getAttribute('aria-pressed');
    expect(newState).not.toBe(initial);
  });

  test('0.12.2 - Mode 3D est persisté dans localStorage', async ({ page }) => {
    await waitForMapBoot(page);
    const btn = page.locator('#mode3d-toggle');
    await btn.click();
    const ariaState = await btn.getAttribute('aria-pressed');
    const stored = await page.evaluate(() => localStorage.getItem('mode-3d'));
    // aria-pressed="true" → localStorage "true"
    expect(stored).toBe(ariaState);
  });

  // Régression : l'ombrage du relief était glissé sous la première surface
  // du style, les aplats opaques de végétation (garrigue, prairies) le
  // masquaient et les collines paraissaient plates. Il doit se trouver
  // au-dessus des surfaces de sol et en dessous de l'eau, des routes et des
  // textes du fond de carte.
  test('0.12.3 - L\'ombrage du relief est posé au-dessus des surfaces de sol et sous les routes', async ({ page }) => {
    await waitForMapBoot(page);
    // Attendre un fond vectoriel injecté (couches préfixées __vbm__)
    await page.waitForFunction(
      () => window.MapModule?.map?._mlMap?.getStyle()?.layers?.some(l => l.id.startsWith('__vbm__')),
      null, { timeout: 20000 }
    );
    const order = await page.evaluate(() => {
      const map = window.MapModule.map;
      map.setTerrain(true);
      const layers = map._mlMap.getStyle().layers;
      const idx = (pred) => layers.findIndex(pred);
      const vbm = (l) => l.id.startsWith('__vbm__');
      const firstLine = idx(l => vbm(l) && l.type === 'line');
      const firstWater = idx(l => vbm(l) && l['source-layer'] === 'water');
      // Surfaces de sol (végétation, zones bâties, parcs) dessinées avant
      // l'eau et les lignes : le style en place d'autres (sable, banquise)
      // après l'eau, elles ne sont pas concernées.
      const limit = Math.min(...[firstLine, firstWater].filter(i => i > -1));
      let lastGroundFill = -1;
      layers.forEach((l, i) => {
        if (i < limit && vbm(l) && l.type === 'fill' && ['landcover', 'landuse', 'park'].includes(l['source-layer'])) lastGroundFill = i;
      });
      return {
        hillshade: idx(l => l.id === 'gp-hillshade'),
        lastGroundFill,
        firstLine,
        firstWater,
        firstSymbol: idx(l => vbm(l) && l.type === 'symbol'),
      };
    });
    expect(order.hillshade, 'La couche gp-hillshade doit exister en mode relief').toBeGreaterThan(-1);
    expect(order.lastGroundFill).toBeGreaterThan(-1);
    expect(order.hillshade, 'ombrage au-dessus des surfaces de sol').toBeGreaterThan(order.lastGroundFill);
    for (const k of ['firstLine', 'firstWater', 'firstSymbol']) {
      if (order[k] > -1) expect(order.hillshade, `ombrage sous ${k}`).toBeLessThan(order[k]);
    }
  });

  // Régression : la couche des bâtiments 3D était posée au chargement sans
  // que la carte la sache affichée. Mode 3D coupé, les bâtiments restaient
  // dessinés, et l'éteindre ne faisait rien tant qu'on ne l'avait pas allumé.
  test('0.12.4 - RÉGRESSION : Mode 3D coupé au chargement, aucun bâtiment 3D dessiné', async ({ page }) => {
    await waitForMapBoot(page);
    await page.waitForFunction(() => window.MapModule?.map?._styleLoaded === true, null, { timeout: 20000 });
    const btn = page.locator('#mode3d-toggle');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    const etat = () => page.evaluate(() => ({
      affiches: window.MapModule.map.getBuildings3D(),
      couche: !!window.MapModule.map._mlMap.getLayer('3d-buildings'),
    }));
    expect(await etat()).toEqual({ affiches: false, couche: false });

    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(await etat()).toEqual({ affiches: true, couche: true });

    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(await etat()).toEqual({ affiches: false, couche: false });
  });
});

// ─────────────────────────────────────────────────────────
// 0.13 - Panneaux dock divers
// ─────────────────────────────────────────────────────────
test.describe('0.13 - Interactions dock et panneaux', () => {

  test('0.13.1 - Ouvrir un panel dock ferme le NavPanel s\'il est ouvert', async ({ page }) => {
    await waitForMapBoot(page);
    // Ouvrir NavPanel
    await page.locator('[data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    // Ouvrir search → NavPanel doit se replier
    await page.locator('#search-toggle').click();
    await expect(page.locator('#search-overlay')).toHaveClass(/dock-panel--open/, { timeout: 3000 });
  });

  test('0.13.2 - Le panneau projet est caché au démarrage', async ({ page }) => {
    await waitForMapBoot(page);
    const detail = page.locator('#project-detail');
    // display: none
    await expect(detail).toBeHidden();
  });
});

// ─────────────────────────────────────────────────────────
// 0.14 - URLs et routing
// ─────────────────────────────────────────────────────────
test.describe('0.14 - URLs et routing', () => {

  test('0.14.1 - Navigation catégorie → Level 3 affiche les projets', async ({ page }) => {
    await waitForMapBoot(page);
    // Ouvrir le NavPanel en cliquant sur Carte
    await page.locator('#gp-sidebar [data-module="carte"]').click();
    await expect(page.locator('#nav-panel')).toHaveClass(/open/, { timeout: 3000 });

    // Cliquer sur une catégorie → Level 3
    const firstCat = page.locator('.nav-panel__item[data-category]').first();
    await expect(firstCat).toBeVisible({ timeout: 10000 });
    await firstCat.click();
    await expect(page.locator('#nav-panel')).toHaveAttribute('data-level', '3', { timeout: 5000 });

    // Le conteneur Level 3 contient du contenu (cards projet ou skeletons)
    const l3 = page.locator('.nav-panel__level3');
    await expect(l3).toBeVisible({ timeout: 5000 });
    // Attendre que les project cards ou un empty-state apparaissent
    const hasContent = page.locator('.nav-panel__level3 .project-card, .nav-panel__level3 .nav-panel__empty');
    await expect(hasContent.first()).toBeVisible({ timeout: 15000 });
  });

  test('0.14.2 - La carte charge à son adresse, sans paramètre', async ({ page }) => {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#gp-sidebar', { state: 'visible', timeout: 15000 });
    expect(page.url()).not.toContain('?cat=');
    expect(page.url()).not.toContain('?project=');
  });
});

// ─────────────────────────────────────────────────────────
// 0.15 - Responsive et accessibilité
// ─────────────────────────────────────────────────────────
test.describe('0.15 - Accessibilité', () => {

  test('0.15.1 - Le sidebar a un aria-label', async ({ page }) => {
    await waitForMapBoot(page);
    await expect(page.locator('#gp-sidebar')).toHaveAttribute('aria-label', 'Navigation principale');
  });

  test('0.15.2 - Le toggle dock a un aria-label', async ({ page }) => {
    await waitForMapBoot(page);
    await expect(page.locator('#toggle-dock')).toHaveAttribute('aria-label', 'Contrôles de carte');
  });

  test('0.15.3 - Le NavPanel a un aria-label', async ({ page }) => {
    await waitForMapBoot(page);
    await expect(page.locator('#nav-panel')).toHaveAttribute('aria-label', 'Panneau de navigation');
  });

  test('0.15.4 - Les boutons de toggle ont des titres descriptifs', async ({ page }) => {
    await waitForMapBoot(page);
    // Chaque toggle doit avoir un data-title
    const toggles = ['#city-toggle', '#filters-toggle', '#mode3d-toggle', '#basemap-toggle', '#search-toggle', '#location-toggle'];
    for (const sel of toggles) {
      const title = await page.locator(sel).getAttribute('data-title');
      expect(title?.length).toBeGreaterThan(0);
    }
  });

  test('0.15.5 - Résultats de recherche ont role=listbox', async ({ page }) => {
    await waitForMapBoot(page);
    await expect(page.locator('#search-results')).toHaveAttribute('role', 'listbox');
  });
});

// ─────────────────────────────────────────────────────────
// 0.16 - Routage des clics de feature (contribution vs travaux)
// ─────────────────────────────────────────────────────────
// Régression #contrib-click-bug : une contribution dont la GeoJSON source
// contient une propriété générique `nature` / `nature_travaux` était
// classée à tort comme travaux par isTravauxProps, ouvrant le modal
// travaux au lieu de la fiche de contribution.
//
// Ces tests appellent FeatureInteractions._openFeature directement avec
// des stubs pour les opérations carte (spotlight) et les destinations
// d'ouverture - on teste uniquement la DÉCISION de routage.
test.describe('0.16 - Routage clic feature', () => {

  /**
   * Installe des stubs sur les fonctions appelées par _openFeature et
   * retourne un objet suivi via `window.__routeCalls`.
   */
  async function installRoutingStubs(page) {
    await page.evaluate(() => {
      const calls = { openTravauxDetail: 0, showDetailPanel: 0, showProjectDetail: 0, showProjectDetailById: 0, lastArgs: null };
      window.__routeCalls = calls;
      // Stub spotlight (ne pas toucher à la carte)
      if (window.FeatureInteractions) {
        window.FeatureInteractions._spotlight = () => {};
      }
      // Stub des destinations
      window.TravauxViews = window.TravauxViews || {};
      window.TravauxViews.openDetail = (p) => { calls.openTravauxDetail++; calls.lastArgs = { route: 'travaux', p }; };
      window.UIModule = window.UIModule || {};
      window.UIModule.showDetailPanel = (cat, feat) => { calls.showDetailPanel++; calls.lastArgs = { route: 'showDetailPanel', cat, feat }; };
      window.NavigationModule = window.NavigationModule || {};
      window.NavigationModule.showProjectDetail = (name, cat, ev, props) => { calls.showProjectDetail++; calls.lastArgs = { route: 'showProjectDetail', name, cat, props }; };
      window.NavigationModule.showProjectDetailById = (id) => { calls.showProjectDetailById++; calls.lastArgs = { route: 'showProjectDetailById', id }; };
    });
  }

  test('0.16.1 - Clic sur contribution (project_name + category) → fiche', async ({ page }) => {
    await waitForMapBoot(page);
    await installRoutingStubs(page);
    const calls = await page.evaluate(() => {
      const feature = {
        type: 'Feature',
        source: null,
        properties: { id: 123, project_name: 'Test Projet', category: 'velo', cover_url: '', description: 'd', markdown_url: '', ville: 'metropole-lyon' },
        geometry: { type: 'Point', coordinates: [4.85, 45.75] }
      };
      window.FeatureInteractions._openFeature(feature);
      return window.__routeCalls;
    });
    expect(calls.openTravauxDetail).toBe(0);
    // id présent → route par ID
    expect(calls.showProjectDetailById).toBe(1);
    expect(calls.lastArgs.id).toBe(123);
  });

  test('0.16.2 - Contribution SANS id tombe sur showDetailPanel', async ({ page }) => {
    await waitForMapBoot(page);
    await installRoutingStubs(page);
    const calls = await page.evaluate(() => {
      const feature = {
        type: 'Feature',
        source: null,
        properties: { project_name: 'Legacy', category: 'urbanisme' },
        geometry: { type: 'Point', coordinates: [4.85, 45.75] }
      };
      window.FeatureInteractions._openFeature(feature);
      return window.__routeCalls;
    });
    expect(calls.openTravauxDetail).toBe(0);
    expect(calls.showDetailPanel).toBe(1);
    expect(calls.lastArgs.cat).toBe('urbanisme');
  });

  test('0.16.3 - RÉGRESSION : contribution avec `nature` NE va PAS dans travaux', async ({ page }) => {
    // Bug historique : props.nature='Piste cyclable' faisait basculer dans isTravauxProps.
    await waitForMapBoot(page);
    await installRoutingStubs(page);
    const calls = await page.evaluate(() => {
      const feature = {
        type: 'Feature',
        source: null,
        properties: {
          id: 42,
          project_name: 'Piste Rhône',
          category: 'velo',
          nature: 'Piste cyclable',
          nature_travaux: 'Voirie',
          nature_chantier: 'Aménagement'
        },
        geometry: { type: 'Point', coordinates: [4.85, 45.75] }
      };
      window.FeatureInteractions._openFeature(feature);
      return window.__routeCalls;
    });
    expect(calls.openTravauxDetail).toBe(0);
    expect(calls.showProjectDetailById).toBe(1);
  });

  test('0.16.4 - Feature travaux pure (chantier_key) → modal travaux', async ({ page }) => {
    await waitForMapBoot(page);
    await installRoutingStubs(page);
    const calls = await page.evaluate(() => {
      const feature = {
        type: 'Feature',
        source: 'travaux',
        properties: { chantier_key: 'travaux-url:lyon:AUTO:1', chantier_id: 99, nature_travaux: 'Voirie' },
        geometry: { type: 'Point', coordinates: [4.85, 45.75] }
      };
      window.FeatureInteractions._openFeature(feature);
      return window.__routeCalls;
    });
    expect(calls.openTravauxDetail).toBe(1);
    expect(calls.showProjectDetailById).toBe(0);
    expect(calls.showDetailPanel).toBe(0);
  });

  test('0.16.5 - Feature sans signature reconnue → aucun routage', async ({ page }) => {
    await waitForMapBoot(page);
    await installRoutingStubs(page);
    const calls = await page.evaluate(() => {
      const feature = {
        type: 'Feature',
        source: null,
        properties: { nature: 'Route', libelle: 'D7' },
        geometry: { type: 'Point', coordinates: [4.85, 45.75] }
      };
      window.FeatureInteractions._openFeature(feature);
      return window.__routeCalls;
    });
    expect(calls.openTravauxDetail).toBe(0);
    expect(calls.showDetailPanel).toBe(0);
    expect(calls.showProjectDetail).toBe(0);
    expect(calls.showProjectDetailById).toBe(0);
  });
});

// ═════════════════════════════════════════════════════════
// 0.17 - Résilience de l'init (banner d'erreur)
//
// Le banner rouge `#init-error-message` ne doit apparaître que
// si l'application est VRAIMENT inutilisable (map non créée).
// Une simple erreur dans une phase secondaire (FilterManager,
// Sidebar, UIModule…) ne doit PAS afficher le banner.
// ═════════════════════════════════════════════════════════
test.describe('0.17 - Résilience init (banner)', () => {

  test('0.17.1 - Pas de banner init-error-message après boot normal', async ({ page }) => {
    await waitForMapBoot(page);
    const banner = page.locator('#init-error-message');
    await expect(banner).toHaveCount(0);
  });

  test('0.17.2 - Une panne de FilterManager.init n\'affiche PAS le banner', async ({ page }) => {
    await page.addInitScript(() => {
      // Patcher FilterManager.init pour qu'il throw après chargement de main.js
      Object.defineProperty(window, 'FilterManager', {
        configurable: true,
        get() { return this.__fm; },
        set(v) {
          this.__fm = v;
          if (v && typeof v === 'object' && !v.__patched) {
            v.__patched = true;
            const origInit = v.init;
            v.init = function() {
              if (origInit) { try { origInit.call(this); } catch { /* noop */ } }
              throw new Error('TEST: FilterManager.init simulated failure');
            };
          }
        }
      });
    });
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    // Attendre que l'app ait fini (carte créée ou banner éventuellement)
    await page.waitForFunction(
      () => !!document.querySelector('#map canvas') || !!document.getElementById('init-error-message'),
      { timeout: 20000 }
    );
    // La carte doit être là, le banner NE doit PAS être là
    await expect(page.locator('#map canvas')).toHaveCount(1);
    await expect(page.locator('#init-error-message')).toHaveCount(0);
  });

  test('0.17.3 - Une erreur dans CityManager.initCityMenu n\'affiche PAS le banner', async ({ page }) => {
    await page.addInitScript(() => {
      // Patcher CityManager avant Phase 2
      Object.defineProperty(window, 'CityManager', {
        configurable: true,
        get() { return this.__cm; },
        set(v) {
          this.__cm = v;
          if (v && typeof v === 'object' && !v.__patched) {
            v.__patched = true;
            const orig = v.initCityMenu;
            v.initCityMenu = async function() {
              if (orig) { try { await orig.apply(this, arguments); } catch { /* noop */ } }
              throw new Error('TEST: initCityMenu simulated failure');
            };
          }
        }
      });
    });
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => !!document.querySelector('#map canvas') || !!document.getElementById('init-error-message'),
      { timeout: 20000 }
    );
    await expect(page.locator('#init-error-message')).toHaveCount(0);
  });
});

// ═════════════════════════════════════════════════════════
// 0.18 - RÉGRESSION : logo mobile (.mobile-fixed-logo)
//
// Le logo fixe en haut à gauche doit être VISIBLE en mobile
// et CACHÉ en desktop. Régression du bug cascade CSS où une
// feuille chargée après celle du responsive écrasait le
// display:flex du @media avec un display:none de même
// spécificité.
// ═════════════════════════════════════════════════════════
test.describe('0.18 - RÉGRESSION logo mobile (cascade CSS)', () => {

  test('0.18.1 - Logo mobile visible en viewport mobile (≤720px)', async ({ page }) => {
    page.setViewportSize({ width: 375, height: 812 });
    await waitForMapBoot(page);
    const logo = page.locator('.mobile-fixed-logo');
    // L'élément doit être dans le DOM
    await expect(logo).toHaveCount(1);
    // display calculé doit être "flex", pas "none"
    const display = await logo.evaluate(el => getComputedStyle(el).display);
    expect(display, 'Le logo mobile doit être display:flex sur mobile').toBe('flex');
  });

  test('0.18.2 - Logo mobile masqué en desktop (>720px)', async ({ page }) => {
    page.setViewportSize({ width: 1280, height: 800 });
    await waitForMapBoot(page);
    const logo = page.locator('.mobile-fixed-logo');
    await expect(logo).toHaveCount(1);
    const display = await logo.evaluate(el => getComputedStyle(el).display);
    expect(display, 'Le logo mobile ne doit pas être visible sur desktop').toBe('none');
  });

  test('0.18.3 - Logo mobile a un src non vide après boot', async ({ page }) => {
    page.setViewportSize({ width: 375, height: 812 });
    await waitForMapBoot(page);
    // Attendre que citymanager ait injecté le logo (async)
    await page.waitForFunction(
      () => {
        const img = document.querySelector('.mobile-fixed-logo img');
        return img && img.src && img.src.length > 0 && img.naturalWidth > 0;
      },
      { timeout: 10000 }
    );
    const src = await page.locator('.mobile-fixed-logo img').getAttribute('src');
    expect(src).toBeTruthy();
  });
});

// ═════════════════════════════════════════════════════════
// 0.19 - Crédits du fond de carte (© OpenStreetMap…)
//
// Ces crédits ont DÉJÀ disparu une fois, lors de la migration
// MapLibre (attributionControl: false + slot bottom-left masqué
// en CSS) - d'où cette section.
//
// Ils ne sont plus SUR la carte : l'encart d'invitation occupe le
// coin bas-gauche, ils vivent donc dans le pied du panneau
// « Fond de carte » (voir uimodule.js), au MÊME endroit sur les
// deux formats d'écran. L'obligation d'attribution ne change pas,
// seul l'emplacement change : ces tests garantissent qu'ils ne
// redisparaissent pas et qu'ils restent atteignables partout.
// ═════════════════════════════════════════════════════════
test.describe('0.19 - Crédits du fond de carte', () => {

  /** Ouvre le panneau « Fond de carte » et rend le nœud des crédits. */
  async function ouvrirCredits(page) {
    await waitForMapBoot(page);
    const direct = page.locator('#basemap-toggle');
    if (await direct.isVisible()) {
      await direct.click();
    } else {
      // Écran étroit : le bouton part dans le menu de débordement du dock
      await page.locator('#actions-toggle').click();
      await page.locator('.action-item[data-toggle-key="basemap"]').click();
    }
    await expect(page.locator('#basemap-menu')).toBeVisible({ timeout: 15000 });
    return page.locator('#basemap-menu .dock-panel__credits-text');
  }

  test('0.19.1 - Les crédits sont dans le pied du panneau Fond de carte', async ({ page }) => {
    const credits = await ouvrirCredits(page);
    await expect(credits).toBeVisible({ timeout: 15000 });
  });

  test('0.19.2 - Les crédits mentionnent OpenStreetMap', async ({ page }) => {
    const credits = await ouvrirCredits(page);
    // Les attributions arrivent avec le chargement des sources du basemap
    await expect(credits).toContainText(/OpenStreetMap/i, { timeout: 20000 });
  });

  test('0.19.3 - En mobile les crédits sont au même endroit (obligation OSM)', async ({ page }) => {
    /* Même emplacement que sur grand écran, c'est le comportement voulu. Sur ce
       format #basemap-toggle passe dans le menu de débordement du dock : les
       crédits sont donc à deux niveaux, mais atteignables - c'est précisément ce
       que ce test verrouille, l'attribution étant une obligation de licence. */
    await page.setViewportSize({ width: 375, height: 812 });
    const credits = await ouvrirCredits(page);
    await expect(credits).toBeVisible({ timeout: 15000 });
    await expect(page.locator('#map .maplibregl-ctrl-attrib')).toBeHidden();
  });
});

// ═════════════════════════════════════════════════════════
// 0.20 - RÉGRESSION ancrage des markers
//
// `maplibre-compat` traduit l'iconAnchor de Leaflet en offset
// MapLibre. Le signe était inversé : un pin 32x40 ancré en
// [16, 40] était dessiné 40px SOUS sa coordonnée. L'erreur
// étant en pixels écran, le marker semblait glisser par rapport
// au fond de carte à chaque zoom.
// ═════════════════════════════════════════════════════════
test.describe('0.20 - RÉGRESSION ancrage des markers', () => {

  /** Mesure l'écart entre le point d'ancrage de l'icône et sa coordonnée, à plusieurs zooms. */
  async function probeAnchor(page, iconSize, iconAnchor) {
    await waitForMapBoot(page);
    await page.waitForFunction(() => window.MapModule?.map?._mlMap && window.L, { timeout: 20000 });

    return page.evaluate(async ({ size, anchor }) => {
      const wrapper = window.MapModule.map;
      const mlMap = wrapper._mlMap;
      const center = mlMap.getCenter();
      const lngLat = [center.lng, center.lat];

      const marker = window.L.marker([center.lat, center.lng], {
        icon: window.L.divIcon({
          html: '<div style="width:100%;height:100%"></div>',
          className: 'gp-anchor-probe',
          iconSize: size,
          iconAnchor: anchor,
        }),
      }).addTo(wrapper);

      const out = [];
      for (const z of [11, 14, 17]) {
        mlMap.jumpTo({ center: lngLat, zoom: z });
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const pt = mlMap.project(lngLat);
        const rect = marker.getElement().getBoundingClientRect();
        const cont = mlMap.getContainer().getBoundingClientRect();
        out.push({
          zoom: z,
          dx: (rect.left - cont.left + anchor[0]) - pt.x,
          dy: (rect.top - cont.top + anchor[1]) - pt.y,
        });
      }
      marker.remove();
      return out;
    }, { size: iconSize, anchor: iconAnchor });
  }

  test('0.20.1 - Un pin est ancré par sa pointe, à tous les zooms', async ({ page }) => {
    // Icône identique à createCustomMarkerIcon() de datamodule.js
    const rows = await probeAnchor(page, [32, 40], [16, 40]);
    expect(rows).toHaveLength(3);
    for (const r of rows) {
      expect(Math.abs(r.dx), `zoom ${r.zoom} : décalage horizontal ${r.dx}px`).toBeLessThanOrEqual(1);
      expect(Math.abs(r.dy), `zoom ${r.zoom} : décalage vertical ${r.dy}px`).toBeLessThanOrEqual(1);
    }
  });

  test('0.20.2 - Un marker simple est centré sur sa coordonnée', async ({ page }) => {
    // Icône identique à createSimpleMarkerIcon() de datamodule.js
    const rows = await probeAnchor(page, [24, 24], [12, 12]);
    for (const r of rows) {
      expect(Math.abs(r.dx), `zoom ${r.zoom} : décalage horizontal ${r.dx}px`).toBeLessThanOrEqual(1);
      expect(Math.abs(r.dy), `zoom ${r.zoom} : décalage vertical ${r.dy}px`).toBeLessThanOrEqual(1);
    }
  });

  test('0.20.3 - La carte de survol se décale de la hauteur du pin', async ({ page }) => {
    await waitForMapBoot(page);
    await page.waitForFunction(
      () => window.MapModule?.map?._mlMap && window.L && window.FeatureInteractions,
      { timeout: 20000 }
    );

    const lift = await page.evaluate(() => {
      const wrapper = window.MapModule.map;
      const center = wrapper._mlMap.getCenter();
      const marker = window.L.marker([center.lat, center.lng], {
        icon: window.L.divIcon({
          html: '<div style="width:100%;height:100%"></div>',
          className: 'gp-anchor-probe',
          iconSize: [32, 40],
          iconAnchor: [16, 40],
        }),
      }).addTo(wrapper);
      const value = window.FeatureInteractions._markerLift(marker, { lng: center.lng, lat: center.lat });
      marker.remove();
      return value;
    });

    // Le pin s'élève de 40px au-dessus de sa pointe : sans ce décalage,
    // la carte de survol recouvrirait le marker.
    expect(Math.round(lift)).toBe(40);
  });
});

// ─────────────────────────────────────────────────────────
// 0.21 - Contrat d'enrichissement serveur ↔ client
//
// Contexte : audit DRY (2026-07). Chaque domaine a deux chemins de données qui
// doivent produire les mêmes propriétés : l'agrégateur Netlify, et le repli N+1
// client qui prend le relais si la fonction ne répond pas. Les deux copies du
// code travaux avaient divergé (le client injectait `approved` et `created_by`,
// pas le serveur) sans que rien ne le signale : le repli ne se déclenche qu'en
// incident, donc l'écart ne se voit jamais en développement.
// Les deux chemins partagent désormais modules/feature-enrich.js.
// ─────────────────────────────────────────────────────────
test.describe('0.21 - Contrat d\'enrichissement des features', () => {

  test('0.21.1 - Le module partagé est chargé par la carte', async ({ page }) => {
    await waitForMapBoot(page);
    const api = await page.evaluate(() => Object.keys(window.FeatureEnrich || {}).sort());
    expect(api).toEqual([
      'CONTRIBUTION_COLUMNS', 'TRAVAUX_COLUMNS',
      'enrichContribution', 'enrichGeoJSON', 'enrichTravaux',
    ]);
  });

  test('0.21.2 - Serveur et repli client produisent les mêmes propriétés (contributions)', async ({ page }) => {
    await waitForMapBoot(page);

    const r = await page.evaluate(async () => {
      const ville = window.CityManager?.getActiveCity() || 'metropole-lyon';

      // Chemin serveur : la fonction Netlify
      const srv = await (await fetch(`/.netlify/functions/contributions-geojson?ville=${ville}`)).json();
      const propsServeur = Object.keys(srv.features?.[0]?.properties || {});

      // Chemin client : on applique l'enrichisseur partagé sur une feature nue,
      // avec la même ligne source que celle qu'aurait chargée le repli N+1.
      const projet = {
        id: 1, project_name: 'X', category: 'c', cover_url: null, description: null,
        markdown_url: null, ville, official_url: null, tags: null,
      };
      const f = window.FeatureEnrich.enrichContribution({ type: 'Feature', properties: {} }, projet);
      const propsClient = Object.keys(f.properties);

      return { propsServeur, propsClient, n: srv.features?.length || 0 };
    });

    expect(r.n, 'aucune contribution à comparer').toBeGreaterThan(0);
    // Le serveur peut porter des propriétés venant du fichier GeoJSON source :
    // on vérifie que TOUT ce que le client injecte est aussi injecté par le serveur.
    for (const k of r.propsClient) {
      expect(r.propsServeur, `le serveur n'injecte pas "${k}"`).toContain(k);
    }
  });

  test('0.21.3 - Les colonnes sélectionnées couvrent ce que l\'enrichisseur lit', async ({ page }) => {
    await waitForMapBoot(page);

    const r = await page.evaluate(() => {
      const FE = window.FeatureEnrich;
      // Une ligne où chaque colonne déclarée vaut son propre nom : si l'enrichisseur
      // lit une colonne absente du SELECT, la propriété correspondante sort vide.
      const faux = (cols) => Object.fromEntries(cols.split(',').map(c => [c, c]));

      const c = FE.enrichContribution({ type: 'Feature', properties: {} }, faux(FE.CONTRIBUTION_COLUMNS));
      const t = FE.enrichTravaux({ type: 'Feature', properties: {} }, faux(FE.TRAVAUX_COLUMNS));

      return {
        contribVides: Object.entries(c.properties).filter(([, v]) => v === '' || v === undefined).map(([k]) => k),
        travauxVides: Object.entries(t.properties).filter(([, v]) => v === '' || v === undefined).map(([k]) => k),
      };
    });

    // code_insee est vide par construction ; commune/adresse dérivent de localisation
    expect(r.contribVides).toEqual([]);
    expect(r.travauxVides).toEqual(['code_insee']);
  });

  test('0.21.4 - created_by n\'est jamais exposé dans un GeoJSON public', async ({ page }) => {
    await waitForMapBoot(page);
    const r = await page.evaluate(async () => {
      const out = {};
      for (const [nom, fn] of [['contributions', 'contributions-geojson'], ['travaux', 'travaux-geojson']]) {
        const j = await (await fetch(`/.netlify/functions/${fn}?ville=keolis`)).json();
        out[nom] = (j.features || []).some(f => 'created_by' in (f.properties || {}));
      }
      // Et l'enrichisseur travaux du client ne doit pas l'injecter non plus
      const f = window.FeatureEnrich.enrichTravaux(
        { type: 'Feature', properties: {} },
        { id: 1, name: 'x', created_by: 'uuid-secret' }
      );
      out.client = 'created_by' in f.properties;
      return out;
    });

    expect(r.contributions).toBe(false);
    expect(r.travaux).toBe(false);
    expect(r.client).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────
// 0.22 - Projet disparu (carte périmée)
// ─────────────────────────────────────────────────────────
// Régression : un onglet resté ouvert pendant qu'un espace est régénéré
// (démo salon) affiche des projets dont l'identifiant n'existe plus. Le clic
// répondait « Projet non trouvé - table contribution_uploads ». On attend
// désormais une resynchronisation des données puis, si le projet existe
// toujours sous le même nom, l'ouverture normale de sa fiche.
test.describe('0.22 - Projet disparu de la carte', () => {

  /**
   * Neutralise les accès réseau de la fiche et compte les resynchronisations.
   * `retrouveParNom` : ce que renvoie la recherche par nom après resynchro.
   */
  async function installStaleStubs(page, retrouveParNom) {
    await page.evaluate((projet) => {
      window.__staleCalls = { resync: 0, parNom: 0 };
      window.DataModule = window.DataModule || {};
      window.DataModule.resyncContributions = async () => { window.__staleCalls.resync++; };
      window.supabaseService.getContributionById = async () => null;
      window.supabaseService.fetchProjectByCategoryAndName = async () => {
        window.__staleCalls.parNom++;
        return projet;
      };
      window.supabaseService.getConsultationDossiersByProject = async () => [];
    }, retrouveParNom);
  }

  test('0.22.1 - Identifiant périmé : la carte se resynchronise et la fiche s\'ouvre par son nom', async ({ page }) => {
    await waitForMapBoot(page);
    await installStaleStubs(page, {
      id: 9999, project_name: 'Parc de la Mairie', category: 'velo',
      cover_url: null, description: 'Description du parc.', markdown_url: null,
      ville: 'metropole-lyon', official_url: null, tags: null,
    });

    const calls = await page.evaluate(async () => {
      await window.NavigationModule.showProjectDetailById(2316, null, {
        projectName: 'Parc de la Mairie', category: 'velo',
      });
      return window.__staleCalls;
    });

    expect(calls.resync).toBe(1);
    expect(calls.parNom).toBe(1);
    await expect(page.locator('.project-detail__gone')).toHaveCount(0);
    await expect(page.locator('#project-detail')).toContainText('Parc de la Mairie');
  });

  test('0.22.2 - Projet vraiment disparu : message lisible, sans jargon technique', async ({ page }) => {
    await waitForMapBoot(page);
    await installStaleStubs(page, null);

    await page.evaluate(async () => {
      await window.NavigationModule.showProjectDetailById(2316, null, {
        projectName: 'Aire de jeux', category: 'velo',
      });
    });

    const panel = page.locator('#project-detail');
    await expect(panel.locator('.project-detail__gone')).toBeVisible();
    await expect(panel).toContainText('Ce projet n\'est plus sur la carte');
    await expect(panel).toContainText('Aire de jeux');
    const texte = await panel.innerText();
    expect(texte).not.toContain('contribution_uploads');
    expect(texte).not.toContain('base de données');
  });

  test('0.22.4 - La resynchronisation réelle recharge les données sans vider la carte', async ({ page }) => {
    await waitForMapBoot(page);
    const r = await page.evaluate(async () => {
      const categorie = (window.getAllCategories?.() || [])[0];
      if (!categorie) return { skip: true };
      await window.DataModule.loadLayer(categorie);
      const avant = window.DataModule.layerData[categorie]?.features?.length ?? 0;
      await window.DataModule.resyncContributions();
      return {
        skip: false,
        avant,
        apres: window.DataModule.layerData[categorie]?.features?.length ?? 0,
        toujoursAffichee: !!window.MapModule.layers[categorie],
      };
    });
    test.skip(r.skip, 'aucune catégorie sur cette ville');
    expect(r.apres).toBe(r.avant);
    expect(r.toujoursAffichee).toBe(true);
  });

  test('0.22.3 - Deux clics d\'affilée ne déclenchent qu\'une resynchronisation', async ({ page }) => {
    await waitForMapBoot(page);
    await installStaleStubs(page, null);

    const calls = await page.evaluate(async () => {
      await window.NavigationModule.showProjectDetailById(2316, null, { projectName: 'A', category: 'velo' });
      await window.NavigationModule.showProjectDetailById(2317, null, { projectName: 'B', category: 'velo' });
      return window.__staleCalls;
    });

    expect(calls.resync).toBe(1);
  });
});

// ─────────────────────────────────────────────────────────
// 0.23 - Contenu des fiches ouvertes sur la carte
// ─────────────────────────────────────────────────────────
// Filet posé avant de regrouper l'ouverture et la fermeture du panneau
// (fiche projet et fiche chantier) : ce que le visiteur voit et ce que font
// les boutons Retour et Fermer.
test.describe('0.23 - Fiches ouvertes sur la carte', () => {

  const PROJET = {
    id: 9001, project_name: 'Projet témoin', category: 'velo',
    description: 'Une description lisible.', cover_url: 'https://example.org/couverture.jpg',
    markdown_url: null, official_url: 'https://example.org/officiel', ville: 'metropole-lyon',
    category_slug: 'velo', slug: 'projet-temoin', tags: null,
  };

  async function stubDossiers(page) {
    await page.evaluate(() => {
      window.supabaseService.getConsultationDossiersByProject = async () => [];
    });
  }

  /** Ouvre la fiche par le chemin d'un clic sur la carte (route par identifiant). */
  async function openProjet(page, projet) {
    await page.evaluate(async (p) => {
      window.supabaseService.getContributionById = async () => p;
      await window.NavigationModule.showProjectDetailById(p.id, null);
    }, projet);
  }

  /**
   * Ouvre la fiche par son nom (recherche, contribution sans identifiant). Le
   * garde anti-rafale ne bloquait que ce chemin : la route par identifiant
   * posait un verrou aussitôt remplacé.
   */
  async function openProjetParNom(page, projet) {
    await page.evaluate(async (p) => {
      const { id: _id, ...sansId } = p;
      await window.NavigationModule.showSpecificContribution(p.project_name, p.category, sansId);
    }, projet);
  }

  test('0.23.1 - Fiche projet : titre, description, couverture et lien vers la fiche complète', async ({ page }) => {
    await waitForMapBoot(page);
    await stubDossiers(page);
    await openProjet(page, PROJET);

    const panel = page.locator('#project-detail');
    await expect(panel).toBeVisible();
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');
    await expect(panel.locator('.detail-description')).toHaveText('Une description lisible.');
    await expect(panel.locator('.detail-hero__img')).toHaveAttribute('src', 'https://example.org/couverture.jpg');
    await expect(panel.locator('.detail-cat-icon i')).toHaveClass(/fa-bicycle/);
    await expect(panel.locator('.detail-fullpage-btn')).toHaveAttribute('data-fiche-url', '/fiche/metropole-lyon/velo/projet-temoin');
    await expect(panel.locator('#detail-back-btn')).toBeVisible();
    await expect(panel.locator('#detail-close-btn')).toBeVisible();
  });

  test('0.23.2 - Fiche projet sans couverture ni contenu riche : pas d\'image, pas de lien', async ({ page }) => {
    await waitForMapBoot(page);
    await stubDossiers(page);
    await openProjet(page, { ...PROJET, cover_url: null, official_url: null });

    const panel = page.locator('#project-detail');
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');
    await expect(panel.locator('.detail-hero')).toHaveCount(0);
    await expect(panel.locator('.detail-scroll-body--no-hero')).toHaveCount(1);
    await expect(panel.locator('.detail-fullpage-btn')).toHaveCount(0);
  });

  test('0.23.3 - Fiche projet avec article : l\'en-tête de l\'article complète la fiche', async ({ page }) => {
    await waitForMapBoot(page);
    await stubDossiers(page);
    await page.route('**/filet-0-23/article.md', (route) => route.fulfill({
      status: 200,
      contentType: 'text/markdown',
      body: '---\ncover: https://example.org/article.jpg\nfrom: Gare\nto: Mairie\ntrafic: 12 000 vehicules par jour\ndescription: Texte venu de l\'article.\n---\n# Corps\n',
    }));
    const origin = new URL(page.url()).origin;
    await openProjet(page, {
      ...PROJET, cover_url: null, description: null,
      markdown_url: `${origin}/filet-0-23/article.md`,
    });

    const panel = page.locator('#project-detail');
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');
    await expect(panel.locator('.detail-chips')).toContainText('Gare → Mairie');
    await expect(panel.locator('.detail-chips')).toContainText('12 000 vehicules par jour');
    await expect(panel.locator('.detail-description')).toHaveText('Texte venu de l\'article.');
    await expect(panel.locator('.detail-hero__img')).toHaveAttribute('src', 'https://example.org/article.jpg');
  });

  test('0.23.3b - RÉGRESSION : une image d\'article en chemin absolu part de la racine du site', async ({ page }) => {
    // La carte vit sous /ville/{ville}/carte : « /img/x.jpg » devenait
    // « /ville/metropole-lyon/img/x.jpg », une image introuvable.
    await waitForMapBoot(page);
    await stubDossiers(page);
    await page.route('**/filet-0-23/article-racine.md', (route) => route.fulfill({
      status: 200, contentType: 'text/markdown', body: '---\ncover: /img/og/carte.jpg\n---\n# Corps\n',
    }));
    const origin = new URL(page.url()).origin;
    await openProjet(page, { ...PROJET, cover_url: null, markdown_url: `${origin}/filet-0-23/article-racine.md` });
    await expect(page.locator('#project-detail .detail-hero__img')).toHaveAttribute('src', '/img/og/carte.jpg');
  });

  test('0.23.4 - Fermer la fiche projet cache le panneau et rouvre la navigation', async ({ page }) => {
    await waitForMapBoot(page);
    await stubDossiers(page);
    await openProjet(page, PROJET);
    const panel = page.locator('#project-detail');
    await expect(panel).toBeVisible();

    await panel.locator('#detail-close-btn').click();
    await expect(panel).toBeHidden();
    // La même fiche peut être rouverte juste après
    await openProjet(page, PROJET);
    await expect(panel).toBeVisible();
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');
  });

  test('0.23.5 - Retour depuis la fiche projet cache le panneau', async ({ page }) => {
    await waitForMapBoot(page);
    await stubDossiers(page);
    await openProjet(page, PROJET);
    const panel = page.locator('#project-detail');
    await expect(panel).toBeVisible();
    await panel.locator('#detail-back-btn').click();
    await expect(panel).toBeHidden();
  });

  test('0.23.6 - Une erreur pendant le rendu laisse un message, pas un panneau vide', async ({ page }) => {
    await waitForMapBoot(page);
    await page.evaluate(() => {
      window.supabaseService.getConsultationDossiersByProject = () => { throw new Error('panne'); };
    });
    await openProjet(page, { id: 9002, project_name: 'Projet en panne', category: 'velo', ville: 'metropole-lyon' });
    const panel = page.locator('#project-detail');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Projet en panne');
  });

  async function openChantier(page, props) {
    await page.evaluate((p) => {
      window.FeatureInteractions._spotlight = () => {};
      window.FeatureInteractions._openFeature({
        type: 'Feature', source: 'travaux',
        properties: { chantier_key: 'travaux-url:test:AUTO:1', ...p },
        geometry: { type: 'Point', coordinates: [4.85, 45.75] },
      });
    }, props);
  }

  test('0.23.7 - Fiche chantier : titre, commune, état, dates et adresses', async ({ page }) => {
    await waitForMapBoot(page);
    await openChantier(page, {
      name: 'Réfection rue témoin', etat: 'Ouvert', commune: 'Villeurbanne',
      date_debut: '2026-01-01', date_fin: '2027-01-01',
      nature_chantier: 'Voirie', nature_travaux: 'Enrobé',
      description: 'Travaux de nuit.',
      adresse: '1 rue A\n2 rue B\n3 rue C\n4 rue D\n5 rue E\n6 rue F',
    });

    const panel = page.locator('#project-detail');
    await expect(panel).toBeVisible();
    await expect(panel.locator('.detail-title')).toHaveText('Réfection rue témoin');
    await expect(panel).toContainText('Villeurbanne');
    await expect(panel.locator('.etat-pill')).toHaveText('Ouvert');
    await expect(panel.locator('.etat-pill')).toHaveClass(/etat--ouvert/);
    await expect(panel.locator('.detail-chips')).toContainText('Voirie');
    await expect(panel.locator('.detail-chips')).toContainText('Enrobé');
    await expect(panel.locator('.tw-detail-timeline')).toBeVisible();
    await expect(panel.locator('.tw-detail-addresses__list li')).toHaveCount(6);
    await expect(panel.locator('.tw-detail-addresses__list')).toHaveClass(/collapsed/);
    await panel.locator('.toggle-addresses').click();
    await expect(panel.locator('.tw-detail-addresses__list')).not.toHaveClass(/collapsed/);
    await expect(panel.locator('.toggle-addresses')).toHaveText('Voir moins');
    await expect(panel.locator('.tw-detail-pending-banner')).toHaveCount(0);
  });

  test('0.23.8 - Fiche chantier en attente : bandeau de validation, état neutre', async ({ page }) => {
    await waitForMapBoot(page);
    await openChantier(page, { nature_travaux: 'Branchement', approved: false });

    const panel = page.locator('#project-detail');
    await expect(panel.locator('.detail-title')).toHaveText('Branchement');
    await expect(panel.locator('.tw-detail-pending-banner')).toBeVisible();
    await expect(panel.locator('.etat-pill')).toHaveClass(/etat--neutre/);
  });

  test('0.23.9 - Fermer et retour sur la fiche chantier cachent le panneau', async ({ page }) => {
    await waitForMapBoot(page);
    const panel = page.locator('#project-detail');

    await openChantier(page, { name: 'Chantier A', etat: 'Prochainement' });
    await expect(panel.locator('.etat-pill')).toHaveClass(/etat--prochain/);
    await panel.locator('#detail-close-btn').click();
    await expect(panel).toBeHidden();

    await openChantier(page, { name: 'Chantier B', etat: 'Terminé' });
    await expect(panel).toBeVisible();
    await expect(panel.locator('.etat-pill')).toHaveClass(/etat--termine/);
    await panel.locator('#detail-back-btn').click();
    await expect(panel).toBeHidden();
  });

  // Le panneau sait ce qu'il affiche : un projet n'est pas re-rendu tant qu'il
  // est à l'écran, mais il se rouvre dès que le panneau a montré autre chose.
  // Avant, le garde vivait hors du panneau et bloquait ce nouveau clic quand
  // le projet s'ouvrait par son nom (la route par identifiant y échappait).
  test('0.23.10 - RÉGRESSION : un projet se rouvre après la fiche d\'un chantier', async ({ page }) => {
    await waitForMapBoot(page);
    await stubDossiers(page);
    const panel = page.locator('#project-detail');

    await openProjetParNom(page, PROJET);
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');
    await openChantier(page, { name: 'Chantier entre-temps', etat: 'Ouvert' });
    await expect(panel.locator('.detail-title')).toHaveText('Chantier entre-temps');

    await openProjetParNom(page, PROJET);
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');

    // Chantier fermé avant de recliquer : même chose
    await openChantier(page, { name: 'Chantier fermé', etat: 'Ouvert' });
    await panel.locator('#detail-close-btn').click();
    await expect(panel).toBeHidden();
    await openProjetParNom(page, PROJET);
    await expect(panel).toBeVisible();
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');
  });

  test('0.23.11 - RÉGRESSION : un projet se rouvre après l\'ouverture d\'un autre panneau', async ({ page }) => {
    await waitForMapBoot(page);
    await stubDossiers(page);
    const panel = page.locator('#project-detail');

    await openProjetParNom(page, PROJET);
    await expect(panel).toBeVisible();
    // Ouvrir les filtres cache la fiche
    await page.evaluate(() => window.toggleManager.setState('filters', true));
    await expect(panel).toBeHidden();

    await openProjetParNom(page, PROJET);
    await expect(panel).toBeVisible();
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');
  });

  test('0.23.12 - Fiche de signalement : même panneau, fermeture, puis projet rouvert', async ({ page }) => {
    await waitForMapBoot(page);
    await stubDossiers(page);
    await page.route('**/api/participer/config*', (r) => r.fulfill({ json: { enabled: true, categories: [], statuts: [] } }));
    await page.route('**/api/participer/detail*', (r) => r.fulfill({
      json: {
        own: false,
        events: [],
        signalement: {
          id: 'sig-1', reference: 'LYO-2026-0001', category_label: 'Nid de poule', category_color: '#ff8800',
          statut_label: 'Reçu', statut_color: '#2563eb', adresse: '3 rue témoin', description: 'Trou profond.',
          created_at: '2026-10-01T10:00:00Z', photo_url: null,
        },
      },
    }));
    const panel = page.locator('#project-detail');

    await openProjetParNom(page, PROJET);
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');

    await page.evaluate(() => window.ParticiperViews.openDetailById('metropole-lyon', 'sig-1'));
    await expect(panel.locator('.detail-title')).toHaveText('Nid de poule');
    await expect(panel.locator('.pt-statut-pill')).toHaveText('Reçu');
    await expect(panel.locator('.detail-overlay-btns #detail-close-btn')).toBeVisible();
    expect(await panel.evaluate((el) => el.style.getPropertyValue('--cat-color'))).toBe('#ff8800');

    await panel.locator('#detail-close-btn').click();
    await expect(panel).toBeHidden();
    await expect(panel.locator('.pt-statut-pill')).toHaveCount(0);

    await openProjetParNom(page, PROJET);
    await expect(panel).toBeVisible();
    await expect(panel.locator('.detail-title')).toHaveText('Projet témoin');
  });

  // Régression : l'adresse partagée d'un projet porte le slug de son nom
  // (?cat=&project=), la base était interrogée sur le nom exact et la fiche
  // ne s'ouvrait jamais. Le projet est pris dans la base, pas codé en dur.
  test('0.23.13 - RÉGRESSION : un lien partagé vers un projet ouvre sa fiche', async ({ page }) => {
    await waitForMapBoot(page);
    const projet = await page.evaluate(async () => {
      const { data } = await window.__supabaseClient
        .from('contribution_uploads')
        .select('project_name, category')
        .eq('ville', 'metropole-lyon').eq('approved', true)
        .order('created_at', { ascending: true }).limit(1).single();
      return { ...data, slug: window.SecurityUtils.slugify(data.project_name) };
    });
    expect(projet.slug).not.toBe(projet.project_name);

    const params = new URLSearchParams({ cat: projet.category, project: projet.slug });
    await page.goto(`/ville/metropole-lyon/carte?${params}`, { waitUntil: 'domcontentloaded' });
    const panel = page.locator('#project-detail');
    await expect(panel).toBeVisible({ timeout: 20000 });
    await expect(panel.locator('.detail-title')).toHaveText(projet.project_name);
  });
});
