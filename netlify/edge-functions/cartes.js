/* ============================================================================
   EDGE FUNCTION - L'écran des communes du stand : /cartes/?kiosk=1

   La page est celle de carte-src (cartes.html, réécrite par _redirects) : elle
   ne sert que le stand (et l'écran du salon, /video). Cette fonction y
   embarque le catalogue complet (#cartes-catalogue), que l'écran rejoue sans
   relire la base (netlify/lib/catalogue-cartes.mjs). La page est hors des
   moteurs : la liste publique des communes est /ville/, où mène toute autre
   adresse /cartes (la page du site qui doublait /ville/ a été retirée le
   06/12/2026).

   Sans catalogue (base injoignable), la coquille est servie telle quelle et
   sans cache : l'écran se remplit alors lui-même côté client.

   Toujours passer une FONCTION à html.replace() quand le remplacement
   contient du contenu venant de la base : une chaîne y ferait interpréter
   les séquences $ ($&, $`, $') comme motifs de remplacement JavaScript.
   ============================================================================ */

import { chargerCatalogue } from '../lib/catalogue-cartes.mjs';

const HORS_INDEX = 'noindex, nofollow';

/** Headers de la coquille privés de leurs validateurs : on sert un corps
    réécrit, son ETag ne doit pas fuiter (sinon un 304 rendrait une page vide) */
function safeShellHeaders(response) {
  const h = Object.fromEntries(response.headers.entries());
  for (const cle of ['etag', 'last-modified', 'age', 'cache-control', 'content-type', 'content-length']) delete h[cle];
  return h;
}

const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

export default async (request, context) => {
  const url = new URL(request.url);
  // Sans kiosk=1, c'est l'ancienne page du site : la liste des communes est /ville/
  if (url.searchParams.get('kiosk') !== '1') return Response.redirect(`${url.origin}/ville/`, 301);
  // Une seule adresse pour le stand : /cartes mène à /cartes/, sa requête avec elle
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
      headers: { ...safeShellHeaders(response), 'X-Robots-Tag': HORS_INDEX },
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
        'X-Robots-Tag': HORS_INDEX,
      },
    });
  }

  return new Response(html.replace('<!-- cartes:catalogue -->', () => json(catalogue)), {
    status: 200,
    headers: {
      ...safeShellHeaders(response),
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, max-age=60, stale-while-revalidate=600',
      'X-Robots-Tag': HORS_INDEX,
    },
  });
};

export const config = {
  path: ['/cartes', '/cartes/'],
  // Honore le Cache-Control retourné : sans cela, chaque visite relirait
  // toute la base. La requête fait partie de la clé du cache : la redirection
  // sans kiosk=1 et l'écran du stand ne se confondent pas.
  cache: 'manual',
};
