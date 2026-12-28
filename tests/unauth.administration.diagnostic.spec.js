// @ts-check
import { test, expect } from '@playwright/test';
import { DG_CONVERSATION, ouvrirAdministration, ecrits, depose, journal, messages } from './fixtures/administration-simulee.js';
import { TERRITOIRE, reponseParDefaut, simulerRelaisDiagnostic } from './fixtures/diagnostic-simule.js';
import { cleDeCouche } from '../netlify/functions/lib/assistant-diagnostic.mjs';
import { SEQUENCE } from '../admin-src/src/ecrans/diagnostic/lib/carte.js';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { readFileSync } from 'node:fs';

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

/**
 * Note ce que la page remet à PostHog (window.OPAnalytics), dès son
 * chargement : la mesure se coupe d'elle-même sous Playwright, ce sont donc
 * les appels de la page que l'on lit, pas des envois.
 */
async function ecouterMesure(page) {
  await page.addInitScript(() => {
    window.__mesures = [];
    let module;
    Object.defineProperty(window, 'OPAnalytics', {
      configurable: true,
      get: () => module,
      set: (m) => {
        const { capture, pageview } = m;
        m.capture = (evenement, proprietes) => { window.__mesures.push({ evenement, proprietes }); return capture.call(m, evenement, proprietes); };
        m.pageview = (proprietes) => { window.__mesures.push({ evenement: '$pageview', proprietes, chemin: location.pathname }); return pageview.call(m, proprietes); };
        module = m;
      },
    });
  });
}
const mesures = (page, evenement) => page.evaluate((e) => window.__mesures.filter((m) => m.evenement === e), evenement);

/** Ouvre le menu d'une donnée de l'espace et choisit une action. */
async function agirSur(page, nom, action) {
  await couches(page).filter({ hasText: nom }).getByRole('button', { name: `Actions sur ${nom}` }).click();
  await page.getByRole('menuitem', { name: action }).click();
}

test.describe('20.10 - Diagnostic terrain', () => {

  test('20.10.1 - Accueil : le territoire, la dernière question de l\'espace et son auteur, les idées', async ({ page }) => {
    const relais = await ouvrir(page);
    await expect(page.getByRole('heading', { name: 'Que voulez-vous savoir sur Ville exemple ?' })).toBeVisible();
    // Dix jeux de données : deux modules publiés et un fichier allumé de l'espace, sept suivis pour le territoire
    // (ni les projets que l'espace remplace, ni une source vide)
    await expect(page.getByText('L\'assistant lit 10 jeux de données sur Ville exemple')).toBeVisible();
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

  test('20.10.1b - Accueil : ce qui distingue le territoire de ceux de sa taille, et la question que chaque chiffre ouvre', async ({ page }) => {
    await ecouterMesure(page);
    const relais = await ouvrir(page);
    const fait = page.getByRole('region', { name: 'Ce qui distingue Ville exemple' }).locator('[data-fait]');
    await expect(fait).toHaveCount(2);
    await expect(fait.first()).toContainText('0,68 km');
    await expect(fait.first()).toContainText('Médiane de 70 intercommunalités de taille proche : 1,21 km.');
    await expect(fait.last()).toContainText('Ici, 5 accidents de 2021 à 2025.');
    await fait.first().click();
    await expect(champQuestion(page)).toHaveValue('Dans quelles communes du territoire manque-t-il le plus d\'aménagements cyclables ?');
    expect(relais.demandes.filter((d) => d.route === 'question')).toHaveLength(0);
    expect((await mesures(page, 'diagnostic_fact_picked')).map((m) => m.proprietes)).toEqual([{ theme: 'reseau' }]);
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
    const posees = await page.evaluate(() => window.__base.tables.diagnostic_questions.map((q) => ({ question: q.question, status: q.status })));
    expect(posees).toContainEqual({ question: QUESTION, status: 'complete' });
  });

  test('20.10.3 - Questions posées : l\'historique commun rouvre une conversation, et le retour arrière revient à l\'accueil sans recharger', async ({ page }) => {
    await ouvrir(page);
    await page.evaluate(() => { window.__memePage = true; });
    await page.locator('[data-action="historique"]').click();
    const historique = page.locator('[data-historique]');
    await expect(historique.locator('[data-conversation]')).toContainText('Combien d\'accidents impliquant un vélo près de la gare');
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
    const territoire = page.locator('[data-section="territoire"]');
    const suivies = territoire.locator('[data-jeu]');
    await expect(territoire.getByRole('heading', { level: 3 })).toHaveText('Suivies par Open Projets pour le territoire : 7 jeux de données');
    await expect(territoire.locator('[data-jeu="accidents"]')).toContainText('128');
    await expect(territoire.locator('[data-jeu="compteurs"]')).toContainText('Lu à la demande');
    await expect(territoire.locator('[data-jeu="dpe_logements"]')).toContainText('ADEME, 2026-12-09');
    // La copie confiée au moteur, ses projets, ses couches de calcul et une source vide ne sont pas des données suivies
    for (const cle of ['remontees', 'projets', 'named', 'hotspots', 'zfe']) await expect(territoire.locator(`[data-jeu="${cle}"]`)).toHaveCount(0);
    await expect(suivies).toHaveCount(7);
    // Rangées par thème, dans l'ordre du moteur
    await expect(territoire.locator('[data-theme-jeux]')).toHaveCount(5);
    expect(await territoire.locator('[data-theme-jeux]').evaluateAll((xs) => xs.map((x) => x.dataset.themeJeux))).toEqual(['Baromètre vélo', 'Mobilité', 'Sécurité', 'Logement', 'Équipements']);
    await expect(territoire.locator('[data-theme-jeux="Sécurité"] [data-jeu]')).toHaveCount(2);
  });

  test('20.10.62 - Accueil : le nombre de jeux de données ouvre leur liste entière, l\'espace d\'abord, puis par thème', async ({ page }) => {
    await ouvrir(page);
    await page.locator('header [data-action="voir-jeux"]').click();
    const dialogue = page.getByRole('dialog');
    await expect(dialogue.getByRole('heading', { name: 'Les 10 jeux de données de l\'assistant' })).toBeVisible();
    await expect(dialogue).toContainText('Tout ce qu\'il lit pour répondre sur Ville exemple.');
    expect(await dialogue.locator('[data-theme-jeux]').evaluateAll((xs) => xs.map((x) => x.dataset.themeJeux)))
      .toEqual(['Données de l\'espace', 'Baromètre vélo', 'Mobilité', 'Sécurité', 'Logement', 'Équipements']);
    await expect(dialogue.locator('[data-theme-jeux="Données de l\'espace"] [data-jeu]')).toHaveCount(3);
    await expect(dialogue.locator('[data-jeu="delinquance"]')).toContainText('SSMSI, 2024');
    await page.keyboard.press('Escape');
    await expect(dialogue).toHaveCount(0);
  });

  test('20.10.63 - Un moteur qui ne donne pas encore ses jeux de données : la page compte et range ses couches', async ({ page }) => {
    const { jeux: _jeux, ...ancien } = TERRITOIRE;
    await ouvrir(page, '/admin/diagnostic/donnees/', { relais: { territoire: ancien } });
    const territoire = page.locator('[data-section="territoire"]');
    await expect(territoire.locator('[data-jeu]')).toHaveCount(4);
    await expect(territoire.locator('[data-jeu="accidents"]')).toContainText('128');
    await expect(territoire.locator('[data-jeu="projets"]')).toHaveCount(0);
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
    expect(await ecrits(page, 'depot', 'diagnostic')).toHaveLength(0);
    await formulaire.getByLabel('Description pour l\'assistant').fill('Passages de vélos comptés à la main en mai 2026.');
    await formulaire.locator('[data-action="ajouter-fichier"]').click();
    await expect(messages(page).last()).toContainText('« Comptages manuels 2026 » est ajouté');
    // Le fichier part compressé dans le compartiment privé de l'espace, et la couche le désigne
    const [[, , chemin]] = await ecrits(page, 'depot', 'diagnostic');
    expect(chemin).toMatch(/^ville-exemple\/[\w-]+\.geojson\.gz$/);
    expect(JSON.parse(await depose(page, 'diagnostic', chemin)).features).toHaveLength(3);
    const [[, , couche]] = await ecrits(page, 'insert', 'diagnostic_layers');
    expect(couche).toMatchObject({ ville: 'ville-exemple', label: 'Comptages manuels 2026', source_type: 'storage', source_ref: `storage:diagnostic/${chemin}` });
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
    expect(await ecrits(page, 'insert', 'diagnostic_layers')).toHaveLength(1);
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
    expect(await ecrits(page, 'update', 'diagnostic_layers')).toHaveLength(1);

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
    expect(await ecrits(page, 'delete', 'diagnostic_layers')).toHaveLength(1);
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

  test('20.10.9 - Les adresses des dossiers de l\'ancien outil, retiré, mènent à une nouvelle question', async ({ page }) => {
    const ancien = '6f1c2d3e-4a5b-4c6d-8e7f-90a1b2c3d4e5';
    for (const chemin of [`/admin/diagnostic/${ancien}/`, `/admin/diagnostic/dossiers/${ancien}/`]) {
      await ouvrir(page, chemin);
      await expect(page).toHaveURL(/\/admin\/diagnostic\/$/);
      await expect(champQuestion(page)).toBeVisible();
    }
  });

  test('20.10.10 - Un contributeur invité est renvoyé vers un administrateur, et le relais n\'est jamais appelé', async ({ page }) => {
    const relais = await ouvrir(page, '/admin/diagnostic/', { role: 'invited' });
    await expect(page.getByText('Section réservée aux administrateurs')).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Données' })).toHaveCount(0);
    expect(relais.demandes).toHaveLength(0);
  });

  test('20.10.11 - Relais injoignable : la page entière le dit, sans les vues ni les gestes de la conversation', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/donnees/', { relais: { pannes: { territoire: 503 } } });
    await expect(page.locator('[data-etat="indisponible"]')).toContainText('L\'assistant n\'est pas encore branché sur ce site');
    await expect(page.getByRole('tab', { name: 'Données' })).toHaveCount(0);
    await expect(page.locator('[data-action="nouvelle"]')).toHaveCount(0);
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

  test('20.10.13 - Mesure : une question suivie de son départ à sa fin, sans rien de ce qui est écrit', async ({ page }) => {
    await ecouterMesure(page);
    await ouvrir(page);
    await expect.poll(async () => (await mesures(page, 'diagnostic_territory_opened')).map((m) => m.proprietes.state)).toEqual(['ready']);
    // Une idée de l'accueil, retouchée avant de partir
    await page.locator('[data-idee]').first().click();
    expect(await mesures(page, 'diagnostic_idea_picked')).toHaveLength(1);
    await champQuestion(page).fill(QUESTION);
    await page.keyboard.press('Enter');
    await expect(echanges(page).last()).toContainText('3 accidents corporels');
    const [posee] = await mesures(page, 'diagnostic_question_asked');
    expect(posee.proprietes).toMatchObject({ origin: 'idea_edited', turn: 1, question_length: QUESTION.length, file_count: 0, has_zone: false, pdf_note: false, web: false });
    await expect.poll(async () => (await mesures(page, 'diagnostic_answer_finished')).length).toBe(1);
    const [finie] = await mesures(page, 'diagnostic_answer_finished');
    expect(finie.proprietes).toMatchObject({ question_id: posee.proprietes.question_id, conversation_id: posee.proprietes.conversation_id, outcome: 'complete', reference_count: 3 });
    expect(finie.proprietes.duration_ms).toBeGreaterThanOrEqual(0);
    // La suite proposée, puis la copie de la réponse
    await echanges(page).first().locator('[data-suite]').first().click();
    await expect(echanges(page)).toHaveCount(2);
    await expect(echanges(page).last()).toContainText('3 accidents corporels');
    expect((await mesures(page, 'diagnostic_question_asked')).map((m) => m.proprietes.origin)).toEqual(['idea_edited', 'follow_up']);
    await echanges(page).last().locator('[data-action="copier"]').click();
    // La copie attend le presse-papiers avant d'être mesurée
    await expect.poll(async () => (await mesures(page, 'diagnostic_answer_exported')).map((m) => m.proprietes.format)).toEqual(['copy']);
    // Rien de ce que la personne écrit ne part : ni la question, ni la suite choisie
    const tout = JSON.stringify(await page.evaluate(() => window.__mesures));
    expect(tout).not.toContain(QUESTION);
    expect(tout).not.toContain('Quels carrefours');
    // Un onglet est une page vue ; la conversation qui prend son adresse à la première question ne l'est pas
    await page.getByRole('tab', { name: 'Données' }).click();
    const vues = await mesures(page, '$pageview');
    expect(vues.map((v) => v.chemin)).toEqual(['/admin/diagnostic/', '/admin/diagnostic/donnees/']);
  });

  test('20.10.14 - Mesure : une question refusée dit pourquoi, une conversation rouverte et le retour arrière sont comptés', async ({ page }) => {
    await ecouterMesure(page);
    await ouvrir(page, '/admin/diagnostic/', { relais: { pannes: { question: { status: 429, error: 'Les questions reprennent demain.' } } } });
    await champQuestion(page).fill(QUESTION);
    await page.keyboard.press('Enter');
    await expect(echanges(page).first().getByRole('alert')).toBeVisible();
    expect((await mesures(page, 'diagnostic_answer_finished')).map((m) => m.proprietes)).toEqual([expect.objectContaining({ outcome: 'refused', http_status: 429 })]);
    // L'historique, une conversation rouverte, puis le retour arrière
    await page.locator('[data-action="historique"]').click();
    await page.locator('[data-historique] [data-conversation]').first().click();
    await expect(echanges(page)).toHaveCount(1);
    expect(await mesures(page, 'diagnostic_history_opened')).toHaveLength(1);
    expect((await mesures(page, 'diagnostic_conversation_opened')).map((m) => m.proprietes)).toEqual([{ conversation_id: DG_CONVERSATION, turn_count: 1, from: 'history' }]);
    await page.goBack();
    await expect(echanges(page)).toHaveCount(0);
    // La question refusée avait donné son adresse à sa conversation : le retour arrière y revient
    const [{ proprietes: refusee }] = await mesures(page, 'diagnostic_question_asked');
    expect((await mesures(page, '$pageview')).map((v) => v.chemin)).toEqual([
      '/admin/diagnostic/', `/admin/diagnostic/conversations/${DG_CONVERSATION}/`, `/admin/diagnostic/conversations/${refusee.conversation_id}/`,
    ]);
    // Une réponse rouverte n'est pas mesurée comme une nouvelle
    expect(await mesures(page, 'diagnostic_answer_finished')).toHaveLength(1);
  });

  test('20.10.15 - Mesure : les données ajoutées, changées et retirées, sans le lien ni le nom du fichier', async ({ page }) => {
    await ecouterMesure(page);
    await ouvrir(page, '/admin/diagnostic/donnees/');
    await page.locator('[data-action="ajouter-donnees"]').click();
    await page.locator('[data-choix="waze"]').click();
    const formulaire = page.locator('[data-formulaire-waze]');
    await formulaire.getByLabel('Lien du flux').fill('https://exemple.fr/flux.json');
    await formulaire.locator('[data-action="relier-waze"]').click();
    await expect(formulaire.locator('[data-slot="field-error"]')).toBeVisible();
    const lien = 'https://www.waze.com/partnerhub-api/feeds-tvt/?id=1234567890&format=1';
    await formulaire.getByLabel('Lien du flux').fill(lien);
    await formulaire.locator('[data-action="relier-waze"]').click();
    await expect(messages(page).last()).toContainText('Flux Waze relié');
    expect((await mesures(page, 'diagnostic_data_add_opened')).map((m) => m.proprietes.kind)).toEqual(['waze']);
    expect((await mesures(page, 'diagnostic_data_add_failed')).map((m) => m.proprietes)).toEqual([{ kind: 'waze', step: 'link' }]);
    expect((await mesures(page, 'diagnostic_data_added')).map((m) => m.proprietes)).toEqual([{ kind: 'waze', alert_count: 12, jam_count: 4, replaced: false }]);
    // Un fichier lu dans le navigateur, puis enregistré
    await page.locator('[data-action="ajouter-donnees"]').click();
    await page.locator('[data-choix="fichier"]').click();
    const depot = page.locator('[data-formulaire-fichier]');
    await depot.locator('[data-champ-fichier]').setInputFiles(csv('comptages-secrets.csv', ['latitude;longitude;passages', '45.7641;4.8352;1840', '45.7612;4.8371;2210']));
    await depot.getByLabel('Nom', { exact: true }).fill('Comptages');
    await depot.getByLabel('Description pour l\'assistant').fill('Passages comptés à la main.');
    await depot.locator('[data-action="ajouter-fichier"]').click();
    await expect(messages(page).last()).toContainText('« Comptages » est ajouté');
    expect((await mesures(page, 'diagnostic_data_added')).at(-1).proprietes).toMatchObject({ kind: 'file', formats: ['csv'], feature_count: 2, recipe: null, joined_table: false });
    // Une donnée éteinte puis retirée
    await couches(page).filter({ hasText: 'Remontées des agents' }).getByRole('switch').click();
    await expect(messages(page).last()).toContainText('L\'assistant lit de nouveau');
    await agirSur(page, 'Comptages vélo 2025', 'Retirer de l\'espace');
    await page.getByRole('alertdialog').getByRole('button', { name: 'Retirer' }).click();
    await expect(messages(page).last()).toContainText('est retiré des données de l\'espace');
    expect((await mesures(page, 'diagnostic_data_changed')).map((m) => [m.proprietes.action, m.proprietes.succeeded])).toEqual([['enabled', true], ['removed', true]]);
    const tout = JSON.stringify(await page.evaluate(() => window.__mesures));
    expect(tout).not.toContain('1234567890');
    expect(tout).not.toContain('comptages-secrets');
  });
  test('20.10.16 - Carte d\'accueil : les données ajoutées par l\'espace y arrivent une fois le moteur préparé, et sa liste les nomme', async ({ page }) => {
    // Le moteur calcule l'aperçu des couches de l'espace au préchauffage : la première lecture ne les a pas encore
    const points = (n) => ({ n, g: 'points', f: Array.from({ length: n }, (_, i) => [i * 40, i * 25]).flat() });
    const apercu = (lecture) => ({ v: 2, centre: [4.835, 45.764], q: 1e5, couches: { accidents: points(12), ...(lecture > 1 ? { [cleDeCouche('0d1a2b3c-0000-4000-8000-000000000001')]: points(5) } : {}) } });
    const relais = await ouvrir(page, '/admin/diagnostic/', { relais: { apercu } });
    await expect.poll(() => relais.demandes.filter((d) => d.route === 'apercu').length).toBe(2);
    const liste = page.locator('[data-legende-accueil]');
    await expect(liste).toContainText('Comptages vélo 2025');
    await expect(liste).toContainText('Accidents');
    // Une donnée éteinte n'est ni lue par l'assistant ni montrée sur la carte
    await expect(liste).not.toContainText('Remontées des agents');
    // La phrase sous la liste ouvre tous les jeux de données que lisent les réponses
    await liste.locator('[data-action="voir-jeux"]').click();
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Les 10 jeux de données de l\'assistant' })).toBeVisible();
  });
  test('20.10.17 - Module éteint : un administrateur voit ce que fait l\'assistant et comment demander son ouverture', async ({ page }) => {
    const relais = await ouvrir(page, '/admin/diagnostic/', { relais: { module: false } });
    const etat = page.locator('[data-etat="eteint"]');
    await expect(etat).toContainText('Module non allumé pour');
    await expect(etat.getByRole('heading', { level: 2 })).toContainText('l\'assistant répond chiffres à l\'appui');
    // Ce qu'il apporte, et des questions posées sur l'espace lui-même
    await expect(etat.getByRole('list', { name: 'Ce que fait l\'assistant' }).getByRole('listitem')).toHaveCount(4);
    await expect(etat.getByText(/aménagements cyclables compte/)).toBeVisible();
    // Un administrateur de l'espace ne l'allume pas : il le demande à Open Projets, dans un nouvel onglet
    const demande = etat.locator('[data-action="demander"]');
    await expect(demande).toHaveAttribute('href', '/diagnostic#contact');
    await expect(demande).toHaveAttribute('target', '_blank');
    await expect(etat.locator('[data-action="allumer"]')).toHaveCount(0);
    // Ni onglets, ni nouvelle question, ni questions posées : rien d'autre ne part vers le relais
    await expect(page.getByRole('tab')).toHaveCount(0);
    await expect(page.locator('[data-action="historique"]')).toHaveCount(0);
    expect(relais.demandes.map((d) => d.route)).toEqual(['territoire']);
  });

  test('20.10.18 - Module éteint : un super administrateur est mené à la page Modules', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/', { role: 'global', relais: { module: false } });
    const allumer = page.locator('[data-etat="eteint"] [data-action="allumer"]');
    await expect(allumer).toHaveText(/Allumer dans la page Modules/);
    await expect(page.locator('[data-action="demander"]')).toHaveCount(0);
    await allumer.click();
    await expect(page).toHaveURL(/\/admin\/modules\/$/);
    await expect(page.locator('#mod-list-body')).toBeVisible();
  });

  test('20.10.20 - Un moteur endormi : la page patiente et réessaie d\'elle-même, sans erreur', async ({ page }) => {
    const relais = await ouvrir(page, '/admin/diagnostic/', { relais: { pannes: { territoire: { status: 502, fois: 2 } } } });
    await expect(page.locator('[data-etat="reveil"]')).toContainText('L\'assistant se prépare');
    await expect(champQuestion(page)).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-etat="erreur"]')).toHaveCount(0);
    expect(relais.demandes.filter((d) => d.route === 'territoire')).toHaveLength(3);
  });

  test('20.10.21 - Un moteur qui ne répond toujours pas : la page le dit, et Réessayer relance la lecture', async ({ page }) => {
    const relais = await ouvrir(page, '/admin/diagnostic/', { relais: { pannes: { territoire: { status: 502, fois: 3 } } } });
    const etat = page.locator('[data-etat="erreur"]');
    await expect(etat).toContainText('L\'assistant ne répond pas pour le moment', { timeout: 10000 });
    await expect(etat).toContainText('Et ensuite');
    await etat.locator('[data-action="reessayer"]').click();
    await expect(champQuestion(page)).toBeVisible();
    expect(relais.demandes.filter((d) => d.route === 'territoire')).toHaveLength(4);
  });

  test('20.10.22 - Territoire pas encore prêt : la page dit d\'écrire à Solal, message prérempli', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/', { relais: { territoire: null } });
    const etat = page.locator('[data-etat="absent"]');
    await expect(etat).toContainText('ne sont pas encore prêtes');
    await expect(etat.locator('[data-action="ecrire"]')).toHaveAttribute('href', /^mailto:solal@vazy\.app\?subject=Diagnostic%20terrain%20pour%20/);
    await expect(etat.locator('[data-action="preparer"]')).toHaveCount(0);
  });

  // La préparation des données d'un espace sans territoire (netlify/functions/lib/fabrique-territoire.mjs) : une tâche
  // GitHub, que le relais lance et suit ; la page la relit toutes les quinze secondes.
  const etapes = (declarer, fabriquer, publier) => [{ cle: 'declarer', etat: declarer }, { cle: 'fabriquer', etat: fabriquer }, { cle: 'publier', etat: publier }];
  const JOURNAL = 'https://github.com/solal3105/diagnostic-assistant/actions/runs/1';

  test('20.10.56 - Territoire pas encore prêt : un super administrateur en prépare les données, la page en suit les étapes puis s\'ouvre sur l\'assistant', async ({ page }) => {
    await page.clock.install();
    const debut = new Date(Date.now() - 4 * 60_000).toISOString();
    const relais = await ouvrir(page, '/admin/diagnostic/', {
      role: 'global',
      relais: {
        // Le territoire arrive avec le moteur redéployé, après la préparation
        territoire: (lecture) => (lecture >= 2 ? TERRITOIRE : null),
        preparation: {
          peutLancer: true,
          etats: [
            null,
            { etat: 'en_cours', debut, fin: null, etapes: etapes('fait', 'en_cours', 'a_venir'), journal: JOURNAL },
            { etat: 'termine', debut, fin: new Date().toISOString(), etapes: etapes('fait', 'fait', 'fait'), journal: JOURNAL },
          ],
        },
      },
    });
    const etat = page.locator('[data-etat="absent"]');
    await expect(etat).toHaveAttribute('data-preparation', 'libre');
    await expect(etat).toContainText('La préparation tourne dans le cloud');
    await expect(etat.locator('[data-action="ecrire"]')).toHaveCount(0);
    const preparer = etat.locator('[data-action="preparer"]');
    await expect(preparer).toHaveText(/Préparer les données de/);
    await preparer.click();
    // Lancée : la page attend une machine, puis montre l'étape en cours et son journal
    await expect(etat).toHaveAttribute('data-preparation', 'attente');
    await expect(etat.getByRole('list', { name: 'Étapes de la préparation' }).getByRole('listitem')).toHaveCount(3);
    expect(relais.demandes.filter((d) => d.route === 'preparation' && d.methode === 'POST')).toHaveLength(1);
    await page.clock.runFor(15_000);
    await expect(etat).toHaveAttribute('data-preparation', 'en_cours');
    await expect(etat).toContainText('Préparation commencée il y a 4 minutes');
    await expect(etat.locator('[data-etape="declarer"]')).toHaveAttribute('data-etat-etape', 'fait');
    await expect(etat.locator('[data-etape="fabriquer"]')).toHaveAttribute('data-etat-etape', 'en_cours');
    await expect(etat.locator('[data-action="journal"]')).toHaveAttribute('href', JOURNAL);
    // Les données prêtes : la mise en ligne attend le moteur, puis l'assistant s'ouvre
    await page.clock.runFor(15_000);
    await expect(etat).toHaveAttribute('data-preparation', 'en_ligne');
    await expect(etat.locator('[data-etape="publier"]')).toHaveAttribute('data-etat-etape', 'en_cours');
    await page.clock.runFor(15_000);
    await expect(champQuestion(page)).toBeVisible();
    await expect(page.locator('[data-etat="absent"]')).toHaveCount(0);
  });

  test('20.10.57 - Une préparation en cours se montre à tous les administrateurs de l\'espace, sans bouton ni journal', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/', {
      relais: { territoire: null, preparation: { etats: [{ etat: 'en_cours', debut: new Date().toISOString(), fin: null, etapes: etapes('fait', 'en_cours', 'a_venir'), journal: JOURNAL }] } },
    });
    const etat = page.locator('[data-etat="absent"]');
    await expect(etat).toHaveAttribute('data-preparation', 'en_cours');
    await expect(etat.getByRole('heading', { level: 2 })).toContainText('se préparent');
    await expect(etat.locator('[data-action]')).toHaveCount(0);
  });

  test('20.10.58 - Une préparation qui échoue : la page le dit, un super administrateur la relance, un autre compte écrit à Solal', async ({ page }) => {
    const echec = { etat: 'echec', debut: new Date(Date.now() - 600_000).toISOString(), fin: new Date().toISOString(), etapes: etapes('fait', 'echec', 'a_venir'), journal: JOURNAL };
    const relais = await ouvrir(page, '/admin/diagnostic/', { role: 'global', relais: { territoire: null, preparation: { peutLancer: true, etats: [echec] } } });
    const etat = page.locator('[data-etat="absent"]');
    await expect(etat).toHaveAttribute('data-preparation', 'echec');
    await expect(etat.getByRole('heading', { level: 2 })).toContainText('n\'a pas abouti');
    await expect(etat.locator('[data-etape="fabriquer"]')).toHaveAttribute('data-etat-etape', 'echec');
    await expect(etat.locator('[data-action="journal"]')).toHaveAttribute('href', JOURNAL);
    await etat.locator('[data-action="relancer"]').click();
    await expect(etat).toHaveAttribute('data-preparation', 'attente');
    expect(relais.demandes.filter((d) => d.route === 'preparation' && d.methode === 'POST')).toHaveLength(1);

    const autre = await page.context().newPage();
    await ouvrir(autre, '/admin/diagnostic/', { relais: { territoire: null, preparation: { etats: [echec] } } });
    const vu = autre.locator('[data-etat="absent"]');
    await expect(vu).toHaveAttribute('data-preparation', 'echec');
    await expect(vu.locator('[data-action="ecrire"]')).toBeVisible();
    await expect(vu.locator('[data-action="relancer"], [data-action="journal"]')).toHaveCount(0);
  });
});

test.describe('20.10 - Diagnostic terrain : fichiers joints à une question', () => {
  // Les bibliothèques qui lisent un tableur, un KML et un PDF sont des paquets
  // npm chargés à la demande par l'administration bâtie : ce que l'on joint se
  // lit dans le navigateur, et rien ne part avant la question.
  test('20.10.23 - Un tableur, un KML et un PDF joints sont lus et résumés, au singulier comme au pluriel', async ({ page }) => {
    const feuille = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(feuille, XLSX.utils.aoa_to_sheet([['commune', 'comptages'], ['Lyon 3e', 1200], ['Villeurbanne', 85]]), 'Comptages');
    const kml = (nom, coordonnees) => ({
      name: nom,
      mimeType: 'application/vnd.google-earth.kml+xml',
      buffer: Buffer.from(`<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document>${coordonnees.map((c, i) => `<Placemark><name>Tracé ${i + 1}</name><LineString><coordinates>${c}</coordinates></LineString></Placemark>`).join('')}</Document></kml>`),
    });
    await ouvrir(page);
    await page.locator('[data-champ="fichiers"]').setInputFiles([
      { name: 'comptages.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: XLSX.write(feuille, { type: 'buffer', bookType: 'xlsx' }) },
      kml('boucle.kml', ['4.83,45.76 4.84,45.77']),
      kml('itineraires.kml', ['4.83,45.76 4.84,45.77', '4.85,45.75 4.86,45.76']),
      { name: 'engagements.pdf', mimeType: 'application/pdf', buffer: readFileSync('docs/engagements/Open-Projets-Accessibilite-Ecoconception.pdf') },
    ]);
    await expect(page.locator('[data-pastille="comptages.xlsx"]')).toContainText('Tableau, 2 lignes');
    await expect(page.locator('[data-pastille="boucle.kml"]')).toContainText('Couche, 1 ligne');
    await expect(page.locator('[data-pastille="boucle.kml"]')).not.toContainText('1 lignes');
    await expect(page.locator('[data-pastille="itineraires.kml"]')).toContainText('Couche, 2 lignes');
    await expect(page.locator('[data-pastille="engagements.pdf"]')).toContainText(/PDF, \d+ pages/);
    // Rien n'est écrit dans l'espace, et aucune question n'est partie
    expect(await journal(page)).toEqual([]);
    await expect(echanges(page)).toHaveCount(0);
  });
  test('20.10.23b - Un shapefile zippé joint se lit comme un dépôt de données, un fichier hors WGS 84 est refusé en le nommant', async ({ page }) => {
    await ouvrir(page);
    await page.locator('[data-champ="fichiers"]').setInputFiles('tests/fixtures/diagnostic-troncons.zip');
    await expect(page.locator('[data-pastille="diagnostic-troncons.zip"]')).toContainText(/Couche, \d+ lignes?/);
    const l93 = { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [842000, 6519000] }, properties: {} }] };
    await page.locator('[data-champ="fichiers"]').setInputFiles({ name: 'l93.geojson', mimeType: 'application/geo+json', buffer: Buffer.from(JSON.stringify(l93)) });
    await expect(page.getByText('l93.geojson : Les positions de ce fichier ne sont pas en latitude et longitude')).toBeVisible();
    await expect(page.locator('[data-pastille="l93.geojson"]')).toHaveCount(0);
    expect(await journal(page)).toEqual([]);
  });
});

test.describe('20.10 - Diagnostic terrain : la note PDF', () => {
  // pdfmake est un paquet npm chargé à la demande par l'administration bâtie
  test('20.10.64 - La coupe d\'une rue se dessine sous la réponse, à l\'échelle, un trottoir étroit signalé', async ({ page }) => {
    const coupe = {
      ref: 'profil_1#2', titre: 'Cours Emile Zola, Séquence 3', largeur_m: 16.3, vitesse_kmh: 50, source: 'Métropole de Lyon', non_mesure: [],
      bandes: [
        { usage: 'trottoir', cote: 'gauche', largeur_m: 1.1 },
        { usage: 'hors_circulation', largeur_m: 2, dans_la_chaussee: true },
        { usage: 'voies', largeur_m: 7, voies: 2, circulation: 'double sens', dans_la_chaussee: true },
        { usage: 'bus', largeur_m: 3.2, voies: 1, dans_la_chaussee: true },
        { usage: 'trottoir', cote: 'droit', largeur_m: 3 },
      ],
    };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      evenements.at(-1).coupes = [coupe];
      return evenements;
    } } });
    await poser(page);
    const figure = echanges(page).first().locator('[data-coupe]');
    await expect(figure).toBeVisible();
    await expect(figure).toContainText('Cours Emile Zola, Séquence 3');
    await expect(figure).toContainText('16,3 m au total');
    await expect(figure).toContainText('Voies circulées (2 voies, double sens)');
    await expect(figure).toContainText('Trottoir de gauche : 1,1 m, sous les 1,4 m');
    await expect(figure).toContainText('Largeurs mesurées par Métropole de Lyon.');
    await expect(figure.locator('[data-dessin-coupe]')).toHaveAttribute('aria-label', /Trottoir de droite 3 m/);
    // Une réponse sans coupe n'en dessine pas
    expect(await page.locator('[data-coupe]').count()).toBe(1);
  });

  test('20.10.65 - Une rue en séquences : une seule coupe, sa frise à l\'échelle, une séquence non mesurée le dit, le texte et les flèches la font suivre', async ({ page }) => {
    const bandes = (gauche, droite) => [{ usage: 'trottoir', cote: 'gauche', largeur_m: gauche }, { usage: 'voies', largeur_m: 7, voies: 2, circulation: 'double sens', dans_la_chaussee: true }, { usage: 'trottoir', cote: 'droit', largeur_m: droite }];
    const rue = {
      ref: 'profil_1', titre: 'Cours Emile Zola', choisie: 0,
      sequences: [
        { ref: 'profil_1#0', numero: 1, du: 'Rue Francis de Pressensé', au: 'Avenue Henri Barbusse', longueur_m: 300, coupe: { ref: 'profil_1#0', largeur_m: 12, source: 'Métropole de Lyon', non_mesure: [], bandes: bandes(2, 3) } },
        { ref: 'profil_1#1', numero: 2, du: 'Avenue Henri Barbusse', au: 'Rue Jean Jaurès', longueur_m: 100, coupe: null },
        { ref: 'profil_1#2', numero: 3, du: 'Rue Jean Jaurès', au: 'Place Grandclément', longueur_m: 600, coupe: { ref: 'profil_1#2', largeur_m: 9.2, source: 'Métropole de Lyon', non_mesure: [], bandes: bandes(1.2, 1) } },
      ],
    };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      const final = evenements.at(-1);
      final.answer = 'Le cours compte **3 accidents corporels** depuis 2020, et son trottoir le plus étroit est à l\'est [[profil_1#2]].';
      final.refs = rue.sequences.map((q, i) => ({ ref: q.ref, layer: 'Profil en travers', lon: 4.87 + i * 0.003, lat: 45.77, text: `Séquence ${q.numero}`, props: { sequence: q.numero } }));
      final.coupes = [rue];
      return evenements;
    } } });
    await poser(page);
    const figure = echanges(page).first().locator('[data-coupe]');
    await expect(figure).toHaveCount(1);
    await expect(figure).toContainText('Cours Emile Zola');
    await expect(figure).toContainText('3 séquences, 1 000 m');
    // La frise : une case par séquence, à l'échelle de sa longueur, la première ouverte
    const cases = figure.locator('[data-frise] button');
    await expect(cases).toHaveCount(3);
    await expect(cases.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(cases.nth(1)).toHaveAttribute('aria-label', /pas de largeur mesurée/);
    const largeurs = await cases.evaluateAll((b) => b.map((x) => x.getBoundingClientRect().width));
    expect(largeurs[2]).toBeGreaterThan(largeurs[0] * 1.6);
    await expect(figure.locator('[data-dessin-coupe]')).toContainText('Séquence 1');
    // Les flèches : la séquence suivante n'est pas mesurée et le dit, sans dessin
    await figure.getByRole('button', { name: 'Séquence suivante' }).click();
    await expect(figure).toContainText('Le gestionnaire ne publie pas de largeur sur cette séquence.');
    await expect(figure.locator('[data-dessin-coupe]')).toHaveCount(0);
    // Le renvoi du texte ouvre sa séquence dans la coupe
    await echanges(page).first().locator('[data-renvoi]').first().click();
    await expect(cases.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(figure.locator('[data-dessin-coupe]')).toContainText('Séquence 3');
    await expect(figure).toContainText('Trottoir de droite : 1 m, sous les 1,4 m');
    await expect(figure).toContainText('Largeurs mesurées par Métropole de Lyon.');
  });

  test('20.10.65b - Une rue que personne ne mesure montre sa composition d\'après OpenStreetMap, sans échelle ni aucune largeur', async ({ page }) => {
    const schema = (droite) => ({ schema: true, source: 'OpenStreetMap', vitesse_kmh: 30, non_renseigne: droite ? ['stationnement à gauche'] : ['trottoir à droite'], aucun: ['aménagement cyclable à gauche'],
      bandes: [{ usage: 'trottoir', cote: 'gauche', detail: 'trottoir' }, { usage: 'voies', voies: 2, circulation: 'double sens' }, { usage: 'cyclable', cote: 'droite', detail: 'bande cyclable' }, { usage: 'stationnement', cote: 'droite', detail: 'stationnement en long' },
        droite ? { usage: 'trottoir', cote: 'droite', detail: 'trottoir tracé à part' } : { usage: 'trottoir', cote: 'droite', non_renseigne: true }] });
    const rue = {
      ref: 'profil_1', titre: 'Rue de la Liberté', choisie: 0,
      sequences: [
        { ref: 'profil_1#0', numero: 1, du: 'Place Darcy', au: 'Rue Bossuet', longueur_m: 200, coupe: null, schema: schema(true) },
        { ref: 'profil_1#1', numero: 2, du: 'Rue Bossuet', au: 'Place François Rude', longueur_m: 150, coupe: null, schema: schema(false) },
      ],
    };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      evenements.at(-1).coupes = [rue];
      return evenements;
    } } });
    await poser(page);
    const figure = echanges(page).first().locator('[data-coupe]');
    await expect(figure).toHaveCount(1);
    // Pas de vue de haut sans largeur : la rue ne se dessine pas à l'échelle
    await expect(figure.locator('[data-frise]')).toHaveCount(0);
    const dessin = figure.locator('[data-dessin-composition]');
    await expect(dessin).toContainText('Séquence 1');
    await expect(dessin).toContainText('Sans échelle, 30 km/h');
    await expect(dessin).toContainText('Chaussée (2 voies, double sens)');
    await expect(dessin).toContainText('Bande cyclable à droite');
    await expect(dessin).toContainText('le dessin n\'est pas à l\'échelle');
    await expect(dessin).toContainText('Saisi comme absent : aménagement cyclable à gauche.');
    // Aucune largeur nulle part, et aucune phrase sur un gestionnaire qui mesurerait
    expect(await dessin.innerText()).not.toMatch(/\d m\b/);
    expect(await figure.innerText()).not.toMatch(/largeurs? mesurée/i);
    // La séquence suivante : un trottoir que personne n'a saisi est dit, en pointillé
    await figure.getByRole('button', { name: 'Séquence suivante' }).click();
    await expect(dessin).toContainText('Séquence 2');
    await expect(dessin).toContainText('Trottoir à droite non renseigné');
    await expect(dessin.locator('.border-dashed')).toHaveCount(1);
  });

  test('20.10.24 - Une réponse rédigée en note se télécharge en PDF, sous son titre', async ({ page }) => {
    const note = {
      titre: 'Accidents autour de la gare',
      objet: 'Ce que le fichier national dit des abords de la gare depuis 2020.',
      chiffres_cles: [{ valeur: '3', libelle: 'accidents corporels' }],
      en_bref: ['Deux blessés légers et un blessé hospitalisé, tous rue de la République.'],
      sections: [{
        titre: 'Ce que disent les chiffres',
        texte: 'Le fichier national recense **3 accidents corporels** [[accidents#1]] [[accidents#2]].',
        tableau: { colonnes: ['Gravité', 'Nombre'], lignes: [['Blessé léger', '2'], ['Blessé hospitalisé', '1']] },
      }],
      limites: 'Les accidents sans blessé ne sont pas dans le fichier national.',
      refs: [{ ref: 'accidents#1', layer: 'Accidents corporels', text: 'Blessé léger · 2023' }, { ref: 'accidents#2', layer: 'Accidents corporels', text: 'Blessé hospitalisé · 2022' }],
    };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      evenements.splice(evenements.length - 1, 0, { type: 'document', doc: note });
      return evenements;
    } } });
    await poser(page);
    const bouton = page.getByRole('button', { name: 'Télécharger la note' });
    await expect(bouton).toBeVisible();
    const [fichier] = await Promise.all([page.waitForEvent('download'), bouton.click()]);
    expect(fichier.suggestedFilename()).toBe('Accidents autour de la gare.pdf');
    const octets = readFileSync(await fichier.path());
    expect(octets.subarray(0, 5).toString()).toBe('%PDF-');
    expect(octets.length).toBeGreaterThan(5000);
  });

  test('20.10.25 - La carte du PDF est sur le Plan IGN, jamais sur le plan Mapbox (interdit à l\'impression)', async ({ page }) => {
    const note = { titre: 'Carte imprimée', objet: 'Une note avec sa carte.', sections: [{ titre: 'Carte', texte: 'La zone.', carte: 'ici' }] };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      evenements.splice(evenements.length - 1, 0, { type: 'document', doc: note });
      return evenements;
    } } });
    await poser(page);
    const bouton = page.getByRole('button', { name: 'Télécharger la note' });
    await expect(bouton).toBeVisible();
    const demandes = [];
    page.on('request', (q) => demandes.push(q.url()));
    await Promise.all([page.waitForEvent('download'), bouton.click()]);
    expect(demandes.some((u) => u.includes('data.geopf.fr/wmts') && u.includes('PLANIGNV2'))).toBe(true);
    expect(demandes.filter((u) => /api\.mapbox\.com\/styles\//.test(u))).toEqual([]);
  });

  test('20.10.59 - Une présentation demandée se télécharge en PowerPoint, et le même document en PDF, en Word et en Excel', async ({ page }) => {
    // Nuit du 09/12/2026 : « fais-moi une courte présentation PowerPoint pour l'élu » donnait une note PDF.
    // Titre sans accent : le Chromium des essais nomme « download » tout fichier dont le nom porte un accent.
    const note = {
      titre: 'Bancs autour des maisons de retraite', objet: 'Les résidences pour personnes âgées et les bancs à moins de 400 m à pied.', format: 'powerpoint',
      chiffres_cles: [{ valeur: '6', libelle: 'résidences sans banc' }], en_bref: ['Six résidences ne comptent aucun banc à moins de 400 m à pied.'],
      sections: [
        { titre: 'Six résidences ne comptent aucun banc', texte: 'Les six résidences sont à Dijon et autour [[r1]] :\n\n1. Deux à Dijon.\n2. Quatre autour.', diapo: ['Deux sont à Dijon.'],
          tableau: { colonnes: ['Résidence', 'Bancs'], lignes: [['Les Cassissines', '0'], ['Le Panorama', '0']] } },
        { titre: 'Fontaine-lès-Dijon vient ensuite', texte: 'Un seul banc :\n\n1. Le poser.\n2. Le compter.', graphique: { titre: 'Bancs à moins de 400 m', barres: [{ libelle: 'Fontaine-lès-Dijon', valeur: 1, accent: true }, { libelle: 'Talant', valeur: 3 }] } },
      ],
      suites: ['Poser des bancs devant les six résidences.'], limites: 'Les bancs viennent d’OpenStreetMap.', jeux: ['Base permanente des équipements'],
      refs: [{ ref: 'r1', text: 'EHPAD Les Cassissines', layer: 'Base permanente des équipements' }],
    };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      evenements.splice(evenements.length - 1, 0, { type: 'document', doc: note });
      return evenements;
    } } });
    await poser(page);
    await expect(page.locator('[data-note]')).toContainText('Présentation PowerPoint');
    const telecharger = async (declencher) => { const [f] = await Promise.all([page.waitForEvent('download'), declencher()]); return { nom: f.suggestedFilename(), octets: readFileSync(await f.path()) }; };
    const pptx = await telecharger(() => page.getByRole('button', { name: 'Télécharger la présentation' }).click());
    expect(pptx.nom).toBe('Bancs autour des maisons de retraite.pptx');
    const diapos = await JSZip.loadAsync(pptx.octets);
    const xml = await Promise.all(Object.keys(diapos.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).map((n) => diapos.file(n).async('string')));
    // Couverture, l'essentiel, la partie au tableau, la partie au graphique, les suites, les limites et les sources
    expect(xml).toHaveLength(6);
    expect(xml.join(' ')).toContain('Fontaine-lès-Dijon vient ensuite');
    // Une suite courte s'écrit en grand sur sa diapositive, pas en 16 points au haut d'une page vide (Talant, même nuit).
    expect(xml.find((x) => x.includes('Poser des bancs devant les six résidences.'))).toContain('sz="2400"');
    expect(Object.keys(diapos.files).some((n) => /^ppt\/charts\/chart\d+\.xml$/.test(n))).toBe(true);
    const autre = async (format, nom) => telecharger(async () => { await page.getByRole('button', { name: 'Télécharger dans un autre format' }).click(); await page.getByRole('menuitem', { name: nom }).click(); });
    const pdf = await autre('pdf', 'PDF');
    expect(pdf.octets.subarray(0, 5).toString()).toBe('%PDF-');
    const word = await autre('word', 'Word');
    expect(word.nom).toBe('Bancs autour des maisons de retraite.docx');
    const corps = await (await JSZip.loadAsync(word.octets)).file('word/document.xml').async('string');
    expect(corps).toContain('Six résidences ne comptent aucun banc');
    // Chaque liste a sa numérotation : Word continuait d'une liste à l'autre, la deuxième commençait à 3 et la
    // source, numérotée comme son renvoi, devenait la 5e (même nuit).
    const liste = (texte) => corps.split('</w:p>').find((p) => p.includes(texte))?.match(/<w:numId w:val="(\d+)"\/>/)?.[1];
    expect(liste('Quatre autour.')).toBe(liste('Deux à Dijon.'));
    expect(new Set([liste('Deux à Dijon.'), liste('Le poser.'), liste('EHPAD Les Cassissines')]).size).toBe(3);
    const excel = await autre('excel', 'Excel');
    expect(excel.nom).toBe('Bancs autour des maisons de retraite.xlsx');
    const classeur = XLSX.read(excel.octets);
    expect(classeur.SheetNames[0]).toBe('Synthèse');
    // Un nom de feuille trop long se coupe à la fin d'un mot, et la feuille d'un graphique porte son titre.
    expect(classeur.SheetNames).toEqual(['Synthèse', '1. Six résidences ne comptent', '2. Bancs à moins de 400 m']);
    // Les nombres d'un tableau s'écrivent en nombres
    expect(XLSX.utils.sheet_to_json(classeur.Sheets[classeur.SheetNames[1]], { header: 1 })[1]).toEqual(['Les Cassissines', 0]);
  });

  // Une réponse qui dessine une rue en deux séquences et un profil en long, avec le document que l'assistant en fait
  async function poserRueEtRelief(page, format = null) {
    const bandes = [{ usage: 'trottoir', cote: 'gauche', largeur_m: 2 }, { usage: 'voies', largeur_m: 7, voies: 2, circulation: 'double sens', dans_la_chaussee: true }, { usage: 'trottoir', cote: 'droit', largeur_m: 3 }];
    const rue = { ref: 'profil_1', titre: 'Cours Emile Zola', choisie: 0, sequences: [
      { ref: 'profil_1#0', numero: 1, du: 'Rue A', au: 'Rue B', longueur_m: 250, coupe: { largeur_m: 12, non_mesure: [], source: 'Metropole de Lyon', bandes } },
      { ref: 'profil_1#1', numero: 2, du: 'Rue B', au: 'Rue C', longueur_m: 150, coupe: null },
    ] };
    const profil = {
      ref: 'relief_1', titre: 'Montee d\'essai', de: 'Rue du Bas', vers: 'Place du Haut', longueur_m: 400, pas_m: 10, source: 'IGN, RGE ALTI',
      points: Array.from({ length: 41 }, (_, i) => [i * 10, 200 + i * 0.5, 4.83 + i * 0.0001, 45.77]),
      troncons: [{ troncon: 1, ref: 'relief_1#0', de_m: 0, a_m: 300, longueur_m: 300, altitude_debut_m: 200, altitude_fin_m: 215, denivele_m: 15, pente_pct: 5, classe: 2 }, { troncon: 2, ref: 'relief_1#1', de_m: 300, a_m: 400, longueur_m: 100, non_mesure: 'pont' }],
      croisements: [{ s_m: 2, nom: 'Rue du Bas' }], chiffres: { altitude_depart_m: 200, altitude_arrivee_m: 220, denivele_positif_m: 20, denivele_negatif_m: 0, pente_moyenne_pct: 5, pente_max_pct: 5, pente_max_sur_m: 300 },
    };
    const note = { titre: 'Le cours Emile Zola monte de 20 m', objet: 'La rue et son relief.', sections: [{ titre: 'Une chaussée de 7 m', texte: 'La chaussée fait 7 m.' }], limites: 'Le modèle décrit le sol.', ...(format ? { format } : {}) };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      Object.assign(evenements.at(-1), { coupes: [rue], profils_en_long: [profil] });
      evenements.splice(evenements.length - 1, 0, { type: 'document', doc: note });
      return evenements;
    } } });
    await poser(page);
  }

  test('20.10.72 - Une réponse qui dessine une rue et un profil en long les emporte dans ses quatre formats', async ({ page }) => {
    // Jusqu'au 14/12/2026, la coupe d'une rue, sa vue de haut et le profil en long restaient à l'écran : le PDF d'une
    // réponse sur le profil d'une rue partait sans eux.
    await poserRueEtRelief(page);
    // La vue de haut, la coupe de la séquence choisie et le profil : trois dessins, dits sur la carte du document
    await expect(page.locator('[data-note]')).toContainText('Note PDF, 1 partie, 3 dessins');
    const telecharger = async (declencher) => { const [f] = await Promise.all([page.waitForEvent('download'), declencher()]); return { nom: f.suggestedFilename(), octets: readFileSync(await f.path()) }; };
    const autre = async (nom) => telecharger(async () => { await page.getByRole('button', { name: 'Télécharger dans un autre format' }).click(); await page.getByRole('menuitem', { name: nom }).click(); });
    // La largeur, en pixels, de chaque image PNG d'un fichier Office (octets 16 à 19 de son en-tête)
    const largeurs = async (zip, dossier) => Promise.all(Object.keys(zip.files).filter((n) => n.startsWith(dossier) && n.endsWith('.png')).map(async (n) => (await zip.file(n).async('nodebuffer')).readUInt32BE(16)));
    const pdf = await telecharger(() => page.getByRole('button', { name: 'Télécharger la note' }).click());
    expect(pdf.octets.subarray(0, 5).toString()).toBe('%PDF-');
    // Word : trois images, au triple de leur taille sur la page (642 pixels), avec leur titre, leur légende et leur source
    const word = await JSZip.loadAsync((await autre('Word')).octets), corps = await word.file('word/document.xml').async('string');
    expect((corps.match(/<w:drawing>/g) || []).length).toBe(3);
    for (const t of ['Vue de haut : Cours Emile Zola', 'Coupe : Cours Emile Zola, séquence 1, de Rue A à Rue B, 250 m', 'Profil en long : Montee d&apos;essai', 'Largeurs mesurées par Metropole de Lyon.', 'Ce modèle décrit le sol, pas la chaussée']) expect(corps).toContain(t);
    expect(await largeurs(word, 'word/media/')).toEqual([1920, 1920, 1920]);
    // PowerPoint : une diapositive par dessin, ses images quatre fois plus grandes que leur dessin
    const pptx = await JSZip.loadAsync((await autre('PowerPoint')).octets);
    const diapos = (await Promise.all(Object.keys(pptx.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).map((n) => pptx.file(n).async('string')))).join(' ');
    for (const t of ['Vue de haut : Cours Emile Zola', 'Coupe : Cours Emile Zola', 'Profil en long : Montee']) expect(diapos).toContain(t);
    expect(await largeurs(pptx, 'ppt/media/')).toEqual([3600, 3600, 3600]);
    // Excel : les séquences de la rue et les tronçons du profil en tableaux
    const classeur = XLSX.read((await autre('Excel')).octets);
    expect(classeur.SheetNames).toEqual(['Synthèse', 'Séquences Cours Emile Zola', 'Profil Montee d\'essai']);
    expect(XLSX.utils.sheet_to_json(classeur.Sheets['Séquences Cours Emile Zola'], { header: 1 })[3].slice(0, 9)).toEqual([1, 'Rue A', 'Rue B', 250, 2, 7, 0, 3, 12]);
  });

  test('20.10.73 - Un classeur annonce ses feuilles de mesures, pas des dessins', async ({ page }) => {
    // Un classeur porte les chiffres des dessins en tableaux, une feuille par rue et par profil : sa carte ne promet pas de dessin
    await poserRueEtRelief(page, 'excel');
    await expect(page.locator('[data-note]')).toContainText('Classeur Excel, 1 partie, 2 feuilles de mesures');
    await expect(page.locator('[data-note]')).not.toContainText('dessin');
  });
});

/**
 * Les calculs de Mapbox et la vue de la carte. Le moteur n'envoie que la
 * recette d'un calcul (navigation.mjs) : la page le refait avec le jeton de ses
 * cartes, auprès du Mapbox simulé (tests/fixtures/mapbox-simule.js), et ne le
 * garde nulle part. Ce que la carte reçoit à dessiner se lit dans son style.
 */
const GARE = [4.835, 45.764];
const NOM_GARE = 'Gare de Ville exemple';
const repondre = (evenements, answer = 'Voici ce que montre la carte.') => () => [
  { type: 'model', role: 'agent', step: 1, model: 'essai', ms: 600 },
  ...evenements,
  { type: 'delta', text: answer },
  { type: 'final', answer, refs: [], sources: ['Mapbox'], suites: [], total: 0.02, steps: 1 },
];
const isochrones = (minutes = [5, 10, 15]) => minutes.map((m, k) => ({
  type: 'zone', id: `z${k + 1}`, label: `À ${m} min à pied de ${NOM_GARE}`,
  calcul: [{ service: 'isochrone', profil: 'walking', points: [GARE], minutes, contour: m, lissage: 10 }],
}));
const ECOLES = [['École Jean Jaurès', [4.826, 45.771]], ['École des Tilleuls', [4.846, 45.774]], ['École du Centre', [4.84, 45.76]]];
const GYMNASE = ['Gymnase du Parc', [4.833, 45.756]];
const tempsJusquAuGymnase = () => ({
  type: 'overlay', layer: 'temps_trajet', label: `Temps à pied jusqu'à ${GYMNASE[0]}`,
  calcul: { service: 'matrice', profil: 'walking', points: [...ECOLES.map(([, p]) => p), GYMNASE[1]], requetes: [{ sources: [0, 1, 2], destinations: [3] }], lecture: 'departs' },
  features: [
    ...ECOLES.map(([text, p], i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p }, properties: { layer: 'temps_trajet', role: 'depart', i, text } })),
    { type: 'Feature', geometry: { type: 'Point', coordinates: GYMNASE[1] }, properties: { layer: 'temps_trajet', role: 'arrivee', j: 3, text: GYMNASE[0] } },
  ],
});
const enVoiture = (depart = '2026-12-08T08:00') => ({
  type: 'zone', id: 'z1', label: `En voiture de ${NOM_GARE} à la Mairie, mardi à 8 h`, route: true, meters: 30,
  calcul: [{ service: 'itineraire', profil: 'driving-traffic', points: [GARE, [4.875, 45.744]], depart, reference: '03:00' }],
});

/** Les demandes faites à Mapbox par la page à partir de maintenant, par service (isochrone, directions…). */
function demandesMapbox(page) {
  const urls = [];
  page.on('request', (q) => { const u = new URL(q.url()); if (u.hostname === 'api.mapbox.com') urls.push(u); });
  return (service) => urls.filter((u) => u.pathname.startsWith(`/${service}/`));
}
/** L'IGN simulé : chaque tuile demandée à la Géoplateforme est notée et reçoit une image d'un pixel. */
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
async function simulerIgn(page) {
  const tuiles = [];
  await page.route(/^https:\/\/data\.geopf\.fr\//, (route) => {
    tuiles.push(new URL(route.request().url()));
    return route.fulfill({ contentType: 'image/png', headers: { 'access-control-allow-origin': '*' }, body: PIXEL });
  });
  return tuiles;
}
/** Ce que la carte des questions a reçu à dessiner dans une de ses sources (dg-zone, dg-ov, dg-etiquettes). */
const dessine = (page, source) => page.evaluate((s) => {
  try { return document.querySelector('[data-carte]').__carte.getStyle().sources[s].data.features.map((f) => ({ forme: f.geometry?.type, ...f.properties })); } catch { return null; }
}, source);
/** Un état de la carte des questions, lu par `lire(map)` une fois son style posé. */
const etatCarte = (page, lire) => page.evaluate((code) => {
  try { return new Function('m', `return (${code})(m)`)(document.querySelector('[data-carte]').__carte); } catch { return null; }
}, lire.toString());
async function poserEtAttendre(page, question, attendu = 'Voici ce que montre la carte.') {
  await champQuestion(page).fill(question);
  await page.keyboard.press('Enter');
  await expect(echanges(page).last()).toContainText(attendu);
}
const legende = (page) => page.locator('[data-legende]');

test.describe('20.10 - Diagnostic terrain : les calculs et la vue de Mapbox', () => {
  test('20.10.26 - Une zone atteinte à pied en 5, 10 et 15 minutes : la page refait le calcul une seule fois, avec le jeton de ses cartes, et nomme la famille en minutes', async ({ page }) => {
    const mapbox = demandesMapbox(page);
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre(isochrones()) } });
    await poserEtAttendre(page, 'Qu\'est-ce qui est accessible à pied en 15 minutes depuis la gare ?');
    await expect.poll(async () => (await dessine(page, 'dg-zone'))?.map((z) => [z.forme, z.minutes])).toEqual([['Polygon', 5], ['Polygon', 10], ['Polygon', 15]]);
    // Trois zones, une seule requête : la recette du moteur, avec le jeton public de la page
    expect(mapbox('isochrone')).toHaveLength(1);
    const [q] = mapbox('isochrone');
    expect(q.pathname).toBe('/isochrone/v1/mapbox/walking/4.835,45.764');
    expect(Object.fromEntries(q.searchParams)).toMatchObject({ contours_minutes: '5,10,15', polygons: 'true', denoise: '1', generalize: '10' });
    expect(q.searchParams.get('access_token')).toMatch(/^pk\./);
    // Le nom et la légende réunissent la famille, sans « Zone étudiée » en plus
    await expect(page.locator('[data-titre-carte]')).toContainText(`À 5, 10 et 15 min à pied de ${NOM_GARE}`);
    await expect(legende(page)).toContainText(`À 5, 10 et 15 min à pied de ${NOM_GARE}`);
    await expect(legende(page)).not.toContainText('Zone étudiée');
    // Ce que Mapbox a calculé ne s'emporte pas : la réponse n'a rien d'autre, donc rien à emporter
    await expect(echanges(page).last().locator('[data-action="emporter"]')).toHaveCount(0);
  });

  test('20.10.27 - Des temps de trajet : chaque école prend ses minutes, écrites à son point, et la légende donne l\'échelle', async ({ page }) => {
    const mapbox = demandesMapbox(page);
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre([tempsJusquAuGymnase()]) } });
    await poserEtAttendre(page, 'Temps à pied de chaque école au gymnase du Parc ?');
    await expect.poll(async () => (await dessine(page, 'dg-ov'))?.filter((f) => f.layer === 'temps_trajet' && f.minutes != null).length).toBe(3);
    const [q] = mapbox('directions-matrix');
    expect(mapbox('directions-matrix')).toHaveLength(1);
    expect(Object.fromEntries(q.searchParams)).toMatchObject({ sources: '0;1;2', destinations: '3', annotations: 'duration,distance' });
    const lieux = (await dessine(page, 'dg-ov')).filter((f) => f.layer === 'temps_trajet');
    const minutes = lieux.map((f) => f.minutes).filter((m) => m != null);
    // Le simulé compte la distance à vol d'oiseau à 1,25 m/s : l'école la plus loin est la plus longue
    expect(lieux.find((f) => f.text === 'École des Tilleuls').minutes).toBe(Math.max(...minutes));
    expect(lieux.find((f) => f.text === GYMNASE[0]).etiquette).toBe(GYMNASE[0]);
    const etiquettes = (await dessine(page, 'dg-ov')).filter((f) => f.layer === 'temps_trajet_label');
    expect(etiquettes.map((f) => f.etiquette).sort()).toEqual(minutes.map((m) => `${String(m).replace('.', ',')} min`).sort());
    const ecrit = (m) => `${String(m).replace('.', ',')} min`;
    await expect(legende(page)).toContainText(`Temps à pied jusqu'à ${GYMNASE[0]}, de ${ecrit(Math.min(...minutes))} à ${ecrit(Math.max(...minutes))}`);
    await expect(legende(page)).toContainText(GYMNASE[0]);
    // Sans zone, la carte se nomme comme sa légende, pas par la question
    await expect(page.locator('[data-titre-carte]')).toContainText(`Temps à pied jusqu'à ${GYMNASE[0]}`);
    await expect(page.locator('[data-titre-carte]')).not.toContainText('Temps à pied de chaque école');
  });

  test('20.10.28 - Un trajet en voiture au trafic habituel d\'un mardi à 8 h : comparé à la nuit, il se dessine en tronçons de trafic, légendés', async ({ page }) => {
    const mapbox = demandesMapbox(page);
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre([enVoiture()]) } });
    await poserEtAttendre(page, 'Combien de temps en voiture de la gare à la mairie mardi à 8 h ?');
    await expect.poll(async () => (await dessine(page, 'dg-ov'))?.filter((f) => f.layer === 'trafic').map((f) => f.niveau))
      .toEqual(['fluide', 'ralenti', 'dense', 'bouche', 'dense', 'ralenti', 'fluide']);
    // Deux trajets : celui de l'heure demandée et le même de nuit, au même jour
    const departs = mapbox('directions').map((u) => u.searchParams.get('depart_at')).sort();
    expect(departs).toHaveLength(2);
    expect(departs[0]).toMatch(/T03:00$/);
    expect(departs[1]).toMatch(/T08:00$/);
    expect(departs[0].slice(0, 10)).toBe(departs[1].slice(0, 10));
    expect(mapbox('directions').every((u) => u.pathname.startsWith('/directions/v5/mapbox/driving-traffic/'))).toBe(true);
    // Le tracé porte la marge de la zone, sans trait violet : les couleurs du trafic le dessinent
    expect((await dessine(page, 'dg-zone')).map((z) => [z.forme, z.couverte])).toEqual([['LineString', true]]);
    for (const t of ['Trafic habituel du mardi à 8 h', 'Fluide', 'Ralenti', 'Dense', 'Bouché']) await expect(legende(page)).toContainText(t);
    await expect(legende(page)).not.toContainText('Zone étudiée');
    await expect(legende(page)).not.toContainText('Non mesuré');
  });

  test('20.10.35 - L\'assistant met le plan en couleurs avec tous les noms, puis fait le tour de la réponse ; un geste de la personne l\'arrête', async ({ page }) => {
    await ecouterMesure(page);
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      evenements.splice(evenements.length - 1, 0, { type: 'vue', couleurs: 'couleurs', noms: 'tous', mouvement: 'tour', inclinaison: 55 });
      return evenements;
    } } });
    await poser(page);
    await expect.poll(() => etatCarte(page, (m) => [m.getConfigProperty('basemap', 'theme'), m.getConfigProperty('basemap', 'showPointOfInterestLabels'), m.getConfigProperty('basemap', 'showTransitLabels')]))
      .toEqual(['default', true, true]);
    // La carte tourne d'elle-même, inclinée, et l'outil le montre
    await expect(page.locator('[data-outil-carte="tour"]')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => etatCarte(page, (m) => Math.abs(m.getBearing()) > 2), { timeout: 8000 }).toBe(true);
    expect(await etatCarte(page, (m) => Math.round(m.getPitch()))).toBe(55);
    expect(await mesures(page, 'diagnostic_map_view_changed')).toEqual(expect.arrayContaining([
      expect.objectContaining({ proprietes: expect.objectContaining({ setting: 'camera_move', value: 'tour', source: 'assistant' }) }),
      expect.objectContaining({ proprietes: expect.objectContaining({ setting: 'colors', value: 'couleurs', source: 'assistant' }) }),
    ]));
    // Un clic sur la carte arrête le tour
    await page.locator('[data-carte] canvas').first().dispatchEvent('mousedown', { button: 0 });
    await expect(page.locator('[data-outil-carte="tour"]')).toHaveAttribute('aria-pressed', 'false');
    const arretee = await etatCarte(page, (m) => m.getBearing());
    await page.waitForTimeout(500);
    expect(await etatCarte(page, (m) => m.getBearing())).toBe(arretee);
    // Les réglages montrent le choix de l'assistant, et le reprennent à la main
    await page.getByRole('button', { name: 'Réglages de la carte' }).click();
    const reglages = page.locator('[data-reglages-vue]');
    await expect(reglages.getByRole('combobox', { name: 'Couleurs du plan' })).toContainText('Plan en couleurs');
    await expect(reglages.getByRole('combobox', { name: 'Noms sur la carte' })).toContainText('Tous les noms');
    await reglages.getByRole('combobox', { name: 'Noms sur la carte' }).click();
    await page.getByRole('option', { name: 'Aucun nom' }).click();
    await expect.poll(() => etatCarte(page, (m) => [m.getConfigProperty('basemap', 'showPlaceLabels'), m.getConfigProperty('basemap', 'showRoadLabels')])).toEqual([false, false]);
  });

  test('20.10.36 - Survoler le trajet : la caméra suit l\'itinéraire en trafic ; une conversation rouverte ne rejoue pas le geste', async ({ page }) => {
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre([enVoiture(), { type: 'vue', mouvement: 'survol', inclinaison: 55 }]) } });
    await poserEtAttendre(page, 'Survole le trajet de la gare à la mairie mardi à 8 h');
    await expect(page.locator('[data-outil-carte="survol"]')).toHaveAttribute('aria-pressed', 'true');
    // Après l'approche, la caméra est sur le trajet, inclinée comme un drone
    await expect.poll(() => etatCarte(page, (m) => Math.round(m.getPitch())), { timeout: 8000 }).toBe(62);
    await page.locator('[data-outil-carte="survol"]').click();
    await expect(page.locator('[data-outil-carte="survol"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-outil-carte="survol"]')).toHaveAttribute('aria-label', 'Survoler le trajet');
  });

  test('20.10.37 - Une réponse sans carte composée montre ses objets sans le reste de la zone, et la personne n\'en garde que certains dans les réglages', async ({ page }) => {
    const NUIT = 'Nuit sans éclairage public';
    const accident = (i, lumiere) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [GARE[0] + 0.001 * i, GARE[1] + 0.0005 * (i % 3)] },
      properties: { ref: `accidents#${i}`, layer: 'accidents', gravite: i % 2 ? 'Blessé léger' : 'Blessé hospitalisé', lumiere, annee: 2023 } });
    const lumieres = ['Plein jour', NUIT, 'Plein jour', 'Nuit avec éclairage public allumé', 'Plein jour', NUIT];
    const relais = await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'zone', id: 'z1', label: 'Abords de la gare', geojson: { type: 'Polygon', coordinates: [[[4.82, 45.75], [4.85, 45.75], [4.85, 45.78], [4.82, 45.78], [4.82, 45.75]]] } },
        { type: 'overlay', layer: 'accidents', label: 'Accidents corporels 2020 à 2024', features: lumieres.map((l, i) => accident(i + 1, l)) },
        { type: 'overlay', layer: 'accidents', label: 'Accidents corporels 2020 à 2024', context: true, features: [7, 8].map((i) => accident(i, 'Plein jour')) },
      ], 'Six accidents ont eu lieu autour de la gare.'),
    } });
    await poserEtAttendre(page, 'Les accidents autour de la gare', 'Six accidents ont eu lieu');
    const filtre = () => etatCarte(page, (m) => JSON.stringify(m.getFilter('accidents~pt') ?? null));
    await expect.poll(() => etatCarte(page, (m) => m.getLayoutProperty('accidents~pt', 'visibility') ?? 'visible')).toBe('visible');
    // Le reste de la zone n'est pas dessiné, et la page ne demande aucune autre carte au moteur
    expect(await etatCarte(page, (m) => m.getLayoutProperty('accidents__ctx~pt', 'visibility'))).toBe('none');
    expect(await filtre()).not.toContain(NUIT);
    expect(relais.demandes.filter((d) => d.route === 'carte')).toHaveLength(0);
    // La personne ne garde que les accidents de nuit, puis remontre tout
    await page.getByRole('button', { name: 'Réglages de la carte' }).click();
    const montres = page.getByRole('combobox', { name: /^Objets de .* montrés$/ }).first();
    await montres.click();
    await page.getByRole('option', { name: new RegExp(`^Seulement .*${NUIT}`) }).click();
    await expect.poll(filtre).toContain(NUIT);
    await montres.click();
    await page.getByRole('option', { name: 'Tous les objets (6)' }).click();
    await expect.poll(filtre).not.toContain(NUIT);
  });

  test('20.10.38 - L\'assistant compose la carte : seules ses couches se voient, à ses couleurs, et la carte vue part avec la question suivante', async ({ page }) => {
    const accident = (i, lumiere, gravite) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [GARE[0] + 0.001 * i, GARE[1] + 0.0005 * (i % 3)] },
      properties: { ref: `accidents#${i}`, layer: 'accidents', gravite, lumiere, annee: 2023 } });
    const tous = [accident(1, 'Plein jour', 'Blessé léger'), accident(2, 'Nuit', 'Blessé hospitalisé'), accident(3, 'Nuit', 'Blessé léger'), accident(4, 'Plein jour', 'Tué')];
    const nuit = tous.filter((f) => f.properties.lumiere === 'Nuit').map((f) => ({ ...f, properties: { ...f.properties, layer: 'carte_1' } }));
    // Dix îlots chiffrés : une donnée que la page n'a jamais vue, coloriée en dégradé de son champ.
    const ilots = Array.from({ length: 10 }, (_, i) => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[[[4.82 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.75]]]] },
      properties: { ref: `fichier_1#${i}`, layer: 'carte_2', mesure_xyz: i === 9 ? 613 : 10 + i } }));
    const relais = await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'zone', id: 'z1', label: 'Abords de la gare', geojson: { type: 'Polygon', coordinates: [[[4.81, 45.74], [4.86, 45.74], [4.86, 45.78], [4.81, 45.78], [4.81, 45.74]]] } },
        { type: 'overlay', layer: 'accidents', label: 'Accidents corporels', features: tous },
        { type: 'overlay', layer: 'carte_1', label: 'Accidents de nuit, 2023, taille selon l’année de l’accident', carte: true, features: nuit },
        { type: 'overlay', layer: 'carte_2', label: 'Mesure par îlot', carte: true, features: ilots },
        { type: 'carte_composee', remplacer: true, couches: [
          { key: 'carte_1', source: 'accidents', titre: 'Accidents de nuit, 2023, taille selon l’année de l’accident', zone: 'Abords de la gare', nombre: 2, filtre: { lumiere: 'Nuit' }, forme: 'pastilles', couleur_par: 'gravite', couleurs: { 'Blessé hospitalisé': '#c2410c', 'Blessé léger': '#f59e0b' }, taille_par: 'annee', noms: { annee: 'année de l’accident' } },
          { key: 'carte_2', source: 'fichier_1', titre: 'Mesure par îlot', zone: 'Abords de la gare', nombre: 10, forme: 'surfaces', couleur_par: 'mesure_xyz', noms: { mesure_xyz: 'Niveau mesuré (dB)' } },
        ] },
      ], 'Deux accidents ont eu lieu de nuit autour de la gare.'),
    } });
    await poserEtAttendre(page, 'Montre les accidents de nuit et ma mesure par îlot', 'Deux accidents ont eu lieu de nuit');
    const visibilite = (calque) => page.evaluate((c) => { try { const m = document.querySelector('[data-carte]').__carte; return m.getLayer(c) ? m.getLayoutProperty(c, 'visibility') : 'absent'; } catch { return null; } }, calque);
    await expect.poll(() => visibilite('carte_1~pt')).toBe('visible');
    // Les objets lus par les outils ne se dessinent pas : la carte ne montre que ce que l'assistant a composé
    expect(await visibilite('accidents~pt')).toBe('none');
    expect(JSON.stringify(await etatCarte(page, (m) => m.getPaintProperty('carte_1~pt', 'circle-color')))).toContain('#c2410c');
    expect(await visibilite('carte_2~fill')).toBe('visible');
    // Le dégradé, derrière le gris des objets sans valeur (20.10.51)
    const [, , , remplissage] = await etatCarte(page, (m) => m.getPaintProperty('carte_2~fill', 'fill-color'));
    expect(remplissage[0]).toBe('interpolate');
    // Sans transition : Mapbox ne sait pas passer d'un dégradé à une couleur unique en fondu (la carte restait blanche)
    expect(await etatCarte(page, (m) => m.getPaintProperty('carte_2~fill', 'fill-color-transition'))).toEqual({ duration: 0, delay: 0 });
    // Aucune marche de l'échelle n'a la teinte du violet de la zone étudiée (le plus foncé était violet)
    const teinte = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); return d ? (60 * (M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) % 360 : 0; };
    for (const c of remplissage.filter((x) => /^#[0-9a-f]{6}$/i.test(x))) expect(Math.min(Math.abs(teinte(c) - teinte('#7546cc')), 360 - Math.abs(teinte(c) - teinte('#7546cc')))).toBeGreaterThan(40);
    await expect(legende(page)).toContainText('Accidents de nuit, 2023');
    await expect(legende(page)).toContainText('Blessé hospitalisé');
    // Ce que le titre de l'assistant dit déjà (la taille selon l'année) ne se répète pas derrière lui
    await expect(legende(page)).toContainText('Accidents de nuit, 2023, taille selon l’année de l’accident');
    expect((await legende(page).innerText()).match(/taille selon/g)).toHaveLength(1);
    // L'échelle de couleur dit ce qu'elle mesure, sous le nom que l'assistant a donné au champ
    await expect(legende(page)).toContainText('Mesure par îlot : niveau mesuré (dB), de 10 à 613, médiane 15');
    // La carte se nomme comme sa première couche ; la zone, bien plus grande que ce qu'elle montre, reste hors du cadre et ne se nomme pas
    await expect(page.locator('[data-titre-carte]')).toHaveText(/^\s*Réponse\s*Accidents de nuit, 2023, taille selon l’année de l’accident\s*$/);
    // Les marches suivent le rang des valeurs : la valeur extrême (613) ne tasse pas les neuf autres sous la même teinte
    expect(remplissage.slice(3).filter((x) => typeof x === 'number')).toEqual([10, 12, 15, 17, 613]);
    // La carte est déjà composée : aucune mise en carte n'est demandée après la réponse
    expect(relais.demandes.filter((d) => d.route === 'carte')).toHaveLength(0);
    // La question suivante emporte la carte telle qu'on la voit
    await poserEtAttendre(page, 'Enlève les accidents légers', 'Deux accidents ont eu lieu de nuit');
    const { corps } = relais.demandes.filter((d) => d.route === 'question').at(-1);
    expect(corps.carte_affichee.couches.map((c) => [c.titre, c.objets_montres])).toEqual([['Accidents de nuit, 2023, taille selon l’année de l’accident', 2], ['Mesure par îlot', 10]]);
    expect(corps.carte_affichee.couches[0].filtre).toEqual({ lumiere: 'Nuit' });
    // Les couleurs dessinées repartent aussi : l'assistant les garde pour les mêmes objets au tour suivant
    expect(corps.carte_affichee.couches[0].couleurs['Blessé hospitalisé']).toBe('#c2410c');
    expect(corps.carte_affichee.emprise).toHaveLength(4);
  });

  test('20.10.39 - Un classement calculé par un outil ne se dessine pas sur la carte composée qui ne le nomme pas, et ses pastilles sont à l\'encre', async ({ page }) => {
    const ecole = (i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [GARE[0] + 0.002 * i, GARE[1]] }, properties: { layer: 'hotspots_label', rang: i, text: `École ${i}` } })
    const abords = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[GARE[0] - 0.002, GARE[1] - 0.002], [GARE[0] + 0.002, GARE[1] - 0.002], [GARE[0] + 0.002, GARE[1] + 0.002], [GARE[0] - 0.002, GARE[1] + 0.002], [GARE[0] - 0.002, GARE[1] - 0.002]]] }, properties: { ref: 'ecoles#1', layer: 'carte_1', text: 'École 1' } }
    const accident = { type: 'Feature', geometry: { type: 'Point', coordinates: GARE }, properties: { ref: 'accidents#1', layer: 'carte_2', gravite: 'Tué', distance_au_plus_proche_m: 40 } }
    let tour = 0
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => repondre([
      { type: 'overlay', layer: 'hotspots', label: 'Écoles classées', features: [1, 2, 3, 4, 5].map(ecole) },
      ...(++tour === 1 ? [
        { type: 'overlay', layer: 'carte_1', label: 'À moins de 200 m d\'une école', carte: true, features: [abords] },
        { type: 'overlay', layer: 'carte_2', label: 'Accidents près d\'une école', carte: true, features: [accident] },
        { type: 'carte_composee', remplacer: true, couches: [
          { key: 'carte_1', source: 'ecoles', titre: 'À moins de 200 m d\'une école', nombre: 1, forme: 'surfaces', fond: true },
          { key: 'carte_2', source: 'accidents', titre: 'Accidents près d\'une école', nombre: 1 },
        ] },
      ] : []),
    ], 'Un accident grave a eu lieu à 40 m d\'une école.')() } })
    await poserEtAttendre(page, 'Ne garde que les accidents à moins de 200 m d\'une école', 'Un accident grave')
    await expect(legende(page)).toContainText('À moins de 200 m d\'une école')
    await expect(legende(page)).not.toContainText('numérotées comme la liste')
    const classes = () => etatCarte(page, (m) => m.getSource('dg-ov')._data.features.filter((f) => f.properties.layer.startsWith('hotspots')).length)
    expect(await classes()).toBe(0)
    // Sans carte composée, le classement se voit, à l'encre et non plus en rouge sombre.
    await poserEtAttendre(page, 'Et les écoles les plus exposées ?', 'Un accident grave')
    await expect.poll(classes).toBe(5)
    expect(await etatCarte(page, (m) => m.getPaintProperty('dg-classe-point', 'circle-color'))).not.toBe('#9b1c31')
  })

  test('20.10.29 - L\'assistant règle la carte : relief, inclinaison et lumière valent pour toute la conversation, et se reprennent à la main', async ({ page }) => {
    await ecouterMesure(page);
    let tour = 0;
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      if (++tour === 1) evenements.splice(evenements.length - 1, 0, { type: 'vue', relief: true, inclinaison: 55, lumiere: 'crepuscule' });
      return evenements;
    } } });
    await poser(page);
    await expect.poll(() => etatCarte(page, (m) => Math.round(m.getPitch()))).toBe(55);
    expect(await etatCarte(page, (m) => [m.getTerrain()?.source, m.getTerrain()?.exaggeration])).toEqual(['vue-relief', 1.5]);
    expect(await etatCarte(page, (m) => m.getLayoutProperty('vue-ombrage', 'visibility'))).toBe('visible');
    expect(await etatCarte(page, (m) => m.getConfigProperty('basemap', 'lightPreset'))).toBe('dusk');
    expect(await mesures(page, 'diagnostic_map_view_changed')).toEqual(expect.arrayContaining([
      expect.objectContaining({ proprietes: expect.objectContaining({ setting: 'terrain', value: true, source: 'assistant' }) }),
      expect.objectContaining({ proprietes: expect.objectContaining({ setting: 'light', value: 'crepuscule', source: 'assistant' }) }),
    ]));

    // Une question suivante, sans réglage : la carte reste en relief, inclinée, au crépuscule
    await poser(page, 'Et les accidents de vélo ?');
    await expect(echanges(page)).toHaveCount(2);
    await expect.poll(() => etatCarte(page, (m) => [Math.round(m.getPitch()), m.getTerrain()?.exaggeration])).toEqual([55, 1.5]);

    // Les réglages de la carte montrent la vue de la conversation, et la reprennent à la main
    await page.getByRole('button', { name: 'Réglages de la carte' }).click();
    const reglages = page.locator('[data-reglages-vue]');
    await expect(reglages.getByRole('switch', { name: 'Relief du terrain' })).toBeChecked();
    await expect(reglages.getByRole('switch', { name: 'Carte inclinée' })).toBeChecked();
    await expect(reglages.getByRole('combobox', { name: 'Lumière de la carte' })).toContainText('Crépuscule');
    await reglages.getByRole('switch', { name: 'Relief du terrain' }).click();
    await expect.poll(() => etatCarte(page, (m) => Array.isArray(m.getTerrain()?.exaggeration))).toBe(true);
    expect(await etatCarte(page, (m) => m.getLayoutProperty('vue-ombrage', 'visibility'))).toBe('none');
    expect((await mesures(page, 'diagnostic_map_view_changed')).at(-1).proprietes).toMatchObject({ setting: 'terrain', value: false, source: 'panel' });
    await reglages.getByRole('switch', { name: 'Carte inclinée' }).click();
    await expect.poll(() => etatCarte(page, (m) => Math.round(m.getPitch()))).toBe(0);
    // Revenir au choix de l'assistant : son relief et son inclinaison reviennent
    await page.getByRole('button', { name: 'Revenir au choix de l\'assistant' }).click();
    await expect.poll(() => etatCarte(page, (m) => [Math.round(m.getPitch()), m.getTerrain()?.exaggeration])).toEqual([55, 1.5]);
  });

  test('20.10.30 - Une réponse qui ne fait que régler la carte montre la carte d\'avant, en vue satellite, sans changer de carte', async ({ page }) => {
    const mapbox = demandesMapbox(page);
    let tour = 0;
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => (++tour === 1 ? reponseParDefaut() : repondre([{ type: 'vue', fond: 'satellite' }], 'La photo aérienne montre la gare et ses abords.')()) } });
    await poser(page);
    const creees = await page.evaluate(() => document.querySelectorAll('[data-carte]').length);
    await poserEtAttendre(page, 'Montre-moi la vue satellite', 'La photo aérienne montre la gare et ses abords.');
    // Le style satellite remplace le plan, sur la même carte, qui garde la réponse d'avant
    await expect.poll(() => mapbox('styles').some((u) => u.pathname.includes('/standard-satellite'))).toBe(true);
    await expect(page.locator('[data-titre-carte]')).toContainText('Abords de la gare');
    await expect.poll(async () => (await dessine(page, 'dg-ov'))?.filter((f) => f.layer === 'accidents').length).toBe(3);
    expect(await page.evaluate(() => document.querySelectorAll('[data-carte]').length)).toBe(creees);
    // Sur une photo, les bâtiments en volume n'ont pas de sens : l'interrupteur le dit
    await page.getByRole('button', { name: 'Réglages de la carte' }).click();
    await expect(page.locator('[data-reglages-vue]').getByRole('switch', { name: 'Bâtiments en volume' })).toBeDisabled();
    await expect(page.locator('[data-reglages-vue]')).toContainText('Les bâtiments en volume et les couleurs ne se règlent que sur le plan.');
  });

  test('20.10.70 - L\'assistant remonte le temps : l\'image de l\'époque se pose sur la même carte, sous la réponse, et un curseur ramène à aujourd\'hui', async ({ page }) => {
    await ecouterMesure(page);
    const mapbox = demandesMapbox(page), ign = await simulerIgn(page);
    let tour = 0;
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => (++tour === 2 ? repondre([{ type: 'vue', epoque: 'photo-1950' }], 'Comparez les deux époques avec le curseur de la carte.')() : reponseParDefaut()) } });
    await poser(page);
    await expect(page.locator('[data-epoque]')).toHaveCount(0);
    const creees = await page.evaluate(() => document.querySelectorAll('[data-carte]').length);
    await poserEtAttendre(page, 'À quoi ressemblait le quartier de la gare avant ?', 'Comparez les deux époques avec le curseur de la carte.');
    // Une couche de la même carte, jamais une seconde carte : l'image de l'IGN à l'étage du bas, entière, par une source qui demande ses tuiles elle-même
    const epoque = () => etatCarte(page, (m) => (m.getLayer('vue-epoque') ? [m.getLayer('vue-epoque').type, m.getLayer('vue-epoque').slot, m.getSource('vue-epoque').type, m.getPaintProperty('vue-epoque', 'raster-opacity')] : null));
    await expect.poll(epoque).toEqual(['raster', 'bottom', 'custom', 1]);
    expect(await page.evaluate(() => document.querySelectorAll('[data-carte]').length)).toBe(creees);
    // Le fond est la photo d'aujourd'hui, sans ses routes ; la réponse d'avant reste dessinée par-dessus
    expect(mapbox('styles').some((u) => u.pathname.includes('/standard-satellite'))).toBe(true);
    await expect.poll(() => etatCarte(page, (m) => m.getConfigProperty('basemap', 'showRoadsAndTransit'))).toBe(false);
    await expect.poll(async () => (await dessine(page, 'dg-ov'))?.filter((f) => f.layer === 'accidents').length).toBe(3);
    await expect.poll(() => ign.some((u) => u.searchParams.get('LAYER') === 'ORTHOIMAGERY.ORTHOPHOTOS.1950-1965')).toBe(true);
    expect((await mesures(page, 'diagnostic_map_view_changed')).map((m) => m.proprietes)).toEqual(expect.arrayContaining([expect.objectContaining({ setting: 'era', value: 'photo-1950', source: 'assistant' })]));
    // Le curseur nomme l'époque et son auteur, et se règle au clavier : chaque cran rend un peu d'aujourd'hui
    const curseur = page.locator('[data-epoque]');
    await expect(curseur).toContainText('Vue aérienne, 1950 - 1965 · © IGN');
    const poignee = curseur.getByRole('slider', { name: 'De 1950 - 1965 à aujourd\'hui' });
    await poignee.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => (await epoque())?.[3]).toBe(0.9);
    await expect(curseur.getByRole('status')).toHaveText('Entre 1950 - 1965 et aujourd\'hui');
    await page.keyboard.press('End');
    await expect.poll(async () => (await epoque())?.[3]).toBe(0);
    await expect(curseur.getByRole('status')).toHaveText('Aujourd\'hui');
    await curseur.getByRole('button', { name: '1950 - 1965' }).click();
    await expect.poll(async () => (await epoque())?.[3]).toBe(1);
    // La question suivante, sans réglage : la carte reste à cette époque, comme pour les autres réglages de la vue
    await curseur.getByRole('button', { name: 'Aujourd\'hui' }).click();
    await poser(page, 'Et les accidents de vélo ?');
    await expect(echanges(page)).toHaveCount(3);
    await expect(curseur).toBeVisible();
    expect((await epoque())?.[3]).toBe(0);
    // Quitter l'époque rend la carte d'avant, sur la même carte
    await curseur.getByRole('button', { name: 'Quitter cette époque' }).click();
    await expect(curseur).toHaveCount(0);
    await expect.poll(epoque).toBeNull();
    await expect.poll(() => etatCarte(page, (m) => m.getConfigProperty('basemap', 'theme'))).toBe('monochrome');
    expect(await page.evaluate(() => document.querySelectorAll('[data-carte]').length)).toBe(creees);
    expect((await mesures(page, 'diagnostic_map_view_changed')).at(-1).proprietes).toMatchObject({ setting: 'era', value: 'today', source: 'panel' });
  });

  test('20.10.70b - Sur un téléphone, la petite carte du fil nomme l\'époque et son auteur, et le curseur attend sur la carte agrandie', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await simulerIgn(page);
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre([{ type: 'vue', epoque: 'photo-1950' }], 'Comparez les deux époques avec le curseur de la carte.') } });
    await poserEtAttendre(page, 'À quoi ressemblait le quartier de la gare avant ?', 'Comparez les deux époques avec le curseur de la carte.');
    // La photo de l'IGN n'allait pas sans son crédit : la carte réduite n'a pas de curseur, elle garde le nom et l'auteur
    const reduite = echanges(page).last().locator('[data-carte-reduite]');
    await expect(reduite.locator('[data-credit-epoque]')).toHaveText('Vue aérienne, 1950 - 1965 · © IGN');
    await expect(reduite.locator('[data-epoque]')).toHaveCount(0);
    // Le crédit ne prend pas le geste : toucher la carte l'agrandit, et le curseur y est
    await reduite.locator('[data-action="agrandir"]').click();
    const feuille = page.getByRole('dialog', { name: 'Carte de la réponse' });
    await expect(feuille.locator('[data-epoque]')).toContainText('Vue aérienne, 1950 - 1965 · © IGN');
    await expect(feuille.locator('[data-epoque]').getByRole('slider', { name: 'De 1950 - 1965 à aujourd\'hui' })).toBeVisible();
    await expect(feuille.locator('[data-credit-epoque]')).toHaveCount(0);
  });

  test('20.10.71 - Une époque se choisit aussi dans les réglages, qui disent sa limite ; une carte dessinée ne s\'approche pas plus que son trait', async ({ page }) => {
    await simulerIgn(page);
    // Une époque que la page ne connaît pas (un moteur plus récent qu'elle) : la carte reste celle d'aujourd'hui
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      evenements.splice(evenements.length - 1, 0, { type: 'vue', epoque: 'photo-1900' });
      return evenements;
    } } });
    await poser(page);
    await expect(page.locator('[data-epoque]')).toHaveCount(0);
    expect(await etatCarte(page, (m) => Boolean(m.getLayer('vue-epoque')))).toBe(false);
    await page.getByRole('button', { name: 'Réglages de la carte' }).click();
    const reglages = page.locator('[data-reglages-vue]');
    await expect(reglages.getByRole('combobox', { name: 'Époque de la carte' })).toContainText('Aujourd\'hui');
    await reglages.getByRole('combobox', { name: 'Époque de la carte' }).click();
    await expect(page.getByRole('option')).toHaveText([
      'Aujourd\'hui', 'Carte de Cassini, XVIIIe siècle', 'Carte de l\'état-major, 1820 - 1866', 'Carte de 1950',
      'Vue aérienne, 1950 - 1965', 'Vue aérienne, 1965 - 1980', 'Vue aérienne, 2000 - 2005', 'Vue aérienne, 2011 - 2015', 'Vue aérienne, 2021 - 2023',
    ]);
    await page.getByRole('option', { name: 'Carte de Cassini, XVIIIe siècle' }).click();
    // Les réglages disent ce qu'est l'image et sa limite ; le fond ne se choisit plus tant que l'époque est là
    await expect(reglages.locator('[data-epoque-limite]')).toContainText('rien n\'y est compté');
    await expect(reglages.locator('[data-epoque-limite]')).toContainText('Elle ne couvre ni la Corse ni l\'outre-mer.');
    await expect(reglages.getByRole('combobox', { name: 'Fond de la carte' })).toBeDisabled();
    await expect(reglages.getByRole('switch', { name: 'Bâtiments en volume' })).toBeDisabled();
    await expect.poll(() => etatCarte(page, (m) => [Boolean(m.getLayer('vue-epoque')), m.getMaxZoom()])).toEqual([true, 13]);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-epoque]')).toContainText('Carte de Cassini, XVIIIe siècle · © IGN');
    await expect(page.locator('[data-epoque]').getByRole('slider', { name: 'De XVIIIe siècle à aujourd\'hui' })).toBeVisible();
    // Revenir au choix de l'assistant retire l'époque choisie à la main, et la carte s'approche de nouveau
    await page.getByRole('button', { name: 'Réglages de la carte' }).click();
    await page.getByRole('button', { name: 'Revenir au choix de l\'assistant' }).click();
    await expect.poll(() => etatCarte(page, (m) => [Boolean(m.getLayer('vue-epoque')), m.getMaxZoom()])).toEqual([false, 22]);
    await expect(page.locator('[data-epoque]')).toHaveCount(0);
  });

  test('20.10.49 - Une suite qui ne place rien garde la carte de la réponse d\'avant, et le dit', async ({ page }) => {
    // Banc B5, R1 : « Combien d'habitants cela représente ? » laissait une carte vide de toute la Métropole
    let tour = 0;
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => (++tour === 1 ? reponseParDefaut() : repondre([], 'Cela représente 9 954 habitants.')()) } });
    await poser(page);
    await poserEtAttendre(page, 'Combien d\'habitants cela représente ?', 'Cela représente 9 954 habitants.');
    await expect(page.locator('[data-titre-carte]')).toContainText('Abords de la gare');
    await expect.poll(async () => (await dessine(page, 'dg-ov'))?.filter((f) => f.layer === 'accidents').length).toBe(3);
    await expect(page.getByText('La réponse 2 ne place rien : la carte reste celle de la réponse 1.')).toBeVisible();
    await expect(page.getByText('Cette réponse ne place rien sur la carte.')).toHaveCount(0);
  });

  test('20.10.50 - Une carte composée sur la zone qu\'on voit se nomme comme sa couche, et la zone se dit au-dessus', async ({ page }) => {
    // Banc B5, R10 : « Commune de Besançon » titrait la carte des quartiers où les accidents ont baissé.
    const [x, y] = [4.835, 45.764];
    const carre = (i) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[x - 0.003 + 0.002 * i, y - 0.002], [x - 0.001 + 0.002 * i, y - 0.002], [x - 0.001 + 0.002 * i, y + 0.002], [x - 0.003 + 0.002 * i, y + 0.002], [x - 0.003 + 0.002 * i, y - 0.002]]] }, properties: { ref: `quartiers#${i}`, layer: 'carte_1', evolution: -1 - i } });
    const titre = (t) => repondre([
      { type: 'zone', id: 'z1', label: 'Abords de la gare', geojson: { type: 'Polygon', coordinates: [[[x - 0.003, y - 0.002], [x + 0.003, y - 0.002], [x + 0.003, y + 0.002], [x - 0.003, y + 0.002], [x - 0.003, y - 0.002]]] } },
      { type: 'overlay', layer: 'carte_1', label: t, carte: true, features: [0, 1, 2].map(carre) },
      { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'quartiers', titre: t, zone: 'Abords de la gare', nombre: 3, forme: 'surfaces', couleur_par: 'evolution', noms: { evolution: 'évolution du nombre d’accidents' } }] },
    ], 'Trois quartiers ont vu baisser leurs accidents.');
    let tour = 0;
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => (++tour === 1 ? titre('Quartiers où les accidents ont baissé') : titre('Abords de la gare, accidents en baisse'))() } });
    await poserEtAttendre(page, 'Où les accidents ont-ils baissé ?', 'Trois quartiers');
    await expect(page.locator('[data-titre-carte]')).toHaveText(/^\s*Réponse · Abords de la gare\s*Quartiers où les accidents ont baissé\s*$/);
    // Trois valeurs chiffrées : la légende dit une fois ce qu'elles mesurent, puis chaque valeur seule (banc B4, M6)
    await expect(legende(page)).toContainText('Quartiers où les accidents ont baissé : évolution du nombre d’accidents');
    expect((await legende(page).innerText()).match(/évolution du nombre/g)).toHaveLength(1);
    // Un titre qui nomme déjà la zone ne la répète pas au-dessus
    await poserEtAttendre(page, 'Et autour de la gare ?', 'Trois quartiers');
    await expect(page.locator('[data-titre-carte]')).toHaveText(/^\s*Réponse 2 sur 2\s*Abords de la gare, accidents en baisse\s*$/);
  });

  test('20.10.31 - Ce que Mapbox a calculé ne part ni dans le GeoJSON ni dans l\'image d\'une note', async ({ page }) => {
    const note = { titre: 'La gare à pied', objet: 'Ce qui est à dix minutes de la gare.', sections: [{ titre: 'Carte', texte: 'La zone.', carte: 'ici' }] };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => {
      const evenements = reponseParDefaut();
      evenements.splice(2, 0, ...isochrones([10]).map((z) => ({ ...z, id: 'z9' })));
      evenements.splice(evenements.length - 1, 0, { type: 'document', doc: note });
      return evenements;
    } } });
    await poser(page);
    await expect.poll(async () => (await dessine(page, 'dg-zone'))?.map((z) => z.forme)).toEqual(['Polygon', 'Polygon']);

    // Le GeoJSON emporte la zone étudiée et les accidents, pas la zone atteinte en 10 minutes
    await echanges(page).last().locator('[data-action="emporter"]').click();
    const [fichier] = await Promise.all([page.waitForEvent('download'), page.locator('[data-emporter="geojson"]').click()]);
    const geojson = JSON.parse(readFileSync(await fichier.path(), 'utf8'));
    expect(geojson.features.filter((f) => f.properties.couche === 'Zone étudiée').map((f) => f.properties.nom)).toEqual(['Abords de la gare']);
    expect(geojson.features).toHaveLength(4);
    expect(JSON.stringify(geojson)).not.toContain('À 10 min');

    // L'image de la note est dessinée sans la zone de Mapbox : on note ce que reçoit chaque carte hors de la page
    await page.evaluate(() => {
      const principale = document.querySelector('[data-carte]');
      const proto = Object.getPrototypeOf(principale.__carte.getSource('dg-zone'));
      const setData = proto.setData;
      window.__images = [];
      proto.setData = function (d) {
        if (this.map?.getContainer() !== principale && this.id === 'dg-zone') window.__images.push((d.features || []).map((f) => f.properties.label));
        return setData.call(this, d);
      };
    });
    await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Télécharger la note' }).click()]);
    const noms = (await page.evaluate(() => window.__images)).flat().filter(Boolean);
    expect(noms).toContain('Abords de la gare');
    expect(noms.filter((l) => l !== 'Abords de la gare')).toEqual([]);
  });

  test('20.10.32 - Un calcul que Mapbox refuse : la carte le dit, sa zone n\'est pas légendée, et la mesure le compte une fois', async ({ page }) => {
    await ecouterMesure(page);
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre(isochrones()) } });
    await page.route(/^https:\/\/api\.mapbox\.com\/isochrone\//, (route) => route.fulfill({ status: 422, json: { message: 'No route found' } }));
    await poserEtAttendre(page, 'Qu\'est-ce qui est accessible à pied en 15 minutes depuis la gare ?');
    await expect(page.locator('[data-trajets-manques]')).toHaveText('Certains trajets n\'ont pas pu se dessiner sur la carte. Rechargez la page pour réessayer.');
    await expect(legende(page)).toHaveCount(0);
    expect(await dessine(page, 'dg-zone')).toEqual([]);
    // Trois zones d'une même requête manquée : un seul événement
    await expect.poll(() => mesures(page, 'diagnostic_map_calculation_failed')).toHaveLength(1);
    expect((await mesures(page, 'diagnostic_map_calculation_failed'))[0].proprietes).toMatchObject({ service: 'isochrone' });
  });

  test('20.10.33 - Une question posée après une longue réponse : le fil descend jusqu\'à elle et la carte la suit, même sur un grand écran', async ({ page }) => {
    const longue = Array.from({ length: 40 }, (_, k) => `Paragraphe ${k + 1} de la première réponse.`).join('\n\n');
    let tour = 0;
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => (++tour === 1 ? repondre([], longue)() : repondre([])()) } });
    await poserEtAttendre(page, 'Une première question ?', 'Paragraphe 40 de la première réponse.');
    const fil = page.locator('[data-echange]').first().locator('xpath=ancestor::div[contains(@class, "overflow-y-auto")][1]');
    // Où se trouve le haut du dernier échange, en part de la hauteur du fil (0 : tout en haut)
    const place = () => fil.evaluate((el) => {
      const dernier = [...el.querySelectorAll('[data-echange]')].at(-1);
      return (dernier.getBoundingClientRect().top - el.getBoundingClientRect().top) / el.clientHeight;
    });
    // Le fil a fini de défiler (deux lectures de suite au même endroit, plus espacées que l'attente de la carte)
    const arrete = async () => {
      let avant = null;
      await expect.poll(async () => { const t = await fil.evaluate((el) => el.scrollTop); const stable = t === avant; avant = t; return stable; }, { intervals: [250] }).toBe(true);
    };
    await fil.evaluate((el) => { el.scrollTop = 0; });
    await poserEtAttendre(page, 'Une deuxième question ?');
    await arrete();
    // Elle monte en haut du fil, au lieu de rester sous la ligne de flottaison, et la carte la suit
    expect(await place()).toBeLessThan(0.05);
    await expect(page.locator('[data-titre-carte]')).toContainText('Réponse 2 sur 2');
    // Sur un grand écran aussi, même après une réponse courte, alors que le reste du fil ne remplit pas l'écran
    await page.setViewportSize({ width: 1440, height: 1600 });
    await fil.evaluate((el) => { el.scrollTop = 0; });
    await expect(page.locator('[data-titre-carte]')).toContainText('Réponse 1 sur 2');
    await poserEtAttendre(page, 'Une troisième question ?');
    await arrete();
    expect(await place()).toBeLessThan(0.05);
    await expect(page.locator('[data-titre-carte]')).toContainText('Réponse 3 sur 3');
  });

  test('20.10.34 - Sur un téléphone, la carte d\'une réponse s\'agrandit sur presque tout l\'écran, avec sa légende', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre(isochrones([10])) } });
    await poserEtAttendre(page, 'Qu\'est-ce qui est accessible à pied en 10 minutes depuis la gare ?');
    await echanges(page).last().locator('[data-action="agrandir"]').click();
    const feuille = page.getByRole('dialog', { name: 'Carte de la réponse' });
    await expect(feuille).toBeVisible();
    // La feuille prenait la hauteur de son contenu, une carte qui remplit son cadre : elle retombait à rien sous un voile
    await expect.poll(async () => (await feuille.boundingBox())?.height ?? 0).toBeGreaterThan(844 * 0.85);
    await feuille.getByRole('button', { name: 'Légende' }).click();
    await expect(feuille.locator('[data-legende]')).toContainText(`À 10 min à pied de ${NOM_GARE}`);
    await feuille.getByRole('button', { name: 'Fermer la carte' }).click();
    await expect(feuille).toHaveCount(0);
  });
  test('20.10.40 - Le graphique d\'une réponse : une baisse est une barre vers la gauche de zéro, avec son signe', async ({ page }) => {
    const answer = 'Les prix montent près des stations et baissent ailleurs.';
    const graphique = { titre: 'Évolution du prix médian des appartements', unite: '%', barres: [{ libelle: 'Près des nouvelles stations', valeur: 8.8, accent: true }, { libelle: 'Reste de la métropole', valeur: -8.2 }] };
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => [...repondre([], answer)().slice(0, -1), { type: 'final', answer, graphique, refs: [], sources: [], suites: [], total: 0.02, steps: 1 }] } });
    await poserEtAttendre(page, 'Le prix a-t-il augmenté plus vite près des nouvelles stations ?', answer);
    const figure = echanges(page).last().locator('[data-graphique]');
    // La valeur négative s'écrivait 0 % et sa barre était vide
    await expect(figure).toContainText(/[−-]8,2 %/);
    await expect(figure).toContainText('8,8 %');
    const [hausse, baisse] = await figure.locator('div.grid').evaluateAll((lignes) => lignes.map((l) => {
      const piste = l.children[1].getBoundingClientRect(), barre = l.children[1].children[1].getBoundingClientRect(), zero = l.children[1].children[0].getBoundingClientRect();
      return { gauche: barre.left - piste.left, droite: barre.right - piste.left, largeur: barre.width, zero: zero.left - piste.left, piste: piste.width };
    }));
    expect(baisse.largeur).toBeGreaterThan(baisse.piste * 0.4);
    expect(Math.abs(baisse.droite - baisse.zero)).toBeLessThan(2);
    expect(Math.abs(hausse.gauche - hausse.zero)).toBeLessThan(2);
    expect(hausse.largeur).toBeGreaterThan(baisse.largeur);
  });

  // L'emprise de la carte des questions : [ouest, sud, est, nord]
  const empriseVue = (page) => etatCarte(page, (m) => { const b = m.getBounds(); return [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]; });
  const [CX, CY] = [4.835, 45.764]; // le centre du territoire simulé, contour de 0,03 degré autour

  test('20.10.41 - Une réponse qui ne place rien laisse la carte sur le territoire, pas sur toute la France', async ({ page }) => {
    const answer = 'Aucune donnée ne relie un aménagement à sa date de mise en service.';
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre([], answer) } });
    await expect.poll(() => etatCarte(page, (m) => m.loaded())).toBe(true);
    // La carte d'une conversation rouverte partait de toute la France tant que le territoire n'était pas lu
    await etatCarte(page, (m) => m.jumpTo({ center: [2.4, 46.6], zoom: 5 }));
    await poserEtAttendre(page, 'Les aménagements construits depuis 2020 ont-ils fait baisser les accidents ?', answer);
    await expect.poll(async () => { const [o, s, e, n] = await empriseVue(page); return o < CX && e > CX && s < CY && n > CY && e - o < 0.5; }).toBe(true);
  });

  test('20.10.42 - Une réponse se cadre sur ce qu\'elle montre quand cela n\'occupe qu\'un coin de sa zone', async ({ page }) => {
    // Les accidents de Lyon seuls, montrés sur toute la Métropole : une tache au milieu d'une grande carte
    const coin = [CX + 0.15, CY + 0.15];
    const accidents = Array.from({ length: 6 }, (_, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [coin[0] + 0.002 * i, coin[1] + 0.001 * (i % 3)] }, properties: { ref: `accidents#${i}`, layer: 'accidents', gravite: 'Blessé léger' } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'zone', id: 'z1', label: 'Territoire : Métropole exemple', geojson: { type: 'Polygon', coordinates: [[[CX - 0.2, CY - 0.2], [CX + 0.2, CY - 0.2], [CX + 0.2, CY + 0.2], [CX - 0.2, CY + 0.2], [CX - 0.2, CY - 0.2]]] } },
        { type: 'overlay', layer: 'accidents', label: 'Accidents corporels', features: accidents },
      ], 'Six accidents ont eu lieu dans la commune.'),
    } });
    await poserEtAttendre(page, 'Et dans la commune seulement ?', 'Six accidents ont eu lieu');
    await expect.poll(async () => { const [o, s, e, n] = await empriseVue(page); return o <= coin[0] + 0.001 && e >= coin[0] + 0.009 && s <= coin[1] + 0.001 && n >= coin[1] && e - o < 0.2; }).toBe(true);
  });

  test('20.10.43 - La légende ne répète pas le titre : un champ dit par lui garde son unité, un même champ en couleur et en taille se dit une fois', async ({ page }) => {
    const arrets = Array.from({ length: 10 }, (_, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [CX + 0.002 * i, CY] }, properties: { ref: `arrets#${i}`, layer: 'carte_1', passages: i + 1 } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'overlay', layer: 'carte_1', label: 'Arrêts, passages de 7 h à 9 h', carte: true, features: arrets },
        { type: 'carte_composee', remplacer: true, couches: [
          { key: 'carte_1', source: 'arrets_tc', titre: 'Arrêts, passages de 7 h à 9 h', nombre: 10, forme: 'pastilles', couleur_par: 'passages', taille_par: 'passages', noms: { passages: 'Passages entre 7 h et 9 h (nombre)' } },
        ] },
      ], 'Les arrêts du centre sont les plus desservis.'),
    } });
    await poserEtAttendre(page, 'Montre les arrêts selon leurs passages du matin', 'Les arrêts du centre');
    // Avant : « Arrêts, passages de 7 h à 9 h : passages entre 7 h et 9 h (nombre), de 1 à 10, taille selon passages entre 7 h et 9 h (nombre) »
    await expect(legende(page)).toContainText('Arrêts, passages de 7 h à 9 h (nombre), de 1 à 10, médiane 6, en couleur et en taille');
    expect(await legende(page).innerText()).not.toMatch(/entre 7 h|taille selon/);
  });

  test('20.10.44 - Les couleurs de l\'assistant ne se confondent ni avec la zone ni entre elles, une baisse fonce en bleu avec son ampleur, des valeurs des deux signes divergent depuis zéro', async ({ page }) => {
    // L6 du banc : l'assistant avait donné un violet (la couleur de la zone étudiée) et deux gris presque pareils.
    const lumieres = ['Plein jour', 'Nuit avec éclairage', 'Nuit sans éclairage', 'Nuit, éclairage non allumé'];
    const accidents = lumieres.map((lumiere, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [CX + 0.002 * i, CY] }, properties: { ref: `accidents#${i}`, layer: 'carte_1', lumiere } }));
    // L7 : la baisse du prix médian par commune, de -22,5 à -1,2 ; puis une évolution qui change de signe.
    const ilot = (k, i, v) => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[[[4.82 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.75]]]] }, properties: { ref: `fichier_1#${k}${i}`, layer: k, evolution: v } });
    const baisses = Array.from({ length: 10 }, (_, i) => ilot('carte_2', i, -22.5 + 2.3 * i));
    const signees = Array.from({ length: 10 }, (_, i) => ilot('carte_3', i, -8 + 2 * i));
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'overlay', layer: 'carte_1', label: 'Accidents selon la lumière', carte: true, features: accidents },
        { type: 'overlay', layer: 'carte_2', label: 'Baisse du prix médian', carte: true, features: baisses },
        { type: 'overlay', layer: 'carte_3', label: 'Évolution du prix médian', carte: true, features: signees },
        { type: 'carte_composee', remplacer: true, couches: [
          { key: 'carte_1', source: 'accidents', titre: 'Accidents selon la lumière', nombre: 4, forme: 'pastilles', couleur_par: 'lumiere', couleurs: { 'Plein jour': '#4b5563', 'Nuit avec éclairage': '#1d4ed8', 'Nuit sans éclairage': '#0f172a', 'Nuit, éclairage non allumé': '#7c3aed' } },
          { key: 'carte_2', source: 'fichier_1', titre: 'Baisse du prix médian', nombre: 10, forme: 'surfaces', couleur_par: 'evolution' },
          { key: 'carte_3', source: 'fichier_1', titre: 'Évolution du prix médian', nombre: 10, forme: 'surfaces', couleur_par: 'evolution' },
        ] },
      ], 'Le prix a baissé partout.'),
    } });
    await poserEtAttendre(page, 'Montre les accidents selon la lumière et l\'évolution du prix', 'Le prix a baissé partout');
    const pastilles = JSON.stringify(await etatCarte(page, (m) => m.getPaintProperty('carte_1~pt', 'circle-color')));
    // Les deux premières couleurs de l'assistant restent, le presque noir et le violet sont remplacés
    expect(pastilles).toContain('#4b5563');
    expect(pastilles).toContain('#1d4ed8');
    expect(pastilles).not.toContain('#0f172a');
    expect(pastilles).not.toContain('#7c3aed');
    // Une baisse fonce en bleu avec son ampleur : la plus forte (la plus petite valeur) prend le bleu le plus foncé, la
    // plus faible le plus clair, et aucune n'est rouge (banc B5, R10 : une baisse des accidents se lisait en rouge)
    const [, , , baisse] = await etatCarte(page, (m) => m.getPaintProperty('carte_2~fill', 'fill-color'));
    expect(baisse[3]).toBeCloseTo(-22.5, 5);
    expect(baisse[4]).toBe('#1d4ed8');
    expect(baisse.at(-1)).toBe('#93c5fd');
    expect(baisse.some((x) => SEQUENCE.includes(x))).toBe(false);
    // Des deux signes : du bleu sous zéro au gris de zéro, puis du jaune au rouge
    const [, , , signe] = await etatCarte(page, (m) => m.getPaintProperty('carte_3~fill', 'fill-color'));
    const marches = [];
    for (let i = 3; i < signe.length; i += 2) marches.push([signe[i], signe[i + 1]]);
    expect(marches.find(([v]) => v === 0)?.[1]).toBe('#d4d4d4');
    expect(marches[0][1]).toBe('#1d4ed8');
    expect(marches.at(-1)[1]).toBe(SEQUENCE.at(-1));
    // Le voile violet de la zone s'efface de près, où il teintait toute la carte
    expect((await etatCarte(page, (m) => m.getPaintProperty('dg-zone-fond', 'fill-opacity')))[0]).toBe('interpolate');
  });

  test('20.10.45 - Des lignes posées sur un trajet se lisent dans une bande pâle, pas sous son trait violet', async ({ page }) => {
    // L10 du banc : les pistes qui suivent l'itinéraire à vélo, plus fines que son trait violet, ne se voyaient pas.
    const trajet = [[CX - 0.02, CY], [CX, CY + 0.004], [CX + 0.02, CY]];
    const pistes = [0, 1].map((i) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: trajet.slice(i, i + 2) }, properties: { ref: `amenagements#${i}`, layer: 'carte_1', type: 'Piste cyclable' } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'zone', id: 'z1', label: 'Itinéraire à vélo', route: true, meters: 30, geojson: { type: 'LineString', coordinates: trajet } },
        { type: 'overlay', layer: 'carte_1', label: 'Aménagements cyclables le long du trajet', carte: true, features: pistes },
        { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'amenagements', titre: 'Aménagements cyclables le long du trajet', nombre: 2, forme: 'lignes', couleur: '#1677b8' }] },
      ], 'Le trajet est aménagé aux trois quarts.'),
    } });
    await poserEtAttendre(page, 'Montre les pistes le long du trajet', 'Le trajet est aménagé');
    await expect.poll(() => etatCarte(page, (m) => m.getPaintProperty('dg-zone-trait', 'line-opacity'))).toBe(0.25);
    expect(await etatCarte(page, (m) => m.getLayoutProperty('carte_1~line', 'visibility'))).toBe('visible');
  });

  test('20.10.46 - Deux cartes de chaleur demandées à la fois passent en pastilles, que leur couleur distingue', async ({ page }) => {
    // L6 du banc : la nuit et le jour en deux cartes de chaleur bleues superposées, qu'on ne séparait pas.
    const points = (k, n, d) => Array.from({ length: n }, (_, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [CX + d + 0.0003 * (i % 20), CY + 0.0003 * Math.floor(i / 20)] }, properties: { ref: `accidents#${k}${i}`, layer: k } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'overlay', layer: 'carte_1', label: 'Accidents la nuit', carte: true, features: points('carte_1', 200, 0) },
        { type: 'overlay', layer: 'carte_2', label: 'Accidents le jour', carte: true, features: points('carte_2', 200, 0.002) },
        { type: 'carte_composee', remplacer: true, couches: [
          { key: 'carte_1', source: 'accidents', titre: 'Accidents la nuit', nombre: 200, forme: 'chaleur', couleur: '#2563eb' },
          { key: 'carte_2', source: 'accidents', titre: 'Accidents le jour', nombre: 200, forme: 'chaleur', couleur: '#64748b' },
        ] },
      ], 'La gravité ne diffère pas.'),
    } });
    await poserEtAttendre(page, 'Montre la nuit et le jour', 'La gravité ne diffère pas');
    const formes = () => etatCarte(page, (m) => ['carte_1~pt', 'carte_2~pt', 'carte_1~heat', 'carte_2~heat'].map((c) => (m.getLayer(c) ? m.getLayoutProperty(c, 'visibility') : 'absent')).join(' '));
    await expect.poll(formes).toBe('visible visible none none');
  });

  test('20.10.47 - Une valeur fondée sur trop peu d\'observations est estompée, et la légende dit sous quel nombre', async ({ page }) => {
    // B10 du banc : le prix médian d'un quartier calculé sur une ou deux ventes se lisait comme les autres.
    const quartiers = Array.from({ length: 10 }, (_, i) => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[[[4.82 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.75]]]] }, properties: { ref: `quartiers#${i}`, layer: 'carte_1', prix: 1800 + 120 * i, ventes: i < 2 ? 1 + i : 20 + i } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'overlay', layer: 'carte_1', label: 'Prix médian des appartements en 2024', carte: true, features: quartiers },
        { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'analyse_1', titre: 'Prix médian des appartements en 2024', nombre: 10, forme: 'surfaces', couleur_par: 'prix', effectif_par: 'ventes', noms: { prix: 'Prix médian (€/m²)', ventes: 'nombre de ventes' } }] },
      ], 'Les prix vont du simple au double.'),
    } });
    await poserEtAttendre(page, 'Prix médian par quartier', 'Les prix vont du simple au double');
    const opacite = await etatCarte(page, (m) => m.getPaintProperty('carte_1~fill', 'fill-opacity'));
    expect(opacite[0]).toBe('case');
    expect(JSON.stringify(opacite)).toContain('"ventes"');
    await expect(legende(page)).toContainText('Estompé, peu sûr : nombre de ventes sous 5');
  });

  test('20.10.51 - Une aire sans valeur reste grise, hors des marches de l\'échelle, et la légende le dit', async ({ page }) => {
    // Banc B17, AD11 : les quartiers sans piscine ni gymnase n'avaient pas d'habitants par équipement ; Mapbox lisait
    // l'absence comme 0 et les peignait comme le plus mal doté.
    const quartiers = Array.from({ length: 14 }, (_, i) => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[[[4.82 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.75]]]] }, properties: { ref: `quartiers#${i}`, layer: 'carte_1', ...(i < 10 ? { par_equipement: 900 + 400 * i } : {}) } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'overlay', layer: 'carte_1', label: 'Habitants par équipement', carte: true, features: quartiers },
        { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'analyse_1', titre: 'Habitants par piscine ou gymnase', nombre: 14, forme: 'surfaces', couleur_par: 'par_equipement', degrade_inverse: true, noms: { par_equipement: 'Habitants par équipement' } }] },
      ], 'Quatre quartiers n\'ont aucun équipement.'),
    } });
    await poserEtAttendre(page, 'Habitants par équipement', 'Quatre quartiers');
    const couleur = await etatCarte(page, (m) => m.getPaintProperty('carte_1~fill', 'fill-color'));
    expect(couleur[0]).toBe('case');
    expect(JSON.stringify(couleur[1])).toContain('null');
    // Les marches partent de la plus petite vraie valeur, pas de zéro.
    expect(couleur[3][3]).toBe(900);
    await expect(legende(page)).toContainText('de 900 à');
    await expect(legende(page)).toContainText('Habitants par équipement : non renseigné');
  });

  test('20.10.52 - Trop de quartiers cités et déjà peints en aplat : pas de point sombre en leur centre, le repère revient au survol de son renvoi', async ({ page }) => {
    // Banc B17, AD11 : 52 points sombres, absents de la légende, couvraient les quartiers d'un dégradé qui les montrait déjà.
    const n = 18;
    const quartiers = Array.from({ length: n }, (_, i) => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[[[4.82 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.75]]]] }, properties: { ref: `quartiers#${i}`, layer: 'carte_1', taux: 5 + i } }));
    const refs = quartiers.map((f, i) => ({ ref: f.properties.ref, layer: 'Quartiers', text: `Quartier ${i + 1}`, lon: 4.8215 + 0.003 * i, lat: 45.7515 }));
    const answer = `Le taux varie d'un quartier à l'autre. ${refs.map((x) => `[[${x.ref}]]`).join(' ')}`;
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => [
      { type: 'model', role: 'agent', step: 1, model: 'essai', ms: 600 },
      { type: 'overlay', layer: 'carte_1', label: 'Taux par quartier', carte: true, features: quartiers },
      { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'analyse_1', titre: 'Taux par quartier', nombre: n, forme: 'surfaces', couleur_par: 'taux', noms: { taux: 'taux (%)' } }] },
      { type: 'delta', text: answer },
      { type: 'final', answer, refs, sources: [], suites: [], total: 0.02, steps: 1 },
    ] } });
    await poserEtAttendre(page, 'Taux par quartier', 'Le taux varie');
    const points = () => etatCarte(page, (m) => JSON.stringify(m.getSource('dg-renvois-n')._data.features.map((f) => ({ ref: f.properties.ref, focus: f.properties.focus }))));
    expect(JSON.parse(await points())).toEqual([]);
    // Survoler le renvoi d'un quartier dans la réponse ramène son repère numéroté sur la carte.
    await echanges(page).first().locator('[data-renvoi]').nth(3).hover();
    await expect.poll(async () => JSON.parse(await points())).toEqual([{ ref: 'quartiers#3', focus: true }]);
  });

  test('20.10.53 - Une catégorie posée sur un dégradé jusqu\'au rouge ne prend ni le rouge ni l\'orange de la palette', async ({ page }) => {
    // Banc B17, AD11 : les piscines, en rouge, se perdaient sur des quartiers en dégradé du jaune au rouge.
    const quartiers = Array.from({ length: 14 }, (_, i) => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[[[4.82 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.75], [4.823 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.753], [4.82 + 0.003 * i, 45.75]]]] }, properties: { ref: `quartiers#${i}`, layer: 'carte_1', par_equipement: 900 + 400 * i } }));
    const equipements = ['Piscine', 'Gymnase', 'Piscine', 'Gymnase'].map((type, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [4.8215 + 0.006 * i, 45.7515] }, properties: { ref: `osm#${i}`, layer: 'carte_2', type } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: repondre([
        { type: 'overlay', layer: 'carte_1', label: 'Habitants par équipement', carte: true, features: quartiers },
        { type: 'overlay', layer: 'carte_2', label: 'Équipements', carte: true, features: equipements },
        { type: 'carte_composee', remplacer: true, couches: [
          { key: 'carte_1', source: 'analyse_1', titre: 'Habitants par piscine ou gymnase', nombre: 14, forme: 'surfaces', couleur_par: 'par_equipement', degrade_inverse: true },
          { key: 'carte_2', source: 'osm', titre: 'Piscines et gymnases', nombre: 4, forme: 'pastilles', couleur_par: 'type' },
        ] },
      ], 'Le 3e est le moins bien doté.'),
    } });
    await poserEtAttendre(page, 'Habitants par équipement', 'moins bien doté');
    const pastilles = JSON.stringify(await etatCarte(page, (m) => m.getPaintProperty('carte_2~pt', 'circle-color')));
    expect(pastilles).toContain('Piscine');
    for (const prise of ['#e11d48', '#d97706', '#be185d', '#854d0e']) expect(pastilles).not.toContain(prise);
  });

  test('20.10.54 - Les lieux d\'un temps de trajet restent au-dessus d\'une couche composée posée sur les mêmes points', async ({ page }) => {
    // Banc B21, AH12 : les collèges, posés d'une seule couleur sur les départs, cachaient leurs minutes à pied.
    const ecoles = ECOLES.map(([text, p], i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p }, properties: { ref: `etablissements_scolaires#${i}`, layer: 'carte_1', nom: text } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre([
      tempsJusquAuGymnase(),
      { type: 'overlay', layer: 'carte_1', label: 'Écoles', carte: true, features: ecoles },
      { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'etablissements_scolaires', titre: 'Écoles', nombre: 3, forme: 'pastilles', couleur: '#c2410c' }] },
    ]) } });
    await poserEtAttendre(page, 'Temps à pied de chaque école au gymnase du Parc ?');
    await expect.poll(async () => (await dessine(page, 'dg-ov'))?.filter((f) => f.layer === 'temps_trajet' && f.minutes != null).length).toBe(3);
    const ordre = await etatCarte(page, (m) => m.getStyle().layers.map((l) => l.id));
    expect(ordre.indexOf('carte_1~pt')).toBeGreaterThan(-1);
    expect(ordre.indexOf('carte_1~pt')).toBeLessThan(ordre.indexOf('dg-temps-point'));
    expect(ordre.indexOf('carte_1~line')).toBeLessThan(ordre.indexOf('carte_1~pt'));
  });

  test('20.10.55 - Un texte que porte un quart des objets ou plus ne s\'écrit pas en étiquette, les noms propres si', async ({ page }) => {
    // Banc B22, AI3 : « Aire de jeux sans nom » s'écrivait sous 40 des 46 aires de jeux du 9e.
    const aires = Array.from({ length: 8 }, (_, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [4.80 + 0.004 * i, 45.77] }, properties: { ref: `osm:way/${i}`, layer: 'carte_1', nom: i < 6 ? 'Aire de jeux sans nom' : `Square ${i}`, jeux: i } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre([
      { type: 'overlay', layer: 'carte_1', label: 'Aires de jeux', carte: true, features: aires },
      { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'analyse_1', titre: 'Aires de jeux', nombre: 8, forme: 'pastilles', couleur: '#16803c', etiquette_par: 'nom' }] },
    ]) } });
    await poserEtAttendre(page, 'Où sont les aires de jeux du 9e ?');
    await expect.poll(async () => JSON.stringify(await etatCarte(page, (m) => m.getFilter('carte_1~lab')))).toContain('["!",["in",["to-string",["get","nom"]],["literal",["Aire de jeux sans nom"]]]]');
    expect(JSON.stringify(await etatCarte(page, (m) => m.getFilter('carte_1~lab')))).not.toContain('Square');
    expect(await etatCarte(page, (m) => m.getLayoutProperty('carte_1~lab', 'visibility'))).toBe('visible');
  });

  test('20.10.61 - Les noms d\'une carte en dégradé essaient les quatre côtés de leur point, les moins bien dotés d\'abord', async ({ page }) => {
    // Nuit du 10/12/2026, villages de la Tille : le nom d'une commune, posé d'office sous son point, tombait sur ses
    // commerces et se taisait (8 noms sur 23), et ceux des villages sans aucun commerce n'avaient pas la priorité.
    const carre = (x) => [[[x, 47.5], [x + 0.03, 47.5], [x + 0.03, 47.52], [x, 47.52], [x, 47.5]]];
    const communes = Array.from({ length: 10 }, (_, i) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: carre(5.0 + 0.03 * i) }, properties: { ref: `2100${i}`, layer: 'carte_1', nom: `Village ${i}`, commerces: i } }));
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: repondre([
      { type: 'overlay', layer: 'carte_1', label: 'Commerces par commune', carte: true, features: communes },
      { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'analyse_1', titre: 'Commerces par commune', nombre: 10, couleur_par: 'commerces', etiquette_par: 'nom', degrade_inverse: true }] },
    ]) } });
    await poserEtAttendre(page, 'Quels villages n\'ont aucun commerce ?');
    await expect.poll(async () => etatCarte(page, (m) => m.getLayoutProperty('carte_1~lab', 'visibility'))).toBe('visible');
    expect(await etatCarte(page, (m) => m.getLayoutProperty('carte_1~lab', 'text-variable-anchor'))).toEqual(['top', 'bottom', 'left', 'right']);
    expect(JSON.stringify(await etatCarte(page, (m) => m.getLayoutProperty('carte_1~lab', 'symbol-sort-key')))).toContain('["to-number",["get","commerces"],0]');
  });

  test('20.10.48 - La légende parle avec les noms de l\'assistant, nomme son unique zone, et trop de repères ne couvrent pas la carte', async ({ page }) => {
    // Banc B2 du 6 décembre : « prix median eur m2 : 408 » (B10), des années écrites 2 020 (B4), un itinéraire appelé
    // « Zone étudiée » (L10), 33 pastilles numérotées sur les quartiers (B10, B6).
    const carre = (x, y) => ({ type: 'MultiPolygon', coordinates: [[[[x, y], [x + 0.003, y], [x + 0.003, y + 0.003], [x, y + 0.003], [x, y]]]] })
    const extremes = [['Observatoire', 408], ['Chaffanjon', 3856]].map(([q, prix], i) => ({ type: 'Feature', geometry: carre(4.82 + 0.01 * i, 45.75), properties: { ref: `quartiers#${i}`, layer: 'carte_1', quartier: q, prix, ventes: 1 } }))
    const annees = Array.from({ length: 10 }, (_, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [4.83 + 0.002 * i, 45.76] }, properties: { ref: `accidents#${i}`, layer: 'carte_2', annee_max: 2015 + i } }))
    const n = 20
    const refs = Array.from({ length: n }, (_, i) => ({ ref: `quartiers#${100 + i}`, layer: 'Quartiers', text: `Quartier ${i + 1}`, lon: 4.82 + 0.001 * i, lat: 45.752 }))
    const answer = refs.map((x) => `[[${x.ref}]]`).join(' ')
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => [
      { type: 'model', role: 'agent', step: 1, model: 'essai', ms: 600 },
      { type: 'zone', id: 'z1', label: 'Itinéraire vélo de la mairie à la gare', geojson: { type: 'MultiLineString', coordinates: [[[4.82, 45.75], [4.85, 45.76]]] } },
      { type: 'overlay', layer: 'carte_1', label: 'Deux quartiers extrêmes', carte: true, features: extremes },
      { type: 'overlay', layer: 'carte_2', label: 'Dernière année', carte: true, features: annees },
      { type: 'carte_composee', remplacer: true, couches: [
        { key: 'carte_1', source: 'analyse_1', titre: 'Les deux quartiers extrêmes', nombre: 2, forme: 'surfaces', couleur_par: 'prix', effectif_par: 'ventes', noms: { prix: 'prix médian en 2024 (€/m²)', ventes: 'ventes en 2024' } },
        { key: 'carte_2', source: 'analyse_2', titre: 'Accidents', nombre: 10, couleur_par: 'annee_max', noms: { annee_max: 'dernière année' } },
      ] },
      { type: 'delta', text: 'Les prix vont du simple au double.' },
      { type: 'final', answer: `Les prix vont du simple au double. ${answer}`, refs, sources: [], suites: [], total: 0.02, steps: 1 },
    ] } })
    await poserEtAttendre(page, 'Prix extrêmes', 'Les prix vont du simple au double')
    const texte = legende(page)
    // Deux valeurs chiffrées : ce qu'elles mesurent se dit une fois, sous le nom de l'assistant, et chaque ligne porte sa valeur
    await expect(texte).toContainText('Les deux quartiers extrêmes : prix médian en 2024')
    await expect(texte).toContainText('408 €/m²')
    await expect(texte).toContainText('3856 €/m²')
    expect((await texte.innerText()).match(/prix médian en 2024/g)).toHaveLength(1)
    await expect(texte).not.toContainText('prix median eur')
    await expect(texte).toContainText('Estompé, peu sûr : ventes en 2024 sous 5')
    await expect(texte).toContainText('de 2015 à 2024')
    await expect(texte).toContainText('Itinéraire vélo de la mairie à la gare')
    await expect(texte).not.toContainText('Zone étudiée')
    // Vingt repères : des points sans numéro, qui restent à leur place
    const reperes = await etatCarte(page, (m) => {
      const d = m.getSource('dg-renvois-n')._data
      return JSON.stringify({ n: d.features.length, discrets: d.features.filter((f) => f.properties.discret).length, filtre: m.getFilter('dg-renvois-n') })
    })
    const r = JSON.parse(reperes)
    expect(r.n).toBe(n)
    expect(r.discrets).toBe(n)
    expect(JSON.stringify(r.filtre)).toContain('discret')
  });
  test('20.10.60 - Des aires chiffrées par leur taille se dressent en volume, la carte s\'incline, puis revient à plat', async ({ page }) => {
    // Nuit du 09/12/2026 : des habitants par carreau « en relief » ; taille_par sur des surfaces n'avait aucun effet.
    const carreaux = Array.from({ length: 6 }, (_, i) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[4.88 + 0.003 * i, 45.77], [4.883 + 0.003 * i, 45.77], [4.883 + 0.003 * i, 45.773], [4.88 + 0.003 * i, 45.773], [4.88 + 0.003 * i, 45.77]]] }, properties: { ref: `carreau#${i}`, layer: 'carte_1', habitants: 100 * (i + 1) } }));
    let tour = 0;
    await ouvrir(page, '/admin/diagnostic/', { relais: {
      reponse: () => (++tour === 1 ? repondre([
        { type: 'overlay', layer: 'carte_1', label: 'Habitants', carte: true, features: carreaux },
        { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'carreaux', titre: 'Habitants par carreau de 200 m', nombre: 6, forme: 'surfaces', couleur_par: 'habitants', taille_par: 'habitants', degrade_neutre: true, noms: { habitants: 'habitants' } }] },
      ], 'Les habitants se tassent à l\'est.') : repondre([
        { type: 'overlay', layer: 'carte_1', label: 'Habitants', carte: true, features: carreaux },
        { type: 'carte_composee', remplacer: true, couches: [{ key: 'carte_1', source: 'carreaux', titre: 'Habitants par carreau de 200 m', nombre: 6, forme: 'surfaces', couleur_par: 'habitants', degrade_neutre: true, noms: { habitants: 'habitants' } }] },
      ], 'Les mêmes, à plat.'))(),
    } });
    await poserEtAttendre(page, 'Où vivent les habitants ? En relief.', 'se tassent');
    await expect.poll(() => etatCarte(page, (m) => [m.getLayoutProperty('carte_1~vol', 'visibility'), m.getLayoutProperty('carte_1~fill', 'visibility')].join())).toBe('visible,none');
    const hauteur = await etatCarte(page, (m) => JSON.stringify(m.getPaintProperty('carte_1~vol', 'fill-extrusion-height')));
    expect(hauteur).toContain('habitants');
    await expect.poll(() => etatCarte(page, (m) => m.getPitch())).toBeGreaterThan(40);
    await expect(legende(page)).toContainText('en couleur et en hauteur');
    // La réponse suivante, sans volume, remet la carte à plat.
    await poserEtAttendre(page, 'Et à plat ?', 'Les mêmes, à plat.');
    await expect.poll(() => etatCarte(page, (m) => m.getLayoutProperty('carte_1~vol', 'visibility'))).toBe('none');
    await expect.poll(() => etatCarte(page, (m) => m.getPitch())).toBeLessThan(1);
  });
  test('20.10.74 - Une carte composée sans aucune couche montre le lieu seul, pas ce que la recherche a lu', async ({ page }) => {
    // Essai du 28/12/2026 : l'assistant demandait le lieu seul, et la page affichait toutes les couches lues, lignes de bus comprises.
    const lus = { type: 'overlay', layer: 'accidents', label: 'Accidents corporels', features: ECOLES.map(([text, p], i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: p }, properties: { ref: `accidents#${i}`, layer: 'accidents', nom: text } })) };
    const quartier = { type: 'zone', id: 'z1', label: 'Abords de la gare', geojson: { type: 'Polygon', coordinates: [[[4.82, 45.75], [4.85, 45.75], [4.85, 45.78], [4.82, 45.78], [4.82, 45.75]]] } };
    const seul = { type: 'carte_composee', remplacer: true, couches: [] };
    let tour = 0;
    await ouvrir(page, '/admin/diagnostic/', { relais: { reponse: () => (++tour === 1 ? repondre([quartier, lus], 'Sans carte composée.') : repondre([quartier, lus, seul], 'Le lieu seul.'))() } });
    const accidents = () => etatCarte(page, (m) => (m.getLayer('accidents~pt') ? m.getLayoutProperty('accidents~pt', 'visibility') : 'absent'));
    await poserEtAttendre(page, 'Quels accidents ici ?', 'Sans carte composée.');
    await expect.poll(accidents).toBe('visible');
    await poserEtAttendre(page, 'Fais-moi le rapport du quartier', 'Le lieu seul.');
    await expect.poll(accidents).not.toBe('visible');
    await expect(legende(page)).toContainText('Abords de la gare');
    await expect(legende(page)).not.toContainText('Accidents corporels');
  });
});
