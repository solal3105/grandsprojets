// @ts-check
import { test, expect } from '@playwright/test';
import { ouvrirAdministration, simulerAdministration, ecrits, messages } from './fixtures/administration-simulee.js';
import majSignalement from '../netlify/functions/participer-update.mjs';

/**
 * 20.3 - Administration en Vue : Signalement
 *
 * La file des signalements et leur fiche, puis les catégories, les statuts et
 * les réglages du module, sur la base simulée (tests/fixtures/administration-simulee.js).
 * Dans cette base, deux signalements sont à traiter, un en cours, un clos.
 * Les files sont de grandes cartes chiffrées (`[data-tab]`), les catégories
 * des pastilles (`#pt-categories`), la carte des signalements est à côté.
 */

const lignes = (page) => page.locator('#pt-list-body [role="listitem"]');
const ligne = (page, reference) => lignes(page).filter({ hasText: reference });
const onglet = (page, valeur) => page.locator(`[data-tab="${valeur}"]`);
const actions = async (page) => (await ecrits(page, 'participer')).map(([, d]) => d);

const ouvrir = (page, reference) => ligne(page, reference).getByRole('button').first().click();

/**
 * Retient les appels à la fonction des signalements, comme un réseau qui
 * traîne : chacun attend qu'on le lâche vers la base simulée (`fallback`) ou
 * qu'on le coupe (`abort`).
 */
async function retenirEnvois(page) {
  const retenus = [];
  await page.route('**/api/participer/update', (route) => { retenus.push(route); });
  return retenus;
}

/**
 * La fonction des signalements elle-même, contre une fausse base et un faux
 * fournisseur de courriel : aucun appel réseau. SIG-2597 est en cours de
 * traitement ; `historique` est la liste de ses événements, que la fonction
 * lit et complète. `essai` reçoit de quoi lui écrire et ce qu'elle a écrit.
 */
async function avecLaFonction(historique, essai) {
  const env = { cle: process.env.SUPABASE_SERVICE_ROLE_KEY, resend: process.env.RESEND_API_KEY };
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'cle-de-test';
  process.env.RESEND_API_KEY = 'cle-de-test';
  const fetchOrigine = globalThis.fetch;
  const ID = '0f1e2d3c-4b5a-4968-8776-655443322110';
  const ecritures = [];
  globalThis.fetch = async (entree, init = {}) => {
    const url = new URL(String(entree));
    const methode = (init.method || 'GET').toUpperCase();
    const json = (corps) => new Response(JSON.stringify(corps), { status: 200, headers: { 'content-type': 'application/json' } });
    if (url.hostname === 'api.resend.com') { ecritures.push(`courriel ${JSON.parse(init.body).subject}`); return json({ id: 'courriel-1' }); }
    if (methode !== 'GET') ecritures.push(`${methode} ${url.pathname.replace('/rest/v1/', '')}`);
    switch (url.pathname) {
      case '/auth/v1/user': return json({ id: 'moi' });
      case '/rest/v1/profiles': return json([{ role: 'admin', ville: ['ville-exemple'] }]);
      case '/rest/v1/participer_signalements': return json([{ id: ID, ville: 'ville-exemple', reference: 'SIG-2597', statut_key: 'en_cours', photo_path: null, photo_url: null, published: false, email: 'habitant@example.org', email_confirmed: true, suivi_token: 'jeton-suivi', doublon_de: null }]);
      case '/rest/v1/city_modules': return json([{ enabled: true }]);
      case '/rest/v1/participer_settings': return json([{ notify_email: 'participation@ville-exemple.fr' }]);
      case '/rest/v1/participer_statuts': return json([{ statut_key: 'en_cours', label: 'En cours de traitement', notify: true }]);
      case '/rest/v1/participer_events':
        if (methode === 'POST') { historique.push(...JSON.parse(init.body)); return json([{}]); }
        // Le dernier événement, comme le demande la fonction
        expect(Object.fromEntries(url.searchParams)).toMatchObject({ signalement_id: `eq.${ID}`, order: 'created_at.desc', limit: '1' });
        return json(historique.slice(-1));
      default: throw new Error(`appel inattendu ${methode} ${url.pathname}`);
    }
  };
  const demande = (corps) => majSignalement(new Request('https://openprojets.com/api/participer/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer jeton-factice', Origin: 'https://openprojets.com' },
    body: JSON.stringify({ action: 'set_statut', id: ID, ville: 'ville-exemple', statut_key: 'en_cours', ...corps }),
  }));
  try {
    await essai(demande, ecritures);
  } finally {
    globalThis.fetch = fetchOrigine;
    for (const [nom, valeur] of [['SUPABASE_SERVICE_ROLE_KEY', env.cle], ['RESEND_API_KEY', env.resend]]) {
      if (valeur === undefined) delete process.env[nom];
      else process.env[nom] = valeur;
    }
  }
}

test.describe('20.3 - Signalement', () => {

  test('20.3.1 - La file : à traiter d\'abord, les autres en onglets, une recherche', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await expect(lignes(page)).toHaveCount(2);
    await expect(onglet(page, 'a-traiter')).toContainText('2');
    await expect(onglet(page, 'en-cours')).toContainText('1');
    await expect(onglet(page, 'clos')).toContainText('1');
    await expect(onglet(page, 'tous')).toContainText('4');
    await onglet(page, 'tous').click();
    await expect(lignes(page)).toHaveCount(4);
    await page.locator('#pt-search').fill('égout');
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('SIG-2597');
  });

  test('20.3.2 - Ne pas retenir un signalement demande un mot à l\'habitant', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await ligne(page, 'SIG-2611').getByRole('button').first().click();
    const fiche = page.locator('#pt-detail');
    await expect(fiche).toBeVisible();
    await expect(fiche.getByLabel('Parcours du signalement').first()).toContainText('Reçu');
    await fiche.locator('#ptadm-statut').getByRole('radio', { name: 'Non retenu' }).click();
    await fiche.locator('#ptadm-apply').click();
    await expect(fiche.getByText('Dites à l\'habitant pourquoi son signalement n\'est pas retenu.')).toBeVisible();
    expect(await actions(page)).toHaveLength(0);

    await fiche.locator('#ptadm-message').fill('Le passage est rouvert depuis mardi.');
    await fiche.locator('#ptadm-apply').click();
    await expect(messages(page).filter({ hasText: 'Statut appliqué au signalement SIG-2611 : l\'habitant est prévenu par courriel.' })).toBeVisible();
    expect(await actions(page)).toContainEqual({ action: 'set_statut', id: 'p0', ville: 'ville-exemple', statut_key: 'rejete', message_public: 'Le passage est rouvert depuis mardi.' });
  });

  test('20.3.3 - Publier un signalement sur la carte, après confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await onglet(page, 'en-cours').click();
    await ligne(page, 'SIG-2597').getByRole('button').first().click();
    await page.locator('#ptadm-publish').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Publier ce signalement sur la carte ?');
    await dialogue.getByRole('button', { name: 'Publier' }).click();
    await expect(messages(page).filter({ hasText: 'Signalement SIG-2597 publié sur la carte.' })).toBeVisible();
    expect(await actions(page)).toContainEqual(expect.objectContaining({ action: 'publish', id: 'p2', ville: 'ville-exemple' }));
    await expect(page.locator('#ptadm-unpublish')).toBeVisible();
  });

  test('20.3.4 - Catégories : créer, refuser un doublon, masquer, supprimer', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/categories/');
    const liste = page.locator('#ptcat-list [role="listitem"]');
    await expect(liste).toHaveCount(3);
    await page.locator('#ptcat-add').click();
    await page.locator('#ptc-save').click();
    await expect(page.locator('#ptc-form [data-slot="field-error"]').first()).toBeVisible();

    await page.locator('#ptc-label').fill('Éclairage public en panne');
    await expect(page.locator('#ptc-key')).not.toHaveValue('');
    await page.locator('#ptc-key').fill('chantier');
    await page.locator('#ptc-save').click();
    await expect(page.locator('#ptc-form [data-slot="field-error"]')).not.toHaveCount(0);
    expect(await ecrits(page, 'insert', 'participer_categories')).toHaveLength(0);
    await page.locator('#ptc-key').fill('eclairage');
    await page.locator('#ptc-help').fill('Lampadaire éteint ou qui clignote');
    await page.locator('#ptc-save').click();
    await expect(messages(page).filter({ hasText: 'Catégorie créée.' })).toBeVisible();
    await expect(liste).toHaveCount(4);
    const [[, , cree]] = await ecrits(page, 'insert', 'participer_categories');
    expect(cree).toMatchObject({ ville: 'ville-exemple', category_key: 'eclairage', label: 'Éclairage public en panne', help_text: 'Lampadaire éteint ou qui clignote' });

    await page.locator('#ptcat-list [data-toggle]').first().click();
    await expect(messages(page).filter({ hasText: 'est masquée du formulaire.' })).toBeVisible();

    await liste.filter({ hasText: 'Éclairage public' }).getByRole('button', { name: /Actions de la catégorie/ }).click();
    await page.getByRole('menuitem', { name: 'Supprimer' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Supprimer' }).click();
    await expect(messages(page).filter({ hasText: 'Catégorie supprimée.' })).toBeVisible();
    await expect(liste).toHaveCount(3);
  });

  test('20.3.18 - Une clé prise entre-temps ailleurs, que seule la base voit, est dite sous le champ', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/categories/');
    await page.locator('#ptcat-add').click();
    await page.locator('#ptc-label').fill('Éclairage public en panne');
    await page.locator('#ptc-key').fill('eclairage');
    // Pendant ce temps, une autre page crée une catégorie de même clé
    await page.evaluate(() => window.__base.tables.participer_categories.push({ id: 'c-ailleurs', ville: 'ville-exemple', category_key: 'eclairage', label: 'Éclairage', enabled: true, sort_order: 9 }));
    await page.locator('#ptc-save').click();
    await expect(page.locator('#ptc-form [data-slot="field-error"]').filter({ hasText: 'Une autre catégorie porte déjà cette clé : choisissez-en une autre.' })).toBeVisible();
    await expect(messages(page).filter({ hasText: 'n\'a pas été enregistrée' })).toHaveCount(0);
  });

  test('20.3.5 - Statuts : renommer un statut, la file le reprend', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/statuts/');
    await page.getByRole('button', { name: 'Modifier le statut Résolu' }).click();
    await page.locator('#pts-label').fill('Réglé');
    await page.locator('#pts-notify').click();
    await page.locator('#pts-save').click();
    await expect(messages(page).filter({ hasText: 'Statut mis à jour.' })).toBeVisible();
    const [[, , egalites, maj]] = await ecrits(page, 'update', 'participer_statuts');
    expect(egalites).toEqual({ id: 's3', ville: 'ville-exemple' });
    expect(maj).toMatchObject({ label: 'Réglé', notify: false });

    await onglet(page, 'file').click();
    await onglet(page, 'clos').click();
    await expect(page.locator('#pt-list-body')).toContainText('Réglé');
  });

  test('20.3.6 - Réglages : un plafond hors des bornes est ramené, l\'enregistrement part', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/config/');
    const barre = page.getByRole('region', { name: 'Modifications non enregistrées' });
    await expect(barre).toHaveCount(0);
    await page.locator('#ptcfg-quota-email').fill('250');
    await page.locator('#ptcfg-quota-email').blur();
    await expect(page.locator('#ptcfg-quota-email')).toHaveValue('100');
    await page.getByRole('button', { name: 'Enregistrer les réglages' }).click();
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toBeVisible();
    await expect(barre).toHaveCount(0);
    const [[, , reglages]] = await ecrits(page, 'upsert', 'participer_settings');
    expect(reglages).toMatchObject({ ville: 'ville-exemple',  quota_email_jour: 100, notify_email: 'participation@ville-exemple.fr' });
  });

  test('20.3.8 - Les chiffres de la file disent ce qui presse, les pastilles filtrent par catégorie', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await expect(onglet(page, 'a-traiter')).toContainText('Le plus ancien attend depuis');
    await expect(onglet(page, 'clos')).toContainText('Un résolu');
    await expect(onglet(page, 'a-traiter')).toHaveAttribute('aria-selected', 'true');

    const pastilles = page.locator('#pt-categories');
    await expect(pastilles.locator('[data-categorie="chantier"]')).toContainText('1');
    await pastilles.locator('[data-categorie="cheminement"]').click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('SIG-2611');
    await expect(onglet(page, 'a-traiter')).toContainText('1');
    await expect(onglet(page, 'tous')).toContainText('1');

    // Rien dans cette catégorie parmi les signalements clos : la liste le dit et propose de tout montrer
    await onglet(page, 'clos').click();
    await expect(page.locator('#pt-list-body')).toContainText('Aucun signalement ne correspond');
    await page.getByRole('button', { name: 'Tout montrer' }).click();
    await expect(lignes(page)).toHaveCount(1);
    await expect(lignes(page)).toContainText('SIG-2590');
  });

  test('20.3.9 - La carte illisible le dit, la liste reste là', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/?sig=panne');
    await expect(page.getByText('La carte ne s\'est pas chargée')).toBeVisible();
    await expect(lignes(page)).toHaveCount(2);
  });

  test('20.3.10 - Catégories et statuts disent combien de signalements ils portent', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/categories/');
    const autre = page.locator('#ptcat-list [role="listitem"]').filter({ hasText: 'Autre' });
    await expect(autre).toContainText('2 signalements');
    await expect(page.locator('#ptcat-list [role="listitem"]').filter({ hasText: 'Cheminement' })).toContainText('1 à traiter');

    await onglet(page, 'statuts').click();
    const parcours = page.locator('#ptst-list > li');
    await expect(parcours).toHaveCount(3);
    await expect(parcours.nth(0)).toContainText('Reçu');
    await expect(parcours.nth(0)).toContainText('2 signalements');
    await expect(parcours.nth(2)).toContainText('Résolu');
    await expect(parcours.nth(2)).toContainText('Un signalement');
  });

  test('20.3.7 - Un contributeur traite la file, sans les onglets de réglage', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/', { role: 'invited' });
    await expect(lignes(page)).toHaveCount(2);
    await expect(onglet(page, 'categories')).toHaveCount(0);
    await expect(onglet(page, 'reglages')).toHaveCount(0);
  });

  test('20.3.11 - La carte de la file pose les signalements en gouttes, comme la carte publique', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    const carte = page.getByRole('region', { name: 'Carte des signalements' });
    await expect.poll(() => carte.evaluate((el) => !!el.__carte?.getLayer('op-signalements-reperes')), { timeout: 15000 }).toBe(true);
    const etat = await carte.evaluate((el) => {
      const m = el.__carte;
      return { entites: m.getStyle().sources['op-signalements'].data.features.length, picto: JSON.stringify(m.getLayoutProperty('op-signalements-reperes', 'icon-image')).includes('op-picto|') };
    });
    expect(etat.entites).toBeGreaterThan(0);
    expect(etat.picto).toBe(true);
  });

  test('20.3.12 - Réglages : quitter avec des changements demande confirmation', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/config/');
    const adresse = page.locator('#ptcfg-email');
    await expect(adresse).toHaveValue('participation@ville-exemple.fr');
    await adresse.fill('accueil@ville-exemple.fr');
    await expect(page.getByRole('region', { name: 'Modifications non enregistrées' })).toBeVisible();
    await onglet(page, 'file').click();
    const dialogue = page.getByRole('alertdialog');
    await expect(dialogue).toContainText('Les réglages modifiés du module Signalement seront perdus.');
    await dialogue.getByRole('button', { name: 'Annuler' }).click();
    await expect(page).toHaveURL(/\/admin\/participer\/config\/$/);
    await expect(adresse).toHaveValue('accueil@ville-exemple.fr');
    await onglet(page, 'file').click();
    await dialogue.getByRole('button', { name: 'Quitter' }).click();
    await expect(page).toHaveURL(/\/admin\/participer\/$/);
  });

  test('20.3.13 - Réglages : une adresse de notification mal écrite est refusée sur place, rien ne part', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/config/');
    const champ = page.locator('#ptcfg-email');
    const erreur = page.locator('#ptcfg-sect-notif [data-slot="field-error"]');
    // Le navigateur accepte une adresse sans domaine complet, le serveur la refuserait en silence
    await champ.fill('participation@ville-exemple');
    await page.getByRole('button', { name: 'Enregistrer les réglages' }).click();
    await expect(erreur).toHaveText('Cette adresse est incomplète ou mal écrite : écrivez-la en entier, par exemple participation@ma-commune.fr. Rien n\'a été enregistré.');
    await expect(champ).toBeFocused();
    expect(await ecrits(page, 'upsert', 'participer_settings')).toEqual([]);
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toHaveCount(0);

    await champ.fill('alertes@ville-exemple.fr');
    await expect(erreur).toHaveCount(0);
    await page.getByRole('button', { name: 'Enregistrer les réglages' }).click();
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toBeVisible();
    const [[, , reglages]] = await ecrits(page, 'upsert', 'participer_settings');
    expect(reglages).toMatchObject({ ville: 'ville-exemple', notify_email: 'alertes@ville-exemple.fr' });
  });

  test('20.3.14 - Garder le statut d\'un signalement n\'envoie rien, sauf le message qu\'on écrit', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await onglet(page, 'en-cours').click();
    await ligne(page, 'SIG-2597').getByRole('button').first().click();
    const fiche = page.locator('#pt-detail');
    const envoi = fiche.locator('#ptadm-apply');
    // Son statut actuel, sans message : rien à envoyer
    await expect(envoi).toBeDisabled();
    await fiche.locator('#ptadm-message').fill('Les travaux reprennent lundi.');
    await expect(envoi).toHaveText('Envoyer le message');
    await envoi.click();
    await expect(messages(page).filter({ hasText: 'Message envoyé pour le signalement SIG-2597 : l\'habitant le reçoit par courriel.' })).toBeVisible();
    expect(await actions(page)).toEqual([{ action: 'set_statut', id: 'p2', ville: 'ville-exemple', statut_key: 'en_cours', message_public: 'Les travaux reprennent lundi.' }]);
    await expect(envoi).toBeDisabled();
    // Un autre statut se choisit et s'applique comme avant
    await fiche.locator('#ptadm-statut').getByRole('radio', { name: 'Résolu' }).click();
    await expect(envoi).toHaveText('Appliquer le statut');
    await expect(envoi).toBeEnabled();
  });

  test('20.3.15 - Le serveur ne réapplique pas un statut : sans message rien ne part, avec un message seul le message part', async () => {
    const historique = [{ type: 'creation' }, { type: 'statut', new_statut: 'en_cours', message_public: 'Une équipe est passée.' }];
    await avecLaFonction(historique, async (demande, ecritures) => {
      const sansMessage = await demande({});
      expect(sansMessage.status).toBe(409);
      expect(await sansMessage.json()).toEqual({ error: 'Ce signalement a déjà ce statut, rien n\'a été envoyé à l\'habitant' });
      expect(ecritures).toEqual([]);

      const avecMessage = await demande({ message_public: 'Les travaux reprennent lundi.' });
      expect(avecMessage.status).toBe(200);
      expect(await avecMessage.json()).toMatchObject({ ok: true, notifie: true, signalement: { statut_key: 'en_cours' } });
      // Le message entre dans l'historique et part à l'habitant ; la ligne, elle, ne change pas (sa date de clôture reste)
      expect(ecritures).toEqual(['POST participer_events', 'courriel Signalement SIG-2597 : En cours de traitement']);
    });
  });

  test('20.3.19 - Le nouvel essai d\'un envoi dont la réponse s\'est perdue n\'écrit ni n\'envoie rien une seconde fois', async () => {
    // Le premier envoi a abouti au serveur (son événement est le dernier de l'historique), sa réponse s'est perdue
    const historique = [{ type: 'creation' }, { type: 'statut', new_statut: 'en_cours', message_public: 'La réparation est programmée la semaine prochaine.' }];
    await avecLaFonction(historique, async (demande, ecritures) => {
      const essai = await demande({ message_public: '  La réparation est programmée la semaine prochaine. ' });
      expect(essai.status).toBe(200);
      expect(await essai.json()).toMatchObject({ ok: true, deja: true, signalement: { reference: 'SIG-2597', statut_key: 'en_cours' } });
      expect(ecritures).toEqual([]);

      // Un statut appliqué sans message, puis rejoué : la même réussite, sans second avis
      historique.push({ type: 'statut', new_statut: 'en_cours', message_public: null });
      const sansMessage = await demande({});
      expect(sansMessage.status).toBe(200);
      expect(await sansMessage.json()).toMatchObject({ ok: true, deja: true });
      expect(ecritures).toEqual([]);

      // Un nouveau message, lui, part toujours
      const nouveau = await demande({ message_public: 'La réparation est faite.' });
      expect(await nouveau.json()).toMatchObject({ ok: true, notifie: true });
      expect(ecritures).toEqual(['POST participer_events', 'courriel Signalement SIG-2597 : En cours de traitement']);
      expect(historique.at(-1)).toMatchObject({ type: 'statut', new_statut: 'en_cours', message_public: 'La réparation est faite.' });
    });
  });

  test('20.3.16 - Une réponse commencée reste à son signalement quand la fiche se ferme', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    const fiche = page.locator('#pt-detail');
    await ligne(page, 'SIG-2611').getByRole('button').first().click();
    await fiche.locator('#ptadm-statut').getByRole('radio', { name: 'Pris en compte' }).click();
    await fiche.locator('#ptadm-message').fill('Une équipe passe demain matin.');
    await page.keyboard.press('Escape');
    await expect(fiche).toBeHidden();
    // Un autre signalement s'ouvre sans elle, puis le premier la retrouve
    await ligne(page, 'SIG-2604').getByRole('button').first().click();
    await expect(fiche.locator('#ptadm-message')).toHaveValue('');
    await page.keyboard.press('Escape');
    await expect(fiche).toBeHidden();
    await ligne(page, 'SIG-2611').getByRole('button').first().click();
    await expect(fiche.locator('#ptadm-message')).toHaveValue('Une équipe passe demain matin.');
    await expect(fiche.locator('#ptadm-statut').getByRole('radio', { name: 'Pris en compte' })).toBeChecked();
    expect(await actions(page)).toEqual([]);
  });

  test('20.3.20 - Une réponse arrivée en retard ne touche qu\'à son signalement, et dit lequel', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    const retenus = await retenirEnvois(page);
    const fiche = page.locator('#pt-detail');
    const statut = (nom) => fiche.locator('#ptadm-statut').getByRole('radio', { name: nom });
    await onglet(page, 'tous').click();
    await ouvrir(page, 'SIG-2597');
    await statut('Pris en compte').click();
    await fiche.locator('#ptadm-apply').click();
    await expect.poll(() => retenus.length).toBe(1);

    // Le réseau traîne : l'agente passe à SIG-2611 et commence à lui répondre, puis la réponse de SIG-2597 arrive
    await page.keyboard.press('Escape');
    await expect(fiche).toBeHidden();
    await ouvrir(page, 'SIG-2611');
    await statut('En cours de traitement').click();
    await fiche.locator('#ptadm-message').fill('Une équipe passe demain matin, merci de votre patience.');
    await retenus[0].fallback();
    await expect(messages(page)).toHaveCount(1);
    await expect(fiche).toContainText('Référence SIG-2611');
    await expect(fiche.locator('#ptadm-message')).toHaveValue('Une équipe passe demain matin, merci de votre patience.');
    await expect(statut('En cours de traitement')).toBeChecked();
    await expect(messages(page)).toHaveText('Statut appliqué au signalement SIG-2597 : l\'habitant est prévenu par courriel.');

    // SIG-2597 a pris son statut, sans rien d'autre à envoyer
    await page.keyboard.press('Escape');
    await expect(ligne(page, 'SIG-2597')).toContainText('Pris en compte');
    await ouvrir(page, 'SIG-2597');
    await expect(statut('Pris en compte')).toBeChecked();
    await expect(fiche.locator('#ptadm-apply')).toBeDisabled();

    // Une réponse qui arrive fiche fermée ne la rouvre pas
    await statut('En cours de traitement').click();
    await fiche.locator('#ptadm-apply').click();
    await expect.poll(() => retenus.length).toBe(2);
    await page.keyboard.press('Escape');
    await expect(fiche).toBeHidden();
    await retenus[1].fallback();
    await expect(messages(page)).toHaveCount(2);
    await expect(fiche).toBeHidden();
  });

  test('20.3.21 - Un envoi sans réponse n\'attend que pour son signalement, et son nouvel essai dit ce qui était déjà fait', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    const retenus = await retenirEnvois(page);
    const fiche = page.locator('#pt-detail');
    const statut = (nom) => fiche.locator('#ptadm-statut').getByRole('radio', { name: nom });
    const envoi = fiche.locator('#ptadm-apply');
    await ouvrir(page, 'SIG-2611');
    await statut('Pris en compte').click();
    await envoi.click();
    await expect.poll(() => retenus.length).toBe(1);
    await expect(envoi).toHaveText('Envoi en cours…');
    await expect(envoi).toBeDisabled();

    await page.keyboard.press('Escape');
    await ouvrir(page, 'SIG-2604');
    await expect(fiche).toContainText('Référence SIG-2604');
    await expect(fiche.locator('#ptadm-publish')).toBeEnabled();
    await expect(fiche.locator('#ptadm-delete')).toBeEnabled();
    await statut('En cours de traitement').click();
    await expect(envoi).toHaveText('Appliquer le statut');
    await expect(envoi).toBeEnabled();

    // De retour sur SIG-2611, l'attente est toujours la sienne, jusqu'à ce que l'appel échoue
    await page.keyboard.press('Escape');
    await ouvrir(page, 'SIG-2611');
    await expect(envoi).toHaveText('Envoi en cours…');
    await retenus[0].abort('connectionreset');
    await expect(messages(page).filter({ hasText: 'Le statut du signalement SIG-2611 n\'a pas été appliqué' })).toBeVisible();
    await expect(envoi).toHaveText('Appliquer le statut');
    await expect(envoi).toBeEnabled();
    await expect(statut('Pris en compte')).toBeChecked();
    expect(await actions(page)).toEqual([]);

    // Le serveur avait pourtant reçu ce premier envoi : il reconnaît le nouvel essai, et l'écran ne prétend pas avoir écrit une seconde fois
    await envoi.click();
    await expect.poll(() => retenus.length).toBe(2);
    const deja = await page.evaluate(() => ({ ...window.__base.tables.participer_signalements.find((x) => x.reference === 'SIG-2611'), statut_key: 'pris_en_compte' }));
    await retenus[1].fulfill({ json: { ok: true, deja: true, signalement: deja } });
    await expect(messages(page).filter({ hasText: 'Le signalement SIG-2611 avait déjà ce statut : rien n\'a été envoyé une seconde fois à l\'habitant.' })).toBeVisible();
    await expect(envoi).toBeDisabled();
  });

  test('20.3.22 - Pendant la lecture de la file, les pastilles de catégorie attendent leur nombre', async ({ page }) => {
    await simulerAdministration(page);
    // L'aperçu de la file (sans les descriptions) tarde à répondre
    let lacher;
    const aperculu = new Promise((r) => { lacher = r; });
    await page.route(/\/rest\/v1\/participer_signalements\?/, async (route) => {
      if (!new URL(route.request().url()).searchParams.get('select')?.includes('description')) await aperculu;
      return route.fallback();
    });
    await page.goto('/admin/participer/');
    await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
    const chantier = page.locator('#pt-categories [data-categorie="chantier"]');
    await expect(lignes(page)).toHaveCount(2);
    await expect(chantier).toHaveText(/Problème sur un chantier\s*-$/);
    lacher();
    await expect(chantier).toHaveText(/Problème sur un chantier\s*1$/);
  });

  test('20.3.23 - Une réponse commencée survit au rechargement de l\'onglet, et son envoi l\'efface', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    const fiche = page.locator('#pt-detail');
    const statut = (nom) => fiche.locator('#ptadm-statut').getByRole('radio', { name: nom });
    const rouvrir = async () => {
      await page.reload();
      await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
      await ouvrir(page, 'SIG-2611');
    };
    await ouvrir(page, 'SIG-2611');
    await statut('Pris en compte').click();
    await fiche.locator('#ptadm-message').fill('Une équipe passe demain matin.');
    // Le téléphone recharge l'onglet resté en arrière-plan : la réponse est toujours là
    await rouvrir();
    await expect(fiche.locator('#ptadm-message')).toHaveValue('Une équipe passe demain matin.');
    await expect(statut('Pris en compte')).toBeChecked();

    await fiche.locator('#ptadm-apply').click();
    await expect(messages(page).filter({ hasText: 'Statut appliqué au signalement SIG-2611' })).toBeVisible();
    // Envoyée, elle ne revient plus (la base simulée, elle, repart de zéro au rechargement)
    await rouvrir();
    await expect(fiche.locator('#ptadm-message')).toHaveValue('');
    await expect(statut('Reçu')).toBeChecked();
  });

  /** Relecture de la vague 2 : sur le poste partagé d'une mairie, la réponse commencée restait dans l'onglet pour le collègue suivant. */
  test('20.3.24 - RÉGRESSION : la réponse commencée par un agent ne revient pas sous le nom du collègue qui se connecte ensuite', async ({ page }) => {
    await simulerAdministration(page);
    // Un autre compte de l'espace ouvre sa session dans le même onglet
    await page.addInitScript(() => {
      if (sessionStorage.getItem('collegue') !== 'oui') return;
      const s = JSON.parse(localStorage.getItem('grandsprojets-auth'));
      localStorage.setItem('grandsprojets-auth', JSON.stringify({ ...s, user: { ...s.user, id: 'u2', email: 'julien.martin@ville-exemple.fr' } }));
    });
    await page.goto('/admin/participer/');
    await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
    const fiche = page.locator('#pt-detail');
    await ouvrir(page, 'SIG-2611');
    await fiche.locator('#ptadm-message').fill('Réponse personnelle de l\'agent qui part.');

    await page.evaluate(() => sessionStorage.setItem('collegue', 'oui'));
    await page.reload();
    await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
    await ouvrir(page, 'SIG-2611');
    await expect(fiche.locator('#ptadm-message')).toHaveValue('');
  });

  test('20.3.17 - Au-delà de 5 000 signalements, les chiffres de la file les comptent tous', async ({ page }) => {
    // Un espace qui a résolu 5 200 signalements, posé avant le chargement de la base simulée
    await page.addInitScript(() => {
      const heure = 3600000, maintenant = Date.now();
      window.__sigJeu = {
        signalements: Array.from({ length: 5200 }, (_, i) => ({
          id: `r${i}`, ville: 'ville-exemple', reference: `SIG-${10000 + i}`, category_key: 'autre', statut_key: 'resolu', description: 'Lampadaire réparé.', adresse: null,
          photo_path: null, photo_url: null, lat: 45.764 + (i % 40) / 4000, lng: 4.835 + Math.floor(i / 40) / 4000, published: false,
          created_at: new Date(maintenant - (i + 48) * heure).toISOString(), closed_at: new Date(maintenant - i * heure).toISOString(), anonymized_at: null,
        })),
      };
    });
    await ouvrirAdministration(page, '/admin/participer/');
    await expect(onglet(page, 'clos')).toContainText(/5\s200 résolus/, { timeout: 20000 });
  });

  test('20.3.25 - Au clavier, la fiche s\'ouvre sur son titre, ses boutons gardent le focus, et la suppression le rend à la file', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    await ligne(page, 'SIG-2611').getByRole('button').first().focus();
    await page.keyboard.press('Enter');
    const fiche = page.getByRole('dialog');
    await expect(fiche.getByRole('heading', { level: 2 })).toBeFocused();
    // La petite carte se lit pour ce qu'elle est : un groupe nommé, dont les commandes restent lisibles
    await expect(fiche.getByRole('group', { name: 'Emplacement du signalement' })).toBeVisible();
    await expect(fiche.getByRole('img', { name: 'Emplacement du signalement' })).toHaveCount(0);
    // Appliquer un statut : le bouton reste là, indisponible tant qu'il n'y a rien d'autre à envoyer
    await fiche.getByRole('radio', { name: 'Pris en compte' }).focus();
    await page.keyboard.press('Space');
    await fiche.locator('#ptadm-apply').focus();
    await page.keyboard.press('Enter');
    await expect(messages(page).filter({ hasText: 'Statut appliqué au signalement SIG-2611' })).toBeVisible();
    await expect(fiche.locator('#ptadm-apply')).toBeFocused();
    await expect(fiche.locator('#ptadm-apply')).toHaveAttribute('aria-disabled', 'true');
    // Publier : le même bouton devient Retirer de la carte, et garde le focus
    await fiche.locator('#ptadm-publish').focus();
    await page.keyboard.press('Enter');
    await page.getByRole('alertdialog').getByRole('button', { name: 'Publier' }).focus();
    await page.keyboard.press('Enter');
    await expect(fiche.getByRole('button', { name: 'Retirer de la carte' })).toBeFocused();
    // Supprimer : la fiche se ferme, le focus va au signalement qui reste dans la file
    await fiche.locator('#ptadm-delete').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(fiche).toHaveCount(0);
    await expect(lignes(page).first().getByRole('button').first()).toBeFocused();
  });

  test('20.3.27 - RÉGRESSION : sans adresse où recevoir les signalements, la file le dit et mène au réglage', async ({ page }) => {
    // Un habitant avait écrit à une collectivité qui n'avait pas donné d'adresse : personne ne l'a su
    await ouvrirAdministration(page, '/admin/participer/?sig=sans-adresse');
    const alerte = page.locator('#pt-sans-adresse');
    await expect(alerte).toContainText('Personne n\'est prévenu des nouveaux signalements');
    await alerte.getByRole('button', { name: 'Ajouter une adresse dans les réglages' }).click();
    await page.locator('#ptcfg-email').fill('participation@ville-exemple.fr');
    await page.getByRole('button', { name: 'Enregistrer les réglages' }).click();
    await expect(messages(page).filter({ hasText: 'Réglages enregistrés.' })).toBeVisible();
    await page.locator('[data-tab="file"]').click();
    await expect(lignes(page).first()).toBeVisible();
    await expect(alerte).toHaveCount(0);
  });

  test('20.3.26 - Chaque ligne se nomme par sa catégorie et sa référence, et le parcours dit l\'étape du moment', async ({ page }) => {
    await ouvrirAdministration(page, '/admin/participer/');
    // Deux signalements d'une même catégorie ne s'annoncent pas pareil
    await expect(ligne(page, 'SIG-2611').getByRole('button').first()).toHaveAccessibleName(/SIG-2611$/);
    await ouvrir(page, 'SIG-2611');
    const parcours = page.getByRole('list', { name: 'Parcours du signalement' });
    await expect(parcours.getByRole('listitem')).toHaveText([/\(étape actuelle\)$/, /\(étape à venir\)$/, /\(étape à venir\)$/, /\(étape à venir\)$/]);
    // Les étapes ne sont pas des titres : le plan de la fiche ne saute pas du niveau 2 au niveau 4
    await expect(parcours.getByRole('heading')).toHaveCount(0);
  });
});
