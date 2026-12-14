// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration } from './fixtures/administration-simulee.js';
import { reponseParDefaut, simulerRelaisDiagnostic } from './fixtures/diagnostic-simule.js';

/**
 * 20.12 - Administration en Vue : Diagnostic terrain, le profil en long
 *
 * La réponse du moteur porte le profil en long d'une voie (profils_en_long) ;
 * l'écran le dessine sous le texte. Base et relais simulés, comme pour les
 * autres essais du Diagnostic terrain ; de la carte, seul le point survolé
 * est lu (ce que Mapbox dessine ne se vérifie pas ici).
 */

const echanges = (page) => page.locator('[data-echange]');
/** Un état de la carte des questions, lu par `lire(map)` une fois son style posé. */
const etatCarte = (page, lire) => page.evaluate((code) => {
  try { return new Function('m', `return (${code})(m)`)(document.querySelector('[data-carte]').__carte); } catch { return null; }
}, lire.toString());
// Une montée de 400 m : 100 m à 2 %, un pont de 100 m, 160 m à 8 %, 40 m douteux.
const points = Array.from({ length: 41 }, (_, i) => {
  const s = i * 10, z = s <= 100 ? 200 + s * 0.02 : s < 200 ? 190 : 204 + (s - 200) * 0.08;
  return [s, z, 4.83 + i * 0.0001, 45.77 + i * 0.00005];
});
const PROFIL = {
  ref: 'relief_1', titre: 'Montée d\'essai (Ville exemple)', de: 'Rue du Bas', vers: 'Place du Haut', longueur_m: 400, pas_m: 10, classes_pct: [2, 5, 8, 12], source: 'IGN, RGE ALTI (Géoplateforme)',
  points,
  troncons: [
    { troncon: 1, ref: 'relief_1#0', de_m: 0, a_m: 100, longueur_m: 100, altitude_debut_m: 200, altitude_fin_m: 202, denivele_m: 2, pente_pct: 2, classe: 1 },
    { troncon: 2, ref: 'relief_1#1', de_m: 100, a_m: 200, longueur_m: 100, non_mesure: 'pont' },
    { troncon: 3, ref: 'relief_1#2', de_m: 200, a_m: 360, longueur_m: 160, altitude_debut_m: 204, altitude_fin_m: 216.8, denivele_m: 12.8, pente_pct: 8, classe: 3 },
    { troncon: 4, ref: 'relief_1#3', de_m: 360, a_m: 400, longueur_m: 40, altitude_debut_m: 216.8, altitude_fin_m: 220, denivele_m: 3.2, pente_pct: 8, classe: 3, douteux: true },
  ],
  croisements: [{ s_m: 2, nom: 'Rue du Bas' }, { s_m: 210, nom: 'Rue du Milieu' }, { s_m: 398, nom: 'Place du Haut' }],
  chiffres: { longueur_mesuree_m: 260, altitude_depart_m: 200, altitude_arrivee_m: 220, altitude_min_m: 200, altitude_max_m: 216.8, denivele_positif_m: 14.8, denivele_negatif_m: 0, pente_moyenne_pct: 5.7, pente_max_pct: 8, pente_max_sur_m: 160, pente_max_troncon: 3 },
};

async function poserAvec(page, profils) {
  await simulerRelaisDiagnostic(page, { reponse: () => {
    const evenements = reponseParDefaut();
    if (profils) evenements.at(-1).profils_en_long = profils;
    return evenements;
  } });
  await ouvrirAdministration(page, '/admin/diagnostic/');
  await page.getByRole('textbox', { name: /question/i }).first().fill('Quel est le relief de la montée d\'essai ?');
  await page.keyboard.press('Enter');
  await expect(echanges(page).last()).toContainText('3 accidents corporels');
}

test.describe('20.12 - Diagnostic terrain : le profil en long', () => {

  test('20.12.1 - Le profil en long se dessine sous la réponse : chiffres, tronçons, pont hachuré, sources et limites', async ({ page }) => {
    await poserAvec(page, [PROFIL]);
    const figure = echanges(page).first().locator('[data-profil-en-long]');
    await expect(figure).toBeVisible();
    await expect(figure).toContainText('Profil en long : Montée d\'essai (Ville exemple)');
    await expect(figure.locator('[data-lecture]')).toHaveText('De Rue du Bas vers Place du Haut');
    // Les chiffres du moteur, pas d'autres
    await expect(figure.locator('dl')).toContainText('200 m → 220 m');
    await expect(figure.locator('dl')).toContainText('Tronçon le plus raide');
    await expect(figure.locator('dl')).toContainText('8 % sur 160 m');
    // Le dessin : une case par tronçon, le pont et le douteux dits autrement que par une teinte
    await expect(figure.locator('svg[role="img"]')).toHaveAttribute('aria-label', /Profil en long de Montée d'essai.*400 m/);
    await expect(figure.locator('[data-troncon]')).toHaveCount(4);
    await expect(figure.locator('[data-troncon="2"]')).toHaveAttribute('data-etat', 'pont');
    await expect(figure.locator('[data-troncon="2"]')).toContainText('pont');
    await expect(figure.locator('[data-troncon="4"]')).toHaveAttribute('data-etat', 'douteux');
    await expect(figure.locator('[data-troncon="3"]')).toContainText('8 %');
    await expect(figure.locator('svg')).toContainText('Rue du Milieu');
    // La légende ne montre que ce qui est dessiné, la note dit la source et sa limite
    const legende = figure.locator('[data-legende]');
    await expect(legende).toContainText('2 à 5 %');
    await expect(legende).toContainText('8 à 12 %');
    await expect(legende).not.toContainText('12 % et plus');
    await expect(legende).toContainText('douteuse');
    await expect(legende).toContainText('non mesuré');
    await expect(figure).toContainText('Source : IGN, RGE ALTI (Géoplateforme)');
    await expect(figure).toContainText('Ce modèle décrit le sol, pas la chaussée');
    await expect(figure).toContainText(/Hauteurs exagérées \d+ fois/);
  });

  test('20.12.2 - Survoler le profil dit le point : distance, altitude et pente du tronçon, puis le sens de la voie au départ', async ({ page }) => {
    await poserAvec(page, [PROFIL]);
    const figure = echanges(page).first().locator('[data-profil-en-long]');
    const dessin = figure.locator('svg[role="img"]');
    await dessin.scrollIntoViewIfNeeded();
    const b = await dessin.boundingBox();
    // Aux trois quarts du cadre : dans le tronçon 3, à 8 %
    await page.mouse.move(b.x + b.width * 0.72, b.y + b.height * 0.5);
    await expect(figure.locator('[data-lecture]')).toHaveText(/^À \d+ m : [\d,]+ m d'altitude, tronçon 3, montée de 8 % sur 160 m\.$/);
    await expect(figure.locator('[data-repere] circle')).toHaveCount(1);
    // Sur le pont : aucune altitude n'est donnée pour la voie, et le repère n'a pas de point
    await page.mouse.move(b.x + b.width * 0.42, b.y + b.height * 0.5);
    await expect(figure.locator('[data-lecture]')).toHaveText(/sur un pont, le terrain lu est sous la voie\.$/);
    await expect(figure.locator('[data-repere] circle')).toHaveCount(0);
    // Hors du dessin, la phrase revient au sens de la voie
    await page.mouse.move(b.x - 30, b.y - 30);
    await expect(figure.locator('[data-lecture]')).toHaveText('De Rue du Bas vers Place du Haut');
    await expect(figure.locator('[data-repere]')).toHaveCount(0);
  });

  test('20.12.3 - Sur un téléphone, le profil tient dans la largeur et se lit au toucher', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await poserAvec(page, [PROFIL]);
    const figure = echanges(page).first().locator('[data-profil-en-long]');
    const dessin = figure.locator('svg[role="img"]');
    await dessin.scrollIntoViewIfNeeded();
    const b = await dessin.boundingBox(), f = await figure.boundingBox();
    expect(b.width).toBeLessThanOrEqual(f.width);
    expect(f.x + f.width).toBeLessThanOrEqual(390);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(figure.locator('[data-troncon]')).toHaveCount(4);
  });

  test('20.12.4 - Une réponse sans profil en long n\'en dessine pas', async ({ page }) => {
    await poserAvec(page, null);
    await expect(page.locator('[data-profil-en-long]')).toHaveCount(0);
  });

  test('20.12.5 - Le point survolé sur le profil se pose sur la carte de la réponse, et s\'en va quand on quitte le dessin', async ({ page }) => {
    await poserAvec(page, [PROFIL]);
    const dessin = echanges(page).first().locator('[data-profil-en-long] svg[role="img"]');
    await dessin.scrollIntoViewIfNeeded();
    // La carte de la réponse est dessinée : sa zone est posée
    await expect.poll(() => etatCarte(page, (m) => Boolean(m.getSource('dg-zone')))).toBe(true);
    const jalon = () => etatCarte(page, (m) => (m.getSource('dg-jalon') ? m.getSource('dg-jalon')._data.features.map((f) => f.geometry.coordinates) : null));
    expect(await jalon()).toBe(null);
    const b = await dessin.boundingBox();
    // Aux trois quarts du cadre : dans le tronçon 3, entre 200 et 360 m, soit entre le 20e et le 36e point lu
    await page.mouse.move(b.x + b.width * 0.7, b.y + b.height * 0.5);
    await page.mouse.move(b.x + b.width * 0.72, b.y + b.height * 0.5);
    await expect.poll(async () => (await jalon())?.length).toBe(1);
    const [[lon, lat]] = await jalon();
    expect(points.some((p) => p[0] >= 200 && p[0] <= 360 && Math.abs(p[2] - lon) < 1e-9 && Math.abs(p[3] - lat) < 1e-9)).toBe(true);
    // Hors du dessin, la carte ne garde pas le point
    await page.mouse.move(b.x - 30, b.y - 30);
    await expect.poll(async () => (await jalon())?.length).toBe(0);
  });
});
