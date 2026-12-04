// @ts-check
import { test, expect } from '@playwright/test';

/**
 * 4 - Utilisateurs, avec un compte réel : ce que la base garde elle-même.
 *
 * L'écran (liste, filtres, invitation, changement de rôle, refus affichés)
 * est essayé sur la base simulée (unauth.administration.utilisateurs, 20.5).
 * Ici restent ce qu'aucune simulation ne prouve : la vraie fonction
 * d'invitation remet le message au fournisseur, et la base refuse ou limite
 * ce qu'un administrateur de ville lit et écrit des comptes.
 */

async function waitForBoot(page, path = '/admin/') {
  await page.goto(path);
  await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
}

// ─────────────────────────────────────────────────────────
// 4.5 - L'invitation part vraiment
// ─────────────────────────────────────────────────────────
test.describe('4.5 - Invitation de bout en bout', () => {

  test('4.5.4 - Vraie fonction : l\'e-mail est remis au fournisseur', async ({ page }) => {
    // Adresse fixe : la première exécution crée le compte (invitation), les
    // suivantes le relancent (il n'est jamais ouvert). Les deux chemins
    // passent par Supabase Auth et par Resend, comme une vraie invitation.
    // L'invitation part de la page Utilisateurs ; on lit la réponse de la fonction.
    const email = 'delivered+invitation-e2e@resend.dev';
    await waitForBoot(page, '/admin/utilisateurs/');
    await page.locator('#users-invite-btn').click();
    await page.locator('#invite-email').fill(email);
    await page.locator('[data-invite-role="invited"]').click();
    const [reponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/functions/v1/invite-user') && r.request().method() === 'POST', { timeout: 30000 }),
      page.locator('#invite-submit').click(),
    ]);
    const corps = await reponse.json();
    expect(reponse.status(), corps?.error).toBe(200);
    expect(['invite', 'relance']).toContain(corps.statut);
    expect(corps.envoi?.id, 'identifiant Resend du message').toBeTruthy();
  });

});

// ─────────────────────────────────────────────────────────
// 4.6 - Les droits d'un compte sont gardés par la base
//
// Audit de sécurité du 9/11/2026 : tout administrateur pouvait écrire dans
// n'importe quel profil, le sien compris, et se donner 'global' (super
// administrateur). La règle vit désormais en base (garde profiles_rights_guard,
// porte set_profile_role), essayée cas par cas dans
// supabase/tests/profils-droits.sql. Ici, on vérifie depuis le navigateur que
// la porte est fermée. Que l'administration passe par la bonne est essayé sur
// la base simulée (unauth.administration.utilisateurs, 20.5).
//
// Aucun de ces tests ne peut modifier un compte : les deux écritures tentées
// redonnent au compte de test le rôle qu'il a déjà.
// ─────────────────────────────────────────────────────────
test.describe('4.6 - Droits gardés par la base', () => {

  test('4.6.1 - Écriture directe de son propre profil : refusée', async ({ page }) => {
    await waitForBoot(page);
    const resultat = await page.evaluate(async () => {
      const client = window.__supabaseClient;
      const { data: { user } } = await client.auth.getUser();
      const { data, error } = await client.from('profiles').update({ role: 'admin' }).eq('id', user.id).select();
      return { lignes: (data || []).length, erreur: error?.message || null };
    });
    expect(resultat.erreur, 'la base doit refuser, pas ignorer en silence').toBeTruthy();
    expect(resultat.lignes).toBe(0);
  });

  test('4.6.2 - Par la porte de la console, son propre rôle : refusé avec une phrase lisible', async ({ page }) => {
    await waitForBoot(page);
    const erreur = await page.evaluate(async () => {
      const client = window.__supabaseClient;
      const { data: { user } } = await client.auth.getUser();
      const { error } = await client.rpc('set_profile_role', { p_profile: user.id, p_role: 'admin' });
      return error?.message || null;
    });
    expect(erreur).toContain('Vous ne pouvez pas changer vos propres droits');
  });

});

// ─────────────────────────────────────────────────────────
// 4.7 - Un administrateur ne lit que les comptes de ses espaces
//
// Audit de sécurité du 9/11/2026 : l'administrateur d'une seule ville recevait
// les profils, les adresses e-mail et les dates de connexion de tous les
// comptes de la suite, et seule la console triait ensuite. La base ne rend
// plus que les comptes de ses espaces (can_read_profile), règle essayée cas
// par cas dans supabase/tests/profils-lecture.sql. Ici, on vérifie depuis le
// navigateur, avec le compte de test (administrateur du seul espace test-e2e),
// que les trois lectures s'y tiennent. Lecture seule.
// ─────────────────────────────────────────────────────────
test.describe('4.7 - Lecture des comptes limitée à ses espaces', () => {
  const ESPACE = 'test-e2e';
  // La liste des espaces arrive en tableau (table) ou en texte '{a,b}' (fonction).
  const espaces = (ville) => (Array.isArray(ville) ? ville : String(ville || '').replace(/[{}"]/g, '').split(',')).filter(Boolean);

  test('4.7.1 - La liste des adresses ne contient que son espace', async ({ page }) => {
    await waitForBoot(page);
    const lu = await page.evaluate(async () => {
      const client = window.__supabaseClient;
      const { data: { user } } = await client.auth.getUser();
      const { data, error } = await client.rpc('get_profiles_with_email');
      return { moi: user.id, comptes: data || [], erreur: error?.message || null };
    });
    expect(lu.erreur).toBeNull();
    expect(lu.comptes.length, 'au moins son compte et le contributeur de test').toBeGreaterThanOrEqual(2);
    const ailleurs = lu.comptes.filter((c) => c.id !== lu.moi && !espaces(c.ville).includes(ESPACE));
    expect(ailleurs, 'aucun compte d\'un autre espace').toEqual([]);
  });

  test('4.7.2 - La table des profils et les dates de connexion s\'y tiennent aussi', async ({ page }) => {
    await waitForBoot(page);
    const lu = await page.evaluate(async () => {
      const client = window.__supabaseClient;
      const { data: { user } } = await client.auth.getUser();
      // Les dates d'abord : un compte créé entre les deux lectures (test 4.5.4)
      // ne peut alors apparaître que dans la seconde.
      const acces = await client.rpc('profils_etat_acces');
      const profils = await client.from('profiles').select('id, ville');
      return {
        moi: user.id,
        profils: profils.data || [], erreurProfils: profils.error?.message || null,
        acces: (acces.data || []).map((a) => a.id), erreurAcces: acces.error?.message || null,
      };
    });
    expect(lu.erreurProfils).toBeNull();
    expect(lu.erreurAcces).toBeNull();
    const ailleurs = lu.profils.filter((p) => p.id !== lu.moi && !espaces(p.ville).includes(ESPACE));
    expect(ailleurs, 'aucun profil d\'un autre espace').toEqual([]);
    // Les dates de connexion ne portent que sur des comptes qu'il a le droit de lire.
    expect(lu.acces.length).toBeGreaterThanOrEqual(2);
    const lisibles = new Set(lu.profils.map((p) => p.id));
    expect(lu.acces.filter((id) => !lisibles.has(id)), 'aucune date de connexion hors de ses comptes').toEqual([]);
  });

});
