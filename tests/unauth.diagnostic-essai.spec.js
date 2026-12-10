// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import { TERRITOIRE } from './fixtures/diagnostic-simule.js';
import { reponseQuiCoute, simulerEssai } from './fixtures/essai-simule.js';

/**
 * 0.109 - Diagnostic terrain : l'essai public (/diagnostic/essai/)
 *
 * Un visiteur sans compte choisit sa commune, puis pose ses questions sur le
 * territoire qui la couvre, avec les écrans de l'assistant de
 * l'administration. Le relais est simulé (tests/fixtures/essai-simule.js),
 * avec les vraies règles du crédit ; la carte, par Mapbox simulé. La base et
 * les décisions du relais ont leurs essais (0.103, 0.101).
 */

const QUESTION = 'Combien d\'accidents autour de la gare ?';
const ESSAI = `/diagnostic/essai/${TERRITOIRE.ville}/`;
const champQuestion = (page) => page.getByRole('textbox', { name: /question/i }).first();
const echanges = (page) => page.locator('[data-echange]');
const offre = (page) => page.locator('[data-offre]');
const jauge = (page) => page.locator('[data-action="credit"]');
const routes = (relais, nom) => relais.demandes.filter((d) => d.route === nom);

async function poser(page, question = QUESTION) {
  await champQuestion(page).fill(question);
  await page.keyboard.press('Enter');
  await expect(echanges(page).last()).toContainText('3 accidents corporels');
}

/** Note ce que la page remet à PostHog (window.OPAnalytics) : la mesure se coupe d'elle-même sous Playwright. */
async function ecouterMesure(page) {
  await page.addInitScript(() => {
    window.__mesures = [];
    let module;
    Object.defineProperty(window, 'OPAnalytics', {
      configurable: true,
      get: () => module,
      set: (m) => {
        const { capture } = m;
        m.capture = (evenement, proprietes) => { window.__mesures.push({ evenement, proprietes }); return capture.call(m, evenement, proprietes); };
        module = m;
      },
    });
  });
}

test.describe('0.109 - Diagnostic terrain : l\'essai public', () => {

  test('0.109.1 - La commune cherchée dit son territoire, et une commune couverte ouvre l\'essai sur lui', async ({ page }) => {
    const relais = await simulerEssai(page);
    await page.goto('/diagnostic/essai/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Posez vos questions sur votre commune');
    // Les territoires couverts, rangés par département
    const couverts = page.locator('[data-couverts]');
    await expect(couverts).toContainText('3 territoires dans 2 départements');
    await expect(couverts.getByRole('heading', { name: /Côte-d'Or/ })).toBeVisible();
    await expect(couverts.locator('[data-territoire]')).toHaveCount(3);
    // Rien n'est ouvert pour le visiteur tant qu'il n'a pas choisi
    expect(routes(relais, 'essai/commencer')).toHaveLength(0);

    await page.locator('[data-champ="commune"]').fill('Beaune');
    const resultats = page.locator('[data-communes] [data-couverte]');
    await expect(resultats).toHaveCount(2);
    await expect(resultats.first()).toContainText('Ville exemple');
    await expect(resultats.nth(1)).toContainText('Pas encore couverte');
    expect(routes(relais, 'essai/communes').at(-1)?.params).toEqual({ nom: 'Beaune' });
    await resultats.first().click();
    await expect(page).toHaveURL(new RegExp(`${ESSAI}$`));
    await expect(page.getByRole('heading', { name: 'Que voulez-vous savoir sur Ville exemple ?' })).toBeVisible();
  });

  test('0.109.2 - Une commune pas encore couverte propose les territoires de son département et la demande du sien', async ({ page }) => {
    await simulerEssai(page);
    await page.goto('/diagnostic/essai/');
    await page.locator('[data-champ="commune"]').fill('Beaune');
    await page.locator('[data-communes] [data-couverte="false"]').click();
    const carte = page.locator('[data-non-couverte]');
    await expect(carte).toContainText('Beaune-les-Vignes n\'est pas encore couverte par l\'assistant.');
    // Le champ garde la commune choisie, sans relancer la recherche ni dire qu'elle n'existe pas
    await expect(page.locator('[data-champ="commune"]')).toHaveValue('Beaune-les-Vignes');
    await expect(page.getByText('Aucune commune ne porte ce nom')).toHaveCount(0);
    await expect(carte.getByRole('button')).toHaveText(['Beaune Côte et Sud', 'Dijon Métropole']);
    await expect(carte.getByRole('link', { name: 'Demander votre territoire' })).toHaveAttribute('href', '/diagnostic#contact');
    await carte.getByRole('button', { name: 'Dijon Métropole' }).click();
    await expect(page).toHaveURL(/\/diagnostic\/essai\/dijon-metropole\/$/);
  });

  test('0.109.3 - Une première visite ouvre l\'essai, puis la question part avec le témoin et le territoire, sans compte', async ({ page }) => {
    const relais = await simulerEssai(page);
    await page.goto(ESSAI);
    await expect(page.getByRole('heading', { name: 'Que voulez-vous savoir sur Ville exemple ?' })).toBeVisible();
    expect(routes(relais, 'essai/commencer')).toHaveLength(1);
    await expect(jauge(page)).toHaveText('Essai gratuit');
    await expect(jauge(page)).toHaveAttribute('data-reste', '100');
    // L'essai n'a pas l'onglet des données de l'espace
    await expect(page.getByRole('tab', { name: 'Données' })).toHaveCount(0);
    await poser(page);
    await expect(page).toHaveURL(new RegExp(`${ESSAI}[0-9a-f-]{36}/$`));
    const envoi = routes(relais, 'question')[0];
    expect(envoi.corps).toMatchObject({ territoire: TERRITOIRE.ville, question: QUESTION, tour: 1 });
    expect(envoi.corps.ville).toBeUndefined();
    expect(relais.demandes.every((d) => d.autorisation === null)).toBe(true);
    // La réponse de 3 centimes a engagé 15 % du crédit sans adresse
    await expect(jauge(page)).toHaveAttribute('data-reste', '85');
  });

  test('0.109.4 - Une première réponse qui dépasse le crédit s\'affiche en entier ; la question suivante reste écrite et l\'essai propose de continuer', async ({ page }) => {
    const relais = await simulerEssai(page, { reponse: reponseQuiCoute(0.21) });
    await page.goto(ESSAI);
    await poser(page);
    await expect(echanges(page).first().locator('[data-renvoi]')).toHaveCount(3);
    await expect(jauge(page)).toHaveText('Essai terminé');
    // La question suivante ne part pas : l'offre s'ouvre, et la question attend dans son champ
    await champQuestion(page).fill('Et autour de la mairie ?');
    await page.keyboard.press('Enter');
    await expect(offre(page)).toBeVisible();
    await expect(offre(page)).toHaveAttribute('data-etape', 'epuise');
    await expect(offre(page)).toContainText('Votre essai gratuit est terminé');
    expect(routes(relais, 'question')).toHaveLength(1);
    await page.keyboard.press('Escape');
    await expect(champQuestion(page)).toHaveValue('Et autour de la mairie ?');
    await expect(echanges(page)).toHaveCount(1);
  });

  test('0.109.5 - L\'adresse confirmée par le lien reçu, sur un autre appareil, reprend l\'essai sans en ouvrir un nouveau', async ({ page, context }) => {
    const relais = await simulerEssai(page, { visiteur: { engage: 120_000 } });
    await page.goto(ESSAI);
    await jauge(page).click();
    await expect(offre(page)).toHaveAttribute('data-etape', 'ouvert');
    await expect(offre(page)).toContainText('Utilisé à 60 %');
    await offre(page).getByLabel('Votre adresse e-mail').fill('pas une adresse');
    await offre(page).getByRole('button', { name: 'Recevoir le lien' }).click();
    await expect(offre(page)).toContainText('Cette adresse e-mail ne semble pas valide.');
    await offre(page).getByLabel('Votre adresse e-mail').fill('camille@ville.fr');
    await offre(page).getByRole('button', { name: 'Recevoir le lien' }).click();
    await expect(offre(page)).toHaveAttribute('data-etape', 'envoye');
    await expect(offre(page)).toContainText('Nous avons envoyé un lien à camille@ville.fr');
    expect(routes(relais, 'essai/adresse').at(-1)?.corps).toEqual({ email: 'camille@ville.fr', territoire: TERRITOIRE.ville });

    // Le lien s'ouvre ailleurs (un autre onglet, sans le témoin) : rien ne s'ouvre avant le clic
    const ailleurs = await context.newPage();
    const relaisAilleurs = await simulerEssai(ailleurs);
    await ailleurs.goto(`${ESSAI}?confirmer=jeton-valable`);
    const confirmation = ailleurs.locator('[data-confirmation]');
    await expect(confirmation).toContainText('Confirmez votre adresse');
    expect(routes(relaisAilleurs, 'essai/commencer')).toHaveLength(0);
    await confirmation.getByRole('button', { name: 'Confirmer et continuer' }).click();
    await expect(confirmation).toContainText('Votre adresse est confirmée');
    await confirmation.getByRole('button', { name: 'Revenir à l\'essai' }).click();
    await expect(ailleurs).toHaveURL(new RegExp(`${ESSAI}$`));
    await expect(jauge(ailleurs)).toHaveText('Essai prolongé');
    expect(routes(relaisAilleurs, 'essai/commencer')).toHaveLength(0);
    expect(routes(relaisAilleurs, 'essai/confirmer')[0].corps).toEqual({ jeton: 'jeton-valable' });
  });

  test('0.109.6 - Un lien périmé le dit, et l\'essai s\'ouvre quand même', async ({ page }) => {
    const relais = await simulerEssai(page);
    await page.goto(`${ESSAI}?confirmer=perime`);
    const confirmation = page.locator('[data-confirmation]');
    await confirmation.getByRole('button', { name: 'Confirmer et continuer' }).click();
    await expect(confirmation).toContainText('Ce lien n\'est plus valable');
    await confirmation.getByRole('button', { name: 'Revenir à l\'essai' }).click();
    await expect(page.getByRole('heading', { name: 'Que voulez-vous savoir sur Ville exemple ?' })).toBeVisible();
    expect(routes(relais, 'essai/commencer')).toHaveLength(1);
  });

  test('0.109.7 - Trop d\'essais depuis ce réseau, ou un territoire inconnu : la page le dit et propose la suite', async ({ page }) => {
    await simulerEssai(page, { pannes: { 'essai/commencer': { status: 429, error: 'Beaucoup d\'essais ont été ouverts depuis ce réseau aujourd\'hui.' } } });
    await page.goto(ESSAI);
    await expect(page.locator('[data-etat-essai="refuse"]')).toContainText('Beaucoup d\'essais depuis ce réseau aujourd\'hui');
    await expect(page.getByRole('link', { name: 'Demander une démonstration' })).toHaveAttribute('href', '/diagnostic#contact');

    const autre = await page.context().newPage();
    await simulerEssai(autre);
    await autre.goto('/diagnostic/essai/territoire-inconnu/');
    await expect(autre.locator('[data-etat-essai="absent"]')).toContainText('L\'assistant ne couvre pas ce territoire');
    await autre.getByRole('link', { name: 'Choisir ma commune' }).click();
    await expect(autre).toHaveURL(/\/diagnostic\/essai\/$/);
  });

  test('0.109.8 - Questions posées : celles du visiteur sur ce territoire, rouvertes par leur adresse, et le retour arrière revient à l\'accueil', async ({ page }) => {
    const relais = await simulerEssai(page);
    await page.goto(ESSAI);
    await poser(page);
    const adresse = page.url();
    await page.locator('[data-action="nouvelle"]').click();
    await expect(page).toHaveURL(new RegExp(`${ESSAI}$`));
    await expect(page.locator('[data-recente]')).toContainText(QUESTION);
    await expect(page.getByRole('heading', { name: 'Vos dernières questions' })).toBeVisible();
    await page.locator('[data-action="historique"]').click();
    const historique = page.locator('[data-historique]');
    await expect(historique).toContainText('Les questions que vous avez posées sur ce territoire.');
    await historique.locator('[data-conversation]').first().click();
    await expect(page).toHaveURL(adresse);
    await expect(echanges(page)).toHaveCount(1);
    expect(routes(relais, 'questions').every((d) => d.params.territoire === TERRITOIRE.ville)).toBe(true);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${ESSAI}$`));
  });

  test('0.109.9 - Mesure : l\'essai suivi sans l\'adresse ni le nom tapé', async ({ page }) => {
    await ecouterMesure(page);
    await simulerEssai(page, { reponse: reponseQuiCoute(0.21) });
    await page.goto('/diagnostic/essai/');
    await page.locator('[data-champ="commune"]').fill('Beaune');
    await page.locator('[data-communes] [data-couverte="true"]').click();
    await poser(page);
    await jauge(page).click();
    await offre(page).getByLabel('Votre adresse e-mail').fill('camille@ville.fr');
    await offre(page).getByRole('button', { name: 'Recevoir le lien' }).click();
    await expect(offre(page)).toHaveAttribute('data-etape', 'envoye');
    const mesures = await page.evaluate(() => window.__mesures.filter((m) => m.evenement.startsWith('diagnostic_trial_')));
    expect(mesures.map((m) => m.evenement)).toEqual([
      'diagnostic_trial_commune_picked', 'diagnostic_trial_territory_picked', 'diagnostic_trial_started',
      'diagnostic_trial_credit_exhausted', 'diagnostic_trial_offer_opened', 'diagnostic_trial_email_requested',
    ]);
    expect(mesures[0].proprietes).toEqual({ commune_code: '69999', covered: true, territory: TERRITOIRE.ville });
    expect(mesures.at(-1).proprietes).toEqual({ outcome: 'sent' });
    const tout = JSON.stringify(await page.evaluate(() => window.__mesures));
    expect(tout).not.toContain('camille');
    expect(tout).not.toContain('Beaune');
    expect(tout).not.toContain('accidents autour');
  });
  test('0.109.12 - L\'accueil montre le film du module : un aperçu muet tourne, le clic lance le film entier avec le son', async ({ page }) => {
    await ecouterMesure(page);
    await simulerEssai(page);
    await page.goto('/diagnostic/essai/');
    // La commune reste l'entrée de la page : son champ vient avant le film
    const champ = page.locator('[data-champ="commune"]');
    const film = page.locator('[data-film]');
    expect((await champ.boundingBox()).y).toBeLessThan((await film.boundingBox()).y);
    const apercu = film.locator('[data-film-apercu]');
    await expect(apercu).toHaveAttribute('src', '/video/modules/diagnostic-apercu.mp4');
    await expect.poll(() => apercu.evaluate((v) => v.muted && v.loop)).toBe(true);
    const entier = film.locator('[data-film-entier]');
    await expect(entier).toBeHidden();
    await film.getByRole('button', { name: /Regarder le film de Diagnostic terrain, 2 min 24, avec le son/ }).click();
    await expect(entier).toBeVisible();
    await expect(entier).toHaveAttribute('src', '/video/modules/diagnostic.mp4');
    expect(await entier.evaluate((v) => v.muted)).toBe(false);
    const mesures = await page.evaluate(() => window.__mesures.map((m) => m.evenement));
    expect(mesures).toContain('diagnostic_trial_film_played');
  });

  test('0.109.10 - Un nom de territoire très long se coupe dans l\'en-tête, jamais le nom du module', async ({ page }) => {
    const LONG = 'CA Beaune, Côte et Sud - Communauté Beaune-Chagny-Nolay';
    await simulerEssai(page, { visiteur: { engage: 0 }, nomTerritoire: LONG });
    for (const width of [1440, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(ESSAI);
      await expect(page.locator('[data-action="changer-territoire"]')).toContainText('CA Beaune');
      const module = page.locator('header').getByText('Diagnostic terrain', { exact: true });
      await expect(module).toBeVisible();
      expect(await module.evaluate((el) => el.scrollWidth <= el.clientWidth), `module entier à ${width} px`).toBe(true);
    }
  });

  test('0.109.11 - Sur la tablette d\'un stand, chaque ouverture commence un essai neuf, et une réponse qui s\'écrit retient l\'écran du salon', async ({ page }) => {
    await ecouterMesure(page);
    // La tablette a déjà servi : le visiteur précédent a dépensé les trois quarts de son crédit
    const relais = await simulerEssai(page, { visiteur: { engage: 150_000 } });
    // L'écran du salon (/video) ouvre l'essai dans un cadre de même origine, et en écoute l'état
    await page.route((url) => url.pathname === '/salon-simule', (route) => route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><html lang="fr"><body style="margin:0">
        <script>window.__etats = []; addEventListener('message', (e) => { if (e.data?.type === 'salon:etat') window.__etats.push(e.data.attente) })</script>
        <iframe src="${ESSAI}?stand=1" style="width:1280px;height:860px;border:0"></iframe></body></html>`,
    }));
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('/salon-simule');
    const cadre = page.frameLocator('iframe');
    await expect(cadre.locator('[data-action="credit"]')).toHaveAttribute('data-reste', '100');
    // Un essai neuf, sans relire celui que porte l'appareil
    expect(routes(relais, 'essai/commencer').map((d) => d.corps)).toEqual([{ neuf: true }]);
    expect(routes(relais, 'essai/etat')).toHaveLength(0);
    expect(relais.visiteur.id).toBe('visiteur-2');
    const ouvert = await page.frame({ url: /\/diagnostic\/essai\// })?.evaluate(() => window.__mesures.find((m) => m.evenement === 'diagnostic_trial_started'));
    expect(ouvert?.proprietes).toEqual({ stand: true });

    const champ = cadre.getByRole('textbox', { name: /question/i }).first();
    await champ.fill(QUESTION);
    await champ.press('Enter');
    await expect(cadre.locator('[data-echange]').last()).toContainText('3 accidents corporels');
    // L'écran du salon sait qu'une réponse s'écrit, puis qu'elle est finie
    await expect.poll(() => page.evaluate(() => window.__etats)).toEqual([true, false]);

    // Le visiteur suivant : un autre essai, sans la question du précédent
    const lectures = routes(relais, 'questions').length;
    await page.locator('iframe').evaluate((f) => { f.src = f.getAttribute('src') });
    await expect.poll(() => relais.visiteur.id).toBe('visiteur-3');
    await expect(cadre.getByRole('heading', { name: 'Que voulez-vous savoir sur Ville exemple ?' })).toBeVisible();
    await expect.poll(() => routes(relais, 'questions').length).toBeGreaterThan(lectures);
    await expect(cadre.locator('[data-action="credit"]')).toHaveAttribute('data-reste', '100');
    await expect(cadre.getByText(QUESTION)).toHaveCount(0);
  });

  test('0.109.12 - La clé du stand part au relais à l\'ouverture de l\'essai, puis quitte l\'adresse ; ?stand=1 seul n\'en envoie aucune', async ({ page }) => {
    const relais = await simulerEssai(page);
    await page.goto(`${ESSAI}?stand=1&k=cle-du-stand-essai`);
    await expect(page.locator('[data-action="credit"]')).toHaveAttribute('data-reste', '100');
    expect(routes(relais, 'essai/commencer').map((d) => d.corps)).toEqual([{ neuf: true, cle: 'cle-du-stand-essai' }]);
    expect(page.url()).not.toContain('cle-du-stand');

    // Une clé sans le mode stand n'est jamais envoyée
    await page.goto(`${ESSAI}?k=cle-du-stand-essai`);
    await expect(page.locator('[data-action="credit"]')).toBeVisible();
    expect(routes(relais, 'essai/commencer').slice(1).map((d) => d.corps)).not.toContainEqual(expect.objectContaining({ cle: expect.anything() }));
    expect(page.url()).not.toContain('cle-du-stand');
  });
});

