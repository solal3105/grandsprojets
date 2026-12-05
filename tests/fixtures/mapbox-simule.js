/* Mapbox simulé : aucun essai ne parle à Mapbox. Le jeton du compte n'accepte
 * que nos adresses, et chaque carte ouverte serait décomptée sur la facture.
 *
 * Le style rendu a la forme d'un plan Mapbox (une configuration, les trois
 * étages bottom, middle et top) sans aucune tuile : les cartes s'ouvrent, nos
 * couches s'y posent à leur place, la configuration se règle (thème, relief),
 * et rien ne se dessine que nos couches. Les polices rendent un fichier vide,
 * le décompte des visites ne répond rien.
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
    showPointOfInterestLabels: reglage(true),
    showTransitLabels: reglage(true),
    show3dObjects: reglage(true),
  },
  sources: {},
  layers: [
    { id: 'terre', type: 'background', paint: { 'background-color': '#eceff1' } },
    { id: 'bottom', type: 'slot' },
    { id: 'middle', type: 'slot' },
    { id: 'top', type: 'slot' },
  ],
};

/** Répond à la place de Mapbox sur une page ou un contexte ; rend la liste des adresses demandées. */
export async function simulerMapbox(cible) {
  const demandes = [];
  await cible.route(/^https:\/\/(api|events)\.mapbox\.com\//, (route) => {
    const { pathname } = new URL(route.request().url());
    demandes.push(pathname);
    if (pathname.startsWith('/styles/v1/')) return route.fulfill({ json: PLAN_SIMULE });
    if (pathname.startsWith('/fonts/v1/')) return route.fulfill({ contentType: 'application/x-protobuf', body: Buffer.alloc(0) });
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
