// @ts-check
import { test, expect } from '@playwright/test';
import { DG_CONVERSATION, DG_DOSSIER, ouvrirAdministration, journal, messages } from './fixtures/administration-simulee.js';
import { simulerRelaisDiagnostic } from './fixtures/diagnostic-simule.js';

/**
 * 20.10 - Administration en Vue : Diagnostic terrain
 *
 * L'assistant qui répond aux administrateurs de l'espace, sur la base simulée
 * (tests/fixtures/administration-simulee.js) et le relais simulé
 * (tests/fixtures/diagnostic-simule.js, qui reprend les règles du vrai
 * relais). La carte demande WebGL et ses tuiles : ces essais ne la regardent
 * pas, ils suivent la conversation, les données et les adresses.
 */

const QUESTION = 'Combien d\'accidents autour de la gare ?';
const champQuestion = (page) => page.getByRole('textbox', { name: /question/i }).first();
const echanges = (page) => page.locator('[data-echange]');
const ecrits = async (page, type) => (await journal(page)).filter((l) => l[0] === type);
const couches = (page) => page.locator('[data-section="fichiers"] [data-couche]');
const csv = (nom, lignes) => ({ name: nom, mimeType: 'text/csv', buffer: Buffer.from(lignes.join('\n')) });

async function ouvrir(page, chemin = '/admin/diagnostic/', options = {}) {
  const relais = await simulerRelaisDiagnostic(page, options.relais);
  await ouvrirAdministration(page, chemin, options);
  return relais;
}

async function poser(page, question = QUESTION) {
  await champQuestion(page).fill(question);
  await page.keyboard.press('Enter');
  await expect(echanges(page).last()).toContainText('3 accidents corporels');
}

/** Ouvre le menu d'une donnée de l'espace et choisit une action. */
async function agirSur(page, nom, action) {
  await couches(page).filter({ hasText: nom }).getByRole('button', { name: `Actions sur ${nom}` }).click();
  await page.getByRole('menuitem', { name: action }).click();
}

test.describe('20.10 - Diagnostic terrain', () => {

  test('20.10.1 - Accueil : le territoire, la dernière question de l\'espace et son auteur, les idées', async ({ page }) => {
    const relais = await ouvrir(page);
    await expect(page.getByRole('heading', { name: 'Que voulez-vous savoir sur Ville exemple ?' })).toBeVisible();
    // Sept jeux de données : quatre suivis pour le territoire, deux modules publiés, un fichier allumé de l'espace
    await expect(page.getByText(/L'assistant lit \d+ jeux de données sur Ville exemple/)).toBeVisible();
    const recente = page.locator('[data-recente]');
    await expect(recente).toHaveCount(1);
    await expect(recente).toContainText('Combien d\'accidents impliquant un vélo près de la gare');
    await expect(recente).toContainText('Posée par Camille Durand');
    // Une idée se place dans la question, sans partir
    const idee = page.locator('[data-idee]').first();
    const texte = (await idee.innerText()).trim();
    await idee.click();
    await expect(champQuestion(page)).toHaveValue(texte);
    expect(relais.demandes.filter((d) => d.route === 'question')).toHaveLength(0);
    // Le moteur est préparé dès l'ouverture, pour que la première question parte vite
    expect(relais.demandes.map((d) => d.route)).toEqual(expect.arrayContaining(['territoire', 'prechauffer']));
  });

  test('20.10.2 - Une question : la réponse s\'écrit avec ses renvois et sa source, et la conversation a son adresse', async ({ page }) => {
    const relais = await ouvrir(page);
    await poser(page);
    const reponse = echanges(page).first();
    await expect(reponse.locator('[data-renvoi]')).toHaveCount(3);
    await expect(reponse.locator('[data-sources]')).toContainText('Fichier national des accidents (BAAC)');
    await expect(reponse.locator('[data-suite]')).toContainText('Quels carrefours de la rue de la République');
    await expect(page).toHaveURL(/\/admin\/diagnostic\/conversations\/[0-9a-f-]{36}\/$/);
    const envoi = relais.demandes.find((d) => d.route === 'question');
    expect(envoi?.methode).toBe('POST');
    expect(envoi?.corps).toMatchObject({ ville: 'ville-exemple', question: QUESTION, tour: 1 });
    // La question est notée en base pour l'espace, terminée
    const posees = await page.evaluate(() => window.__dgQuestions.map((q) => ({ question: q.question, status: q.status })));
    expect(posees).toContainEqual({ question: QUESTION, status: 'complete' });
  });

  test('20.10.3 - Questions posées : l\'historique commun rouvre une conversation, et le retour arrière revient à l\'accueil sans recharger', async ({ page }) => {
    await ouvrir(page);
    await page.evaluate(() => { window.__memePage = true; });
    await page.locator('[data-action="historique"]').click();
    const historique = page.locator('[data-historique]');
    await expect(historique.locator('[data-conversation]')).toContainText('Combien d\'accidents impliquant un vélo près de la gare');
    await expect(historique.locator('[data-dossier]')).toContainText(DG_DOSSIER.title);
    await historique.locator('[data-conversation]').first().click();
    await expect(page).toHaveURL(new RegExp(`/admin/diagnostic/conversations/${DG_CONVERSATION}/$`));
    await expect(echanges(page)).toHaveCount(1);
    await expect(echanges(page).first()).toContainText('Combien d\'accidents impliquant un vélo près de la gare');
    await page.goBack();
    await expect(page).toHaveURL(/\/admin\/diagnostic\/$/);
    await expect(page.getByRole('heading', { name: 'Que voulez-vous savoir sur Ville exemple ?' })).toBeVisible();
    expect(await page.evaluate(() => window.__memePage)).toBe(true);
  });

  test('20.10.4 - L\'adresse d\'une conversation inconnue ramène à une nouvelle question', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/conversations/00000000-0000-4000-8000-000000000000/');
    await expect(page).toHaveURL(/\/admin\/diagnostic\/$/);
    await expect(page.getByRole('heading', { name: 'Que voulez-vous savoir sur Ville exemple ?' })).toBeVisible();
  });

  test('20.10.5 - Données : les fichiers de l\'espace, ses modules publiés, et ce que suit Open Projets sans les copies remplacées', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/donnees/');
    await expect(page.getByRole('tab', { name: 'Données' })).toHaveAttribute('data-state', 'active');
    await expect(couches(page)).toHaveCount(2);
    await expect(couches(page).filter({ hasText: 'Remontées des agents' })).toContainText('l\'assistant ne la lit pas');
    const modules = page.locator('[data-module-lu]');
    await expect(modules).toHaveCount(2);
    await expect(page.locator('[data-module-lu="carte"]')).toBeVisible();
    await expect(page.locator('[data-module-lu="travaux"]')).toBeVisible();
    const suivies = page.locator('[data-couche-territoire]');
    await expect(page.locator('[data-couche-territoire="accidents"]')).toContainText('128');
    await expect(page.locator('[data-couche-territoire="compteurs"]')).toContainText('Lu à la demande');
    // La copie confiée au moteur, ses projets et ses couches de calcul ne sont pas des données suivies
    for (const cle of ['remontees', 'projets', 'named', 'hotspots']) await expect(page.locator(`[data-couche-territoire="${cle}"]`)).toHaveCount(0);
    await expect(suivies).toHaveCount(4);
  });

  test('20.10.6 - Ajouter un fichier : le tableau est lu dans le navigateur, réglé, puis déposé dans l\'espace', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/donnees/');
    await page.locator('[data-action="ajouter-donnees"]').click();
    await page.locator('[data-choix="fichier"]').click();
    const formulaire = page.locator('[data-formulaire-fichier]');
    // Un tableau sans colonnes de position est refusé avec ce qu'il faut faire
    await formulaire.locator('[data-champ-fichier]').setInputFiles(csv('notes.csv', ['nom;remarque', 'Gare;Trottoir étroit']));
    await expect(formulaire.locator('[data-erreur-depot]')).toBeVisible();
    await formulaire.locator('[data-champ-fichier]').setInputFiles(csv('comptages.csv', [
      'latitude;longitude;site;passages',
      '45.7641;4.8352;Pont Morand;1840',
      '45.7612;4.8371;Quai Jules Courmont;2210',
      '45.7598;4.8333;Place des Jacobins;960',
    ]));
    await expect(formulaire.locator('[data-resume-depot]')).toContainText('3 objets lus');
    await formulaire.getByLabel('Nom', { exact: true }).fill('Comptages manuels 2026');
    await formulaire.locator('[data-nature="reference"]').click();
    await formulaire.locator('[data-action="ajouter-fichier"]').click();
    // La description est demandée : l'assistant s'en sert pour savoir quand lire le fichier
    await expect(formulaire.locator('[data-slot="field-error"]')).toContainText('Dites en une phrase ce que contient ce fichier');
    expect(await ecrits(page, 'dg-depot')).toHaveLength(0);
    await formulaire.getByLabel('Description pour l\'assistant').fill('Passages de vélos comptés à la main en mai 2026.');
    await formulaire.locator('[data-action="ajouter-fichier"]').click();
    await expect(messages(page).last()).toContainText('« Comptages manuels 2026 » est ajouté');
    expect(await ecrits(page, 'dg-depot')).toEqual([['dg-depot', 3]]);
    expect(await ecrits(page, 'dg-ajout')).toHaveLength(1);
    await expect(couches(page)).toHaveCount(3);
    await expect(couches(page).filter({ hasText: 'Comptages manuels 2026' })).toBeVisible();
  });

  test('20.10.6b - Un export Strava Metro (shapefile et tableau dans une archive) est reconnu et réglé d\'office', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/donnees/');
    await page.locator('[data-action="ajouter-donnees"]').click();
    await page.locator('[data-choix="fichier"]').click();
    const formulaire = page.locator('[data-formulaire-fichier]');
    await formulaire.locator('[data-champ-fichier]').setInputFiles('tests/fixtures/diagnostic-export-strava.zip');
    const resume = formulaire.locator('[data-resume-depot]');
    await expect(resume).toContainText('Nous avons reconnu un export Strava Metro par tronçon : l\'année 2025 est retenue');
    await expect(formulaire.getByLabel('Nom', { exact: true })).toHaveValue('Flux Strava 2025');
    await expect(formulaire.getByLabel('Description pour l\'assistant')).toHaveValue(/Strava Metro/);
    await expect(formulaire.locator('[data-nature="reference"] [role="radio"]')).toHaveAttribute('data-state', 'checked');
    await formulaire.locator('[data-action="ajouter-fichier"]').click();
    await expect(messages(page).last()).toContainText('« Flux Strava 2025 » est ajouté');
    expect(await ecrits(page, 'dg-ajout')).toHaveLength(1);
  });

  test('20.10.6c - Un tableau déposé avec sa carte lui est rattaché par la colonne commune', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/donnees/');
    await page.locator('[data-action="ajouter-donnees"]').click();
    await page.locator('[data-choix="fichier"]').click();
    const formulaire = page.locator('[data-formulaire-fichier]');
    await formulaire.locator('[data-champ-fichier]').setInputFiles(['tests/fixtures/diagnostic-troncons.zip', 'tests/fixtures/diagnostic-comptages.csv']);
    await expect(formulaire.locator('[data-resume-depot]')).toContainText('rattachés au tableau « diagnostic-comptages.csv »');
  });

  test('20.10.7 - Une donnée de l\'espace s\'allume, se renomme et se retire après confirmation', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/donnees/');
    await couches(page).filter({ hasText: 'Remontées des agents' }).getByRole('switch').click();
    await expect(messages(page).last()).toContainText('L\'assistant lit de nouveau « Remontées des agents »');
    expect((await ecrits(page, 'dg-maj')).length).toBe(1);

    await agirSur(page, 'Comptages vélo 2025', 'Renommer et décrire');
    const reglage = page.locator('[data-reglage-couche]');
    await reglage.getByLabel('Nom', { exact: true }).fill('');
    await reglage.locator('[data-action="enregistrer-couche"]').click();
    await expect(reglage.locator('[data-slot="field-error"]')).toContainText('Donnez un nom à cette donnée.');
    await reglage.getByLabel('Nom', { exact: true }).fill('Comptages vélo de 2025');
    await reglage.locator('[data-action="enregistrer-couche"]').click();
    await expect(messages(page).last()).toContainText('Le nom et la description sont enregistrés.');
    await expect(couches(page).filter({ hasText: 'Comptages vélo de 2025' })).toBeVisible();

    await agirSur(page, 'Comptages vélo de 2025', 'Retirer de l\'espace');
    const confirmation = page.getByRole('alertdialog');
    await expect(confirmation).toContainText('Retirer « Comptages vélo de 2025 » ?');
    await confirmation.getByRole('button', { name: 'Retirer' }).click();
    await expect(messages(page).last()).toContainText('« Comptages vélo de 2025 » est retiré des données de l\'espace.');
    expect(await ecrits(page, 'dg-retrait')).toHaveLength(1);
    await expect(couches(page)).toHaveCount(1);
  });

  test('20.10.8 - Flux Waze : un lien hors de waze.com est refusé, un flux relié donne ses deux couches', async ({ page }) => {
    const relais = await ouvrir(page, '/admin/diagnostic/donnees/');
    await page.locator('[data-action="ajouter-donnees"]').click();
    await page.locator('[data-choix="waze"]').click();
    const formulaire = page.locator('[data-formulaire-waze]');
    await formulaire.getByLabel('Lien du flux').fill('https://exemple.fr/flux.json');
    await formulaire.locator('[data-action="relier-waze"]').click();
    await expect(formulaire.locator('[data-slot="field-error"]')).toContainText('Ce lien n\'est pas un flux Waze for Cities');
    const lien = 'https://www.waze.com/partnerhub-api/feeds-tvt/?id=1234567890&format=1';
    await formulaire.getByLabel('Lien du flux').fill(lien);
    await formulaire.locator('[data-action="relier-waze"]').click();
    await expect(messages(page).last()).toContainText('Flux Waze relié : 12 alertes et 4 ralentissements en ce moment.');
    await expect(couches(page)).toHaveCount(4);
    // Le lien porte le jeton de la collectivité : il part dans le corps de la demande, jamais dans une adresse
    const envois = relais.demandes.filter((d) => d.route === 'waze');
    expect(envois.at(-1)?.corps?.feed).toBe(lien);
    expect(relais.demandes.every((d) => !JSON.stringify(d.params).includes('1234567890'))).toBe(true);
    // Un second flux remplace le premier
    await page.locator('[data-action="ajouter-donnees"]').click();
    await page.locator('[data-choix="waze"]').click();
    await expect(page.locator('[data-formulaire-waze]')).toContainText('Remplacer le flux Waze for Cities');
  });

  test('20.10.9 - Un dossier de l\'ancien outil se lit à sa nouvelle adresse, et sa zone ouvre une question', async ({ page }) => {
    await ouvrir(page, `/admin/diagnostic/${DG_DOSSIER.id}/`);
    await expect(page).toHaveURL(new RegExp(`/admin/diagnostic/dossiers/${DG_DOSSIER.id}/$`));
    const dossier = page.locator('[data-dossier-ancien]');
    await expect(dossier.getByRole('heading', { level: 2 })).toContainText(DG_DOSSIER.title);
    await expect(dossier.locator('[data-action="pdf-dossier"]')).toBeVisible();
    await dossier.locator('[data-action="questionner-zone"]').click();
    await expect(page).toHaveURL(/\/admin\/diagnostic\/$/);
    await expect(page.locator('[data-pastille="zone"]')).toContainText(DG_DOSSIER.title);
  });

  test('20.10.10 - Un contributeur invité est renvoyé vers un administrateur, et le relais n\'est jamais appelé', async ({ page }) => {
    const relais = await ouvrir(page, '/admin/diagnostic/', { role: 'invited' });
    await expect(page.getByText('Section réservée aux administrateurs')).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Données' })).toHaveCount(0);
    expect(relais.demandes).toHaveLength(0);
  });

  test('20.10.11 - Relais injoignable ou question refusée : l\'écran dit ce qui se passe', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/', { relais: { pannes: { territoire: 503 } } });
    await expect(page.getByText('L\'assistant n\'est pas encore branché sur ce site')).toBeVisible();
    await page.getByRole('tab', { name: 'Données' }).click();
    await expect(page.getByText('L\'assistant n\'est pas encore branché sur ce site')).toBeVisible();
    await expect(page.locator('[data-action="ajouter-donnees"]')).toHaveCount(0);
  });

  test('20.10.12 - Une question refusée par le relais (enveloppe du jour épuisée) garde la question et dit pourquoi', async ({ page }) => {
    const refus = 'L\'espace a posé toutes les questions de la journée. Les questions reprennent demain.';
    await ouvrir(page, '/admin/diagnostic/', { relais: { pannes: { question: { status: 429, error: refus } } } });
    await champQuestion(page).fill(QUESTION);
    await page.keyboard.press('Enter');
    const echange = echanges(page).first();
    await expect(echange.getByRole('alert')).toContainText(refus);
    await expect(echange).toContainText(QUESTION);
  });

  test('20.10.13 - Mesure d\'audience : la question posée et son issue partent à PostHog, sans le texte de la question', async ({ page }) => {
    // Le vrai module se tait sous Playwright : on le remplace par un relevé des événements, que le module ne peut écraser.
    await page.addInitScript(() => {
      const releve = { capture: (evenement, proprietes) => window.__mesures.push([evenement, proprietes]) };
      window.__mesures = [];
      Object.defineProperty(window, 'OPAnalytics', { get: () => new Proxy(releve, { get: (o, k) => o[k] || (() => {}) }), set: () => {} });
    });
    await ouvrir(page);
    await poser(page);
    await expect.poll(async () => (await page.evaluate(() => window.__mesures)).map(([e]) => e)).toEqual(expect.arrayContaining(['assistant_question_asked', 'assistant_answer_completed']));
    const mesures = await page.evaluate(() => window.__mesures);
    const [, fin] = mesures.find(([e]) => e === 'assistant_answer_completed');
    expect(fin).toMatchObject({ issue: 'reponse', tour: 1 });
    expect(JSON.stringify(mesures)).not.toContain('accidents autour');
  });
});
