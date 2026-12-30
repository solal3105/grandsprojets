// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import { readFileSync, readdirSync } from 'node:fs';
import { resourceSeo } from '../home-src/src/lib/resource-seo.mjs';
import { projectModifiedAt, fetchProjectResponse } from '../netlify/lib/project-seo.mjs';
import { groupByVille } from '../netlify/functions/lib/projects-index.mjs';
import { renderSitemap } from '../netlify/functions/lib/sitemap.mjs';
import ficheSsr from '../netlify/edge-functions/fiche-ssr.js';
import villeHub from '../netlify/edge-functions/ville-hub.js';
import homeSeo from '../netlify/edge-functions/home-seo.js';
import carteSeo from '../netlify/edge-functions/carte-seo.js';

const contentDir = 'home-src/src/content/ressources';
const articles = readdirSync(contentDir).filter((name) => name.endsWith('.md')).map((name) => {
  const text = readFileSync(`${contentDir}/${name}`, 'utf8');
  return {
    slug: name.replace(/\.md$/, ''),
    title: text.match(/^title: (.*)$/m)?.[1] || '',
    description: text.match(/^description: (.*)$/m)?.[1] || '',
  };
});

test.describe('0.75 - Métadonnées automatiques et dates éditoriales', () => {
  test('0.75.1 - Tous les guides et les futurs textes longs respectent les limites', () => {
    for (const article of [...articles, {
      title: 'Un nouveau guide sans sous-titre '.repeat(10), description: 'Texte sans ponctuation '.repeat(30),
    }, { title: 'x'.repeat(200), description: 'y'.repeat(200) }]) {
      const meta = resourceSeo(article);
      expect(meta.title.length).toBeGreaterThan(0);
      expect(meta.title.length).toBeLessThanOrEqual(60);
      expect(meta.description.length).toBeLessThanOrEqual(160);
      expect(meta.title.split('|').length).toBeLessThanOrEqual(2);
    }
    expect(resourceSeo({ title: 'QGIS en mairie : un sous-titre beaucoup trop long pour tenir dans le résultat', description: 'Une phrase entière. ' + 'Suite '.repeat(50) }))
      .toEqual({ title: 'QGIS en mairie | Open Projets', description: 'Une phrase entière.' });
  });

  test('0.75.2 - Une modification ancienne remonte la date du hub sans changer la publication', () => {
    const old = { ville: 'essai-paris', created_at: '2025-01-01', content_updated_at: '2026-09-16T08:30:00Z' };
    const recent = { ville: 'essai-paris', created_at: '2026-09-01' };
    expect(projectModifiedAt(old)).toBe('2026-09-16T08:30:00.000Z');
    expect(groupByVille([recent, old]).get('essai-paris')).toEqual({ count: 2, lastmod: '2026-09-16' });
    expect(projectModifiedAt({ created_at: '2026-09-01', content_updated_at: 'invalide' })).toBe('2026-09-01T00:00:00.000Z');
    expect(projectModifiedAt({ created_at: null })).toBeNull();
  });

  test('0.75.3 - Avant migration, seul le champ de date absent déclenche le repli', async () => {
    const original = globalThis.fetch;
    const calls = [];
    try {
      globalThis.fetch = async (input) => {
        const url = new URL(String(input));
        calls.push(url);
        return calls.length === 1
          ? Response.json({ code: '42703', message: 'column contribution_uploads.content_updated_at does not exist' }, { status: 400 })
          : Response.json([{ created_at: '2025-01-01' }]);
      };
      const url = 'https://example.test/rest/v1/contribution_uploads?select=created_at,content_updated_at&offset=1000';
      expect((await fetchProjectResponse(url, {})).status).toBe(200);
      expect(calls[1].searchParams.get('select')).toBe('created_at');
      expect(calls[1].searchParams.get('offset')).toBe('1000');
      let retries = 0;
      globalThis.fetch = async () => { retries++; return new Response('Accès interdit', { status: 403 }); };
      expect((await fetchProjectResponse(url, {})).status).toBe(403);
      expect(retries).toBe(1);
    } finally { globalThis.fetch = original; }
  });

  test('0.75.4 - Sitemap et JSON-LD reprennent la modification, les essais restent indexables', async () => {
    const original = globalThis.fetch;
    const project = {
      project_name: 'Un projet', category: 'urbanisme', category_slug: 'urbanisme', slug: 'un-projet',
      ville: 'essai-paris', description: 'Un projet recensé à Paris.', created_at: '2025-01-01T00:00:00Z',
      content_updated_at: '2026-09-16T08:30:00Z', cover_url: 'https://example.test/image.jpg?a=1&b=2',
    };
    try {
      globalThis.fetch = async (input) => {
        const url = new URL(String(input));
        if (url.pathname.endsWith('/contribution_uploads')) return Response.json([project]);
        if (url.pathname.endsWith('/city_branding')) return Response.json(url.searchParams.has('indexable')
          ? [] : [{ brand_name: 'Paris', indexable: true, logo_url: 'https://example.test/paris.png' }]);
        return Response.json([]);
      };
      const xml = await (await renderSitemap('fiches')).text();
      expect(xml).toContain('/fiche/essai-paris/urbanisme/un-projet');
      expect(xml).toContain('<lastmod>2026-09-16</lastmod>');
      expect(xml).toContain('image.jpg?a=1&amp;b=2');
      expect(xml).not.toContain('<image:title>');
      const shell = readFileSync('carte-src/fiche.html', 'utf8');
      const response = await ficheSsr(new Request('https://openprojets.com/fiche/essai-paris/urbanisme/un-projet'), {
        next: async () => new Response(shell, { headers: { 'Content-Type': 'text/html' } }),
      });
      const html = await response.text();
      const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
        .map((m) => JSON.parse(m[1])).find((item) => item['@type'] === 'Article');
      expect(ld.datePublished).toBe('2025-01-01T00:00:00.000Z');
      expect(ld.dateModified).toBe('2026-09-16T08:30:00.000Z');
      expect(ld.publisher.name).toBe('Open Projets');
      expect(ld.publisher.logo.url).not.toContain('paris.png');
      expect(response.headers.get('X-Robots-Tag')).toMatch(/^index/);
      expect(html).toContain('sans participation de la commune');
    } finally { globalThis.fetch = original; }
  });

  test('0.75.19 - Le titre de recherche remplace celui de Google, jamais le nom ni l’adresse', async () => {
    const original = globalThis.fetch;
    const shell = readFileSync('carte-src/fiche.html', 'utf8');
    const lire = async (searchTitle) => {
      const project = {
        project_name: 'Rénovation de Place d’Arc', search_title: searchTitle, category: 'urbanisme',
        category_slug: 'urbanisme', slug: 'renovation-de-place-d-arc', ville: 'essai-orleans',
        description: 'Une place rénovée.', created_at: '2026-01-01T00:00:00Z',
      };
      globalThis.fetch = async (input) => {
        const url = new URL(String(input));
        // La base ne rend que les colonnes demandées
        if (url.pathname.endsWith('/contribution_uploads')) {
          const colonnes = url.searchParams.get('select').split(',');
          return Response.json([Object.fromEntries(Object.entries(project).filter(([c]) => colonnes.includes(c)))]);
        }
        if (url.pathname.endsWith('/city_branding')) return Response.json([{ brand_name: 'Orléans', indexable: true }]);
        return Response.json([]);
      };
      const adresse = 'https://openprojets.com/fiche/essai-orleans/urbanisme/renovation-de-place-d-arc';
      const html = await (await ficheSsr(new Request(adresse), {
        next: async () => new Response(shell, { headers: { 'Content-Type': 'text/html' } }),
      })).text();
      return {
        titre: html.match(/<title>([^<]*)<\/title>/)?.[1],
        h1: html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].trim(),
        canonique: html.match(/<link rel="canonical" href="([^"]*)"/)?.[1],
      };
    };
    try {
      const sans = await lire(null);
      const avec = await lire('Place d’Arc à Orléans : travaux & coût');
      expect(sans.titre).toBe('Rénovation de Place d’Arc | Orléans');
      expect(avec.titre).toBe('Place d’Arc à Orléans : travaux &amp; coût');
      expect(avec.h1).toContain('Rénovation de Place d’Arc');
      expect(avec.h1).toBe(sans.h1);
      expect(avec.canonique).toContain('/fiche/essai-orleans/urbanisme/renovation-de-place-d-arc');
      expect(avec.canonique).toBe(sans.canonique);
    } finally { globalThis.fetch = original; }
  });

  test('0.75.5 - Un manifest indisponible ne fait pas disparaître les guides du sitemap', async () => {
    const original = globalThis.fetch;
    try {
      globalThis.fetch = async () => new Response('Indisponible', { status: 503 });
      expect((await renderSitemap('pages')).status).toBe(500);
    } finally { globalThis.fetch = original; }
  });

  test('0.75.6 - Tous les guides servis ont les mêmes métadonnées que le prérendu', async ({ request, page }) => {
    for (const article of articles) {
      const response = await request.get(`/ressources/${article.slug}`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      // Le DOM décode les entités comme le navigateur, sans dépendre de leur graphie.
      await page.setContent(html.replace(/<script\b[\s\S]*?<\/script>/gi, ''));
      const meta = resourceSeo(article);
      await expect(page).toHaveTitle(meta.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', meta.description);
      await expect(page.locator('h1')).toHaveText(article.title);
      const prerendered = readFileSync(`home/ressources/${article.slug}.html`, 'utf8');
      expect(prerendered.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(html.match(/<title>([^<]*)<\/title>/)?.[1]);
    }
  });

  test('0.75.7 - En navigation client, les métadonnées suivent le guide sans raccourcir le H1', async ({ page }) => {
    const article = articles.find((a) => a.slug === 'carte-plan-de-mandat-2026-2032');
    await page.goto('/ressources');
    await page.locator(`a[href="/ressources/${article.slug}"]`).first().click();
    await expect(page).toHaveTitle(resourceSeo(article).title);
    await expect(page.locator('h1')).toHaveText(article.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', resourceSeo(article).description);
  });

  test('0.75.8 - Les hubs d’essai décrivent un recensement, avec indexation conservée', async ({ request }) => {
    const response = await request.get('/ville/essai-paris');
    const html = await response.text();
    expect(response.headers()['x-robots-tag']).toMatch(/^index/);
    expect(html).toContain('Paris : ');
    expect(html).toContain('projets recensés sur le territoire');
    expect(html).not.toContain('Paris publie');
    expect(html).toContain('sans participation de la commune');
  });

  test('0.75.9 - La provenance d’une fiche reste visible après le rendu client', async ({ page, request }) => {
    const path = '/fiche/essai-paris/patrimoine/fouille-dans-la-cour-de-la-conciergerie';
    const html = await (await request.get(path)).text();
    const article = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1])).find((item) => item['@type'] === 'Article');
    expect(article.publisher.name).toBe('Open Projets');
    expect(article.about.name).toBe('Paris');
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main h1')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('[data-provenance]')).toContainText('publiée par Open Projets');
    // L'espace de démonstration est publié par Open Projets, lui aussi
    await page.goto('/fiche/metropole-lyon/urbanisme/parc-aux-herissons', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main h1')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('[data-provenance]')).toHaveText('Cette fiche est publiée par Open Projets à partir de sources publiques, sur son espace de démonstration.');
  });

  /** Rejoue une edge function sur sa coquille, la base répondant `rows(table, url)`. */
  async function servir(edge, shell, chemin, rows, entetes = { 'Content-Type': 'text/html' }) {
    const original = globalThis.fetch;
    globalThis.fetch = async (input) => {
      const url = new URL(String(input));
      // Une table peut répondre en erreur : la réponse est alors rendue telle quelle
      const lignes = rows(url.pathname.split('/').pop(), url);
      return lignes instanceof Response ? lignes : Response.json(lignes);
    };
    try {
      const response = await edge(new Request(`https://openprojets.com${chemin}`), {
        next: async () => new Response(readFileSync(shell, 'utf8'), { headers: entetes }),
      });
      return { response, html: await response.text() };
    } finally { globalThis.fetch = original; }
  }
  const ldDe = (html, type) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1])).find((item) => item['@type'] === type);

  test('0.75.10 - Une fiche de l’espace de démonstration est publiée par Open Projets, jamais par la collectivité dont il porte le nom', async () => {
    const projet = {
      project_name: 'T6 nord', category: 'mobilite', category_slug: 'mobilite', slug: 't6-nord',
      ville: 'metropole-lyon', description: 'Un tramway.', created_at: '2025-01-01T00:00:00Z',
    };
    const { html } = await servir(ficheSsr, 'carte-src/fiche.html', '/fiche/metropole-lyon/mobilite/t6-nord', (table) => (
      table === 'contribution_uploads' ? [projet]
        : table === 'city_branding' ? [{ brand_name: 'Métropole de Lyon', indexable: true, logo_url: 'https://example.test/lyon.png' }]
          : []));
    const ld = ldDe(html, 'Article');
    expect(ld.publisher.name).toBe('Open Projets');
    expect(ld.publisher.logo.url).not.toContain('lyon.png');
    expect(html).toContain('<meta property="og:site_name" content="Open Projets">');
    expect(html).toContain('Cette fiche est publiée par Open Projets à partir de sources publiques, sur son espace de démonstration.');
    // Le nom ouvre la phrase : jamais « de Métropole de Lyon »
    expect(html).toContain('Métropole de Lyon : tous les projets');
    expect(html).not.toContain('de Métropole de Lyon');
  });

  test('0.75.11 - La page des projets de l’espace de démonstration dit qui les publie, son nom en tête de phrase', async () => {
    const { html } = await servir(villeHub, 'carte-src/ville.html', '/ville/metropole-lyon', (table) => (
      table === 'contribution_uploads'
        ? [{ project_name: 'T6 nord', category: 'mobilite', category_slug: 'mobilite', slug: 't6-nord', ville: 'metropole-lyon' }]
        : table === 'city_branding' ? [{ brand_name: 'Métropole de Lyon', indexable: true }] : []));
    expect(html).toContain('Ces projets sont recensés par Open Projets à partir de sources publiques, sur son espace de démonstration.');
    expect(html).toContain('content="Métropole de Lyon : 1 projet recensé sur le territoire');
    expect(ldDe(html, 'CollectionPage').name).toBe('Métropole de Lyon : les projets urbains');
    expect(html).not.toContain('de Métropole de Lyon');
  });

  test('0.75.18 - RÉGRESSION : la page d’une ville sert aux moteurs chaque projet avec son titre et son résumé, et ses modules', async () => {
    const projet = (nom, reste) => ({ project_name: nom, category: 'Mobilité', category_slug: 'mobilite', slug: 'x', ville: 'essai-bourges', ...reste });
    const { html } = await servir(villeHub, 'carte-src/ville.html', '/ville/essai-bourges', (table) => ({
      contribution_uploads: [
        projet('Rocade nord-ouest', { meta: 'Le troisième tronçon de la rocade.', description: 'Un texte plus long.' }),
        projet('Hôtel-Dieu', { description: 'La restauration de l’Hôtel-Dieu <b>avance</b>.' }),
        projet('Collège Jean Renoir'),
      ],
      city_branding: [{ brand_name: 'Bourges', indexable: true }],
      city_modules: [
        { module_key: 'carte', label: 'Carte' },
        { module_key: 'travaux', label: 'Travaux' },
        { module_key: 'diagnostic', label: 'Diagnostic terrain' },
      ],
    })[table] || []);
    const robots = html.match(/<div id="vh-ssr">([\s\S]*?)\n<\/div>/)?.[1] || '';
    expect(robots).toContain('<h1>Bourges : les projets urbains</h1>');
    expect([...robots.matchAll(/<h2><a href="\/fiche\/essai-bourges\/mobilite\/x">([^<]+)<\/a><\/h2>/g)].map((m) => m[1]))
      .toEqual(['Rocade nord-ouest', 'Hôtel-Dieu', 'Collège Jean Renoir']);
    // Le résumé d'abord, comme la liste de l'application, sinon la description, toujours échappés
    expect(robots).toContain('<p>Le troisième tronçon de la rocade.</p>');
    expect(robots).not.toContain('Un texte plus long.');
    expect(robots).toContain('&lt;b&gt;avance&lt;/b&gt;');
    expect(robots).not.toContain('<b>');
    expect(robots).toContain('<a href="/ville/essai-bourges/travaux">Travaux</a>');
    expect(robots).not.toContain('Diagnostic terrain');
  });

  test('0.75.13 - Le lien d’un projet nomme le site où il mène, sans le dire officiel', async () => {
    const projet = {
      project_name: 'Voie Lyonnaise 12', category: 'velo', category_slug: 'velo', slug: 'voie-lyonnaise-12',
      ville: 'essai-lyon', description: 'Une piste cyclable.', created_at: '2025-01-01T00:00:00Z',
      official_url: 'https://www.cyclopolis.fr/voie-lyonnaise-12',
    };
    const { html } = await servir(ficheSsr, 'carte-src/fiche.html', '/fiche/essai-lyon/velo/voie-lyonnaise-12', (table) => (
      table === 'contribution_uploads' ? [projet] : table === 'city_branding' ? [{ brand_name: 'Lyon', indexable: true }] : []));
    expect(html).toContain('rel="noopener noreferrer">En savoir plus sur cyclopolis.fr</a>');
    expect(html).not.toContain('Site officiel');
  });

  test('0.75.12 - L’index des villes dit lesquelles sont des cartes d’essai et laquelle est l’espace de démonstration', async () => {
    const { html } = await servir(villeHub, 'carte-src/ville.html', '/ville/', (table) => ({
      contribution_uploads: [{ ville: 'essai-cremieu' }, { ville: 'metropole-lyon' }, { ville: 'lumieres' }],
      city_branding: [
        { ville: 'essai-cremieu', brand_name: 'Crémieu', insee: '38138' },
        { ville: 'metropole-lyon', brand_name: 'Métropole de Lyon', insee: '69123' },
        { ville: 'lumieres', brand_name: 'Lumières', insee: '69123' },
      ],
      fr_departements: [
        { code: '38', nom: 'Isère', region_code: '84', region_nom: 'Auvergne-Rhône-Alpes' },
        { code: '69', nom: 'Rhône', region_code: '84', region_nom: 'Auvergne-Rhône-Alpes' },
      ],
    })[table] || []);
    const robots = html.match(/<div id="vh-ssr">([\s\S]*?)\n<\/div>/)?.[1] || '';
    expect(robots).toContain('Une carte d&#x27;essai est construite par Open Projets à partir de sources publiques, sans participation de la commune.');
    expect(robots).toMatch(/>Crémieu<\/a>, Isère \(1 projet\), carte d&#x27;essai<\/li>/);
    expect(robots).toMatch(/>Métropole de Lyon<\/a>, Rhône \(1 projet\), espace de démonstration<\/li>/);
    expect(robots).toMatch(/>Lumières<\/a>, Rhône \(1 projet\)<\/li>/);
    expect(robots).not.toContain('des collectivités, ville par ville');
  });

  test('0.75.14 - RÉGRESSION : une fiche et une page du site n’envoient qu’un type et qu’une règle de cache', async () => {
    // La coquille arrive comme Netlify la sert, avec ses propres en-têtes
    const coquille = { 'Content-Type': 'text/html; charset=UTF-8', 'Cache-Control': 'public,max-age=0,must-revalidate' };
    const projet = { project_name: 'T6 nord', category: 'mobilite', category_slug: 'mobilite', slug: 't6-nord', ville: 'metropole-lyon', created_at: '2025-01-01T00:00:00Z' };
    const { response: fiche } = await servir(ficheSsr, 'carte-src/fiche.html', '/fiche/metropole-lyon/mobilite/t6-nord',
      (table) => (table === 'contribution_uploads' ? [projet] : []), coquille);
    const accueil = await homeSeo(new Request('https://openprojets.com/'), {
      next: async () => new Response('<html><head><title>Open Projets</title></head><body></body></html>', { headers: coquille }),
    });
    expect(fiche.headers.get('content-type')).toBe('text/html; charset=utf-8');
    expect(fiche.headers.get('cache-control')).toBe('public, s-maxage=300, max-age=60, stale-while-revalidate=600');
    expect(accueil.headers.get('content-type')).toBe('text/html; charset=utf-8');
    expect(accueil.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
  });

  test('0.75.15 - RÉGRESSION : une page inconnue répond 404 quand la base l’a dit, jamais quand elle n’a pas répondu', async () => {
    const pages = [
      [ficheSsr, 'carte-src/fiche.html', '/fiche/metropole-lyon/mobilite/projet-inconnu'],
      [villeHub, 'carte-src/ville.html', '/ville/inconnue-xyz'],
      [carteSeo, 'carte-src/index.html', '/ville/inconnue-xyz/carte'],
    ];
    for (const [edge, shell, chemin] of pages) {
      const inconnue = await servir(edge, shell, chemin, () => []);
      expect(inconnue.response.status, chemin).toBe(404);
      expect(inconnue.response.headers.get('x-robots-tag'), chemin).toBe('noindex');
      expect(inconnue.html, chemin).toContain('<meta name="robots" content="noindex">');
      expect(inconnue.html, chemin).not.toContain('rel="canonical"');

      // La base en erreur : la coquille, hors index, que l'application relira elle-même
      const muette = await servir(edge, shell, chemin, () => new Response('{}', { status: 503 }));
      expect(muette.response.status, chemin).toBe(200);
      expect(muette.html, chemin).toMatch(/<meta name="robots" content="noindex/);
      expect(muette.html, chemin).not.toContain('n’existe pas');
      expect(muette.html, chemin).not.toContain('n’est pas en ligne');
    }
  });

  test('0.75.16 - RÉGRESSION : la carte d’un espace dit ce qu’elle montre, sans promettre des travaux, et ses aperçus de partage disent vrai', async () => {
    const espace = (modules) => (table) => (
      table === 'city_branding' ? [{ ville: 'divonne', brand_name: 'Divonne-les-Bains', indexable: true }]
        : table === 'city_modules' ? modules.map((module_key) => ({ module_key, enabled: true }))
          : []);
    const metas = (html) => ({
      titre: html.match(/<title>([^<]*)<\/title>/)[1],
      description: html.match(/<meta\s+name="description"\s+content="([^"]*)"/)[1],
      partage: [...html.matchAll(/<meta\s+(?:property|name)="(?:og|twitter):(?:title|description|image:alt)"\s+content="([^"]*)"/g)].map((m) => m[1]),
      nom: [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
        .flatMap((m) => JSON.parse(m[1])['@graph'] || []).find((n) => n['@type'] === 'WebApplication')?.name,
    });
    // L'apostrophe droite, telle quelle ou échappée par la fonction
    const droite = /'|&#0*39;|&#x0*27;|&apos;/i;

    const sans = metas((await servir(carteSeo, 'carte-src/index.html', '/ville/divonne/carte', espace(['carte']))).html);
    expect(sans.titre).toBe('Divonne-les-Bains : la carte des projets | Open Projets');
    expect(sans.nom).toBe('Carte des projets, Divonne-les-Bains');
    for (const texte of [sans.titre, sans.description, ...sans.partage]) expect(texte).not.toMatch(/travaux|chantiers/i);

    // Les chantiers ont leur page, quand l'espace a le module Travaux
    const travaux = metas((await servir(carteSeo, 'carte-src/index.html', '/ville/divonne/travaux', espace(['carte', 'travaux']))).html);
    expect(travaux.titre).toContain('les travaux en cours');

    // Apostrophe courbe dans tout ce que montre un aperçu de partage
    const signalement = metas((await servir(carteSeo, 'carte-src/index.html', '/ville/divonne/participer', espace(['carte', 'participer']))).html);
    for (const texte of [sans.description, signalement.description, ...sans.partage, ...signalement.partage]) expect(texte).not.toMatch(droite);
    expect(signalement.description).toContain('l’espace public');

    // Les dimensions déclarées de l'image de partage sont les siennes
    const { html } = await servir(carteSeo, 'carte-src/index.html', '/ville/divonne/carte', espace(['carte']));
    const image = readFileSync(`.${new URL(html.match(/<meta property="og:image" content="([^"]+)"/)[1]).pathname}`);
    const declare = (cote) => Number(html.match(new RegExp(`<meta property="og:image:${cote}" content="(\\d+)"`))[1]);
    expect([declare('width'), declare('height')]).toEqual([image.readUInt32BE(16), image.readUInt32BE(20)]);
  });

  test('0.75.17 - RÉGRESSION : l’ancienne adresse d’un projet renommé mène à sa fiche, sans rester en mémoire du navigateur', async () => {
    const original = globalThis.fetch;
    const ouvrir = async (chemin, tables) => {
      const demandes = {};
      globalThis.fetch = async (input) => {
        const url = new URL(String(input));
        const table = url.pathname.split('/').pop();
        demandes[table] = url.searchParams;
        return table in tables ? Response.json(tables[table]) : new Response('Table absente', { status: 404 });
      };
      const reponse = await ficheSsr(new Request(`https://openprojets.com${chemin}`), {
        next: async () => new Response(readFileSync('carte-src/fiche.html', 'utf8'), { headers: { 'Content-Type': 'text/html' } }),
      });
      return { statut: reponse.status, vers: reponse.headers.get('Location'), memoire: reponse.headers.get('Cache-Control'), demandes };
    };
    const renomme = [{ projet: { ville: 'divonne', category_slug: 'mobilites', slug: 'ligne-t9' } }];
    const retiree = [{ cible: '/ville/divonne' }];
    try {
      // Renommé : l'adresse du moment, et les marqueurs du lien partagé avec
      const suivi = await ouvrir('/fiche/divonne/mobilites/tramway-t9?utm_source=affiche', {
        contribution_uploads: [], fiche_anciennes_adresses: renomme, fiche_redirections: [],
      });
      expect(suivi).toMatchObject({ statut: 301, vers: '/fiche/divonne/mobilites/ligne-t9?utm_source=affiche' });
      expect(suivi.memoire).toContain('max-age=0');
      const demande = suivi.demandes.fiche_anciennes_adresses;
      expect([demande.get('ville'), demande.get('category_slug'), demande.get('slug')]).toEqual(['eq.divonne', 'eq.mobilites', 'eq.tramway-t9']);
      expect(demande.get('projet.approved')).toBe('eq.true');

      // Un projet en ligne passe avant la page posée à la main, qui sert toujours sans lui
      expect(await ouvrir('/fiche/divonne/mobilites/tramway-t9', {
        contribution_uploads: [], fiche_anciennes_adresses: renomme, fiche_redirections: retiree,
      })).toMatchObject({ statut: 301, vers: '/fiche/divonne/mobilites/ligne-t9' });
      expect(await ouvrir('/fiche/divonne/mobilites/tramway-t9', {
        contribution_uploads: [], fiche_anciennes_adresses: [], fiche_redirections: retiree,
      })).toMatchObject({ statut: 301, vers: '/ville/divonne' });

      // Adresse jamais portée : 404. La base n'a pas répondu : la page, jamais un 404 à tort
      expect((await ouvrir('/fiche/divonne/mobilites/inconnu', {
        contribution_uploads: [], fiche_anciennes_adresses: [], fiche_redirections: [],
      })).statut).toBe(404);
      expect((await ouvrir('/fiche/divonne/mobilites/inconnu', { contribution_uploads: [], fiche_redirections: [] })).statut).toBe(200);
    } finally { globalThis.fetch = original; }
  });
});
