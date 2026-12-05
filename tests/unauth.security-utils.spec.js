// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import fs from 'node:fs';
import path from 'node:path';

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
 * et ce contrôle a disparu avec main.js ; reste la règle : un seul validateur.
 */
test.describe('0.7 - Code ville : un seul validateur', () => {

  test('0.7.1 isValidCityCode accepte les chiffres et refuse le reste', async ({ page }) => {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.SecurityUtils?.isValidCityCode, { timeout: 15000 });

    const r = await page.evaluate(() => {
      const f = window.SecurityUtils.isValidCityCode;
      return {
        lyon: f('metropole-lyon'),
        avecChiffre: f('test-e2e'),      // existe réellement en base
        futur: f('paris-14'),
        essai: f('essai-lyon7'),
        underscore: f('ville_test'),     // refusé : le message admin ne l'annonce pas
        slash: f('a/b'),
        espace: f('a b'),
        vide: f(''),
        nul: f(null),
        pointVirgule: f('lyon;drop'),
      };
    });

    expect(r.lyon).toBe(true);
    expect(r.avecChiffre).toBe(true);
    expect(r.futur).toBe(true);
    expect(r.essai).toBe(true);
    expect(r.underscore).toBe(false);
    expect(r.slash).toBe(false);
    expect(r.espace).toBe(false);
    expect(r.vide).toBe(false);
    expect(r.nul).toBe(false);
    expect(r.pointVirgule).toBe(false);
  });

  test('0.7.4 aucun consommateur ne réintroduit sa propre expression', async ({ page }) => {
    // Test structurel : c'est la divergence des copies qui a produit le bug, donc
    // on vérifie qu'il ne reste qu'une seule expression, dans security-utils.js.
    // Les fichiers sont lus tels qu'ils sont SERVIS, pas depuis le disque.
    // La page Villes de l'administration (admin-src) ne lit pas de code : elle en
    // fait nommer un nouveau, avec une règle plus étroite que celle-ci.
    // L'administration et la carte en Vue sont servies construites : on lit leurs sources
    const consommateurs = ['admin-src/src/lib/donnees/client.js', 'carte-src/src/lib/donnees/espace.js'];

    // Reconnaît /^[a-z-]+$/, /^[a-z0-9-]+$/, /^[a-z0-9_-]+$/ et leurs variantes
    // bornées ({1,60}). Ne matche pas ESSAI_RE (/^essai-[…]/), qui a un autre rôle.
    const REGEX_CODE_VILLE = /\/\^\[a-z[^\]]*-\](\+|\{[\d,]+\})\$\//g;

    for (const chemin of consommateurs) {
      const src = chemin.startsWith('/') ? await (await page.request.get(chemin)).text() : fs.readFileSync(chemin, 'utf8');

      const locales = src.match(REGEX_CODE_VILLE) || [];
      expect(locales, `${chemin} contient encore une regex de code ville locale : ${locales.join(', ')}`).toHaveLength(0);

      // …et il doit bien déléguer au validateur partagé
      expect(src, `${chemin} n'appelle pas isValidCityCode`).toContain('isValidCityCode');
    }

    // La source de vérité, elle, la contient - et une seule fois
    const utils = await (await page.request.get('/modules/security-utils.js')).text();
    expect(utils).toContain('isValidCityCode');
    expect(utils.match(REGEX_CODE_VILLE) || []).toHaveLength(1);
  });
});

/**
 * 0.8 - Aucun repli ne doit désactiver l'échappement.
 *
 * Contexte : audit DRY (2026-07). Neuf sites écrivaient
 * `SecurityUtils ? SecurityUtils.escapeHtml : (s => String(s || ''))`, c'est-à-dire
 * « si le module d'échappement manque, n'échappe rien ». Ce n'était pas exploitable
 * (security-utils.js est toujours chargé), mais la posture était fail-open : une
 * absence du module aurait laissé passer du contenu utilisateur brut dans innerHTML
 * au lieu d'interrompre. Le bon modèle est celui de feature-interactions.js :
 * `const esc = window.SecurityUtils.escapeHtml;` qui lève si le module manque.
 */
test.describe('0.8 - Échappement : pas de repli fail-open', () => {

  test('0.8.1 ni le service de données ni la carte ne prévoient de repli non échappant', async ({ page }) => {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });

    // Les sources de la carte et de l'administration en Vue (leur couche de données comprise)
    const sources = ['carte-src/src', 'admin-src/src'].flatMap((d) => fs.readdirSync(d, { recursive: true })
      .filter((f) => /\.(js|vue)$/.test(String(f)) && !String(f).startsWith('components/ui'))
      .map((f) => `${d}/${f}`));
    expect(sources.length).toBeGreaterThan(60);

    for (const chemin of sources) {
      const src = chemin.startsWith('/') ? await (await page.request.get(chemin)).text() : fs.readFileSync(chemin, 'utf8');

      // Motif interdit : un ternaire ou un ?? qui contourne SecurityUtils
      const replis = src.match(/SecurityUtils\s*(\?[^.]|\?\.)[^;\n]*(:|\?\?)/g) || [];
      expect(replis, `${chemin} garde un repli d'échappement : ${replis.join(' | ')}`).toHaveLength(0);
    }
  });

  test('0.8.2 security-utils.js est chargé avant ses consommateurs', async ({ page }) => {
    // Le HTML de la carte, servi sous /ville/{ville}/{module} (la racine est le site),
    // et celui de la fiche : l'application lit SecurityUtils dès son démarrage
    for (const adresse of ['/ville/metropole-lyon/carte', '/fiche/']) {
      const html = await (await page.request.get(adresse)).text();
      const posUtils = html.indexOf('/modules/security-utils.js');
      expect(posUtils, `security-utils.js absent de ${adresse}`).toBeGreaterThan(-1);
      for (const m of ['/modules/auth.js', '/modules/markdownutils.js', '/carte-publique/assets/']) {
        const pos = html.indexOf(m);
        expect(pos, `${m} absent de ${adresse}`).toBeGreaterThan(-1);
        expect(pos, `${m} est chargé AVANT security-utils.js sur ${adresse}`).toBeGreaterThan(posUtils);
      }
    }
  });

  test('0.8.3 escapeHtml échappe bien les cinq caractères', async ({ page }) => {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.SecurityUtils?.escapeHtml, { timeout: 15000 });

    const r = await page.evaluate(() => ({
      complet: window.SecurityUtils.escapeHtml(`x' onerror=alert(1) "y <b>&`),
      // escapeAttribute doit couvrir les mêmes caractères
      attribut: window.SecurityUtils.escapeAttribute(`x' "y <b>&`),
    }));

    // L'apostrophe DOIT être échappée : c'est ce que les anciens replis laissaient passer
    expect(r.complet).not.toContain("'");
    expect(r.complet).not.toContain('"');
    expect(r.complet).not.toContain('<');
    expect(r.attribut).not.toContain("'");
    expect(r.attribut).not.toContain('"');
  });

  // Non-régression de l'audit du 11/10/2026 : une icône de chantier saisie par
  // un contributeur se rendait telle quelle dans le marqueur de la carte publique.
  test('0.8.4 normalizeIconClass et safeColor ne laissent passer aucun HTML', async ({ page }) => {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.SecurityUtils?.safeColor && !!window.normalizeIconClass, { timeout: 15000 });

    const r = await page.evaluate(() => ({
      icone: window.normalizeIconClass('fa-solid"><img src=x onerror=alert(1)>'),
      iconeSure: window.normalizeIconClass('fa-solid fa-bus'),
      iconeNue: window.normalizeIconClass('fa-bus'),
      couleurPiege: window.SecurityUtils.safeColor('red" onclick="alert(1)', 'var(--primary)'),
      couleurUrl: window.SecurityUtils.safeColor('url(https://x.example/b)', ''),
      couleurHex: window.SecurityUtils.safeColor('#14AE5C'),
      couleurVar: window.SecurityUtils.safeColor('var(--color-warning)'),
    }));

    expect(r.icone).not.toMatch(/[<>"'=]/);
    expect(r.iconeSure).toBe('fa-solid fa-bus');
    expect(r.iconeNue).toBe('fa-solid fa-bus');
    expect(r.couleurPiege).toBe('var(--primary)');
    expect(r.couleurUrl).toBe('');
    expect(r.couleurHex).toBe('#14AE5C');
    expect(r.couleurVar).toBe('var(--color-warning)');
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

  // Le texte d'un contributeur s'affiche dans la fiche et dans l'administration : il
  // ne porte aucune des accroches que nos écrans emploient.
  test('0.8.7 l’article d’un contributeur ne porte ni identifiant de nos écrans, ni classe, ni attribut data-*', async ({ page }) => {
    await page.goto('about:blank');
    await page.setContent('<!doctype html><html><head></head><body></body></html>');
    await page.addScriptTag({ path: 'modules/markdownutils.js' });
    // marked et DOMPurify viennent de leurs adresses réelles, comme sur le site
    await page.evaluate(() => window.MarkdownUtils.loadDeps());
    await page.waitForFunction(() => !!window.marked && !!window.DOMPurify, { timeout: 20000 });

    const r = await page.evaluate(() => {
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
      box.innerHTML = window.MarkdownUtils.renderMarkdown(md).html;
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
    const outils = fs.readFileSync('modules/security-utils.js', 'utf8');
    const html = (corps) => ({ contentType: 'text/html', body: `<!doctype html><html><body>${corps}</body></html>` });
    await contexte.route('https://carte.test/**', (route) => {
      const chemin = new URL(route.request().url()).pathname;
      if (chemin === '/modules/security-utils.js') return route.fulfill({ contentType: 'text/javascript', body: outils });
      if (chemin === '/carte') return route.fulfill(html('<script src="/modules/security-utils.js"></script>'));
      if (chemin === '/accueil') return route.fulfill(html('<iframe src="/carte"></iframe>'));
      return route.fulfill(html('page de compte'));
    });
    await contexte.route('https://hote.test/**', (route) => route.fulfill(html('<iframe src="https://carte.test/carte"></iframe>')));
  }

  const cadreDeLaCarte = async (page) => {
    await expect.poll(() => page.frames().some((f) => f.url() === 'https://carte.test/carte')).toBe(true);
    const cadre = page.frames().find((f) => f.url() === 'https://carte.test/carte');
    await cadre.waitForFunction(() => !!window.SecurityUtils);
    return cadre;
  };

  test('0.8.9 une carte intégrée dans un autre site ouvre la connexion dans un nouvel onglet', async ({ page }) => {
    await deuxSites(page);
    await page.goto('https://hote.test/');
    const cadre = await cadreDeLaCarte(page);
    const [onglet] = await Promise.all([
      page.waitForEvent('popup'),
      cadre.evaluate(() => window.SecurityUtils.openAccountPage('/login')),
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
    await page.waitForFunction(() => !!window.SecurityUtils);
    await page.evaluate(() => window.SecurityUtils.openAccountPage('/admin/'));
    await page.waitForURL('https://carte.test/admin/');

    // Cadre d'une page de notre site (vitrines de l'accueil, écran de salon)
    await page.goto('https://carte.test/accueil');
    let cadre = await cadreDeLaCarte(page);
    await cadre.evaluate(() => window.SecurityUtils.openAccountPage('/login'));
    await expect.poll(() => page.frames().map((f) => f.url())).toContain('https://carte.test/login');
    expect(page.url()).toBe('https://carte.test/accueil');

    // Cadre de Phaos : la session vient de lui, la console s'ouvre dans son cadre
    await page.goto('https://hote.test/');
    cadre = await cadreDeLaCarte(page);
    await cadre.evaluate(() => {
      window.PhaosAuth = { isHost: () => true };
      window.SecurityUtils.openAccountPage('/admin/');
    });
    await expect.poll(() => page.frames().map((f) => f.url())).toContain('https://carte.test/admin/');
    expect(page.url()).toBe('https://hote.test/');

    expect(onglets).toEqual([]);
  });

  /**
   * Deux sorties où un texte saisi par quelqu'un d'autre est relu par une
   * machine : le filtre de recherche envoyé à la base, et le fichier CSV ouvert
   * dans un tableur. Les deux règles vivent dans security-utils.js.
   */
  const outils = async (page) => {
    await deuxSites(page);
    await page.goto('https://carte.test/carte');
    await page.waitForFunction(() => !!window.SecurityUtils);
  };

  test('0.8.11 le texte d’une recherche devient un motif, jamais de la grammaire de filtre', async ({ page }) => {
    await outils(page);
    const r = await page.evaluate(() => {
      const f = (texte) => window.SecurityUtils.ilikeAny(['description', 'adresse'], texte);
      return {
        adresse: f('12, rue de la Paix'),
        hostile: f('x%",id.gt.0,adresse.ilike."'),
        parentheses: f('and(id.gt.0)'),
        soulignement: f('rue_x'),
        espaces: f('   nid de poule  '),
        vide: [f(''), f('   '), f('%'), f(',()'), f(undefined), f(null)],
      };
    });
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

  test('0.8.12 une cellule de CSV qui commence comme une formule est lue comme du texte', async ({ page }) => {
    await outils(page);
    const r = await page.evaluate(() => [
      '=HYPERLINK("https://exemple.invalid";"Cliquez")', '+33 6 12 34 56 78', '-2+3', '@SUM(A1)', '\t=1+1', '- nid de poule',
      '-1.553621', -1.553621, '+47,2', 47.218, 'rue = 3', 'dit "bonjour"', '', null, undefined,
    ].map((v) => window.SecurityUtils.csvCell(v)));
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
    const dossiers = ['modules', 'admin-src/src', 'carte-src/src'];
    const fichiers = dossiers.flatMap((d) => fs.readdirSync(d, { recursive: true })
      .filter((f) => /\.(js|vue)$/.test(String(f)))
      .map((f) => `${d}/${f}`))
      .filter((f) => f !== 'modules/security-utils.js');
    expect(fichiers.length).toBeGreaterThan(50);
    // Un fichier qui écrit un CSV passe par csvCell, lui-même ou par le module qu'il importe pour en faire les lignes
    const passeParCsvCell = (fichier, src) => src.includes('SecurityUtils.csvCell')
      || [...src.matchAll(/from '(\.{1,2}\/[^']+)'/g)].some(([, chemin]) => {
        const cible = path.join(path.dirname(fichier), chemin);
        return fs.existsSync(cible) && fs.readFileSync(cible, 'utf8').includes('SecurityUtils.csvCell');
      });
    for (const fichier of fichiers) {
      const src = fs.readFileSync(fichier, 'utf8');
      expect(src, `${fichier} bâtit un filtre ilike avec une variable`).not.toMatch(/ilike\.["%*]*\$\{/);
      if (/text\/csv/.test(src)) expect(passeParCsvCell(fichier, src), `${fichier} écrit un CSV sans csvCell`).toBe(true);
    }
    // Les deux recherches de l'administration (projets, signalements) passent par ilikeAny
    for (const domaine of ['projets', 'signalements']) {
      const src = fs.readFileSync(`admin-src/src/lib/donnees/${domaine}.js`, 'utf8');
      expect(src.match(/SecurityUtils\.ilikeAny\(/g), `${domaine}.js`).toHaveLength(1);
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

  test('0.9.1 SecurityUtils.slugify reproduit la colonne slug sur les données réelles', async ({ page }) => {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.__supabaseClient && !!window.SecurityUtils?.slugify, { timeout: 15000 });

    const r = await page.evaluate(async () => {
      const { data } = await window.__supabaseClient
        .from('contribution_uploads')
        .select('project_name, slug, category, category_slug')
        .not('slug', 'is', null)
        .limit(200);

      const ecarts = [];
      for (const row of data || []) {
        // Le trigger suffixe `-{id}` en cas de collision : on ignore ces lignes,
        // le suffixe n'est pas produit par slugify() elle-même.
        const attendu = window.SecurityUtils.slugify(row.project_name);
        if (row.slug !== attendu && !row.slug.startsWith(attendu + '-')) {
          ecarts.push({ nom: row.project_name, base: row.slug, js: attendu });
        }
        if (row.category_slug) {
          const attenduCat = window.SecurityUtils.slugify(row.category);
          if (row.category_slug !== attenduCat) {
            ecarts.push({ nom: row.category, base: row.category_slug, js: attenduCat });
          }
        }
      }
      return { total: (data || []).length, ecarts: ecarts.slice(0, 10) };
    });

    expect(r.total, 'aucune ligne à comparer').toBeGreaterThan(10);
    expect(r.ecarts, `écarts JS vs Postgres : ${JSON.stringify(r.ecarts, null, 2)}`).toHaveLength(0);
  });

  test('0.9.2 les cas qui faisaient diverger les variantes', async ({ page }) => {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !!window.SecurityUtils?.slugify, { timeout: 15000 });

    const r = await page.evaluate(() => {
      const f = window.SecurityUtils.slugify;
      return {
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
    });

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

  test('0.9.3 aucun module ne réimplémente sa propre slugification', async ({ page }) => {
    await page.goto('/ville/metropole-lyon/carte', { waitUntil: 'domcontentloaded' });

    // Une slugification locale se reconnaît à la séquence NFD + suppression des diacritiques
    const verifier = (chemin, src) => {
      expect(src, `${chemin} réimplémente une slugification`).not.toMatch(/normalize\(\s*['"]NFD['"]\s*\)/);
      expect(src, `${chemin} n'utilise pas SecurityUtils.slugify`).toMatch(/SecurityUtils\??\.slugify/);
    };
    // L'administration est servie construite : on lit ses sources (chemins du stockage, enregistrement d'un projet)
    for (const chemin of ['admin-src/src/lib/donnees/client.js', 'admin-src/src/ecrans/contributions/enregistrement.js']) {
      verifier(chemin, fs.readFileSync(chemin, 'utf8'));
    }
  });
});
