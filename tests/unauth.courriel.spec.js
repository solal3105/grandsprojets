// @ts-check
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { COULEURS, MODULES, courriel, texte, bouton, liste, code } from '../supabase/functions/_shared/courriel.mjs';
import { composerMessageConnexion } from '../netlify/functions/lib/lien-connexion.mjs';
import { composerMessage } from '../netlify/functions/lib/inviter.mjs';
import { envoyerMessageDemo } from '../netlify/functions/lib/demo-mail.mjs';
import { envoyerMessageTarif } from '../netlify/functions/lib/tarif-mail.mjs';
import { sansDestinataire } from '../netlify/functions/lib/destinataire-signalements.mjs';
import { mailConfirmation, mailAccuse, mailStatut, mailMairie } from '../netlify/functions/lib/participer-common.mjs';
import { CONTACT_EMAIL } from '../admin-src/src/lib/contact.js';
import { ENTREES } from '../scripts/publication-entrees.mjs';

/**
 * Le gabarit commun des e-mails (supabase/functions/_shared/courriel.mjs) et
 * les neuf messages qui le prennent.
 *
 * Ni navigateur ni serveur : les modules sont importés et `fetch` est
 * remplacé, AUCUN message ne part.
 *
 * Section : 0.105 - E-mails sur la charte de la gamme
 */

const CHARTE = fs.readFileSync('charte/charte.css', 'utf8');
const [CLAIR, SOMBRE] = CHARTE.split(/^\.dark\s*\{/m);

const valeur = (bloc, nom) => new RegExp(`--${nom}:\\s*([^;]+);`).exec(bloc)?.[1].trim();

/** oklch(L C h) -> #rrggbb, comme le navigateur le calcule. */
function oklchEnHex(v) {
  const [L, Cc, h = 0] = /oklch\(([^)]+)\)/.exec(v)[1].split(/\s+/).map(Number);
  const a = Cc * Math.cos((h * Math.PI) / 180);
  const b = Cc * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const srgb = (x) => Math.round(255 * Math.min(1, Math.max(0, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)));
  return `#${lin.map((x) => srgb(x).toString(16).padStart(2, '0')).join('')}`;
}

const enHex = (v) => (v.startsWith('#') ? v.toLowerCase() : oklchEnHex(v));

let envois = [];
const fetchReel = globalThis.fetch;
test.beforeEach(() => {
  envois = [];
  process.env.RESEND_API_KEY = 'cle-factice';
  globalThis.fetch = /** @type {any} */ (async (_url, opts) => {
    envois.push(JSON.parse(opts.body));
    return { ok: true, json: async () => ({}), text: async () => '' };
  });
});
test.afterEach(() => {
  globalThis.fetch = fetchReel;
  delete process.env.RESEND_API_KEY;
});

const LOGIN = 'https://openprojets.com/login/';
const SUIVI = 'https://openprojets.com/ville/lyon/participer?participer_suivi=abc';
const ITEM = { reference: 'LYO-1', categorie: 'Voirie', adresse: '1 rue <b>', suiviUrl: SUIVI };

/** Les neuf messages, rendus sans envoi : [nom, html, module attendu]. */
async function tousLesMessages() {
  const dernier = () => envois[envois.length - 1].html;
  const liste = [
    ['connexion', composerMessageConnexion({ lien: `${LOGIN}?token_hash=x&type=magiclink`, connexion: LOGIN }).html, null],
    ['invitation', composerMessage({ type: 'invitation', espace: 'Lyon', role: 'admin', lien: `${LOGIN}?token_hash=x&type=invite`, connexion: LOGIN }).html, null],
  ];
  await envoyerMessageDemo({ email: 'a@b.fr', communeNom: 'Annecy', spaceUrl: 'https://openprojets.com/ville/annecy/carte', projectsCount: 3 });
  liste.push(['démo', dernier(), 'carte']);
  await envoyerMessageTarif({ email: 'a@b.fr', population: 12000, modules: ['carte'], annees: 1 });
  liste.push(['estimation', dernier(), null]);
  await mailConfirmation({ to: 'a@b.fr', confirmUrl: SUIVI });
  liste.push(['confirmation', dernier(), 'participer']);
  await mailAccuse({ to: 'a@b.fr', items: [ITEM] });
  liste.push(['accusé', dernier(), 'participer']);
  await mailAccuse({ to: 'a@b.fr', items: [ITEM, { ...ITEM, reference: 'LYO-2' }] });
  liste.push(['accusé groupé', dernier(), 'participer']);
  await mailStatut({ to: 'a@b.fr', reference: 'LYO-1', statutLabel: 'Résolu', message: 'Fait <script>', suiviUrl: SUIVI });
  liste.push(['statut', dernier(), 'participer']);
  await mailMairie({ to: 'm@b.fr', subject: 'Nouveau signalement LYO-1', lignes: ['Une ligne'] });
  liste.push(['mairie', dernier(), 'participer']);
  return liste;
}

test.describe('0.105 - E-mails sur la charte de la gamme', () => {
  test('0.105.1 - les couleurs du gabarit sont celles de la charte, en clair et en sombre', () => {
    expect(COULEURS.clair.encre).toBe(valeur(CLAIR, 'ink'));
    expect(COULEURS.clair.encreDouce).toBe(valeur(CLAIR, 'ink-soft'));
    expect(COULEURS.clair.encreMuette).toBe(valeur(CLAIR, 'ink-muted'));
    expect(COULEURS.clair.fond).toBe(valeur(CLAIR, 'paper'));
    expect(COULEURS.clair.filet).toBe(enHex(valeur(CLAIR, 'border')));
    expect(COULEURS.sombre.fond).toBe(enHex(valeur(SOMBRE, 'background')));
    expect(COULEURS.sombre.carte).toBe(enHex(valeur(SOMBRE, 'card')));
    expect(COULEURS.sombre.encre).toBe(enHex(valeur(SOMBRE, 'foreground')));
    expect(COULEURS.sombre.encreMuette).toBe(enHex(valeur(SOMBRE, 'muted-foreground')));
    expect(COULEURS.sombre.bouton).toBe(enHex(valeur(SOMBRE, 'primary')));
    expect(COULEURS.sombre.boutonTexte).toBe(enHex(valeur(SOMBRE, 'primary-foreground')));
    for (const [cle, m] of Object.entries(MODULES)) {
      expect(m.clair, cle).toBe(valeur(CLAIR, `mod-${cle}`));
      expect(m.sombre, cle).toBe(enHex(valeur(SOMBRE, `mod-${cle}`)));
    }
  });

  test('0.105.2 - chaque message prend le gabarit : encre pour agir, plus de rouge ni d\'Inter', async () => {
    for (const [nom, html] of await tousLesMessages()) {
      expect(html, nom).toContain('class="op-carte"');
      expect(html, nom).toContain('prefers-color-scheme:dark');
      expect(html, nom).toContain("'Geist'");
      // Les seuls fonds pleins : le papier, la carte et le bouton à l'encre
      const fonds = new Set([...html.matchAll(/bgcolor="([^"]+)"/g)].map((m) => m[1]));
      fonds.forEach((f) => expect([COULEURS.clair.fond, COULEURS.clair.carte, COULEURS.clair.bouton], nom).toContain(f));
      expect(html.toLowerCase(), nom).not.toContain('#ff0037');
      expect(html, nom).not.toContain('Inter,');
      expect(html, nom).not.toMatch(/[–—―]/);
    }
  });

  test('0.105.3 - la couleur d\'un module ne marque que l\'étiquette au-dessus du titre', async () => {
    for (const [nom, html, module] of await tousLesMessages()) {
      for (const [cle, m] of Object.entries(MODULES)) {
        const attendu = cle === module;
        expect(html.includes(`class="op-mod-${cle}"`), `${nom} / ${cle}`).toBe(attendu);
        // L'étiquette porte l'icône du module, que le site sert
        expect(html.includes(`/charte/modules/png/${cle}.png`), `${nom} / ${cle}`).toBe(attendu);
        expect(fs.existsSync(`charte/modules/png/${cle}.png`), cle).toBe(true);
        // Jamais sur un bouton : la couleur claire n'apparaît que dans l'étiquette
        expect(html.split(m.clair).length - 1, `${nom} / ${cle}`).toBe(attendu ? 1 : 0);
      }
    }
  });

  test('0.105.4 - un texte saisi par quelqu\'un est échappé', async () => {
    const messages = Object.fromEntries((await tousLesMessages()).map(([nom, html]) => [nom, html]));
    expect(messages['accusé']).toContain('1 rue &lt;b&gt;');
    expect(messages.statut).toContain('Fait &lt;script&gt;');
    expect(messages.statut).not.toContain('<script>');
    const html = courriel({ titre: 'A & B', corps: texte('x') + bouton('https://x/?a=1&b="2"', 'Aller <là>') });
    expect(html).toContain('<title>A &amp; B</title>');
    expect(html).toContain('href="https://x/?a=1&amp;b=&quot;2&quot;"');
    expect(html).toContain('Aller &lt;là&gt;');
  });

  test('0.105.5 - non-régression : la mairie ne reçoit plus le pied écrit pour l\'habitant', async () => {
    await mailMairie({ to: 'm@b.fr', subject: 'Alerte', lignes: ['Une ligne'] });
    const mairie = envois[0].html;
    expect(mairie).not.toContain('déposé avec cette adresse');
    expect(mairie).toContain('réglée pour recevoir les signalements');
    expect(mairie).toContain('/admin/participer/');
    await mailAccuse({ to: 'a@b.fr', items: [ITEM] });
    expect(envois[1].html).toContain('déposé avec cette adresse');
  });

  test('0.105.10 - RÉGRESSION : la confirmation d\'un signalement dit sa carte et sa catégorie, jamais ce que la personne a écrit', async () => {
    // Le message ne disait ni la commune ni ce qu'on confirmait ; l'adresse n'étant pas prouvée, il ne porte que des faits lus en base
    await mailConfirmation({ to: 'a@b.fr', confirmUrl: SUIVI, espace: 'Grand Lyon', categorie: 'Voirie <b>' });
    const { html, text } = envois[0];
    expect(text).toContain('Carte : Grand Lyon');
    expect(text).toContain('Catégorie : Voirie <b>');
    expect(html).toContain('Grand Lyon');
    expect(html).toContain('Voirie &lt;b&gt;');
    expect(text).toContain('Pour le transmettre');
  });

  test('0.105.11 - RÉGRESSION : quand personne ne reçoit les signalements, ni la confirmation ni l\'accusé ne promettent une transmission', async () => {
    // Une habitante d'un espace sans adresse a lu « transmis à votre collectivité » : personne n'avait rien reçu
    const AVEC = { notify_email: 'mairie@exemple.fr' };
    expect(sansDestinataire('ville-exemple', AVEC)).toBeNull();
    for (const [ville, reglages] of /** @type {[string, any][]} */ ([
      ['essai-cremieu', AVEC], ['metropole-lyon', AVEC], ['ville-exemple', { notify_email: null }], ['ville-exemple', null],
    ])) {
      envois = [];
      const sans = sansDestinataire(ville, reglages);
      await mailConfirmation({ to: 'a@b.fr', confirmUrl: SUIVI, groupe: true, sans, espace: 'Crémieu', categorie: 'Voirie' });
      await mailAccuse({ to: 'a@b.fr', items: [ITEM], sans });
      await mailAccuse({ to: 'a@b.fr', items: [ITEM, { ...ITEM, reference: 'LYO-2' }], sans });
      expect(envois).toHaveLength(3);
      for (const { html, text } of envois) {
        expect(text).toContain(sans?.explication);
        for (const message of [html, text]) {
          expect(message).toContain('contactez directement votre mairie');
          expect(message).not.toMatch(/Pour le transmettre|transmet |transmis à votre collectivité|à chaque étape/);
        }
      }
    }
  });

  test('0.105.12 - RÉGRESSION : aucun message ne part sans une adresse de réponse qui reçoit', async () => {
    // Les messages du Signalement partaient sans adresse de réponse : y répondre écrivait à
    // bonjour@openprojets.com, qui n'a pas de boîte, et la réponse se perdait
    await tousLesMessages();
    expect(envois).toHaveLength(7);
    for (const { subject, reply_to: reponses } of envois) expect(reponses, subject).toEqual([CONTACT_EMAIL]);
    await mailStatut({ to: 'a@b.fr', reference: 'LYO-1', statutLabel: 'Résolu', suiviUrl: SUIVI, replyTo: 'voirie@lyon.fr' });
    expect(envois.at(-1).reply_to).toEqual(['voirie@lyon.fr']);
  });

  test('0.105.13 - RÉGRESSION : aucun document public n\'invite à écrire à une adresse @openprojets.com, qui ne reçoit rien', () => {
    const documents = ENTREES.filter((e) => e.endsWith('.html'));
    expect(documents.length).toBeGreaterThan(0);
    for (const d of documents) expect(fs.readFileSync(d, 'utf8'), d).not.toContain('@openprojets.com');
  });

  test('0.105.6 - le logo et la police sont servis par le site, aux adresses écrites dans le gabarit', () => {
    const html = courriel({ titre: 'x', corps: '' });
    const logo = /src="https:\/\/openprojets\.com\/img\/logos\/([^"]+)"/.exec(html)?.[1];
    expect(fs.existsSync(`home-src/public/img/logos/${logo}`)).toBe(true);
    expect(fs.existsSync(`home/img/logos/${logo}`)).toBe(true);
    const police = /url\(https:\/\/openprojets\.com\/charte\/([^)]+)\)/.exec(html)?.[1];
    expect(fs.existsSync(`charte/${police}`)).toBe(true);
  });

  test('0.105.7 - un produit de la gamme a son site et sa phrase en pied, sans toucher au message d\'Open Projets', () => {
    const op = courriel({ titre: 'x', corps: '' });
    expect(op).toContain('href="https://openprojets.com"');
    expect(op).toContain('la carte des projets et des travaux');
    const chantiers = courriel({ titre: 'x', corps: '', produit: 'chantiers', module: 'chantiers' });
    expect(chantiers).toContain('href="https://openprojets-chantiers.com"');
    expect(chantiers).toContain('>openprojets-chantiers.com</a>');
    expect(chantiers).not.toContain('la carte des projets et des travaux');
    expect(chantiers).toContain(MODULES.chantiers.clair);
  });

  test('0.105.8 - un message au nom d\'une collectivité prend son logo ou son nom à la place de la marque', () => {
    const logo = courriel({ titre: 'x', corps: '', expediteur: { nom: 'Ville <A>', logo: 'cid:logo-collectivite' } });
    expect(logo).toContain('src="cid:logo-collectivite"');
    expect(logo).toContain('alt="Ville &lt;A&gt;"');
    expect(logo).not.toContain('/img/logos/marque.png');
    const nom = courriel({ titre: 'x', corps: '', expediteur: { nom: 'Ville <A>' } });
    expect(nom).toContain('>Ville &lt;A&gt;</p>');
    expect(nom).not.toContain('/img/logos/marque.png');
  });

  test('0.105.9 - la liste et le code sont échappés là où le gabarit reçoit du texte', () => {
    expect(code('12<34')).toContain('12&lt;34');
    expect(liste(['a', 'b'])).toMatch(/<ul[^>]*>.*<li[^>]*>a<\/li>.*<li[^>]*>b<\/li><\/ul>/s);
  });
});
