// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';

/**
 * 0.125 - Carte : les jours d'un chantier (module Travaux)
 *
 * Les dates d'un chantier sont des jours du calendrier, ceux de Paris : la
 * carte, la liste, la fiche et la frise disent la même chose quel que soit le
 * fuseau de qui regarde et l'heure qu'il est, à 23 h 30 comme à 0 h 30. Les
 * chantiers sont simulés (le flux de l'espace et la fonction travaux-geojson
 * répondent par la même collection), le jour est fixé par l'horloge de la page.
 * Une source injoignable se relit sans recharger la page.
 */

const TRAVAUX = '/ville/metropole-lyon/travaux';
// Un jour du calendrier en jours depuis 1970 : ce que comptent la frise et le filtre de la carte
const numeroDuJour = (jour) => Date.parse(jour) / 86400000;

const chantier = (gid, name, famille, date_debut, date_fin, decalage) => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [4.835 + decalage, 45.764 + decalage / 2] },
  properties: { gid, name, nature_chantier: famille, date_debut, date_fin, adresse: `${gid} rue de l'Essai`, commune: 'Lyon' },
});
const CHANTIERS = {
  type: 'FeatureCollection',
  features: [
    chantier('fin-le-23', 'Réfection de la chaussée, rue Garibaldi', 'Voirie', '2026-12-01', '2026-12-23', 0),
    chantier('fin-le-25', 'Remplacement de l\'éclairage, cours Lafayette', 'Éclairage public', '2026-12-10', '2026-12-25', 0.001),
    chantier('debut-le-28', 'Création d\'un plateau piéton, rue Mercière', 'Voirie', '2026-12-28', '2027-02-01', 0.002),
    chantier('treize-mois', 'Démolition de la friche, quai Perrache', 'Démolition', '2026-03-02', '2027-03-26', 0.003),
    chantier('fin-le-22', 'Reprise du réseau d\'eaux pluviales', 'Réseaux', '2026-12-15', '2026-12-22', -0.001),
    // Des instants plutôt que des jours : le 21 décembre à minuit à Paris, puis le 23 au soir
    chantier('instants', 'Branchement électrique, rue Duguesclin', 'Réseaux', '2026-12-20T23:00:00Z', '2026-12-23T22:59:59Z', -0.002),
  ],
};

/** Le flux de Lyon et la fonction des chantiers saisis répondent par les chantiers de l'essai. */
async function simulerChantiers(page) {
  const repondre = (route) => route.fulfill({ contentType: 'application/geo+json', body: JSON.stringify(CHANTIERS) });
  await page.route('https://data.grandlyon.com/**', repondre);
  await page.route('**/.netlify/functions/travaux-geojson**', repondre);
}

const panneau = (page) => page.getByLabel('Panneau de la carte');
const lignes = (page) => panneau(page).locator('ul > li > button');
const fiche = (page) => panneau(page).locator('article');
// La frise reste lisible pendant qu'un chantier ouvert couvre la liste (rendue inerte)
const curseur = (page) => page.getByRole('slider', { name: 'Jour montré sur la carte', includeHidden: true });
const compte = (page) => panneau(page).getByText(/ouverts? ce jour-là/);

/** Travaux à l'heure dite (l'horloge part de là et avance, les chiffres de la page s'animent), la liste chargée. */
async function ouvrirTravaux(page, instant, requete = '') {
  await page.clock.install({ time: new Date(instant) });
  await simulerChantiers(page);
  await page.goto(`${TRAVAUX}${requete}`, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('region', { name: 'Carte', exact: true })).toBeAttached({ timeout: 20000 });
  await expect(panneau(page).getByRole('heading', { name: 'Chantiers' })).toBeVisible({ timeout: 20000 });
}

/** Le jour que filtre la carte, lu sur sa couche des repères. */
const jourDeLaCarte = (page) => page.getByRole('region', { name: 'Carte', exact: true }).evaluate((el) => {
  const filtre = JSON.stringify(el.__carte?.getFilter('op-chantiers-pastilles') ?? null);
  return Number(/\["<=",\["get","d"\],(-?\d+)\]/.exec(filtre)?.[1] ?? NaN);
});

test.describe('0.125 - Carte : les jours d\'un chantier', () => {

  test.describe('le 23 décembre à 23 h 30 à Paris, vu d\'Auckland où c\'est déjà le 24', () => {
    test.use({ timezoneId: 'Pacific/Auckland' });

    test('0.125.1 - Un chantier est ouvert jusqu\'au soir de son dernier jour, partout pareil', async ({ page }) => {
      await ouvrirTravaux(page, '2026-12-23T23:30:00+01:00');
      // Ceux qui finissent le 23 (en jour comme en instant) sont encore ouverts : la liste, le compte et la carte le disent
      await expect(compte(page)).toHaveText('4 ouverts ce jour-là');
      await expect(lignes(page)).toHaveCount(4);
      await expect(lignes(page).filter({ hasText: 'Branchement électrique' })).toHaveCount(1);
      await expect(curseur(page)).toHaveAttribute('aria-valuenow', String(numeroDuJour('2026-12-23')));
      await expect.poll(() => jourDeLaCarte(page)).toBe(numeroDuJour('2026-12-23'));

      await lignes(page).filter({ hasText: 'rue Garibaldi' }).click();
      await expect(fiche(page)).toContainText('En cours');
      await expect(fiche(page)).toContainText('Se termine aujourd\'hui');
      await expect(fiche(page)).toContainText('Du 1 décembre 2026 au 23 décembre 2026');
      await fiche(page).getByRole('button', { name: 'Tous les chantiers' }).click();
      // Une fin le surlendemain : deux jours encore, quelle que soit l'heure
      await lignes(page).filter({ hasText: 'cours Lafayette' }).click();
      await expect(fiche(page)).toContainText('Encore 2 jours');
      await fiche(page).getByRole('button', { name: 'Tous les chantiers' }).click();
      // Sur plus d'une année, la période de la liste dit ses années
      await expect(lignes(page).filter({ hasText: 'quai Perrache' })).toContainText('2 mars 2026 → 26 mars 2027');
      await expect(lignes(page).filter({ hasText: 'rue Garibaldi' })).toContainText('1 déc. → 23 déc.');
    });

    test('0.125.2 - La frise s\'annonce par sa date, les familles comptent le jour montré, la liste vide dit quoi faire', async ({ page }) => {
      await ouvrirTravaux(page, '2026-12-23T23:30:00+01:00');
      await expect(curseur(page)).toHaveAttribute('aria-valuetext', 'Aujourd\'hui, 4 chantiers ouverts');
      const familles = page.getByRole('group', { name: 'Familles de travaux' });
      await expect(familles.getByRole('button', { name: /^Voirie/ })).toHaveText(/Voirie\s*1$/);
      await expect(familles.getByRole('button', { name: /^Réseaux/ })).toHaveText(/Réseaux\s*1$/);

      await curseur(page).focus();
      await page.keyboard.press('ArrowRight');
      await expect(curseur(page)).toHaveAttribute('aria-valuetext', 'Le jeudi 24 décembre, 2 chantiers ouverts');
      await expect(familles.getByRole('button', { name: /^Voirie/ })).toHaveText(/Voirie\s*0$/);
      // Hors de l'année en cours, la date dit son année
      await page.keyboard.press('End');
      await expect(curseur(page)).toHaveAttribute('aria-valuetext', 'Le mercredi 22 septembre 2027, 0 chantier ouvert');
      await panneau(page).getByRole('button', { name: 'Voir tout le territoire' }).click();
      await expect(panneau(page)).toContainText('Aucun chantier ouvert ce jour-là sur tout le territoire. Choisissez un autre jour sur la frise.');
    });

    test('0.125.3 - Ouvrir un chantier à venir mène la frise à ses dates, le refermer la ramène', async ({ page }) => {
      await ouvrirTravaux(page, '2026-12-23T23:30:00+01:00', '?chantier=debut-le-28');
      await expect(fiche(page)).toContainText('À venir');
      await expect(fiche(page)).toContainText('Commence dans 5 jours');
      await expect(curseur(page)).toHaveAttribute('aria-valuenow', String(numeroDuJour('2026-12-28')));
      await fiche(page).getByRole('button', { name: 'Tous les chantiers' }).click();
      await expect(curseur(page)).toHaveAttribute('aria-valuenow', String(numeroDuJour('2026-12-23')));
      await expect(compte(page)).toHaveText('4 ouverts ce jour-là');
    });
  });

  test.describe('le 24 décembre à 0 h 30 à Paris, vu de Los Angeles où c\'est encore le 23', () => {
    test.use({ timezoneId: 'America/Los_Angeles' });

    test('0.125.4 - Le lendemain du dernier jour, le chantier est terminé, partout pareil', async ({ page }) => {
      await ouvrirTravaux(page, '2026-12-24T00:30:00+01:00', '?chantier=fin-le-23');
      await expect(fiche(page)).toContainText('Terminé');
      await expect(fiche(page)).toContainText('Terminé le 23 décembre 2026');
      // La frise montre son dernier jour, puis revient à aujourd'hui
      await expect(curseur(page)).toHaveAttribute('aria-valuenow', String(numeroDuJour('2026-12-23')));
      await fiche(page).getByRole('button', { name: 'Tous les chantiers' }).click();
      await expect(curseur(page)).toHaveAttribute('aria-valuenow', String(numeroDuJour('2026-12-24')));
      await expect(compte(page)).toHaveText('2 ouverts ce jour-là');
      await expect(lignes(page).filter({ hasText: 'Branchement électrique' })).toHaveCount(0);
      await expect.poll(() => jourDeLaCarte(page)).toBe(numeroDuJour('2026-12-24'));

      await lignes(page).filter({ hasText: 'cours Lafayette' }).click();
      await expect(fiche(page)).toContainText('Se termine demain');
      await fiche(page).getByRole('button', { name: 'Tous les chantiers' }).click();
      await page.goto(`${TRAVAUX}?chantier=debut-le-28`, { waitUntil: 'domcontentloaded' });
      await expect(fiche(page)).toContainText('Commence dans 4 jours');
    });
  });

  test.describe('la source des chantiers injoignable', () => {

    test('0.125.5 - RÉGRESSION : « Réessayer » relit la source, et le retour du réseau aussi, sans recharger la page', async ({ page }) => {
      const couper = (route) => route.abort('internetdisconnected');
      const sources = ['https://data.grandlyon.com/**', '**/.netlify/functions/travaux-geojson**'];
      const sansReseau = async () => { for (const s of sources) await page.route(s, couper); };
      const reseauRevenu = async () => {
        for (const s of sources) await page.unroute(s, couper);
        await simulerChantiers(page);
      };
      const panne = panneau(page).getByText('La source des chantiers ne répond pas');

      await page.clock.install({ time: new Date('2026-12-23T22:30:00Z') });
      await sansReseau();
      await page.goto(TRAVAUX, { waitUntil: 'domcontentloaded' });
      await expect(panne).toBeVisible({ timeout: 20000 });
      await reseauRevenu();
      await panneau(page).getByRole('button', { name: 'Réessayer' }).click();
      await expect(lignes(page).first()).toBeVisible({ timeout: 20000 });
      await expect(panne).toHaveCount(0);

      // Le réseau revient pendant que la panne est affichée : la liste se relit d'elle-même
      await page.unrouteAll();
      await sansReseau();
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(panne).toBeVisible({ timeout: 20000 });
      await reseauRevenu();
      await page.evaluate(() => window.dispatchEvent(new Event('online')));
      await expect(lignes(page).first()).toBeVisible({ timeout: 20000 });
    });
  });

  /** Les lignes de la liste qu'un cadre coupe sur le papier : la hauteur de l'écran, une liste qui défile, un cran du tiroir. */
  const lignesCoupees = (page) => lignes(page).evaluateAll((els) => els.filter((el) => {
    const bas = el.getBoundingClientRect().bottom;
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (getComputedStyle(p).overflowY !== 'visible' && p.getBoundingClientRect().bottom < bas - 1) return true;
    }
    return false;
  }).length);

  test.describe('sur le papier (Ctrl P), d\'un écran bas', () => {
    test.use({ viewport: { width: 1280, height: 560 } });

    test('0.125.6 - RÉGRESSION : imprimée, la page sort la liste entière, sans la carte ni ses commandes', async ({ page }) => {
      await ouvrirTravaux(page, '2026-12-23T23:30:00+01:00');
      await expect(lignes(page)).toHaveCount(4);
      await page.emulateMedia({ media: 'print' });
      expect(await lignesCoupees(page)).toBe(0);
      // Le plan de Mapbox ne va pas sur le papier, avec ses sources ; les commandes de l'écran non plus
      await expect(page.getByRole('region', { name: 'Carte', exact: true })).toBeHidden();
      await expect(page.getByRole('button', { name: 'Zoomer' })).toBeHidden();
      await expect(page.getByRole('button', { name: /Chercher un projet/ })).toBeHidden();
      await expect(page.getByRole('navigation', { name: 'Modules de la carte' })).toBeHidden();
    });
  });

  test.describe('sur le papier d\'un téléphone', () => {
    test.use({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true });

    test('0.125.7 - RÉGRESSION : imprimé, le tiroir s\'ouvre en entier, sans sa poignée', async ({ page }) => {
      await ouvrirTravaux(page, '2026-12-23T23:30:00+01:00');
      await expect(lignes(page)).toHaveCount(4);
      await page.emulateMedia({ media: 'print' });
      expect(await lignesCoupees(page)).toBe(0);
      await expect(page.getByRole('button', { name: 'Agrandir le panneau' })).toBeHidden();
      await expect(page.getByRole('region', { name: 'Carte', exact: true })).toBeHidden();
    });
  });
});
