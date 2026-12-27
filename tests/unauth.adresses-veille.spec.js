// @ts-check
import { test, expect } from '@playwright/test';
import { veiller } from '../netlify/functions/adresses-veille-scheduled.mjs';
import { BOITES, constat } from '../netlify/functions/lib/veille-adresses.mjs';
import { CONTACT_EMAIL } from '../admin-src/src/lib/contact.js';

/**
 * 0.131 - La veille des adresses où l'on nous répond
 *
 * bonjour@openprojets.com n'a jamais eu de boîte, et personne ne l'a su du 21/10
 * au 27/12/2026. Chaque lundi, adresses-veille-scheduled.mjs écrit vraiment aux
 * adresses de réponse, relit le soir si le message est arrivé, et prévient Solal
 * sinon. Resend est simulé, avec sa règle d'unicité : rien ne part ici.
 */

const MATIN = new Date('2027-01-04T07:00:12Z');
const SOIR = new Date('2027-01-04T19:00:08Z');

const fetchReel = globalThis.fetch;
const cleReelle = process.env.RESEND_API_KEY;

/** Un Resend de poche : il garde les envois, reconnaît une clé d'unicité déjà vue et rend l'état voulu. */
function simulerResend({ etat = 'delivered', lecture = 200 } = {}) {
  const resend = { envois: [], rejoues: 0, lectures: [] };
  const parCle = new Map();
  globalThis.fetch = async (url, options = {}) => {
    if (options.method !== 'POST') {
      resend.lectures.push(String(url));
      const corps = lecture === 200 ? { last_event: etat } : { name: 'restricted_api_key' };
      return new Response(JSON.stringify(corps), { status: lecture });
    }
    const cle = options.headers['Idempotency-Key'];
    const connu = parCle.get(cle);
    if (connu) {
      resend.rejoues += 1;
      return connu.corps === options.body
        ? new Response(JSON.stringify({ id: connu.id }), { status: 200 })
        : new Response(JSON.stringify({ name: 'invalid_idempotent_request' }), { status: 409 });
    }
    const id = `msg-${resend.envois.length + 1}`;
    if (cle) parCle.set(cle, { id, corps: options.body });
    resend.envois.push(JSON.parse(options.body));
    return new Response(JSON.stringify({ id }), { status: 200 });
  };
  return resend;
}

test.describe('0.131 - Veille des adresses de réponse', () => {
  test.beforeEach(() => { process.env.RESEND_API_KEY = 're_essai'; });
  test.afterEach(() => {
    globalThis.fetch = fetchReel;
    if (cleReelle === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = cleReelle;
  });

  test('0.131.1 - le lundi, un seul message part : le soir relit celui du matin, et se tait s\'il est arrivé', async () => {
    const resend = simulerResend();
    expect(await veiller(MATIN)).toEqual([]);
    expect(resend.lectures).toEqual([]);
    expect(await veiller(SOIR)).toEqual([]);
    expect(resend.envois.map((e) => e.to)).toEqual([[CONTACT_EMAIL]]);
    expect(resend.rejoues).toBe(1);
    expect(resend.lectures).toEqual(['https://api.resend.com/emails/msg-1']);
  });

  test('0.131.2 - RÉGRESSION : une boîte qui refuse le message prévient Solal, sur des boîtes qui ne sont pas surveillées', async () => {
    const resend = simulerResend({ etat: 'bounced' });
    await veiller(MATIN);
    expect(await veiller(SOIR)).toHaveLength(1);
    const alerte = resend.envois.at(-1);
    expect(alerte.subject).toBe('Alerte : une adresse ne reçoit plus nos e-mails');
    for (const corps of [alerte.text, alerte.html]) expect(corps).toContain(CONTACT_EMAIL);
    const destinataires = [...alerte.to, ...alerte.bcc];
    expect(destinataires).toEqual(['solal@vazy.app', 'solal.gendrin@gmail.com']);
    expect(destinataires.filter((a) => BOITES.includes(a))).toEqual([]);
  });

  test('0.131.3 - une veille qui ne peut pas relire le dit, au lieu de croire que tout va bien', async () => {
    simulerResend({ lecture: 401 });
    const [ligne] = await veiller(SOIR);
    expect(ligne).toContain(`Impossible de savoir si ${CONTACT_EMAIL} reçoit`);
    expect(ligne).toContain('restricted_api_key');
  });

  test('0.131.4 - seul un message arrivé passe : en attente, supprimé ou inconnu, il est signalé', () => {
    for (const etat of ['delivered', 'opened', 'clicked']) expect(constat('a@b.fr', etat), etat).toBeNull();
    for (const etat of ['sent', 'delivery_delayed', 'suppressed', 'failed', 'complained', undefined]) {
      expect(constat('a@b.fr', etat), String(etat)).toContain('a@b.fr');
    }
  });
});
