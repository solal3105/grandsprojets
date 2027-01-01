// @ts-check
import { createHmac } from 'node:crypto';
import { test, expect } from '@playwright/test';
import controler from '../netlify/functions/adresses-veille-scheduled.mjs';
import retour from '../netlify/functions/resend-retour.mjs';
import { envoyerMessageDemo } from '../netlify/functions/lib/demo-mail.mjs';
import { envoyerRelance } from '../netlify/functions/lib/demo-relance.mjs';
import { mailConfirmation } from '../netlify/functions/lib/participer-common.mjs';
import { envoyerEmail } from '../netlify/functions/lib/mail.mjs';
import { CONTACT_EMAIL } from '../admin-src/src/lib/contact.js';

/**
 * 0.131 - La veille de nos e-mails
 *
 * Du 21/10 au 27/12/2026, des réponses partaient vers une adresse sans boîte et des
 * agents de collectivités ne recevaient plus nos notifications, sans que rien le dise.
 * Resend appelle /api/resend/retour dès qu'un message n'arrive pas : Solal est prévenu
 * quand c'est l'un des nôtres. L'envoi est simulé, rien ne part ici.
 */

const CLE = Buffer.from('un secret de signature pour les essais');
const VARIABLES = { RESEND_API_KEY: 're_essai', RESEND_WEBHOOK_SECRET: `whsec_${CLE.toString('base64')}`, SUPABASE_SERVICE_ROLE_KEY: 'cle-essai' };
const fetchReel = globalThis.fetch;
const reelles = Object.fromEntries(Object.keys(VARIABLES).map((v) => [v, process.env[v]]));

/** Une notification de Chantiers que la messagerie d'un agent refuse, comme Resend la raconte. */
const perte = (data = {}, type = 'email.bounced') => ({
  type,
  data: {
    email_id: '56761188-7520-42d8-8898-ff6fc54ce618',
    from: 'Open Projets Chantiers <notifications@openprojets.com>',
    to: ['agent@mairie.fr'],
    subject: 'Nouvelle demande',
    ...(type === 'email.bounced' ? { bounce: { type: 'Permanent', subType: 'General', message: '', diagnosticCode: ['smtp; 550 5.1.1 user unknown'] } } : {}),
    ...data,
  },
});

/** Un appel tel que Resend le signe ; `heure` et `signe` laissent le fausser. */
function appel(evenement, { heure = Math.floor(Date.now() / 1000), signe = JSON.stringify(evenement) } = {}) {
  const signature = createHmac('sha256', CLE).update(`msg_1.${heure}.${signe}`).digest('base64');
  return retour(new Request('https://openprojets.com/api/resend/retour', {
    method: 'POST',
    headers: { 'svix-id': 'msg_1', 'svix-timestamp': String(heure), 'svix-signature': `v1,AAAA v1,${signature}` },
    body: JSON.stringify(evenement),
  }));
}

/** Les étiquettes d'un envoi, telles que Resend les rend avec l'événement. */
const etiquettes = (envoi) => Object.fromEntries((envoi.tags || []).map((t) => [t.name, t.value]));

test.describe('0.131 - Veille de nos e-mails', () => {
  /** @type {any[]} */
  let envois;
  let etatDEnvoi;
  /** Ce qui s'écrit en base pour Chantiers. @type {any[]} */
  let refus;
  let etatDeLaBase;

  test.beforeEach(() => {
    envois = [];
    etatDEnvoi = 200;
    refus = [];
    etatDeLaBase = 200;
    Object.assign(process.env, VARIABLES);
    globalThis.fetch = async (url, options) => {
      if (String(url).endsWith('/rpc/op_chantier_courriel_refuse')) {
        refus.push(JSON.parse(String(options?.body)));
        return new Response('true', { status: etatDeLaBase });
      }
      envois.push(JSON.parse(String(options?.body)));
      return new Response('{"id":"x"}', { status: etatDEnvoi });
    };
  });
  test.afterEach(() => {
    globalThis.fetch = fetchReel;
    for (const [v, valeur] of Object.entries(reelles)) {
      if (valeur === undefined) delete process.env[v]; else process.env[v] = valeur;
    }
  });

  test('0.131.1 - la boîte où l\'on nous répond reçoit un message de contrôle, et sa perte se signale', async () => {
    await controler();
    expect(envois.map((e) => e.to)).toEqual([[CONTACT_EMAIL]]);
    const [{ from, to, subject, ...controle }] = envois;
    envois = [];
    await appel(perte({ from, to, subject, tags: etiquettes(controle) }));
    expect(envois).toHaveLength(1);
    expect(envois[0].text).toContain('reçoit les réponses à nos e-mails');
  });

  test('0.131.2 - RÉGRESSION : un e-mail de Chantiers ou du site qui n\'arrive pas prévient Solal, sur ses deux boîtes', async () => {
    for (const from of ['Open Projets Chantiers <notifications@openprojets.com>', 'Ville de Lyon <bonjour@openprojets.com>', 'solal@openprojets.com']) {
      envois = [];
      expect((await appel(perte({ from }))).status, from).toBe(204);
      expect(envois, from).toHaveLength(1);
      const [alerte] = envois;
      expect([...alerte.to, ...alerte.bcc]).toEqual(['solal@vazy.app', 'solal.gendrin@gmail.com']);
      expect(alerte.subject).toBe('Alerte : un e-mail n\'est pas arrivé à agent@mairie.fr');
      for (const corps of [alerte.text, alerte.html]) {
        for (const attendu of ['Nouvelle demande', '550 5.1.1 user unknown', 'https://resend.com/emails/56761188-7520-42d8-8898-ff6fc54ce618']) expect(corps).toContain(attendu);
      }
    }
  });

  test('0.131.3 - l\'alerte dit quoi faire selon la raison de la perte', async () => {
    for (const [evenement, raison, suite] of [
      [perte(), 'refusé définitivement', 'corrigez-la'],
      [perte({ bounce: { type: 'Transient', subType: 'MailboxFull' } }), 'refusé cette fois-ci', 'Nos prochains e-mails lui partiront quand même'],
      [perte({ suppressed: { type: 'OnAccountSuppressionList' } }, 'email.suppressed'), 'n\'écrit plus à cette adresse', 'liste de blocage'],
      [perte({ bounce: { type: 'Permanent', subType: 'Suppressed' } }), 'n\'écrit plus à cette adresse', 'liste de blocage'],
      [perte({ failed: { reason: 'reached_daily_quota' } }, 'email.failed'), 'reached_daily_quota', 'nos autres e-mails'],
    ]) {
      envois = [];
      await appel(evenement);
      expect(envois[0].text).toContain(raison);
      expect(envois[0].text).toContain(suite);
    }
  });

  test('0.131.4 - un message d\'un autre produit du compte, ou bien arrivé, ne prévient personne', async () => {
    for (const evenement of [
      perte({ from: 'Autre produit <bonjour@autre-produit.fr>' }),
      perte({ from: 'bonjour@openprojets.com.autre-produit.fr' }),
      perte({}, 'email.delivered'),
      { type: 'contact.created', data: { id: 'x' } },
    ]) expect((await appel(evenement)).status).toBe(204);
    expect(envois).toEqual([]);
    expect(refus).toEqual([]);
  });

  test('0.131.5 - une adresse qu\'un visiteur vient de saisir, ou une alerte qui revient, ne prévient personne', async () => {
    const a = 'invente@nulle-part.fr';
    await envoyerMessageDemo({ email: a, communeNom: 'Chenôve', spaceUrl: 'https://openprojets.com/ville/x', projectsCount: 3 });
    await envoyerRelance({ email: a, communeNom: 'Chenôve', creeLe: '2026-12-21T09:00:00Z' });
    await mailConfirmation({ to: a, confirmUrl: 'https://openprojets.com/x', replyTo: null });
    await appel(perte()); // l'alerte elle-même
    expect(envois).toHaveLength(4);
    const partis = envois;
    envois = [];
    for (const { from, to, subject, tags } of partis) await appel(perte({ from, to, subject, tags: etiquettes({ tags }) }));
    expect(envois).toEqual([]);

    // Tout autre envoi est surveillé sans rien demander
    await envoyerEmail({ to: a, subject: 'x', text: 'x' });
    expect(envois[0].tags).toBeUndefined();
  });

  test('0.131.6 - un appel que Resend n\'a pas signé, ou rejoué plus tard, est refusé', async () => {
    const evenement = perte();
    expect((await appel(evenement, { signe: 'un autre corps' })).status).toBe(401);
    expect((await appel(evenement, { heure: Math.floor(Date.now() / 1000) - 3600 })).status).toBe(401);
    const sansSignature = new Request('https://openprojets.com/api/resend/retour', { method: 'POST', body: JSON.stringify(evenement) });
    expect((await retour(sansSignature)).status).toBe(401);
    delete process.env.RESEND_WEBHOOK_SECRET;
    expect((await appel(evenement)).status).toBe(503);
    expect(envois).toEqual([]);
  });

  test('0.131.7 - une alerte qui n\'est pas partie répond en erreur, pour que Resend rappelle', async () => {
    etatDEnvoi = 500;
    expect((await appel(perte())).status).toBe(502);
  });

  test('0.131.8 - le refus s\'écrit pour Chantiers, où l\'administrateur de l\'espace corrige l\'adresse', async () => {
    await appel(perte());
    await appel(perte({ bounce: { type: 'Transient', subType: 'MailboxFull' } }));
    expect(refus).toEqual([
      {
        p_envoi: '56761188-7520-42d8-8898-ff6fc54ce618',
        p_email: 'agent@mairie.fr',
        p_raison: 'sa messagerie l’a refusé définitivement, l’adresse n’existe sans doute pas ou plus',
        p_definitif: true,
      },
      expect.objectContaining({ p_raison: expect.stringContaining('refusé cette fois-ci'), p_definitif: false }),
    ]);
  });

  test('0.131.9 - une base qui ne répond pas n\'empêche pas l\'alerte, et Resend rappelle', async () => {
    etatDeLaBase = 500;
    expect((await appel(perte())).status).toBe(502);
    expect(envois).toHaveLength(1);
  });
});
