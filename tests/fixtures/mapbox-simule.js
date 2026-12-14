/* Mapbox simulé : aucun essai ne parle à Mapbox. Le jeton du compte n'accepte
 * que nos adresses, et chaque carte ouverte serait décomptée sur la facture.
 *
 * Le style rendu a la forme d'un plan Mapbox (une configuration, les trois
 * étages bottom, middle et top) sans aucune tuile : les cartes s'ouvrent, nos
 * couches s'y posent à leur place, la configuration se règle (thème, relief),
 * et rien ne se dessine que nos couches. Les polices rendent un fichier vide,
 * le décompte des visites ne répond rien, une source de Mapbox (relief,
 * trafic) se décrit sans tuile.
 *
 * Les services de trajet (isochrones, matrices, itinéraires) répondent de
 * façon déterministe : une zone atteinte en N minutes est un carré qui grandit
 * avec N, un temps de trajet suit la distance à vol d'oiseau, un itinéraire
 * est la ligne droite en dix tronçons, libre la nuit et ralenti en son milieu
 * à l'heure de pointe (fluide, ralenti, dense puis bouché) : `calculSimule`,
 * que les essais sans navigateur reprennent aussi.
 *
 * Un essai de page à carte importe `test` et `expect` d'ici plutôt que de
 * @playwright/test : chaque contexte de navigateur reçoit la simulation. Une
 * page ouverte autrement (browser.newContext) appelle simulerMapbox. */
import { test as base, expect } from '@playwright/test';

const reglage = (defaut) => ({ default: defaut });

export const PLAN_SIMULE = {
  version: 8,
  name: 'Plan simulé',
  // Un style qui a un schéma est un plan : Mapbox le pose comme import « basemap »
  schema: {
    theme: reglage('default'),
    lightPreset: reglage('day'),
    showPlaceLabels: reglage(true),
    showRoadLabels: reglage(true),
    showPointOfInterestLabels: reglage(true),
    showTransitLabels: reglage(true),
    show3dObjects: reglage(true),
    showRoadsAndTransit: reglage(true),
  },
  sources: {},
  layers: [
    { id: 'terre', type: 'background', paint: { 'background-color': '#eceff1' } },
    { id: 'bottom', type: 'slot' },
    { id: 'middle', type: 'slot' },
    { id: 'top', type: 'slot' },
  ],
};

// Vitesses de nuit en mètres par seconde, et part de la vitesse gardée par chaque tronçon à l'heure de pointe.
const VITESSES = { walking: 1.25, cycling: 4.2, driving: 11, 'driving-traffic': 11 };
export const POINTE = [1, 0.9, 0.55, 0.35, 0.15, 0.15, 0.35, 0.55, 0.9, 1];
const distance = ([x1, y1], [x2, y2]) => {
  const k = Math.PI / 180;
  return 6371000 * Math.hypot((x2 - x1) * k * Math.cos(((y1 + y2) / 2) * k), (y2 - y1) * k);
};
const carre = ([x, y], d) => ({ type: 'Polygon', coordinates: [[[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d], [x - d, y - d]]] });

/** La réponse d'un service de trajet de Mapbox (chemin et paramètres de la requête), ou null pour une autre adresse. */
export function calculSimule(pathname, params) {
  const [, service, , , profil, liste] = pathname.split('/');
  if (!['isochrone', 'directions-matrix', 'directions'].includes(service)) return null;
  const points = decodeURIComponent(liste || '').split(';').map((c) => c.split(',').map(Number));
  const v = VITESSES[profil] || 1.25;
  if (service === 'isochrone') {
    const minutes = String(params.get('contours_minutes')).split(',').map(Number);
    return { type: 'FeatureCollection', features: minutes.reverse().map((m) => ({ type: 'Feature', properties: { contour: m }, geometry: carre(points[0], 0.0011 * m) })) };
  }
  if (service === 'directions-matrix') {
    const sources = String(params.get('sources')).split(';').map(Number), destinations = String(params.get('destinations')).split(';').map(Number);
    const d = sources.map((a) => destinations.map((b) => Math.round(distance(points[a], points[b]))));
    return { code: 'Ok', durations: d.map((l) => l.map((m) => Math.round(m / v))), distances: d };
  }
  const heure = Number(String(params.get('depart_at') || '').slice(11, 13));
  const coords = Array.from({ length: 11 }, (_, i) => [points[0][0] + ((points.at(-1)[0] - points[0][0]) * i) / 10, points[0][1] + ((points.at(-1)[1] - points[0][1]) * i) / 10]);
  const longueurs = coords.slice(1).map((c, i) => distance(coords[i], c));
  const durees = longueurs.map((m, i) => m / (v * (params.has('depart_at') && heure >= 7 && heure < 10 ? POINTE[i] : 1)));
  const somme = (xs) => xs.reduce((a, b) => a + b, 0);
  return { code: 'Ok', routes: [{ geometry: { type: 'LineString', coordinates: coords }, duration: somme(durees), distance: somme(longueurs), legs: [{ annotation: { distance: longueurs, duration: durees } }] }] };
}

/** Répond à la place de Mapbox sur une page ou un contexte ; rend la liste des adresses demandées. */
export async function simulerMapbox(cible) {
  const demandes = [];
  await cible.route(/^https:\/\/(api|events)\.mapbox\.com\//, (route) => {
    const { pathname, searchParams } = new URL(route.request().url());
    demandes.push(pathname);
    if (pathname.startsWith('/styles/v1/')) return route.fulfill({ json: PLAN_SIMULE });
    if (pathname.startsWith('/fonts/v1/')) return route.fulfill({ contentType: 'application/x-protobuf', body: Buffer.alloc(0) });
    if (/^\/v4\/[^/]+\.json$/.test(pathname)) return route.fulfill({ json: { tilejson: '2.2.0', tiles: ['https://api.mapbox.com/v4/simule/{z}/{x}/{y}.pbf'], minzoom: 0, maxzoom: 14 } });
    const calcul = calculSimule(pathname, searchParams);
    if (calcul) return route.fulfill({ json: calcul });
    return route.fulfill({ status: 204, body: '' });
  });
  return demandes;
}

export const test = base.extend({
  context: async ({ context }, use) => {
    await simulerMapbox(context);
    await use(context);
  },
});

export { expect };
