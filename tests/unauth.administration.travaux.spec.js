// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, simulerAdministration, ecrits, depose, messages, STOCKAGE } from './fixtures/administration-simulee.js';
import { avancementDe, etatDuChantier } from '../admin-src/src/ecrans/travaux/etat.js';

/**
 * 20.4 - Administration en Vue : Travaux
 *
 * Les chantiers de l'espace (liste, création, modification) et les réglages
 * du module, sur la base simulée (tests/fixtures/administration-simulee.js).
 */

const TRACE = { name: 'trace.geojson', mimeType: 'application/geo+json', buffer: Buffer.from(JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[4.83, 45.76], [4.84, 45.765]] } }] })) };
const lignes = (page) => page.locator('#travaux-list-body [role="listitem"]');
const champErreur = (page, texte) => page.locator('[data-slot="field-error"]').filter({ hasText: texte });
const barre = (page) => page.getByText('Modifications non enregistrées');
// Un jour « 2027-03-10 » à n jours d'aujourd'hui
const dansJours = (n) => new Date(Date.now() + n * 86400000).toLocaleDateString('sv-SE');

/**
 * L'administration sur la base simulée, à l'heure dite si on la donne (l'horloge part de là et
 * avance), ses chantiers changés avant le chargement : `valeurs[i]` va sur le i-ème.
 */
async function ouvrirAvecChantiers(page, chemin, valeurs, { role = 'admin', instant } = {}) {
  if (instant) await page.clock.install({ time: new Date(instant) });
  await simulerAdministration(page, { role });
  await page.addInitScript((v) => { window.__base.tables.city_travaux.forEach((c, i) => Object.assign(c, v[i])); }, valeurs);
  await page.goto(chemin);
  await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
}
const tuile = (page, statut) => page.locator(`[data-status="${statut}"]`);
// Les chantiers de la base simulée à des dates fixes, autour du 23 décembre 2026
const AUTOUR_DU_23 = [
  { date_debut: '2026-12-01', date_fin: '2026-12-23' },
  { date_debut: '2026-12-10', date_fin: '2026-12-25' },
  { date_debut: '2026-12-28', date_fin: '2027-02-01' },
  { date_debut: '2026-03-02', date_fin: '2026-12-22' },
];

/** Choisit la période du chantier sur le calendrier : un clic pour le début, un pour la fin. */
async function choisirPeriode(page, debut, fin) {
  await page.locator('#tw-periode').click();
  const calendrier = page.locator('[data-slot="range-calendar"]');
  await expect(calendrier).toBeVisible();
  for (const jour of [debut, fin]) {
    const cellule = calendrier.locator(`[data-value="${jour}"]:not([data-outside-view])`).first();
    for (let i = 0; i < 24 && !(await cellule.isVisible()); i++) await calendrier.getByRole('button', { name: 'Mois suivant' }).click();
    await cellule.click();
  }
  await page.getByRole('button', { name: 'Valider' }).click();
}

test.describe('20.4 - Travaux', () => {

  test('20.4.1 - Créer un chantier : champs vérifiés, tracé importé, publié', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/');
    await page.locator('#tw-new').click();
    await expect(page).toHaveURL(/\/admin\/travaux\/nouveau\/$/);
    const publier = page.getByRole('button', { name: 'Publier le chantier' });
    await publier.click();
    await expect(messages(page).filter({ hasText: 'Il manque le nom et l\'emplacement du chantier' })).toBeVisible();
    await expect(champErreur(page, 'Donnez un nom au chantier.')).toBeVisible();
    await expect(champErreur(page, 'Dessinez')).toBeVisible();

    await page.getByLabel('Nom du chantier').fill('Reprise des trottoirs, rue Garibaldi');
    await page.getByLabel('Nature des travaux').fill('Voirie');
    // Sans dates, il est en cours chaque jour ; des dates à venir le font « À venir », comme sur la carte publique
    await expect(page.locator('#tw-etat')).toContainText('Sans dates, ce chantier est montré « En cours » chaque jour');
    const [debut, fin] = [dansJours(20), dansJours(75)];
    await choisirPeriode(page, debut, fin);
    await expect(page.locator('#tw-periode')).toContainText('8 semaines');
    await expect(page.locator('#tw-etat')).toContainText('D\'après ses dates, ce chantier est « À venir » aujourd\'hui');
    await page.locator('#cw-geojson-file').setInputFiles(TRACE);
    await expect(champErreur(page, 'Donnez un nom')).toHaveCount(0);
    // L'aperçu suit la saisie
    await expect(page.getByLabel('Aperçu du chantier sur la carte publique')).toContainText('Reprise des trottoirs, rue Garibaldi');
    await expect(page.getByLabel('Aperçu du chantier sur la carte publique')).toContainText('Commence dans 20 jours');
    await publier.click();

    await expect(messages(page).filter({ hasText: 'Chantier publié sur la carte.' })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/travaux\/$/);
    // Le tracé est déposé dans le compartiment public des chantiers, puis le chantier le désigne
    const [[, , chemin]] = await ecrits(page, 'depot', 'travaux-geojson');
    expect(chemin).toMatch(/^ville-exemple\/[\w-]+\.geojson$/);
    expect(JSON.parse(await depose(page, 'travaux-geojson', chemin)).features).toHaveLength(1);
    const [[, , cree]] = await ecrits(page, 'insert', 'city_travaux');
    expect(cree).toMatchObject({ name: 'Reprise des trottoirs, rue Garibaldi', etat: 'a_venir', approved: true, date_debut: debut, date_fin: fin, ville: 'ville-exemple' });
    expect(cree.geojson_url).toBe(`${STOCKAGE}/travaux-geojson/${chemin}`);
    await expect(page.getByText('Reprise des trottoirs, rue Garibaldi')).toBeVisible();
  });

  test('20.4.2 - Modifier un chantier : annuler rétablit, enregistrer sans republier le retire', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/00000000-aaaa-4bbb-8ccc-000000000000/');
    const nom = page.getByLabel('Nom du chantier');
    await expect(nom).toHaveValue('Réfection de la chaussée, rue de la République');
    await expect(barre(page)).toHaveCount(0);
    await nom.fill('Autre nom');
    await expect(barre(page)).toBeVisible();
    await page.getByRole('button', { name: 'Annuler les modifications' }).click();
    await expect(nom).toHaveValue('Réfection de la chaussée, rue de la République');
    await expect(barre(page)).toHaveCount(0);

    await page.getByLabel('Description').fill('Circulation alternée de 9 h à 16 h.');
    await page.locator('#tw-publish').click();
    await page.getByRole('button', { name: 'Enregistrer et retirer de la carte' }).click();
    await expect(messages(page).filter({ hasText: 'Modifications enregistrées, chantier retiré de la carte.' })).toBeVisible();
    const [[, , egalites, maj]] = await ecrits(page, 'update', 'city_travaux');
    expect(egalites).toEqual({ id: '00000000-aaaa-4bbb-8ccc-000000000000' });
    expect(maj).toMatchObject({ approved: false, description: 'Circulation alternée de 9 h à 16 h.' });
    expect(maj.last_update).toBeTruthy();
    // Le tracé n'a pas changé : il n'est pas renvoyé
    expect(await ecrits(page, 'depot', 'travaux-geojson')).toHaveLength(0);
  });

  test('20.4.3 - Liste : valider, supprimer, chercher', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/');
    await page.locator('[data-status="pending"]').click();
    await expect(lignes(page)).toHaveCount(1);
    await page.locator('[data-action="approve"]').first().click();
    await expect(messages(page).filter({ hasText: 'Chantier publié sur la carte.' })).toBeVisible();
    await expect(lignes(page)).toHaveCount(0);

    await page.locator('[data-status=""]').click();
    await page.getByRole('button', { name: 'Actions du chantier Rénovation de la place des Terreaux' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('« Rénovation de la place des Terreaux » disparaît');
    await dialogue.getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Chantier supprimé.' })).toBeVisible();
    await expect(page.getByText('Rénovation de la place des Terreaux')).toHaveCount(0);
    // Son tracé part avec lui
    expect(await ecrits(page, 'retrait', 'travaux-geojson')).toEqual([['retrait', 'travaux-geojson', ['ville-exemple/c3.geojson']]]);

    await page.getByRole('searchbox').fill('reseaux');
    await expect(lignes(page)).toHaveCount(1);
    await page.getByRole('searchbox').fill('zzz');
    await expect(page.getByText('Aucun chantier ne correspond')).toBeVisible();
  });

  test('20.4.4 - Réglages : passer à un flux open data garde le nom, la place et la couleur du module', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/config/');
    await page.locator('[data-source="url"]').click();
    await expect(page.getByText('Les chantiers saisis ici ne paraîtront plus sur la carte')).toBeVisible();
    const enregistrer = page.getByRole('button', { name: 'Enregistrer les réglages' });
    await enregistrer.click();
    await expect(champErreur(page, 'Donnez')).toBeVisible();
    await page.getByLabel('Adresse du flux GeoJSON').fill('ftp://exemple');
    await enregistrer.click();
    await expect(champErreur(page, 'https')).toBeVisible();
    await page.getByLabel('Adresse du flux GeoJSON').fill('https://data.ville-exemple.fr/chantiers.geojson');
    await page.locator('[data-layer="arrêts de bus"]').click();
    await enregistrer.click();
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toBeVisible();
    // Seuls les réglages partent : le nom, la place, l'état et la couleur restent ceux de la base
    const [[, , cible, colonnes]] = await ecrits(page, 'update', 'city_modules');
    expect(cible).toEqual({ ville: 'ville-exemple', module_key: 'travaux' });
    expect(Object.keys(colonnes).sort()).toEqual(['config', 'updated_at']);
    expect(colonnes.config).toEqual({ source_type: 'url', url: 'https://data.ville-exemple.fr/chantiers.geojson', color: '#E8590C', layers_to_display: ['travaux', 'arrêts de bus'] });
    await expect(barre(page)).toHaveCount(0);

    // La liste montre désormais les chantiers du flux ; ceux saisis ici se lisent seulement
    await page.locator('[data-tab="chantiers"]').click();
    await expect(page.locator('#tw-flux')).toContainText('data.ville-exemple.fr');
    await expect(page.locator('#tw-flux-compte')).toContainText('5 chantiers lus');
    await expect(page.locator('#tw-new')).toHaveCount(0);
    await page.locator('[data-status="saisis"]').click();
    await expect(lignes(page)).toHaveCount(4);
    await expect(page.locator('[data-action="edit"]')).toHaveCount(0);
    await expect(page.locator('#travaux-list-body a')).toHaveCount(0);
  });

  test('20.4.18 - Réglages : ce qu\'une autre page a changé pendant la visite reste en place', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/config/');
    await expect(page.locator('[data-source="url"]')).toBeVisible();
    // Les réglages lus, la page Modules renomme et éteint le module, et un réglage s'ajoute à sa config
    await page.evaluate(() => {
      const m = window.__base.tables.city_modules.find((x) => x.module_key === 'travaux');
      Object.assign(m, { label: 'Travaux en ville', sort_order: 3, enabled: false, config: { ...m.config, regle_ailleurs: true } });
    });
    await page.locator('[data-source="url"]').click();
    await page.getByLabel('Adresse du flux GeoJSON').fill('https://data.ville-exemple.fr/chantiers.geojson');
    await page.getByRole('button', { name: 'Enregistrer les réglages' }).click();
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toBeVisible();
    const module = await page.evaluate(() => window.__base.tables.city_modules.find((x) => x.module_key === 'travaux'));
    expect(module).toMatchObject({ label: 'Travaux en ville', sort_order: 3, enabled: false, config: { source_type: 'url', color: '#E8590C', regle_ailleurs: true } });
  });

  test('20.4.19 - Une suppression que la base écarte sans erreur est dite, et le chantier reste', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/');
    // La règle d'accès écarte la ligne : la base ne supprime rien et ne lève rien
    await page.evaluate(() => { window.__ecartees = ['city_travaux']; });
    await page.getByRole('button', { name: 'Actions du chantier Rénovation de la place des Terreaux' }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Le chantier n\'a pas été supprimé : votre compte n\'en a pas le droit, ou la suppression était déjà faite. Rechargez la page pour voir ce qui reste' })).toBeVisible();
    await expect(messages(page).filter({ hasText: 'Chantier supprimé.' })).toHaveCount(0);
    await expect(lignes(page).filter({ hasText: 'Rénovation de la place des Terreaux' })).toHaveCount(1);
    // La ligne passe d'abord : un chantier gardé garde son tracé
    expect(await ecrits(page, 'retrait', 'travaux-geojson')).toHaveLength(0);
  });

  test('20.4.5 - Avec un flux, l\'adresse de création ramène à la liste', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/nouveau/?tw=flux');
    await expect(page).toHaveURL(/\/admin\/travaux\/(\?.*)?$/);
  });

  test('20.4.6 - Allumer le module se fait dans la page Modules, pas dans les réglages', async ({ page }) => {
    // Un administrateur de ville : le bandeau dit qui peut l'allumer, les réglages n'en parlent plus
    await ouvrirAdministration(page, '/admin/travaux/?tw=eteint');
    await expect(page.locator('#tw-banner')).toContainText('Le module Travaux est éteint');
    await expect(page.locator('#tw-banner')).toContainText('Seul un super administrateur peut l\'allumer.');
    await expect(page.locator('#tw-banner').getByRole('link')).toHaveCount(0);
    await page.locator('[data-tab="reglages"]').click();
    await expect(page.locator('#twc-sect-source')).toBeVisible();
    await expect(page.getByRole('switch')).toHaveCount(0);
    await expect(page.locator('#twc-icon')).toHaveCount(0);

    // Un super administrateur est mené à la page Modules, où le module manquant s'ajoute
    await ouvrirAdministration(page, '/admin/travaux/?tw=absent', { role: 'global' });
    await expect(page.locator('#tw-banner')).toContainText('Le module Travaux n\'est pas dans l\'espace');
    await page.locator('#tw-banner').getByRole('link', { name: 'Ouvrir la page Modules' }).click();
    await expect(page).toHaveURL(/\/admin\/modules\//);
    await expect(page.locator('#mod-add-btn')).toBeVisible();
  });

  test('20.4.7 - Avec un flux, ses chantiers sont listés par avancement et se cherchent', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/?tw=flux');
    await expect(page.locator('#tw-flux')).toContainText('data.exemple.fr');
    await expect(page.locator('#tw-flux-compte')).toContainText('5 chantiers lus');
    await expect(page.locator('#tw-banner')).toHaveCount(0);
    await expect(lignes(page)).toHaveCount(5);
    await expect(page.locator('[data-status="en-cours"]')).toContainText('3');
    await expect(page.locator('[data-status="a-venir"]')).toContainText('1');
    await expect(page.locator('[data-status="termines"]')).toContainText('1');
    await page.locator('[data-status="a-venir"]').click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('Création de trottoir');
    await expect(lignes(page)).toContainText('40 avenue Berthelot');
    // Sans nom, un chantier prend sa nature, comme sur la carte publique
    await page.locator('[data-status=""]').click();
    await page.getByRole('searchbox').fill('electrique');
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('Branchement réseau électrique');
    await expect(page.getByRole('link', { name: 'Voir sur la carte publique' })).toHaveAttribute('href', '/ville/ville-exemple/travaux');
  });

  test('20.4.8 - Un flux qui ne répond pas est dit, avec sa conséquence', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/?tw=flux-panne');
    await expect(page.locator('#tw-flux')).toContainText('Le flux ne s\'est pas lu : le service répond 503.');
    await expect(page.locator('#tw-flux')).toContainText('la carte publique n\'affiche aucun chantier');
    await expect(page.locator('#travaux-list-body')).toContainText('Les chantiers du flux paraîtront ici dès qu\'il répondra.');
    await expect(page.locator('#tw-flux').getByRole('button', { name: 'Réessayer' })).toBeVisible();
  });

  test('20.4.9 - Les tuiles comptent et filtrent ; la liste et la carte se répondent', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/');
    await expect(page.locator('[data-status=""]')).toContainText('4');
    await expect(page.locator('[data-status=""]')).toContainText('3 publiés sur la carte');
    await expect(page.locator('[data-status="en-cours"]')).toContainText('2');
    // Ses dates à venir la rangent dans « À venir »
    await page.locator('[data-status="a-venir"]').click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('Création d\'une piste cyclable');
    await expect(lignes(page)).toContainText('Commence dans 40 jours');
    await page.locator('[data-status=""]').click();
    // Choisir une ligne ouvre sa fiche sur la carte, la refermer retire le choix
    await lignes(page).filter({ hasText: 'Remplacement des conduites' }).locator('[data-slot="item-description"]').click();
    await expect(lignes(page).filter({ hasText: 'Remplacement des conduites' })).toHaveAttribute('aria-current', 'true');
    const fiche = page.locator('#tw-apercu');
    await expect(fiche).toContainText('Remplacement des conduites d\'eau potable');
    await expect(fiche).toContainText('Finit dans 20 jours');
    await expect(fiche.getByRole('link', { name: 'Modifier le chantier' })).toHaveAttribute('href', '/admin/travaux/00000001-aaaa-4bbb-8ccc-000000000001/');
    await fiche.getByRole('button', { name: 'Fermer la fiche du chantier' }).click();
    await expect(fiche).toHaveCount(0);
    await expect(lignes(page).filter({ hasText: 'Remplacement des conduites' })).not.toHaveAttribute('aria-current', 'true');
  });

  test('20.4.10 - La frise place chaque chantier du flux entre ses dates', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/?tw=flux');
    await page.locator('[data-vue="frise"]').click();
    const frise = page.getByRole('list', { name: 'Frise des chantiers' });
    await expect(frise.getByRole('listitem')).toHaveCount(5);
    await expect(frise).toContainText('Aujourd\'hui');
    await expect(frise.getByRole('listitem').filter({ hasText: 'Pose de mobilier urbain' })).toContainText('Sans dates');
    await expect(frise.getByRole('listitem').filter({ hasText: 'Création de trottoir' })).toContainText('Commence dans 20 jours');
    // Les tuiles filtrent aussi la frise
    await page.locator('[data-status="termines"]').click();
    await expect(frise.getByRole('listitem')).toHaveCount(1);
    await expect(frise).toContainText('Reprise de la chaussée');
  });

  test('20.4.11 - Réglages : un flux s\'essaie avant d\'être enregistré', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/config/');
    await page.locator('[data-source="url"]').click();
    const adresse = page.getByLabel('Adresse du flux GeoJSON');
    await adresse.fill('https://data.exemple.fr/panne.geojson');
    await page.locator('#twc-essayer').click();
    await expect(page.locator('#twc-essai')).toContainText('Le flux ne s\'est pas lu : le service répond 503.');
    await adresse.fill('https://data.exemple.fr/chantiers.geojson');
    // Une autre adresse efface l'essai précédent
    await expect(page.locator('#twc-essai')).toHaveCount(0);
    await adresse.press('Enter');
    await expect(page.locator('#twc-essai')).toContainText('Le flux répond : 5 chantiers.');
    await expect(page.locator('[data-mesure="emplacement"]')).toContainText('5 sur 5');
    await expect(page.locator('[data-mesure="dates"]')).toContainText('4 sur 5');
    // Essayer n'enregistre rien
    expect(await ecrits(page, 'update', 'city_modules')).toHaveLength(0);
  });

  test('20.4.12 - L\'avancement d\'un chantier se lit dans ses dates', async () => {
    const maintenant = new Date('2026-12-03T10:00:00+01:00');
    expect(avancementDe({ date_debut: '2026-11-23', date_fin: '2026-12-13' }, maintenant)).toEqual({ part: 0.5, texte: 'Finit dans 10 jours' });
    expect(avancementDe({ date_debut: '2026-12-04', date_fin: '2027-01-04' }, maintenant)).toMatchObject({ part: null, texte: 'Commence demain' });
    expect(avancementDe({ date_debut: '2026-10-01', date_fin: '2026-11-30' }, maintenant)).toMatchObject({ part: 1, texte: 'Fini il y a 3 jours' });
    expect(avancementDe({ date_debut: '2026-11-01' }, maintenant)).toMatchObject({ part: null, texte: 'Commencé il y a 32 jours' });
    expect(avancementDe({}, maintenant)).toMatchObject({ texte: 'Sans dates' });
    // Les dates l'emportent sur la colonne `etat` : marqué « Terminé », un chantier qui n'a pas commencé est à venir
    expect(etatDuChantier({ etat: 'termine', date_debut: '2026-12-08', date_fin: '2027-01-04' }, maintenant).valeur).toBe('a_venir');
    expect(etatDuChantier({ etat: 'en_cours', date_debut: '2026-10-01', date_fin: '2026-12-02' }, maintenant).valeur).toBe('termine');
    expect(etatDuChantier({ etat: 'prevu' }, maintenant).valeur).toBe('en_cours');
    // Le jour est celui de Paris, quel que soit le fuseau : son dernier jour, un chantier est en cours jusqu'à minuit
    const soir = new Date('2026-12-13T23:30:00+01:00');
    const lendemain = new Date('2026-12-14T00:30:00+01:00');
    expect(etatDuChantier({ date_debut: '2026-11-23', date_fin: '2026-12-13' }, soir).valeur).toBe('en_cours');
    expect(avancementDe({ date_debut: '2026-11-23', date_fin: '2026-12-13' }, soir).texte).toBe('Finit aujourd\'hui');
    expect(etatDuChantier({ date_debut: '2026-11-23', date_fin: '2026-12-13' }, lendemain).valeur).toBe('termine');
    expect(avancementDe({ date_debut: '2026-11-23', date_fin: '2026-12-13' }, lendemain).texte).toBe('Fini hier');
  });

  test('20.4.13 - Marqué « Terminé » avant d\'avoir commencé, un chantier est à venir, et chaque tuile ne compte que les siens', async ({ page }) => {
    // Le 23 décembre 2026 ; la place des Terreaux, enregistrée « Terminé », commence le 28
    const dates = [{ date_debut: '2026-12-11', date_fin: '2027-02-01' }, { date_debut: '2026-11-28', date_fin: '2027-01-12' }, { date_debut: '2027-02-01', date_fin: '2027-04-22' }, { date_debut: '2026-12-28', date_fin: '2027-02-01' }];
    await ouvrirAvecChantiers(page, '/admin/travaux/', dates, { instant: '2026-12-23T10:00:00+01:00' });
    const terreaux = lignes(page).filter({ hasText: 'Rénovation de la place des Terreaux' });
    await expect(terreaux).toContainText('À venir');
    await expect(terreaux).toContainText('Commence dans 5 jours');
    await expect(terreaux).not.toContainText('Terminé');
    await expect(tuile(page, 'termines')).toHaveText(/Terminés\s*0\s*Aucun depuis 30 jours/);
    await expect(tuile(page, 'a-venir')).toHaveText(/À venir\s*2\s*1 commence d'ici 30 jours/);
    await expect(tuile(page, 'en-cours')).toHaveText(/En cours\s*2\s*Aucun ne finit d'ici 7 jours/);
    // Le formulaire dit l'avancement que donnent ses dates, sans le faire choisir
    await page.goto('/admin/travaux/00000003-aaaa-4bbb-8ccc-000000000003/');
    await expect(page.locator('#tw-etat')).toContainText('D\'après ses dates, ce chantier est « À venir » aujourd\'hui');
    await expect(page.getByRole('group', { name: 'État du chantier' })).toHaveCount(0);
  });

  test('20.4.14 - Module éteint ou absent : la tuile ne promet plus la carte, et la page n\'y mène plus', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/?tw=eteint');
    await expect(tuile(page, '')).toContainText('3 publiés, hors de la carte publique');
    await expect(page.getByRole('link', { name: 'Voir sur la carte publique' })).toHaveCount(0);
    await ouvrirAdministration(page, '/admin/travaux/?tw=absent', { role: 'global' });
    await expect(page.locator('#tw-banner')).toContainText('Le module Travaux n\'est pas dans l\'espace');
    await expect(tuile(page, '')).toContainText('3 publiés, hors de la carte publique');
    await expect(page.getByRole('link', { name: 'Voir sur la carte publique' })).toHaveCount(0);
    // Allumé, il y mène
    await ouvrirAdministration(page, '/admin/travaux/');
    await expect(page.getByRole('link', { name: 'Voir sur la carte publique' })).toHaveAttribute('href', '/ville/ville-exemple/travaux');
  });

  test('20.4.15 - Un contributeur ne modifie et ne supprime que ses chantiers encore à valider', async ({ page }) => {
    // La piste cyclable est la sienne, à valider ; les trois autres viennent d'un autre compte
    const auteurs = [{ created_by: 'u1' }, { created_by: 'u1' }, { created_by: 'moi' }, { created_by: 'u1' }];
    await ouvrirAvecChantiers(page, '/admin/travaux/', auteurs, { role: 'invited' });
    const autrui = lignes(page).filter({ hasText: 'Remplacement des conduites' });
    await expect(autrui).toBeVisible();
    await expect(autrui.getByRole('button', { name: /^Actions du chantier/ })).toHaveCount(0);
    await expect(autrui.getByRole('link')).toHaveCount(0);
    await page.getByRole('button', { name: 'Actions du chantier Création d\'une piste cyclable' }).click();
    await expect(page.getByRole('menuitem', { name: 'Modifier' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Supprimer' })).toBeVisible();
    await page.keyboard.press('Escape');
    // Sa fiche se lit, sans proposer de le modifier
    await autrui.locator('[data-slot="item-description"]').click();
    await expect(page.locator('#tw-apercu')).toContainText('Remplacement des conduites d\'eau potable');
    await expect(page.locator('#tw-apercu').getByRole('link', { name: 'Modifier le chantier' })).toHaveCount(0);
    // Son adresse de modification, tapée à la main, ramène à la liste et dit pourquoi
    await page.goto('/admin/travaux/00000001-aaaa-4bbb-8ccc-000000000001/');
    await expect(messages(page).filter({ hasText: 'Vous ne pouvez modifier que les chantiers que vous avez proposés, tant qu\'ils attendent d\'être publiés.' })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/travaux\/$/);
    await expect(page.getByLabel('Nom du chantier')).toHaveCount(0);
    // Le sien s'ouvre
    await page.goto('/admin/travaux/00000002-aaaa-4bbb-8ccc-000000000002/');
    await expect(page.getByLabel('Nom du chantier')).toHaveValue('Création d\'une piste cyclable');
  });

  // Le jour d'un chantier est celui de Paris : l'administration dit la même chose que la carte publique, quel que soit le fuseau
  test.describe('le 23 décembre à 23 h 30 à Paris, vu d\'Auckland où c\'est déjà le 24', () => {
    test.use({ timezoneId: 'Pacific/Auckland' });
    test('20.4.16 - Le dernier jour, un chantier finit aujourd\'hui', async ({ page }) => {
      await ouvrirAvecChantiers(page, '/admin/travaux/', AUTOUR_DU_23, { instant: '2026-12-23T23:30:00+01:00' });
      const chaussee = lignes(page).filter({ hasText: 'Réfection de la chaussée' });
      await expect(chaussee).toContainText('En cours');
      await expect(chaussee).toContainText('Finit aujourd\'hui');
      await expect(lignes(page).filter({ hasText: 'Création d\'une piste cyclable' })).toContainText('Commence dans 5 jours');
      await expect(tuile(page, 'en-cours')).toHaveText(/En cours\s*2\s*2 finissent d'ici 7 jours/);
      await expect(tuile(page, 'termines')).toHaveText(/Terminés\s*1\s*1 fini depuis 30 jours/);
    });
  });

  test.describe('le 24 décembre à 0 h 30 à Paris, vu de Los Angeles où c\'est encore le 23', () => {
    test.use({ timezoneId: 'America/Los_Angeles' });
    test('20.4.17 - Le lendemain de son dernier jour, un chantier est terminé', async ({ page }) => {
      await ouvrirAvecChantiers(page, '/admin/travaux/', AUTOUR_DU_23, { instant: '2026-12-24T00:30:00+01:00' });
      const chaussee = lignes(page).filter({ hasText: 'Réfection de la chaussée' });
      await expect(chaussee).toContainText('Terminé');
      await expect(chaussee).toContainText('Fini hier');
      await expect(lignes(page).filter({ hasText: 'Création d\'une piste cyclable' })).toContainText('Commence dans 4 jours');
      await expect(tuile(page, 'en-cours')).toHaveText(/En cours\s*1\s*1 finit d'ici 7 jours/);
      await expect(tuile(page, 'termines')).toHaveText(/Terminés\s*2\s*2 finis depuis 30 jours/);
    });
  });

  test('20.4.20 - La page d\'un chantier s\'ouvre dans l\'espace du chantier ; changer d\'espace ramène à la liste', async ({ page }) => {
    // Un autre onglet a choisi l'Agglomération exemple en dernier
    await page.addInitScript(() => localStorage.setItem('adm-selected-city', 'agglo-exemple'));
    await ouvrirAdministration(page, '/admin/travaux/00000000-aaaa-4bbb-8ccc-000000000000/', { role: 'global' });
    const espace = page.getByRole('button', { name: /^Espace / });
    await expect(espace).toHaveAttribute('aria-label', /^Espace Ville exemple/);
    await expect(page.getByLabel('Nom du chantier')).toHaveValue('Réfection de la chaussée, rue de la République');
    await espace.click();
    await page.getByRole('option', { name: 'Agglomération exemple' }).click();
    await expect(page).toHaveURL(/\/admin\/travaux\/$/);
    await expect(espace).toHaveAttribute('aria-label', /^Espace Agglomération exemple/);
  });

  test('20.4.21 - Réglages : quitter avec des changements demande confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/config/');
    await page.locator('[data-source="url"]').click();
    await expect(barre(page)).toBeVisible();
    await page.locator('[data-tab="chantiers"]').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Les réglages modifiés du module Travaux seront perdus.');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    await expect(page).toHaveURL(/\/admin\/travaux\/config\/$/);
    await expect(barre(page)).toBeVisible();
    await page.getByRole('navigation', { name: 'Pages de l\'administration' }).getByRole('link', { name: 'Carte' }).click();
    await dialogue.getByRole('button', { name: 'Quitter' }).click();
    await expect(page).toHaveURL(/\/admin\/contributions\/$/);
  });

  test('20.4.22 - Un chantier que la base ne sert pas n\'est pas dit supprimé', async ({ page }) => {
    await simulerAdministration(page);
    // Une passerelle en panne (502), que le client ne relit pas : un 503, il le relit trois fois à la garde de l'adresse puis au formulaire
    const CHANTIER = /\/rest\/v1\/city_travaux\?.*id=eq\.00000000-aaaa-4bbb-8ccc-000000000000/;
    await page.route(CHANTIER, (route) => (route.request().method() === 'GET'
      ? route.fulfill({ status: 502, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ message: 'upstream connect error' }) })
      : route.fallback()));
    await page.goto('/admin/travaux/00000000-aaaa-4bbb-8ccc-000000000000/');
    await expect(messages(page).filter({ hasText: 'Le chantier ne s\'est pas chargé : le serveur n\'a pas pu traiter la demande. Réessayez dans quelques instants. Rien n\'a été modifié.' })).toBeVisible();
    await expect(messages(page).filter({ hasText: 'introuvable' })).toHaveCount(0);
    await expect(page).toHaveURL(/\/admin\/travaux\/$/);
  });

  test('20.4.23 - Le choix d\'une icône est un seul arrêt de Tab, sur l\'icône choisie, parcouru aux flèches', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/nouveau/');
    const grille = page.getByRole('group', { name: 'Icônes' });
    const choisie = grille.locator('[aria-pressed="true"]');
    await page.getByRole('searchbox', { name: 'Chercher une icône' }).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(choisie).toBeFocused();
    const rang = await grille.getByRole('button').evaluateAll((l) => l.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    await page.keyboard.press('ArrowRight');
    const voisine = grille.getByRole('button').nth(rang + 1);
    await expect(voisine).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(voisine).toHaveAttribute('aria-pressed', 'true');
    // Un seul Tab quitte la grille, un seul Maj+Tab y revient
    await page.keyboard.press('Tab');
    await expect(page.locator('#tw-publish')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(voisine).toBeFocused();
  });

  test('20.4.24 - Zoomé à 200 %, les tuiles passent à la ligne sans couper leurs phrases', async ({ page }) => {
    // Un portable de 1280 × 720 zoomé à 200 % montre 640 × 360 px CSS
    await page.setViewportSize({ width: 640, height: 360 });
    await ouvrirAdministration(page, '/admin/travaux/');
    const tuiles = page.locator('#travaux-tabs > button');
    await expect(tuiles).toHaveCount(5);
    const mesures = await tuiles.evaluateAll((liste) => liste.map((t) => ({
      droite: t.getBoundingClientRect().right,
      coupee: [...t.querySelectorAll('span')].some((s) => s.scrollWidth > s.clientWidth + 1),
    })));
    for (const m of mesures) {
      expect(m.droite).toBeLessThanOrEqual(640);
      expect(m.coupee).toBe(false);
    }
  });

  test('20.4.25 - L\'erreur du nom d\'un chantier lui est rattachée, et le focus va au premier champ en erreur', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/nouveau/');
    const nomChantier = page.getByLabel('Nom du chantier');
    await page.locator('#tw-submit').click();
    await expect(nomChantier).toBeFocused();
    await expect(nomChantier).toHaveAccessibleDescription('Donnez un nom au chantier.');
    // Le nom donné, le focus va à l'emplacement, l'autre champ obligatoire
    await nomChantier.fill('Réfection de la chaussée');
    await expect(nomChantier).toHaveAccessibleDescription('Affiché sur la carte et dans la chronologie des travaux.');
    await page.locator('#tw-submit').click();
    await expect(page.locator('#tw-sect-location :focus')).toHaveCount(1);
  });

  test('20.4.26 - Le calendrier de la période dit de choisir un jour, au clavier comme à la souris', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/travaux/nouveau/');
    await page.locator('#tw-periode').click();
    await expect(page.getByText('Choisissez le premier jour du chantier.')).toBeVisible();
  });
});
