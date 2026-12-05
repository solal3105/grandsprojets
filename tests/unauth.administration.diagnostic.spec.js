// @ts-check
import { test, expect } from '@playwright/test';
import { DG_CONVERSATION, ouvrirAdministration, ecrits, depose, journal, messages } from './fixtures/administration-simulee.js';
import { reponseParDefaut, simulerRelaisDiagnostic } from './fixtures/diagnostic-simule.js';
import { cleDeCouche } from '../netlify/functions/lib/assistant-diagnostic.mjs';
import * as XLSX from 'xlsx';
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
});

test.describe('20.10 - Diagnostic terrain : la note PDF', () => {
  // pdfmake est un paquet npm chargé à la demande par l'administration bâtie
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
});
