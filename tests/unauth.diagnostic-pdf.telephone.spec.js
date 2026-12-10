// @ts-check
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures/mapbox-simule.js';
import { TERRITOIRE } from './fixtures/diagnostic-simule.js';
import { simulerEssai } from './fixtures/essai-simule.js';

/**
 * 0.110 - Diagnostic terrain : le PDF et les documents Office sur un téléphone (Safari d'iPhone)
 *
 * Ce fichier tourne dans le projet `unauth-iphone` : WebKit, écran et toucher
 * d'un iPhone. Le 10/12/2026, au Salon des maires, un rapport de zone préparé
 * sur un iPhone ne s'est jamais téléchargé : chacune de ses cartes créait sa
 * propre carte Mapbox hors de l'écran (quinze secondes au plus pour son fond,
 * quinze pour ses tuiles), et le document entier échouait passé une minute.
 * Le visiteur touche le bouton comme avec un doigt, et l'essai vérifie que le
 * fichier arrive, que c'est un PDF et qu'il porte ses cartes.
 *
 * Les tuiles du Plan IGN sont simulées : une petite image, ou pas de réponse
 * du tout (un réseau de salon saturé).
 */

const ESSAI = `/diagnostic/essai/${TERRITOIRE.ville}/`;
const CENTRE = [4.835, 45.764];
const carre = ([x, y], d) => ({ type: 'Polygon', coordinates: [[[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d], [x - d, y - d]]] });
// Une tuile grise de 1 x 1 pixel.
const TUILE = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64');

const THEMES = ['Accidents', 'Stationnement vélo', 'Arrêts de bus', 'Commerces', 'Écoles', 'Trottoirs'];
const cle = (i) => `theme${i + 1}`;

const couchesDesThemes = () => THEMES.map((label, i) => ({
    type: 'overlay', layer: cle(i), label, context: false, total: 4,
    features: [0, 1, 2, 3].map((k) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [CENTRE[0] + (k - 1.5) * 0.001, CENTRE[1] + (i - 2.5) * 0.0008] }, properties: { ref: `${cle(i)}#${k + 1}`, layer: cle(i), text: `${label} ${k + 1}` } })),
}));

/** Ce que le moteur envoie : la zone tracée, une couche par thème, puis le document. */
function reponseAvec(doc) {
  const answer = 'Voici le document.';
  return [
    { type: 'model', role: 'agent', step: 1, model: 'essai', ms: 600 },
    { type: 'zone', id: 'z1', label: 'Zone tracée sur la carte', geojson: carre(CENTRE, 0.004) },
    ...couchesDesThemes(),
    { type: 'document', doc },
    { type: 'delta', text: answer },
    { type: 'final', answer, refs: [], sources: ['Fichier national des accidents (BAAC)'], suites: [], total: 0.04, steps: 1 },
  ];
}

/** Un rapport de zone : une carte par thème. */
function rapport() {
  return reponseAvec({
    rapport: true,
    titre: 'Diagnostic du quartier de la gare',
    objet: 'Ce que les données disent de la zone tracée autour de la gare.',
    synthese: [{ niveau: 'alerte', constat: 'Trois accidents en deux ans.' }, { niveau: 'atout', constat: 'Six écoles à pied.' }],
    sections: THEMES.map((label, i) => ({
      titre: `${label} dans la zone`, theme_label: label, couches: [cle(i)],
      constats: [{ niveau: 'vigilance', titre: `${label} : quatre objets`, texte: `La zone compte quatre objets du thème ${label.toLowerCase()}.` }],
      tableau: { colonnes: ['Objet', 'Nombre'], lignes: [[label, '4']] },
    })),
    enjeux: [{ titre: 'Sécuriser les abords de la gare', texte: 'Les accidents se concentrent rue de la République.', pistes: ['Élargir les trottoirs'] }],
    limites: 'Les accidents sans blessé ne sont pas dans le fichier national.',
  });
}

/** Une présentation PowerPoint demandée, dont une partie montre la carte de la réponse. */
function presentation() {
  return reponseAvec({
    titre: 'La gare en trois diapositives', objet: 'Ce que les données disent des abords de la gare.', format: 'powerpoint',
    chiffres_cles: [{ valeur: '24', libelle: 'objets dans la zone' }],
    sections: [{ titre: 'Six thèmes autour de la gare', texte: 'La zone compte quatre objets par thème.', carte: 'ici' }],
    limites: 'Les objets viennent d’OpenStreetMap.',
  });
}

/** Les tuiles du Plan IGN : une image, ou rien du tout. Rend les adresses demandées. */
async function tuilesIgn(page, { repondre = true } = {}) {
  const demandes = [];
  await page.route(/^https:\/\/data\.geopf\.fr\//, (route) => {
    demandes.push(route.request().url());
    if (repondre) return route.fulfill({ contentType: 'image/png', body: TUILE });
    // Pas de réponse : la tuile reste en attente, comme sur un réseau saturé.
    return undefined;
  });
  return demandes;
}

/** Pose une question comme au doigt, puis attend le rapport. */
async function demanderLeDocument(page, nom = 'Télécharger le rapport') {
  await page.goto(ESSAI);
  const champ = page.getByRole('textbox', { name: /question/i }).first();
  await champ.tap();
  await page.keyboard.type('Fais le diagnostic de la zone');
  await page.keyboard.press('Enter');
  const bouton = page.getByRole('button', { name: nom });
  await expect(bouton).toBeVisible({ timeout: 20000 });
  return bouton;
}

/**
 * Touche le bouton et attend le fichier. Quand la préparation a duré plus que
 * le geste (Safari peut alors refuser le téléchargement), le bouton propose
 * « Enregistrer le PDF » : on le touche aussi, comme le ferait la personne.
 *
 * Pendant la préparation, l'essai ne lit rien dans la page : sous WebKit, chaque
 * lecture de Playwright (attendre un bouton, évaluer un script) compte comme un
 * geste, et le geste du toucher ne passerait jamais. Un observateur posé avant
 * le toucher signale le bouton prêt dans la console.
 */
async function toucherEtRecevoir(page, bouton, delai, enregistrer = 'Enregistrer le PDF') {
  await page.evaluate(() => {
    const observateur = new MutationObserver(() => {
      if (!document.querySelector('[data-action="telecharger-note"][data-pret]')) return;
      observateur.disconnect();
      console.log('pdf-pret');
    });
    observateur.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-pret'] });
  });
  const pret = page.waitForEvent('console', { predicate: (m) => m.text() === 'pdf-pret', timeout: delai }).then(() => 'pret');
  const fichier = page.waitForEvent('download', { timeout: delai });
  await bouton.tap();
  const premier = await Promise.race([fichier.then(() => 'fichier'), pret]);
  pret.catch(() => {});
  if (premier === 'pret') await page.getByRole('button', { name: enregistrer }).tap();
  const recu = await fichier;
  return { nom: recu.suggestedFilename(), octets: readFileSync(await recu.path()), secondGeste: premier === 'pret' };
}

const images = (octets) => (octets.toString('latin1').match(/\/Subtype\s*\/Image/g) || []).length;

test.describe('0.110 - Diagnostic terrain : le PDF sur un téléphone', () => {

  test('0.110.1 - Un rapport de six cartes se télécharge en PDF au doigt, avec toutes ses cartes, sur une seule carte hors de l\'écran', async ({ page }) => {
    await simulerEssai(page, { reponse: rapport });
    const tuiles = await tuilesIgn(page);
    const bouton = await demanderLeDocument(page);
    const debut = Date.now();
    const { nom, octets } = await toucherEtRecevoir(page, bouton, 50000);
    expect(nom).toBe('Diagnostic du quartier de la gare.pdf');
    expect(octets.subarray(0, 5).toString()).toBe('%PDF-');
    // La zone, puis un thème par carte
    expect(images(octets)).toBe(1 + THEMES.length);
    expect(Date.now() - debut).toBeLessThan(40000);
    // Une seule carte créée pour tout le document : elle garde ses tuiles d'une image à l'autre, aucune n'est demandée deux fois
    // (une carte par image redemandait les mêmes, et chacune était un chargement facturé).
    expect(tuiles.length).toBeGreaterThan(0);
    expect(new Set(tuiles).size).toBe(tuiles.length);
    await expect(page.locator('[data-sonner-toast][data-type="error"]')).toHaveCount(0);
  });

  test('0.110.2 - Le Plan IGN ne répond plus : le rapport part quand même en moins d\'une minute, sans les cartes qui n\'ont pas pu se faire', async ({ page }) => {
    test.setTimeout(150000);
    await simulerEssai(page, { reponse: rapport });
    await tuilesIgn(page, { repondre: false });
    const bouton = await demanderLeDocument(page);
    const debut = Date.now();
    const { nom, octets, secondGeste } = await toucherEtRecevoir(page, bouton, 70000);
    expect(nom).toBe('Diagnostic du quartier de la gare.pdf');
    expect(octets.subarray(0, 5).toString()).toBe('%PDF-');
    expect(Date.now() - debut).toBeLessThan(60000);
    // La préparation a duré plus que le geste : le fichier n'est parti qu'au second toucher, sur « Enregistrer le PDF ».
    expect(secondGeste).toBe(true);
    await expect(page.locator('[data-sonner-toast][data-type="error"]')).toHaveCount(0);
  });

  test('0.110.3 - Une présentation PowerPoint se prépare puis se donne au doigt, comme le PDF, même quand la carte a traîné', async ({ page }) => {
    test.setTimeout(150000);
    await simulerEssai(page, { reponse: presentation });
    await tuilesIgn(page, { repondre: false });
    const bouton = await demanderLeDocument(page, 'Télécharger la présentation');
    const { nom, octets, secondGeste } = await toucherEtRecevoir(page, bouton, 70000, 'Enregistrer la présentation');
    expect(nom).toBe('La gare en trois diapositives.pptx');
    // Un fichier Office est une archive zip
    expect(octets.subarray(0, 2).toString()).toBe('PK');
    expect(secondGeste).toBe(true);
    await expect(page.getByRole('button', { name: 'Télécharger la présentation' })).toBeVisible();
    await expect(page.locator('[data-sonner-toast][data-type="error"]')).toHaveCount(0);
  });
});
