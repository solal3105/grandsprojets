/* ============================================================================
   EDGE FUNCTION - Les cartes des communes : /cartes/

   La page est celle de carte-src (cartes.html, réécrite par _redirects). Pour
   les robots et les partages, cette fonction y pose ce que l'application ne
   peut pas écrire à temps : le titre et la description avec les vrais
   comptes, l'image de partage, le JSON-LD (une collection dont chaque commune
   est un élément), et le contenu lisible sans JavaScript (#cartes-ssr : le
   titre, la promesse, toutes les communes avec un lien vers leur page). Elle
   y embarque aussi le catalogue complet (#cartes-catalogue), que la page et
   l'écran du stand rejouent sans relire la base : ce que Google lit et ce que
   la tablette montre sont le même objet (netlify/lib/catalogue-cartes.mjs).

   Sans catalogue (base injoignable), la coquille est servie telle quelle et
   sans cache : la page se remplit alors elle-même côté client.

   Toujours passer une FONCTION à html.replace() quand le remplacement
   contient du contenu venant de la base : une chaîne y ferait interpréter
   les séquences $ ($&, $`, $') comme motifs de remplacement JavaScript.
   ============================================================================ */

import { chargerCatalogue, urlCarte, vitrineDe } from '../lib/catalogue-cartes.mjs';
import { BASE_ORIGIN, escAttr, escHtml, frNumber, summarize } from './_lib/seo.js';

const CANONICAL = `${BASE_ORIGIN}/cartes/`;
const TITRE = (n) => `Les cartes des projets de ${frNumber(n)} communes`;

/** Headers de la coquille privés de leurs validateurs : on sert un corps
    réécrit, son ETag ne doit pas fuiter (sinon un 304 rendrait une page vide) */
function safeShellHeaders(response) {
  const h = Object.fromEntries(response.headers.entries());
  for (const cle of ['etag', 'last-modified', 'age', 'cache-control', 'content-type', 'content-length']) delete h[cle];
  return h;
}

const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

/** JSON-LD : la page est une collection dont chaque commune est un élément */
function renderJsonLd(villes, description) {
  const collection = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITRE(villes.length),
    description,
    url: CANONICAL,
    inLanguage: 'fr',
    isPartOf: { '@type': 'WebSite', name: 'Open Projets', url: BASE_ORIGIN },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: villes.length,
      itemListElement: villes.map((v, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: v.nom,
        url: `${BASE_ORIGIN}/ville/${encodeURIComponent(v.slug)}`,
      })),
    },
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Open Projets', item: BASE_ORIGIN },
      { '@type': 'ListItem', position: 2, name: 'Les cartes des communes', item: CANONICAL },
    ],
  };
  return `<script type="application/ld+json">${json(collection)}</script>\n<script type="application/ld+json">${json(breadcrumb)}</script>`;
}

/** Ce que lit un robot ou un navigateur sans JavaScript : la promesse et toutes les communes */
function renderRobots({ villes, lyon, totaux }) {
  const commune = (v) => `<li><a href="/ville/${encodeURIComponent(v.slug)}">${escHtml(v.nom)}</a>${v.departement ? ` (${escHtml(v.departement)})` : ''}, ${frNumber(v.total)} ${v.total > 1 ? 'projets' : 'projet'}</li>`;
  return `<h1>Voyez la carte des projets de votre commune</h1>
<p>${frNumber(totaux.communes)} communes ont déjà leur carte des projets, avec ${frNumber(totaux.projets)} projets situés, construite à partir de leur site, de la presse locale et des avis de marchés publics. <a href="/demo/">Construire la carte de votre commune</a>.</p>
<h2>Les communes qui ont déjà leur carte</h2>
<ul>${villes.map(commune).join('')}</ul>
${lyon ? `<h2>Une carte alimentée pour de vrai</h2>\n<p><a href="${urlCarte(lyon.slug)}">La carte de la Métropole de Lyon</a>, ${frNumber(lyon.total)} projets renseignés avec leurs tracés et leurs documents.</p>` : ''}`;
}

function injecter(html, catalogue) {
  const { villes, totaux } = catalogue;
  const exemples = vitrineDe(catalogue).slice(0, 4).map((v) => v.nom).join(', ');
  const titre = TITRE(totaux.communes);
  const title = `${titre} | Open Projets`;
  const description = summarize(
    `${exemples} : ${frNumber(totaux.communes)} communes ont déjà leur carte des projets, construite depuis leur site et la presse locale. Tapez le nom de la vôtre.`,
    160,
  );
  const image = vitrineDe(catalogue)[0]?.fiches.find((f) => f.image)?.image || '';

  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escHtml(title)}</title>`);
  html = html.replace(/(<meta\s+name="description"\s+content=")[^"]*"/, (_, p1) => `${p1}${escAttr(description)}"`);
  html = html.replace(/(<meta\s+property="og:title"\s+content=")[^"]*"/, (_, p1) => `${p1}${escAttr(titre)}"`);
  html = html.replace(/(<meta\s+property="og:description"\s+content=")[^"]*"/, (_, p1) => `${p1}${escAttr(description)}"`);
  if (image) html = html.replace(/(<meta\s+property="og:image"\s+content=")[^"]*"/, (_, p1) => `${p1}${escAttr(image)}"`);
  html = html.replace('<!-- cartes:jsonld -->', () => renderJsonLd(villes, description));
  html = html.replace('<!-- cartes:ssr -->', () => renderRobots(catalogue));
  html = html.replace('<!-- cartes:catalogue -->', () => json(catalogue));
  return html;
}

export default async (request, context) => {
  // Une seule adresse : /cartes mène à /cartes/, sa requête avec elle
  const url = new URL(request.url);
  if (url.pathname === '/cartes') return Response.redirect(`${url.origin}/cartes/${url.search}`, 301);

  // La coquille part tout de suite : elle ne dépend d'aucune donnée
  const responsePromise = context.next();

  let catalogue = null;
  try {
    catalogue = await chargerCatalogue();
  } catch (e) {
    console.error('[cartes] catalogue indisponible :', e?.message || e);
  }

  const response = await responsePromise;
  let html = '';
  try {
    html = await response.text();
  } catch {
    html = '';
  }

  // Origine sans corps (304, vide) : servir tel quel plutôt qu'une page blanche
  if (!html) {
    return new Response(response.body, {
      status: response.status === 304 ? 200 : response.status,
      headers: safeShellHeaders(response),
    });
  }

  if (!catalogue || !catalogue.villes.length) {
    return new Response(html, {
      status: 200,
      headers: {
        ...safeShellHeaders(response),
        'Content-Type': 'text/html; charset=utf-8',
        // Jamais de cache sur une page vide : le prochain passage retentera
        'Cache-Control': 'no-store',
      },
    });
  }

  return new Response(injecter(html, catalogue), {
    status: 200,
    headers: {
      ...safeShellHeaders(response),
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, max-age=60, stale-while-revalidate=600',
      'X-Robots-Tag': 'index, follow, max-image-preview:large, max-snippet:-1',
    },
  });
};

export const config = {
  path: ['/cartes', '/cartes/'],
  // Honore le Cache-Control retourné : sans cela, chaque visite relirait
  // toute la base et referait le rendu
  cache: 'manual',
};
