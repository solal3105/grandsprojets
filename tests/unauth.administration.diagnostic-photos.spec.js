// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration } from './fixtures/administration-simulee.js';
import { reponseParDefaut, simulerRelaisDiagnostic } from './fixtures/diagnostic-simule.js';

/**
 * 20.13 - Administration en Vue : Diagnostic terrain, les photos d'une rue
 *
 * La réponse du moteur porte des photos de terrain trouvées dans Panoramax
 * (photos) ; l'écran les montre en vignettes sous le texte, créditées, et les
 * agrandit. Base et relais simulés, comme pour les autres essais du
 * Diagnostic terrain ; les images de Panoramax sont simulées elles aussi
 * (aucune n'est demandée au vrai service). De la carte, seul le point de la
 * photo survolée est lu.
 */

const echanges = (page) => page.locator('[data-echange]');
/** Un état de la carte des questions, lu par `lire(map)` une fois son style posé. */
const etatCarte = (page, lire) => page.evaluate((code) => {
  try { return new Function('m', `return (${code})(m)`)(document.querySelector('[data-carte]').__carte); } catch { return null; }
}, lire.toString());

const HOTE = 'https://panoramax.exemple.test';
const image = (i, plus = {}) => ({
  id: `photo-${i}`, date: `2026-0${i}-1${i}`, lon: 4.83 + i * 0.0004, lat: 45.77 + i * 0.0002, azimut: 170, auteur: 'ville-exemple', fournisseur: 'panoramax.exemple.test',
  licence: 'Licence Ouverte 2.0', licence_url: 'https://alliance.numerique.gouv.fr/licence-ouverte-open-licence/',
  vignette: `${HOTE}/derivates/photo-${i}/thumb.jpg`, image: `${HOTE}/derivates/photo-${i}/sd.jpg`, lien: `https://api.panoramax.xyz/?focus=pic&pic=photo-${i}`, a_m: i * 100, ...plus,
});
const PHOTOS = { ref: 'photos_1', titre: 'Rue d\'essai (Ville exemple)', source: 'Panoramax', images: [
  image(1, { pres_de: 'Rue du Bas' }), image(2), image(3, { tour_complet: true }), image(4),
  image(5, { auteur: 'une passante', fournisseur: 'panoramax.openstreetmap.fr', licence: 'CC BY-SA 4.0', licence_url: 'https://creativecommons.org/licenses/by-sa/4.0/' }), image(6),
] };
// Une image d'un pixel, servie à la place de celles de Panoramax.
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

async function poserAvec(page, photos, { perdues = [] } = {}) {
  const demandees = [];
  await page.route(`${HOTE}/**`, (route) => {
    const u = route.request().url(); demandees.push({ u, referent: route.request().headers().referer || null });
    return perdues.some((id) => u.includes(`/${id}/`)) ? route.fulfill({ status: 404, body: '' }) : route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL });
  });
  await simulerRelaisDiagnostic(page, { reponse: () => {
    const evenements = reponseParDefaut();
    if (photos) evenements.at(-1).photos = photos;
    return evenements;
  } });
  await ouvrirAdministration(page, '/admin/diagnostic/');
  await page.getByRole('textbox', { name: /question/i }).first().fill('À quoi ressemble la rue d\'essai ?');
  await page.keyboard.press('Enter');
  await expect(echanges(page).last()).toContainText('3 accidents corporels');
  return demandees;
}

test.describe('20.13 - Diagnostic terrain : les photos d\'une rue', () => {

  test('20.13.1 - Les photos se rangent en vignettes sous la réponse, datées, avec une ligne de crédit', async ({ page }) => {
    const demandees = await poserAvec(page, [PHOTOS]);
    const bande = echanges(page).first().locator('[data-photos]');
    await bande.scrollIntoViewIfNeeded();
    await expect(bande).toContainText('Photos : Rue d\'essai (Ville exemple)');
    const vignettes = bande.locator('[data-photo]');
    await expect(vignettes).toHaveCount(6);
    await expect(vignettes.first()).toHaveText('11 janv. 2026');
    await expect(vignettes.nth(4)).toHaveText('15 mai 2026');
    // Les vignettes sont liées chez Panoramax, chargées à la demande, sans dire d'où vient la visite
    const premiere = vignettes.first().locator('img');
    await expect(premiere).toHaveAttribute('src', `${HOTE}/derivates/photo-1/thumb.jpg`);
    await expect(premiere).toHaveAttribute('loading', 'lazy');
    await expect(premiere).toHaveAttribute('alt', 'Photo de Rue d\'essai (Ville exemple), près de Rue du Bas, prise le 11 janvier 2026');
    await expect.poll(() => demandees.filter((d) => d.u.endsWith('/thumb.jpg')).length).toBe(6);
    expect(demandees.every((d) => d.referent === null)).toBe(true);
    expect(demandees.some((d) => d.u.endsWith('/sd.jpg'))).toBe(false);
    // Le jour tient en entier sous sa vignette
    expect(await vignettes.locator('span').last().evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    // Le crédit : la source, chaque auteur une fois, sa licence et le lien vers son texte
    const credit = bande.locator('[data-credit]');
    await expect(credit).toHaveText('Photos partagées dans Panoramax par ville-exemple (Licence Ouverte 2.0) et une passante (CC BY-SA 4.0). Chacune montre l\'endroit tel qu\'il était le jour de sa prise de vue.');
    await expect(credit.getByRole('link', { name: 'CC BY-SA 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by-sa/4.0/');
    await expect(credit.getByRole('link', { name: 'Licence Ouverte 2.0' })).toHaveAttribute('target', '_blank');
  });

  test('20.13.2 - Une vignette choisie s\'agrandit : image standard, légende, lien vers Panoramax dans un nouvel onglet', async ({ page }) => {
    const demandees = await poserAvec(page, [PHOTOS]);
    const bande = echanges(page).first().locator('[data-photos]');
    await bande.scrollIntoViewIfNeeded();
    await bande.getByRole('button', { name: 'Agrandir la photo du 13 mars 2026' }).click();
    const vue = page.getByRole('dialog');
    await expect(vue).toBeVisible();
    await expect(vue).toContainText('Rue d\'essai (Ville exemple)');
    await expect(vue).toContainText('Photo prise le 13 mars 2026 par ville-exemple. Elle est publiée par panoramax.exemple.test sous Licence Ouverte 2.0. C\'est une photo à 360 degrés, montrée ici à plat.');
    await expect(vue.locator('img')).toHaveAttribute('src', `${HOTE}/derivates/photo-3/sd.jpg`);
    await expect.poll(() => demandees.filter((d) => d.u.endsWith('/sd.jpg')).length).toBe(1);
    const lien = vue.getByRole('link', { name: 'Voir dans Panoramax' });
    await expect(lien).toHaveAttribute('href', 'https://api.panoramax.xyz/?focus=pic&pic=photo-3');
    await expect(lien).toHaveAttribute('target', '_blank');
    await expect(lien).toHaveAttribute('rel', /noopener/);
    // Fermée au clavier, la vue rend la main à la bande
    await page.keyboard.press('Escape');
    await expect(vue).toHaveCount(0);
    await expect(bande.locator('[data-photo]')).toHaveCount(6);
    // Une photo plate ne parle pas de 360 degrés, et dit la rue croisée quand le moteur l'a donnée
    await bande.getByRole('button', { name: 'Agrandir la photo du 11 janvier 2026' }).click();
    await expect(page.getByRole('dialog')).toContainText('Photo prise le 11 janvier 2026 par ville-exemple, près de Rue du Bas. Elle est publiée par panoramax.exemple.test sous Licence Ouverte 2.0.');
    await expect(page.getByRole('dialog')).not.toContainText('360 degrés');
  });

  test('20.13.3 - Une photo qui ne se charge pas s\'efface sans bruit ; sans aucune photo, la bande aussi', async ({ page }) => {
    await poserAvec(page, [PHOTOS], { perdues: ['photo-2', 'photo-5'] });
    const bande = echanges(page).first().locator('[data-photos]');
    await bande.scrollIntoViewIfNeeded();
    await expect(bande.locator('[data-photo]')).toHaveCount(4);
    await expect(bande.locator('[data-photo="photo-2"]')).toHaveCount(0);
    // L'auteur de la photo perdue n'est plus crédité
    await expect(bande.locator('[data-credit]')).toHaveText('Photos partagées dans Panoramax par ville-exemple (Licence Ouverte 2.0). Chacune montre l\'endroit tel qu\'il était le jour de sa prise de vue.');
    await expect(page.locator('[data-sonner-toast]')).toHaveCount(0);
  });

  test('20.13.4 - Aucune photo ne se charge : la réponse reste entière, sans bande ni message', async ({ page }) => {
    await poserAvec(page, [{ ...PHOTOS, images: PHOTOS.images.slice(0, 2) }], { perdues: ['photo-1', 'photo-2'] });
    await expect(echanges(page).first().locator('[data-photos]')).toHaveCount(0);
    await expect(echanges(page).first()).toContainText('3 accidents corporels');
    await expect(page.locator('[data-sonner-toast]')).toHaveCount(0);
  });

  test('20.13.5 - La photo survolée se pose sur la carte de la réponse, et s\'en va quand on la quitte', async ({ page }) => {
    await poserAvec(page, [PHOTOS]);
    const bande = echanges(page).first().locator('[data-photos]');
    await bande.scrollIntoViewIfNeeded();
    await expect.poll(() => etatCarte(page, (m) => Boolean(m.getSource('dg-zone')))).toBe(true);
    const point = () => etatCarte(page, (m) => (m.getSource('dg-jalon') ? m.getSource('dg-jalon')._data.features.map((f) => f.geometry.coordinates) : null));
    expect(await point()).toBe(null);
    await bande.locator('[data-photo="photo-4"]').hover();
    await expect.poll(async () => (await point())?.length).toBe(1);
    const [[lon, lat]] = await point();
    expect(Math.abs(lon - (4.83 + 4 * 0.0004))).toBeLessThan(1e-9);
    expect(Math.abs(lat - (45.77 + 4 * 0.0002))).toBeLessThan(1e-9);
    // Hors de la bande, la carte ne garde pas le point
    const b = await bande.boundingBox();
    await page.mouse.move(b.x + 5, b.y - 40);
    await expect.poll(async () => (await point())?.length).toBe(0);
    // Au clavier aussi : la vignette qui a le focus montre son point
    await bande.locator('[data-photo="photo-2"]').focus();
    await expect.poll(async () => (await point())?.[0]?.[0]).toBeCloseTo(4.83 + 2 * 0.0004, 9);
  });

  test('20.13.6 - Sur un téléphone, la bande tient dans la largeur sur deux rangs et la photo agrandie dans l\'écran', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await poserAvec(page, [PHOTOS]);
    const bande = echanges(page).first().locator('[data-photos]');
    await bande.scrollIntoViewIfNeeded();
    const boites = await bande.locator('[data-photo]').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, d: r.right }; }));
    expect(boites).toHaveLength(6);
    expect(new Set(boites.map((b) => Math.round(b.y))).size).toBe(2);
    expect(Math.max(...boites.map((b) => b.d))).toBeLessThanOrEqual(390);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    // Le texte fonctionnel reste lisible : 11 px au moins
    expect(await bande.locator('[data-photo] span').last().evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(11);
    await bande.locator('[data-photo]').first().click();
    const vue = page.getByRole('dialog');
    await expect(vue).toBeVisible();
    const v = await vue.boundingBox();
    expect(v.x).toBeGreaterThanOrEqual(0);
    expect(v.x + v.width).toBeLessThanOrEqual(390);
    expect(v.y + v.height).toBeLessThanOrEqual(844);
    await expect(vue.getByRole('link', { name: 'Voir dans Panoramax' })).toBeVisible();
  });

  test('20.13.7 - Une réponse sans photos n\'en montre pas', async ({ page }) => {
    await poserAvec(page, null);
    await expect(page.locator('[data-photos]')).toHaveCount(0);
  });

  test('20.13.8 - Une photo dont l\'adresse n\'est pas en https n\'est pas montrée, et un lien douteux ne devient pas un lien', async ({ page }) => {
    await poserAvec(page, [{ ...PHOTOS, images: [image(1, { lien: 'javascript:alert(1)' }), image(2, { vignette: 'http://panoramax.exemple.test/derivates/photo-2/thumb.jpg' }), image(3, { image: 'javascript:alert(1)' })] }]);
    const bande = echanges(page).first().locator('[data-photos]');
    await bande.scrollIntoViewIfNeeded();
    await expect(bande.locator('[data-photo]')).toHaveCount(1);
    await bande.locator('[data-photo="photo-1"]').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(0);
  });
});
