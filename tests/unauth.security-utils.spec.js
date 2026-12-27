// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import * as S from '../admin-src/src/lib/securite.js';
import { mdToHtml } from '../netlify/lib/article.mjs';

/**
 * 0.7 - Validateur de code ville, source de vérité unique.
 *
 * Contexte : audit DRY (2026-07). Trois expressions régulières coexistaient pour
 * valider un code ville, et elles avaient divergé :
 *   - main.js (health check)      : /^[a-z-]+$/i     → refusait les chiffres
 *   - supabaseservice.sanitizeCity: /^[a-z0-9-]+$/i  → les acceptait
 *   - l'ancienne page Villes      : /^[a-z0-9_-]+$/  → acceptait aussi `_`
 *
 * Conséquence : pour une ville dont le code contient un chiffre (`test-e2e` en
 * base, ou un futur `paris-14`), le health check effaçait `activeCity` du
 * localStorage à chaque boot. La carte lit désormais sa ville dans le chemin
 * et ce contrôle a disparu avec main.js ; reste la règle : un seul validateur,
 * celui de admin-src/src/lib/securite.js, que la carte, l'administration et les
 * fonctions serveur importent.
 */
test.describe('0.7 - Code ville : un seul validateur', () => {

  test('0.7.1 isValidCityCode accepte les chiffres et refuse le reste', () => {
    const f = S.isValidCityCode;
    expect(f('metropole-lyon')).toBe(true);
    expect(f('test-e2e')).toBe(true); // existe réellement en base
    expect(f('paris-14')).toBe(true);
    expect(f('essai-lyon7')).toBe(true);
    expect(f('ville_test')).toBe(false); // le message de l'administration ne l'annonce pas
    expect(f('a/b')).toBe(false);
    expect(f('a b')).toBe(false);
    expect(f('')).toBe(false);
    expect(f(null)).toBe(false);
    expect(f('lyon;drop')).toBe(false);
  });

  test('0.7.4 aucun consommateur ne réintroduit sa propre expression', () => {
    // Test structurel : c'est la divergence des copies qui a produit le bug. La
    // page Villes de l'administration ne lit pas de code : elle en fait nommer
    // un nouveau, avec une règle plus étroite que celle-ci.
    const consommateurs = ['admin-src/src/lib/donnees/client.js', 'carte-src/src/lib/donnees/espace.js', 'netlify/functions/lib/http.mjs', 'netlify/edge-functions/_lib/seo.js'];
    // Reconnaît /^[a-z-]+$/, /^[a-z0-9-]+$/, /^[a-z0-9_-]+$/ et leurs variantes
    // bornées ({1,60}). Ne matche pas ESSAI_RE (/^essai-[…]/), qui a un autre rôle.
    const REGEX_CODE_VILLE = /\/\^\[a-z[^\]]*-\](\+|\{[\d,]+\})\$\//g;
    for (const chemin of consommateurs) {
      const src = fs.readFileSync(chemin, 'utf8');
      expect(src.match(REGEX_CODE_VILLE) || [], `${chemin} contient une expression de code ville locale`).toHaveLength(0);
      expect(src, `${chemin} ne passe pas par isValidCityCode`).toContain('isValidCityCode');
    }
    // La source de vérité, elle, la contient une seule fois
    expect(fs.readFileSync('admin-src/src/lib/securite.js', 'utf8').match(REGEX_CODE_VILLE) || []).toHaveLength(1);
  });
});

/**
 * 0.8 - Les garde-fous sont des modules importés.
 *
 * Contexte : ils étaient des scripts classiques (security-utils.js, auth.js,
 * markdownutils.js) posés sur window avant l'application, que chaque écran
 * lisait en prévoyant leur absence ; un repli qui « n'échappe rien si le module
 * manque » laissait passer un texte brut (audit DRY, 2026-07). Depuis le
 * 05/12/2026, chaque écran importe ce qu'il emploie : un garde-fou ne peut plus
 * manquer, et aucun ne se lit plus sur window.
 */
test.describe('0.8 - Garde-fous : importés, jamais lus sur window', () => {

  test('0.8.1 aucun écran ne lit un garde-fou ou la session sur window', () => {
    const sources = ['carte-src/src', 'admin-src/src'].flatMap((d) => fs.readdirSync(d, { recursive: true })
      .filter((f) => /\.(js|vue)$/.test(String(f)))
      .map((f) => `${d}/${f}`));
    expect(sources.length).toBeGreaterThan(60);
    for (const chemin of sources) {
      const src = fs.readFileSync(chemin, 'utf8');
      expect(src, chemin).not.toMatch(/window\.(SecurityUtils|normalizeIconClass|MarkdownUtils|AuthModule|PhaosAuth|toastui|pdfMake|pdfjsLib|XLSX|shp|toGeoJSON)\b/);
    }
  });

  test('0.8.2 les pages ne chargent plus de script classique que pour le thème et la mesure', () => {
    const pages = ['admin-src/index.html', ...fs.readdirSync('carte-src').filter((f) => f.endsWith('.html')).map((f) => `carte-src/${f}`)];
    for (const chemin of pages) {
      const html = fs.readFileSync(chemin, 'utf8');
      const classiques = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]).filter((src) => !src.startsWith('/src/'));
      expect(classiques.every((src) => ['/modules/theme-init.js', '/modules/analytics.js'].includes(src)), `${chemin} : ${classiques.join(', ')}`).toBe(true);
      // Ni bibliothèque ni feuille venue d'un CDN : elles sont dans le build
      expect(html, chemin).not.toMatch(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|uicdn\.toast\.com|unpkg\.com/);
    }
  });

  // Non-régression de l'audit du 11/10/2026 : une icône de chantier saisie par
  // un contributeur se rendait telle quelle dans le marqueur de la carte publique.
  test('0.8.4 normalizeIconClass et safeColor ne laissent passer aucun HTML', () => {
    expect(S.normalizeIconClass('fa-solid"><img src=x onerror=alert(1)>')).not.toMatch(/[<>"'=]/);
    expect(S.normalizeIconClass('fa-solid fa-bus')).toBe('fa-solid fa-bus');
    expect(S.normalizeIconClass('fa-bus')).toBe('fa-solid fa-bus');
    expect(S.safeColor('red" onclick="alert(1)', 'var(--primary)')).toBe('var(--primary)');
    expect(S.safeColor('url(https://x.example/b)', '')).toBe('');
    expect(S.safeColor('#14AE5C')).toBe('#14AE5C');
    expect(S.safeColor('var(--color-warning)')).toBe('var(--color-warning)');
  });
  /**
   * Les deux essais suivants ouvrent la vraie carte, dont la base répond des
   * réglages piégés : l'icône et la couleur d'une catégorie, celles d'un module.
   */
  const PIEGE_ICONE = 'fa-bus"><img src=x onerror="window.__xssIcone=1">';
  const PIEGE_COULEUR = 'red" onmouseover="window.__xssCouleur=1';
  async function pieger(page, table, modifier) {
    await page.route(`**/rest/v1/${table}?*`, async (route) => {
      const reponse = await route.fetch();
      const lignes = await reponse.json();
      await route.fulfill({ response: reponse, json: Array.isArray(lignes) ? lignes.map(modifier) : lignes });
    });
  }
  const gestionnaires = (page) => page.evaluate(() => [...document.querySelectorAll('body *')]
    .filter((el) => [...el.attributes].some((a) => a.name.startsWith('on'))).length);

  // La carte d'un projet et les filtres affichent l'icône de sa catégorie : elle
  // passe par la validation commune, comme la base la tient déjà (is_icon_class).
  test('0.8.5 la carte ne laisse passer aucun HTML par l’icône ou la couleur d’une catégorie', async ({ page }) => {
    await pieger(page, 'category_icons', (l) => ({ ...l, icon_class: PIEGE_ICONE, category_styles: { color: PIEGE_COULEUR } }));
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    const filtres = page.getByRole('group', { name: 'Catégories de projets' });
    await expect(filtres).toBeVisible({ timeout: 20000 });
    await expect(page.getByLabel('Panneau de la carte').locator('ul > li > button').first()).toBeVisible({ timeout: 20000 });
    expect(await page.locator('img[src="x"]').count()).toBe(0);
    expect(await gestionnaires(page)).toBe(0);
    // Il ne reste que des caractères de nom de classe : rien ne sort de l'attribut
    for (const classe of await filtres.locator('i').evaluateAll((is) => is.map((i) => i.className))) {
      expect(classe).not.toMatch(/[<>"'=]/);
    }
    expect(await page.evaluate(() => [window.__xssIcone, window.__xssCouleur])).toEqual([undefined, undefined]);
  });

  // La couleur et l'icône d'un module, réglées par la ville, passent par la
  // validation commune avant d'entrer dans la page (la base tient is_css_color).
  test('0.8.6 les onglets des modules ne laissent passer aucun HTML par leur icône ou leur couleur', async ({ page }) => {
    await pieger(page, 'city_modules', (l) => ({ ...l, icon_class: PIEGE_ICONE, config: { ...l.config, color: PIEGE_COULEUR } }));
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    const onglets = page.getByRole('navigation', { name: 'Modules de la carte' });
    await expect(onglets).toBeVisible({ timeout: 20000 });
    expect(await page.locator('img[src="x"]').count()).toBe(0);
    expect(await gestionnaires(page)).toBe(0);
    for (const classe of await onglets.locator('i').evaluateAll((is) => is.map((i) => i.className))) {
      expect(classe).not.toMatch(/[<>"'=]/);
    }
    expect(await page.evaluate(() => [window.__xssIcone, window.__xssCouleur])).toEqual([undefined, undefined]);
  });

  /** Le vrai module des articles, avec les versions de marked et de DOMPurify du dépôt, rassemblé pour une page vide (window.Markdown). */
  async function chargerMarkdown(page) {
    const { outputFiles: [paquet] } = await build({ entryPoints: ['admin-src/src/lib/markdown.js'], bundle: true, format: 'iife', globalName: 'Markdown', write: false });
    await page.goto('about:blank');
    await page.setContent('<!doctype html><html><head></head><body></body></html>');
    await page.addScriptTag({ content: paquet.text });
  }

  // Le texte d'un contributeur s'affiche dans la fiche et dans l'administration : il
  // ne porte aucune des accroches que nos écrans emploient.
  test('0.8.7 l’article d’un contributeur ne porte ni identifiant de nos écrans, ni classe, ni attribut data-*', async ({ page }) => {
    await chargerMarkdown(page);

    const r = await page.evaluate(async () => {
      const md = [
        '## Le projet',
        '',
        '<a id="sp-toggle-approve" name="adm-slide-close" class="adm-btn adm-btn--primary" data-section="users" href="https://exemple.invalid/plan">Voir le plan</a>',
        '',
        '<div id="sp-contrib-map" data-close="1" style="position:fixed;inset:0">Un encart</div>',
        '',
        '::banner{type="info"}Attention aux travaux::',
        '',
        '| a | b |',
        '|---|---|',
        '| 1 | 2 |',
      ].join('\n');
      const box = document.createElement('div');
      box.innerHTML = (await window.Markdown.rendreMarkdown(md)).html;
      const tous = [...box.querySelectorAll('*')];
      return {
        ids: tous.filter((e) => e.id).map((e) => e.id),
        noms: tous.filter((e) => e.getAttribute('name')).map((e) => e.getAttribute('name')),
        classes: tous.filter((e) => e.hasAttribute('class')).length,
        styles: tous.filter((e) => e.hasAttribute('style')).length,
        donnees: tous.filter((e) => [...e.attributes].some((a) => a.name.startsWith('data-'))).length,
        lien: box.querySelector('a')?.getAttribute('href'),
        titre: box.querySelector('h2')?.textContent,
        tableau: box.querySelectorAll('table td').length,
        texte: box.textContent,
      };
    });

    // Les identifiants du texte sont préfixés : aucun ne peut être celui d'un écran
    expect(r.ids).toEqual(expect.arrayContaining(['user-content-sp-toggle-approve', 'user-content-sp-contrib-map']));
    expect(r.ids.every((id) => id.startsWith('user-content-'))).toBe(true);
    expect(r.noms.every((n) => n.startsWith('user-content-'))).toBe(true);
    expect(r.classes).toBe(0);
    expect(r.styles).toBe(0);
    expect(r.donnees).toBe(0);
    // Le contenu, lui, est rendu comme avant
    expect(r.lien).toBe('https://exemple.invalid/plan');
    expect(r.titre).toBe('Le projet');
    expect(r.tableau).toBe(2);
    expect(r.texte).toContain('Attention aux travaux');
    expect(r.texte).toContain('Un encart');
  });

  /**
   * La connexion et l'administration ne s'affichent pas dans le cadre d'un autre site
   * (règle frame-ancestors de `_headers`, essai 0.58.1). Le bouton de la carte
   * doit donc sortir du cadre quand elle est intégrée ailleurs que dans Phaos.
   * Deux sites fictifs sont servis par interception, sans serveur, pour tous
   * les onglets du contexte : le nouvel onglet doit trouver sa page lui aussi.
   */
  async function deuxSites(page) {
    const contexte = page.context();
    // Le vrai module, servi tel quel : il n'importe rien
    const outils = fs.readFileSync('admin-src/src/lib/securite.js', 'utf8');
    const html = (corps) => ({ contentType: 'text/html', body: `<!doctype html><html><body>${corps}</body></html>` });
    await contexte.route('https://carte.test/**', (route) => {
      const chemin = new URL(route.request().url()).pathname;
      if (chemin === '/securite.js') return route.fulfill({ contentType: 'text/javascript', body: outils });
      if (chemin === '/carte') return route.fulfill(html('<script type="module">import * as S from "/securite.js"; window.S = S</script>'));
      if (chemin === '/accueil') return route.fulfill(html('<iframe src="/carte"></iframe>'));
      return route.fulfill(html('page de compte'));
    });
    await contexte.route('https://hote.test/**', (route) => route.fulfill(html('<iframe src="https://carte.test/carte"></iframe>')));
  }

  const cadreDeLaCarte = async (page) => {
    await expect.poll(() => page.frames().some((f) => f.url() === 'https://carte.test/carte')).toBe(true);
    const cadre = page.frames().find((f) => f.url() === 'https://carte.test/carte');
    await cadre.waitForFunction(() => !!window.S);
    return cadre;
  };

  test('0.8.9 une carte intégrée dans un autre site ouvre la connexion dans un nouvel onglet', async ({ page }) => {
    await deuxSites(page);
    await page.goto('https://hote.test/');
    const cadre = await cadreDeLaCarte(page);
    const [onglet] = await Promise.all([
      page.waitForEvent('popup'),
      cadre.evaluate(() => window.S.openAccountPage('/login')),
    ]);
    await onglet.waitForURL('https://carte.test/login');
    // Le cadre, lui, n'a pas bougé : il n'afficherait qu'une page refusée
    expect(cadre.url()).toBe('https://carte.test/carte');
    expect(page.url()).toBe('https://hote.test/');
  });

  test('0.8.10 sur notre site, dans un cadre de notre site ou dans Phaos, la page s’ouvre sur place', async ({ page, context }) => {
    await deuxSites(page);
    const onglets = [];
    context.on('page', (p) => onglets.push(p));

    // Page de premier niveau
    await page.goto('https://carte.test/carte');
    await page.waitForFunction(() => !!window.S);
    await page.evaluate(() => window.S.openAccountPage('/admin/'));
    await page.waitForURL('https://carte.test/admin/');

    // Cadre d'une page de notre site (vitrines de l'accueil, écran de salon)
    await page.goto('https://carte.test/accueil');
    let cadre = await cadreDeLaCarte(page);
    await cadre.evaluate(() => window.S.openAccountPage('/login'));
    await expect.poll(() => page.frames().map((f) => f.url())).toContain('https://carte.test/login');
    expect(page.url()).toBe('https://carte.test/accueil');

    // Cadre de Phaos : la session vient de lui, la console s'ouvre dans son cadre
    await page.goto('https://hote.test/');
    cadre = await cadreDeLaCarte(page);
    await cadre.evaluate(() => window.S.openAccountPage('/admin/', { dansPhaos: true }));
    await expect.poll(() => page.frames().map((f) => f.url())).toContain('https://carte.test/admin/');
    expect(page.url()).toBe('https://hote.test/');

    expect(onglets).toEqual([]);
  });

  /**
   * Deux sorties où un texte saisi par quelqu'un d'autre est relu par une
   * machine : le filtre de recherche envoyé à la base, et le fichier CSV ouvert
   * dans un tableur. Les deux règles vivent dans securite.js.
   */
  test('0.8.11 le texte d’une recherche devient un motif, jamais de la grammaire de filtre', () => {
    const f = (texte) => S.ilikeAny(['description', 'adresse'], texte);
    const r = {
        adresse: f('12, rue de la Paix'),
        hostile: f('x%",id.gt.0,adresse.ilike."'),
        parentheses: f('and(id.gt.0)'),
        soulignement: f('rue_x'),
        espaces: f('   nid de poule  '),
        vide: [f(''), f('   '), f('%'), f(',()'), f(undefined), f(null)],
    };
    // La virgule devient un joker : « 12, rue » retrouve toujours « 12, rue de la Paix »
    expect(r.adresse).toBe('description.ilike."%12% rue de la Paix%",adresse.ilike."%12% rue de la Paix%"');
    // Une saisie hostile ne ferme pas la valeur et n'ajoute aucune condition
    expect(r.hostile).toBe('description.ilike."%x%%%id.gt.0%adresse.ilike.%%",adresse.ilike."%x%%%id.gt.0%adresse.ilike.%%"');
    // Deux colonnes : deux valeurs entre guillemets, une seule virgule entre elles
    expect(r.hostile.match(/"/g)).toHaveLength(4);
    expect(r.hostile.match(/,/g)).toHaveLength(1);
    expect(r.parentheses).toBe('description.ilike."%and%id.gt.0%%",adresse.ilike."%and%id.gt.0%%"');
    expect(r.soulignement).toBe('description.ilike."%rue%x%",adresse.ilike."%rue%x%"');
    expect(r.espaces).toBe('description.ilike."%nid de poule%",adresse.ilike."%nid de poule%"');
    // Rien à chercher : pas de filtre du tout
    expect(r.vide).toEqual(['', '', '', '', '', '']);
  });

  test('0.8.12 une cellule de CSV qui commence comme une formule est lue comme du texte', () => {
    const r = [
      '=HYPERLINK("https://exemple.invalid";"Cliquez")', '+33 6 12 34 56 78', '-2+3', '@SUM(A1)', '\t=1+1', '- nid de poule',
      '-1.553621', -1.553621, '+47,2', 47.218, 'rue = 3', 'dit "bonjour"', '', null, undefined,
    ].map((v) => S.csvCell(v));
    expect(r).toEqual([
      `"'=HYPERLINK(""https://exemple.invalid"";""Cliquez"")"`, `"'+33 6 12 34 56 78"`, `"'-2+3"`, `"'@SUM(A1)"`, `"'\t=1+1"`, `"'- nid de poule"`,
      // Un simple nombre reste un nombre : les longitudes de l'ouest sont négatives
      '"-1.553621"', '"-1.553621"', '"+47,2"', '"47.218"', '"rue = 3"', '"dit ""bonjour"""', '""', '""', '""',
    ]);
  });

  test('0.8.13 aucune recherche ni aucun export ne réécrit sa propre règle', async () => {
    // Test structurel, sur les fichiers du dépôt : un filtre `ilike` bâti à la
    // main avec le texte saisi, ou une cellule de CSV faite sur place.
    // Les sources : l'administration et la carte construites se lisent dans
    // admin-src et carte-src, pas dans leur sortie minifiée (admin/vue)
    const dossiers = ['admin-src/src', 'carte-src/src'];
    const fichiers = dossiers.flatMap((d) => fs.readdirSync(d, { recursive: true })
      .filter((f) => /\.(js|vue)$/.test(String(f)))
      .map((f) => `${d}/${f}`))
      .filter((f) => f !== 'admin-src/src/lib/securite.js');
    expect(fichiers.length).toBeGreaterThan(50);
    // Un fichier qui écrit un CSV passe par csvCell, lui-même ou par le module qu'il importe pour en faire les lignes
    const emploieCsvCell = (src) => /import \{[^}]*\bcsvCell\b[^}]*\} from '[^']*securite\.js'/.test(src);
    const passeParCsvCell = (fichier, src) => emploieCsvCell(src)
      || [...src.matchAll(/from '(\.{1,2}\/[^']+)'/g)].some(([, chemin]) => {
        const cible = path.join(path.dirname(fichier), chemin);
        return fs.existsSync(cible) && emploieCsvCell(fs.readFileSync(cible, 'utf8'));
      });
    for (const fichier of fichiers) {
      const src = fs.readFileSync(fichier, 'utf8');
      expect(src, `${fichier} bâtit un filtre ilike avec une variable`).not.toMatch(/ilike\.["%*]*\$\{/);
      if (/text\/csv/.test(src)) expect(passeParCsvCell(fichier, src), `${fichier} écrit un CSV sans csvCell`).toBe(true);
    }
    // Les deux recherches de l'administration (projets, signalements) passent par ilikeAny
    for (const domaine of ['projets', 'signalements']) {
      const src = fs.readFileSync(`admin-src/src/lib/donnees/${domaine}.js`, 'utf8');
      expect(src.match(/\bilikeAny\(/g), `${domaine}.js`).toHaveLength(1);
    }
  });

  // L'éditeur de l'article (Toast UI) sépare deux paragraphes d'un seul retour à la ligne :
  // la fiche les recollait en une seule phrase
  test('0.8.14 un retour à la ligne de l’article reste un retour à la ligne, le nettoyage reste le même', async ({ page }) => {
    await chargerMarkdown(page);
    const r = await page.evaluate(async () => {
      const box = document.createElement('div');
      box.innerHTML = (await window.Markdown.rendreMarkdown('Le calendrier est fixé.\nLes travaux commencent en mars.\n\nUn second paragraphe.\n<img src="x" onerror="window.__piege = 1">')).html;
      return { paragraphes: [...box.querySelectorAll('p')].map((p) => p.innerHTML), piege: box.querySelectorAll('[onerror]').length };
    });
    expect(r.paragraphes[0]).toBe('Le calendrier est fixé.<br>Les travaux commencent en mars.');
    expect(r.paragraphes[1]).toMatch(/^Un second paragraphe\.<br><img src="x">$/);
    expect(r.piege).toBe(0);
  });

  /**
   * L'adresse de retour de la connexion (`?redirect=`), que l'administration
   * pose et que le lien du courriel transporte : la page n'y mène que si elle
   * est sur notre site, quelle que soit la façon dont on déguise une autre
   * origine.
   */
  test('0.8.17 une adresse de retour ne mène jamais hors du site', () => {
    const site = 'https://openprojets.com';
    const f = (adresse) => S.cheminInterne(adresse, site);
    expect(f('/admin/participer/?espace=ville-exemple')).toBe('/admin/participer/?espace=ville-exemple');
    expect(f('/admin/contributions/123/#documents')).toBe('/admin/contributions/123/#documents');
    for (const piege of ['//site-piege.fr/admin/', '/\\site-piege.fr', '/\t/site-piege.fr', '/\n/site-piege.fr', 'https://site-piege.fr/', 'javascript:alert(1)', 'admin/', '', null, undefined]) {
      expect(f(piege), JSON.stringify(piege)).toBeNull();
    }
    // Le chemin rendu est celui que lit le navigateur, jamais le texte reçu
    expect(f('/admin/../ville/lyon/carte')).toBe('/ville/lyon/carte');
  });

  // Le serveur rend l'article dans la fiche servie, l'application le rend à nouveau quand
  // elle prend sa place : le moindre écart ferait sauter le texte sous les yeux de qui lit
  test('0.8.18 RÉGRESSION : l’article servi et celui de l’application sont le même', async ({ page }) => {
    await chargerMarkdown(page);
    const md = [
      '---', 'title: Un projet', '---', '',
      '## Le calendrier', '', 'Fixé en mars.\nLes travaux commencent en \\~ 2027.', '',
      '- un point', '', '- un autre, **plus loin**', '  suite du point', '', '  - un détail', '',
      '1. d’abord', '2. ensuite', '', '> Une citation\n> sur deux lignes', '',
      '| a | b |', '|---|---|', '| 1 \\| 2 | https://exemple.invalid/plan |', '',
      'Avant<br>après, [le plan](https://exemple.invalid/plan?a=1&b=2 "Le plan") et `du code`.', '',
      '::content-image', '---', 'imageUrl: https://exemple.invalid/vue.webp', 'caption: La place', 'credit: La ville', '---', '::', '',
      '::banner{type="info"}Attention aux travaux::', '', '---', '', '### La suite',
    ].join('\n');
    // Les titres sont décalés de part et d'autre (0.6.10b, 0.8.14 de la fiche) : on compare le reste
    const [servi, appli] = await page.evaluate(async ({ md, servi }) => {
      const plan = (html) => {
        const t = document.createElement('template');
        t.innerHTML = html;
        const lignes = [];
        const lire = (noeud) => noeud.childNodes.forEach((n) => {
          const texte = n.nodeType === 3 && n.textContent.replace(/\s+/g, ' ').trim();
          if (texte) lignes.push(texte);
          if (n.nodeType !== 1) return;
          lignes.push(`<${n.tagName.replace(/^H\d$/, 'Hx')} ${n.getAttribute('href') || n.getAttribute('src') || ''}>`);
          lire(n);
        });
        lire(t.content);
        return lignes;
      };
      return [plan(servi), plan((await window.Markdown.rendreMarkdown(md)).html)];
    }, { md, servi: mdToHtml(md) });
    expect(servi).toEqual(appli);
    expect(servi.length).toBeGreaterThan(40);
  });

  test('0.8.19 l’article servi n’exécute rien : ses balises s’affichent comme du texte', async ({ page }) => {
    const js = 'javascript:window.__piege()';
    const pieges = [
      '<img src=x onerror=window.__piege()>',
      '<pre><img src=x onerror=window.__piege() ',
      '&lt;img src=x onerror=window.__piege()&gt;',
      '<br onclick=window.__piege()>',
      `[a](${js})`, `[a](&#106;${js.slice(1)})`, `[a]: ${js}\n\n[a]`, `<${js}>`, `![a](${js})`,
      '[a](https://exemple.invalid/"onmouseover="window.__piege())',
      '![a" onerror="window.__piege()](https://exemple.invalid/a.png)',
      '[a](https://exemple.invalid "t\\" onclick=\\"window.__piege()")',
      '```\n<script>window.__piege()</script>\n```', '`<svg onload=window.__piege()>`',
      '| a |\n|---|\n| <svg onload=window.__piege()> |',
      '::content-image\n---\nimageUrl: https://exemple.invalid/" onerror="window.__piege()\ncaption: <svg onload=window.__piege()>\n---\n::',
      '::banner{type="x"}<svg onload=window.__piege()>::',
      '@@GP@@GPMD@@MD@@B0@@GPMD@@',
    ];
    await page.route('https://exemple.invalid/**', (route) => route.fulfill({ status: 404, body: '' }));
    await page.goto('about:blank');
    for (const md of pieges) {
      await page.setContent(`<body>${mdToHtml(md)}</body>`);
      const mauvais = await page.locator('body *').evaluateAll((els) => els.flatMap((e) => [...e.attributes]
        .filter((a) => /^on/i.test(a.name) || (/^(href|src)$/.test(a.name) && !a.value.startsWith('https:'))).map((a) => `${e.tagName} ${a.name}`)));
      expect(mauvais, md).toEqual([]);
      expect(await page.locator('body script, body svg').count(), md).toBe(0);
    }
  });
});

/**
 * 0.9 - Slugification : une seule règle, celle de Postgres.
 *
 * Contexte : audit DRY (2026-07). Cinq slugify coexistaient pour trois résultats
 * différents. La source de vérité est la fonction Postgres `public.slugify()`,
 * appelée par le trigger `trg_contribution_slugs` qui remplit `slug` et
 * `category_slug` - colonnes qui construisent les URLs /fiche/{ville}/{cat}/{slug}.
 * La variante de supabaseservice.js (chemins Storage) traduisait `&` en « et » et
 * ne tronquait pas à 60 : le projet « Alexandre billard & friends… » a un chemin
 * Storage `alexandre-billard-et-friends-…` pour un slug public
 * `alexandre-billard-friends-…`.
 */
test.describe('0.9 - Slugification alignée sur Postgres', () => {

  test('0.9.1 slugify rend ce que rend slugify() de Postgres sur les noms réels', async ({ page }) => {
    // Les noms viennent de la vraie base, par le client de la carte, et chacun
    // passe par la fonction de base elle-même (rpc slugify, celle du trigger
    // set_contribution_slugs). On ne compare pas à la colonne slug : un projet
    // renommé garde son adresse, son slug ne suit donc plus son nom (fiches
    // enrichies du 07/12/2026, « Restauration du Grand Palais » sous
    // renovation-du-grand-palais).
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.__supabaseClient, { timeout: 15000 });
    const paires = await page.evaluate(async () => {
      const client = window.__supabaseClient;
      const { data } = await client
        .from('contribution_uploads')
        .select('project_name, category')
        .not('slug', 'is', null)
        .limit(120);
      const noms = [...new Set((data || []).flatMap((r) => [r.project_name, r.category]).filter(Boolean))];
      return Promise.all(noms.map(async (nom) => ({ nom, base: (await client.rpc('slugify', { input: nom })).data })));
    });

    const ecarts = paires
      .map(({ nom, base }) => ({ nom, base, js: S.slugify(nom) }))
      .filter(({ base, js }) => base !== js);
    expect(paires.length, 'aucun nom à comparer').toBeGreaterThan(10);
    expect(paires.every((p) => typeof p.base === 'string'), 'slugify() de la base injoignable').toBe(true);
    expect(ecarts, `écarts JS vs Postgres : ${JSON.stringify(ecarts.slice(0, 10), null, 2)}`).toHaveLength(0);
  });

  test('0.9.2 les cas qui faisaient diverger les variantes', () => {
    const f = S.slugify;
    const r = {
        // `&` : l'ancienne variante Storage écrivait « et », pas Postgres
        esperluette: f('Alexandre billard & friends @ la barge NON STOP'),
        // `/` : l'ancienne variante Storage le gardait comme séparateur
        slash: f('Parc / Jardin'),
        // apostrophe typographique
        apostrophe: f('Aménagement du bourg d’Edern'),
        // troncature à 60, appliquée APRÈS le nettoyage des tirets
        long: f('Accompagnement d\'une école dans sa mobilité à l\'échelle du quartier d\'hellemmes'),
        accents: f('Éco-quartier Été 2030'),
        vide: f(''),
        nul: f(null),
        bordures: f('---Projet---'),
    };

    expect(r.esperluette).toBe('alexandre-billard-friends-la-barge-non-stop');
    expect(r.slash).toBe('parc-jardin');
    expect(r.apostrophe).toBe('amenagement-du-bourg-d-edern');
    expect(r.long).toBe('accompagnement-d-une-ecole-dans-sa-mobilite-a-l-echelle-du-q');
    expect(r.long.length).toBeLessThanOrEqual(60);
    expect(r.accents).toBe('eco-quartier-ete-2030');
    expect(r.vide).toBe('');
    expect(r.nul).toBe('');
    expect(r.bordures).toBe('projet');
  });

  test('0.9.3 aucun module ne réimplémente sa propre slugification', () => {
    // Une slugification locale se reconnaît à la séquence NFD + suppression des diacritiques
    const verifier = (chemin, src) => {
      expect(src, `${chemin} réimplémente une slugification`).not.toMatch(/normalize\(\s*['"]NFD['"]\s*\)/);
      expect(src, `${chemin} n'emploie pas slugify de securite.js`).toMatch(/import \{[^}]*\bslugify\b[^}]*\} from '[^']*securite\.js'/);
    };
    // Les chemins du stockage et l'enregistrement d'un projet
    for (const chemin of ['admin-src/src/lib/donnees/client.js', 'admin-src/src/ecrans/contributions/enregistrement.js']) {
      verifier(chemin, fs.readFileSync(chemin, 'utf8'));
    }
  });
});
