// @ts-check
import { test, expect } from '@playwright/test';
import {
  CARTE_MICRO, ENVELOPPE_MICRO, enveloppeDuJour, PLAFOND_REPONSE, RESERVE_MICRO, bilanDe, cleDeCouche, coucheDeLespace, couchesDesModules, couchesDuTerritoire, couchesWaze,
  clesDeLespace, depasseSaReserve, estLue, jobSigne, jobValide, legendeDeLespace, lireCommune, lireDemande, lireReferenceWaze, memoireDe, referenceWaze, territoireDeLaCommune,
} from '../netlify/functions/lib/assistant-diagnostic.mjs';
import { ESSAI, creditDe, demanderConfirmation, garderLEssai, origineDuStand, jetonAdresse, limiteDe, lireJetonAdresse, temoin, visiteurDuTemoin } from '../netlify/functions/lib/essai-diagnostic.mjs';
import { communesCouvertes, territoiresRanges } from '../netlify/functions/lib/essai-territoires.mjs';
import { alertsToGeoJSON, isAllowedFeedUrl, jamsToGeoJSON } from '../netlify/functions/lib/waze-feed.mjs';
import { creerMoteur } from '../netlify/functions/lib/assistant-moteur.mjs';
import relais from '../netlify/functions/assistant-diagnostic.mjs';

/**
 * 0.101 - Diagnostic terrain : ce que le relais décide sans réseau
 *
 * Le relais de l'assistant (netlify/functions/assistant-diagnostic.mjs) borne
 * chaque question, choisit le territoire d'un espace, décrit au moteur les
 * données de l'espace et relit les flux Waze. Ces décisions sont dans
 * lib/assistant-diagnostic.mjs et lib/waze-feed.mjs, essayées ici en Node.
 * Celles de l'essai public (témoin du visiteur, crédit, lien qui confirme
 * son adresse, territoires couverts) sont dans lib/essai-diagnostic.mjs et
 * lib/essai-territoires.mjs.
 */

const ID = '3f2b8c1d-4e5a-4b6c-8d7e-9f0a1b2c3d4e';
const CONVERSATION = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const FLUX = 'https://www.waze.com/partnerhub-api/feeds-tvt/?id=1234567890&format=1';
const ligne = (champs = {}) => ({
  id: '0d1a2b3c-0000-4000-8000-000000000001', label: 'Comptages vélo 2025', group_label: null, source_type: 'storage', source_ref: 'storage:diagnostic/ville-exemple/comptages.geojson.gz',
  popup: { kind: 'reference', title_field: 'nom', fields: ['nom', 'passages'], metrics: [{ field: 'passages', agg: 'sum' }] }, ai_context: 'Comptages manuels.', enabled: true, updated_at: '2026-11-20T09:00:00Z', ...champs,
});

test.describe('0.101 - Diagnostic terrain : décisions du relais', () => {

  test('0.101.1 - Le budget : une question réserve plus que le plafond de sa réponse, sa carte réserve à part', () => {
    expect(PLAFOND_REPONSE * 1e6).toBeLessThan(RESERVE_MICRO);
    expect(CARTE_MICRO).toBeGreaterThan(0);
    // Plusieurs questions pleines, avec leur carte, tiennent dans l'enveloppe du jour
    expect(Math.floor(ENVELOPPE_MICRO / (RESERVE_MICRO + CARTE_MICRO))).toBeGreaterThanOrEqual(8);
    // Un site peut régler son enveloppe (les aperçus des essais) ; sans réglage lisible, l'enveloppe ordinaire
    expect(enveloppeDuJour({})).toBe(ENVELOPPE_MICRO);
    expect(enveloppeDuJour({ DIAGNOSTIC_ENVELOPPE_DOLLARS: '30' })).toBe(30_000_000);
    for (const v of ['', '0', '-4', 'beaucoup']) expect(enveloppeDuJour({ DIAGNOSTIC_ENVELOPPE_DOLLARS: v })).toBe(ENVELOPPE_MICRO);
  });

  test('0.101.2 - Une question est bornée avant tout appel', () => {
    const base = { id: ID, conversation: CONVERSATION, tour: 1, question: '  Combien d\'accidents ?  ' };
    expect(lireDemande(base)).toMatchObject({ id: ID, conversation: CONVERSATION, tour: 1, question: 'Combien d\'accidents ?', zone: null, rapport: false });
    expect(() => lireDemande({ ...base, question: '   ' })).toThrow('La question est vide.');
    expect(() => lireDemande({ ...base, question: 'x'.repeat(2001) })).toThrow('dépasse 2000 caractères');
    expect(() => lireDemande({ ...base, id: 'pas-un-uuid' })).toThrow('Identifiants de question invalides.');
    expect(() => lireDemande({ ...base, tour: 0 })).toThrow('Numéro de tour invalide.');
    expect(() => lireDemande({ ...base, fichiers: [{ texte: 'x'.repeat(4_100_000) }] })).toThrow('4 Mo au plus');
    // Le rapport ne se rédige que sur une zone tracée, et une zone n'est qu'un polygone
    expect(lireDemande({ ...base, rapport: true }).rapport).toBe(false);
    const zone = { geometry: { type: 'Polygon', coordinates: [[[4.83, 45.76], [4.84, 45.76], [4.84, 45.77], [4.83, 45.76]]] } };
    expect(lireDemande({ ...base, rapport: true, zone_tracee: zone })).toMatchObject({ rapport: true, zone: { label: 'Zone tracée sur la carte' } });
    expect(lireDemande({ ...base, zone_tracee: { geometry: { type: 'Point', coordinates: [4.83, 45.76] } } }).zone).toBeNull();
  });

  test('0.101.3 - Le territoire d\'un espace : sa commune, sinon son intercommunalité, sinon son département', () => {
    const territoires = [{ ville: 'grenoble', commune: '38185' }, { ville: 'grand-annecy', epci: '200066793' }, { ville: 'haute-savoie', departement: '74' }];
    expect(territoireDeLaCommune({ code: '38185', codeEpci: '200040715', codeDepartement: '38' }, territoires)?.ville).toBe('grenoble');
    expect(territoireDeLaCommune({ code: '74010', codeEpci: '200066793', codeDepartement: '74' }, territoires)?.ville).toBe('grand-annecy');
    expect(territoireDeLaCommune({ code: '74056', codeEpci: '247400690', codeDepartement: '74' }, territoires)?.ville).toBe('haute-savoie');
    expect(territoireDeLaCommune({ code: '69123', codeEpci: '200046977', codeDepartement: '69' }, territoires)).toBeNull();
    expect(territoireDeLaCommune(null, territoires)).toBeNull();
  });

  test('0.101.4 - Une donnée de l\'espace est lue quand elle est allumée et déposée ou relayée', () => {
    expect(estLue(ligne())).toBe(true);
    expect(estLue(ligne({ enabled: false }))).toBe(false);
    expect(estLue(ligne({ source_ref: referenceWaze(FLUX, 'alerts') }))).toBe(true);
    expect(estLue(ligne({ source_ref: 'https://xyz.supabase.co/storage/v1/object/public/uploads/diagnostic/ville-exemple/a.geojson' }))).toBe(true);
    // Une ancienne copie de source nationale ou l'ancien relais Waze ne sont plus lus
    expect(estLue(ligne({ source_type: 'internal', source_ref: 'accidents' }))).toBe(false);
    expect(estLue(ligne({ source_ref: `/api/sources/waze?feed=${encodeURIComponent(FLUX)}&part=alerts` }))).toBe(false);
  });

  test('0.101.5 - Un flux Waze : deux couches, une référence qui garde le lien et la partie lue', () => {
    const [alertes, ralentissements] = couchesWaze(FLUX);
    expect([alertes.label, ralentissements.label]).toEqual(['Alertes Waze', 'Ralentissements Waze']);
    expect(lireReferenceWaze(alertes.source_ref)).toEqual({ feed: FLUX, part: 'alerts' });
    expect(lireReferenceWaze(ralentissements.source_ref)).toEqual({ feed: FLUX, part: 'jams' });
    expect(lireReferenceWaze('storage:diagnostic/x.geojson.gz')).toBeNull();
    // La longueur d'un bouchon n'est pas additionnée : Waze donne celle du bouchon entier
    expect(ralentissements.popup.metrics.map((m) => m.field)).not.toContain('longueur_m');
    expect(alertes.popup.source).toBe('waze');
  });

  test('0.101.6 - Seuls les flux partenaires de waze.com sont lus', () => {
    expect(isAllowedFeedUrl(FLUX)).toBe(true);
    expect(isAllowedFeedUrl('https://world-georss.waze.com/rtserver/web/TGeoRSS?format=JSON')).toBe(true);
    expect(isAllowedFeedUrl('http://www.waze.com/partnerhub-api/feeds-tvt/?id=1')).toBe(false);
    expect(isAllowedFeedUrl('https://waze.com.exemple.fr/partnerhub-api/x')).toBe(false);
    expect(isAllowedFeedUrl('https://www.waze.com/fr/live-map')).toBe(false);
    expect(isAllowedFeedUrl('pas une adresse')).toBe(false);
  });

  test('0.101.7 - Les ralentissements Waze : une circulation bloquée n\'est pas un retard', () => {
    const flux = { jams: [
      { street: 'Rue Garibaldi', city: 'Lyon', speedKMH: 4, delay: 210, length: 640, level: 4, line: [{ x: 4.85, y: 45.76 }, { x: 4.851, y: 45.762 }] },
      { street: 'Quai Perrache', city: 'Lyon', speedKMH: 0, delay: -1, length: 300, level: 5, line: [{ x: 4.82, y: 45.74 }, { x: 4.821, y: 45.741 }] },
      { street: 'Sans tracé', line: [{ x: 4.8, y: 45.7 }] },
    ] };
    const { features } = jamsToGeoJSON(flux);
    expect(features).toHaveLength(2);
    expect(features[0].properties).toMatchObject({ rue: 'Rue Garibaldi', retard_s: 210, bloque: false, longueur_m: 640 });
    expect(features[1].properties).toMatchObject({ rue: 'Quai Perrache', retard_s: null, bloque: true });
    const alertes = alertsToGeoJSON({ alerts: [{ type: 'ACCIDENT', location: { x: 4.84, y: 45.75 }, nThumbsUp: 3 }, { type: 'HAZARD' }] });
    expect(alertes.features).toHaveLength(1);
    expect(alertes.features[0].properties.confirmations).toBe(3);
  });

  test('0.101.8 - Une donnée de l\'espace décrite au moteur : sa clé, sa nature, ses mesures, sa version', () => {
    const c = coucheDeLespace(ligne(), 'https://lien-signe');
    expect(c).toMatchObject({ cle: cleDeCouche(ligne().id), nom: 'Comptages vélo 2025', nature: 'reference', titre: 'nom', champs: ['nom', 'passages'], url: 'https://lien-signe', source: 'Données de la collectivité', version: '2026-11-20T09:00:00Z' });
    expect(c.mesures).toEqual([{ champ: 'passages', agregat: 'sum' }]);
    expect(c.cle).toMatch(/^espace_[0-9a-f]{12}$/);
    expect(coucheDeLespace(ligne({ popup: { kind: 'temoignages' } }), null).nature).toBe('temoignages');
    // Un flux se relit au moins toutes les dix minutes : sa version change avec l'heure
    const flux = coucheDeLespace(ligne({ source_ref: referenceWaze(FLUX, 'jams'), popup: { source: 'waze', kind: 'reference' } }), null);
    expect(flux.source).toBe('Waze for Cities');
    expect(flux.version).toMatch(/^2026-11-20T09:00:00Z@\d{4}-\d{2}-\d{2}T\d{2}:\d$/);
  });

  test('0.101.9 - Les modules publiés de l\'espace remplacent ceux que le territoire tenait, et la légende les nomme', () => {
    const modules = couchesDesModules('https://openprojets.com', 'ville-exemple', ['carte', 'participer']);
    expect(modules.map((m) => m.module)).toEqual(['carte', 'participer']);
    expect(modules[0].url).toBe('https://openprojets.com/.netlify/functions/contributions-geojson?ville=ville-exemple');
    const layers = { accidents: { label: 'Accidents' }, projets: { label: 'Projets (copie)' }, travaux: { label: 'Travaux (copie)' }, remontees: { label: 'Remontées', origine: 'espace' } };
    expect(Object.keys(couchesDuTerritoire(layers))).toEqual(['accidents']);
    const legende = legendeDeLespace([ligne(), ligne({ id: '0d1a2b3c-0000-4000-8000-000000000002', enabled: false })], ['travaux'], 'ville-exemple');
    expect(Object.values(legende).map((l) => l.label)).toEqual(['Comptages vélo 2025', 'Travaux publiés par l\'espace']);
    expect(legende.travaux).toMatchObject({ origine: 'espace', module: 'travaux' });
  });

  test('0.101.23 - Deux espaces ne donnent jamais au moteur la même clé et la même version pour leurs modules', () => {
    const gardees = (ville) => couchesDesModules('https://openprojets.com', ville, ['carte', 'travaux', 'participer']).map((c) => `${c.cle}@${c.version}`);
    expect(new Set([...gardees('ville-a'), ...gardees('ville-b')]).size).toBe(6);
  });

  test('0.101.10 - La mémoire d\'une conversation : les quatre derniers tours, sans renvois ; un tour échoué garde sa question', () => {
    const lignes = [1, 2, 3, 4, 5, 6].map((tour) => ({ tour, status: tour === 5 ? 'failed' : 'complete', question: `Q${tour}`, zone: tour === 6 ? 'Gare' : null, answer: tour === 5 ? null : `Réponse ${tour} [[accidents#${tour}]] suite.` }));
    const m = memoireDe(lignes, 7);
    expect(m.history.map((h) => h.question)).toEqual(['Q3', 'Q4', 'Q5', 'Q6']);
    expect(m.history[0].answer_summary).toBe('Réponse 3 suite.');
    // « Dans quelles rues cette part… » au tour suivant renvoie à la question restée sans réponse
    expect(m.history[2]).toEqual({ question: 'Q5', zone: undefined, answer_summary: 'Sans réponse : le calcul a échoué.' });
    expect(m.history.at(-1).zone).toBe('Gare');
    expect(memoireDe(lignes, 1)).toEqual({ history: [] });
  });

  test('0.101.11 - Le bilan d\'une réponse : son état, son coût arrondi au millionième supérieur, son lieu', () => {
    expect(bilanDe([{ type: 'zone', label: 'Gare' }, { type: 'model', total: 0.01 }, { type: 'final', answer: 'Trois accidents.', total: 0.0312345 }]))
      .toEqual({ status: 'complete', cout: 31235, zone: 'Gare', answer: 'Trois accidents.' });
    expect(bilanDe([{ type: 'model', total: 0.02 }, { type: 'error', message: 'Réponse arrêtée.' }])).toMatchObject({ status: 'stopped', cout: 20000 });
    expect(bilanDe([{ type: 'error', message: 'Délai dépassé.' }])).toMatchObject({ status: 'failed', cout: 0 });
  });

  test('0.101.12 - Un job signé pour un espace ne se lit pas depuis un autre', () => {
    const job = jobSigne('secret-de-test', 'ville-exemple', 'a1b2c3d4e5f6a1b2c3d4e5f6');
    expect(jobValide('secret-de-test', 'ville-exemple', job)).toBe(true);
    expect(jobValide('secret-de-test', 'autre-ville', job)).toBe(false);
    expect(jobValide('autre-secret', 'ville-exemple', job)).toBe(false);
    expect(jobValide('secret-de-test', 'ville-exemple', 'j-a1b2c3d4e5f6a1b2c3d4e5f6-0000000000000000')).toBe(false);
    expect(jobValide('secret-de-test', 'ville-exemple', 'n-importe-quoi')).toBe(false);
  });
  test('0.101.13 - La carte d\'accueil demande au moteur l\'aperçu des données de l\'espace, celles que la légende nomme', async () => {
    const lignes = [ligne(), ligne({ id: '0d1a2b3c-0000-4000-8000-000000000002', enabled: false }), ligne({ id: '7e2f9a10-0000-4000-8000-000000000003', source_ref: referenceWaze(FLUX, 'alerts'), popup: { source: 'waze', kind: 'reference' } })];
    const cles = clesDeLespace(lignes, ['participer'], 'ville-exemple');
    expect(cles).toEqual(Object.keys(legendeDeLespace(lignes, ['participer'], 'ville-exemple')));
    expect(cles).toEqual([cleDeCouche(lignes[0].id), cleDeCouche(lignes[2].id), 'signalements']);
    // Le client du moteur envoie l'espace et ses clés avec la demande d'aperçu
    const appels = [];
    const moteur = creerMoteur(async (url, init) => { appels.push({ url, init }); return Response.json({ couches: {} }); });
    await moteur.apercu('territoire-exemple', { espace: 'ville-exemple', cles });
    expect(appels[0].url).toMatch(/\/api\/administration\/apercu\?ville=territoire-exemple$/);
    expect(appels[0].init.method).toBe('POST');
    expect(JSON.parse(appels[0].init.body)).toEqual({ espace: 'ville-exemple', cles });
  });
  test('0.101.14 - La carte que voit la personne part avec la question, bornée, et rien d\'autre', () => {
    const base = { id: '11111111-1111-4111-8111-111111111111', conversation: '22222222-2222-4222-8222-222222222222', tour: 2, question: 'Enlève les accidents légers' };
    const carte = { question: 'Montre les accidents de nuit', couches: [{ titre: 'Accidents de nuit', objets_montres: 2, filtre: { lumiere: 'Nuit' } }], emprise: [4.8, 45.7, 4.9, 45.8] };
    expect(lireDemande({ ...base, carte_affichee: carte }).carte).toEqual(carte);
    expect(lireDemande(base).carte).toBeNull();
    expect(lireDemande({ ...base, carte_affichee: { ...carte, emprise: [4.8, 'nord'] } }).carte).toBeNull();
    expect(lireDemande({ ...base, carte_affichee: { couches: [{ titre: 'x'.repeat(30000) }] } }).carte).toBeNull();
    expect(lireDemande({ ...base, carte_affichee: 'tout' }).carte).toBeNull();
  });

  test('0.101.15 - La commune d\'un espace se redemande une fois à geo.api.gouv.fr, et un échec n\'est jamais une absence de commune', async () => {
    // Banc B12 : douze questions parties ensemble, deux refusées parce que l'API avait mis plus de six secondes
    const lyon = { code: '69123', nom: 'Lyon', codeEpci: '200046977', codeDepartement: '69' };
    const repondre = (...reponses) => { const appels = []; return { appels, fetcher: async (url) => { appels.push(url); const r = reponses.shift(); if (r instanceof Error) throw r; return r; } }; };
    const lent = new Error('The operation was aborted due to timeout');
    const ok = (corps) => new Response(JSON.stringify(corps), { status: 200 });
    // Une lenteur passagère : la seconde demande rend la commune
    let f = repondre(lent, ok(lyon));
    expect(await lireCommune('https://geo.api.gouv.fr/communes/69123', f.fetcher)).toEqual(lyon);
    expect(f.appels).toHaveLength(2);
    // La recherche par position rend une liste : sa première commune
    f = repondre(ok([lyon]));
    expect(await lireCommune('https://geo.api.gouv.fr/communes?lat=45.76&lon=4.83', f.fetcher)).toEqual(lyon);
    // Une commune inconnue : null, sans seconde demande
    f = repondre(new Response('', { status: 404 }));
    expect(await lireCommune('https://geo.api.gouv.fr/communes/00000', f.fetcher)).toBeNull();
    expect(f.appels).toHaveLength(1);
    // Deux échecs (un refus, une lenteur) : une erreur, que le relais ne retient pas comme un espace sans commune
    f = repondre(new Response('', { status: 429 }), lent);
    await expect(lireCommune('https://geo.api.gouv.fr/communes/69123', f.fetcher)).rejects.toThrow('timeout');
    f = repondre(new Response('', { status: 503 }), new Response('', { status: 503 }));
    await expect(lireCommune('https://geo.api.gouv.fr/communes/69123', f.fetcher)).rejects.toThrow('HTTP 503');
  });
});

const SECRET = 'cle-partagee-de-l-administration-pour-les-essais-0123456789';
const VISITEUR = '5c4b3a29-1807-4f6e-9d5c-4b3a29180716';

test.describe('0.101 - Diagnostic terrain : décisions du relais pour l\'essai public', () => {

  test('0.101.14 - Une réponse qui dépasse sa réserve est repérée, pour être arrêtée net', () => {
    const modele = (total) => ({ type: 'model', role: 'agent', step: 1, total });
    expect(depasseSaReserve([modele(0.12), { type: 'delta', text: 'Trois' }, modele(0.49)])).toBe(false);
    expect(depasseSaReserve([modele(0.12), modele(RESERVE_MICRO / 1e6)])).toBe(true);
    expect(depasseSaReserve([{ type: 'final', total: 0.9 }])).toBe(false);
    expect(depasseSaReserve([])).toBe(false);
  });

  test('0.101.15 - Le témoin du visiteur : réservé au relais, signé, et refusé dès qu\'on y touche', () => {
    const t = temoin(SECRET, VISITEUR);
    expect(t).toMatch(/^op_essai_diagnostic=/);
    expect(t).toContain('Path=/api/diagnostic/');
    expect(t).toContain('HttpOnly');
    expect(t).toContain('SameSite=Lax');
    expect(t).toContain('Secure');
    expect(temoin(SECRET, VISITEUR, { local: true })).not.toContain('Secure');
    const valeur = t.split(';')[0];
    expect(visiteurDuTemoin(SECRET, `theme=dark; ${valeur}; autre=1`)).toEqual({ id: VISITEUR, stand: false });
    expect(visiteurDuTemoin(`${SECRET}-autre`, valeur)).toBeNull();
    expect(visiteurDuTemoin(SECRET, valeur.replace(VISITEUR, '5c4b3a29-1807-4f6e-9d5c-4b3a29180717'))).toBeNull();
    expect(visiteurDuTemoin(SECRET, `${valeur.slice(0, -2)}xx`)).toBeNull();
    expect(visiteurDuTemoin(SECRET, '')).toBeNull();
    // Une clé trop courte ne signe rien
    expect(visiteurDuTemoin('courte', temoin('courte', VISITEUR).split(';')[0])).toBeNull();
  });

  test('0.101.16 - Le lien qui confirme une adresse : signé, valable quarante-huit heures, et pas un témoin', () => {
    const maintenant = Date.parse('2026-12-07T10:00:00Z');
    const jeton = jetonAdresse(SECRET, { essai: VISITEUR, email: 'camille@ville.fr' }, maintenant);
    expect(lireJetonAdresse(SECRET, jeton, maintenant + 3600_000)).toEqual({ essai: VISITEUR, email: 'camille@ville.fr' });
    expect(lireJetonAdresse(SECRET, jeton, maintenant + 49 * 3600_000)).toBeNull();
    expect(lireJetonAdresse(`${SECRET}-autre`, jeton, maintenant)).toBeNull();
    const [corps, sig] = jeton.split('.');
    const autre = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(corps, 'base64url').toString()), m: 'pirate@ville.fr' })).toString('base64url');
    expect(lireJetonAdresse(SECRET, `${autre}.${sig}`, maintenant)).toBeNull();
    // La signature d'un témoin ne vaut pas celle d'un lien, ni l'inverse
    expect(visiteurDuTemoin(SECRET, `op_essai_diagnostic=${VISITEUR}.${sig}`)).toBeNull();
    expect(lireJetonAdresse(SECRET, 'pas-un-jeton', maintenant)).toBeNull();
  });

  test('0.101.17 - Le crédit vu par le visiteur : une jauge, jamais un montant, et la limite qui suit son adresse', () => {
    const anonyme = { id: VISITEUR, email: null, email_confirme_at: null };
    const confirme = { id: VISITEUR, email: 'camille@ville.fr', email_confirme_at: '2026-12-07T10:00:00Z' };
    expect(creditDe(anonyme, 0)).toEqual({ part: 0, epuise: false, confirme: false, email: null, stand: false });
    expect(creditDe(anonyme, ESSAI.credit / 2)).toMatchObject({ part: 0.5, epuise: false });
    // Une première réponse de 21 centimes dépasse le crédit sans adresse : il est épuisé, la réponse reste
    expect(creditDe(anonyme, 210_000)).toEqual({ part: 1.05, epuise: true, confirme: false, email: null, stand: false });
    expect(creditDe(confirme, 210_000)).toEqual({ part: 0.105, epuise: false, confirme: true, email: 'camille@ville.fr', stand: false });
    expect(limiteDe(anonyme)).toBe(ESSAI.credit);
    expect(limiteDe(confirme)).toBe(ESSAI.creditConfirme);
    expect(ESSAI.creditConfirme).toBe(10 * ESSAI.credit);
    // Une question réserve plus que le crédit sans adresse : c'est l'arrêt net de la réserve qui borne une réponse, pas le crédit
    expect(RESERVE_MICRO).toBeGreaterThan(ESSAI.credit);
  });

  test('0.101.18 - Le lien de confirmation part vers la page de l\'essai, sur le territoire ouvert, du déploiement qui l\'a envoyé', async () => {
    const envois = [];
    const services = (reservation = 'reserved', statut = 'envoye') => ({
      reserver: async () => reservation,
      envoyer: async (m) => { envois.push(m); return { status: statut }; },
    });
    const demande = { secret: SECRET, essai: VISITEUR, email: ' Camille@Ville.fr ', territoire: 'grenoble-alpes-metropole', origine: 'https://deploy-preview-70--grandsprojets.netlify.app', site: 'https://deploy-preview-70--grandsprojets.netlify.app/api/diagnostic/essai/adresse' };
    expect(await demanderConfirmation(demande, services())).toEqual({ issue: 'envoye' });
    const [m] = envois;
    expect(m.a).toBe('camille@ville.fr');
    const lien = new URL(m.texte.match(/https:\/\/\S+/)[0]);
    expect(`${lien.origin}${lien.pathname}`).toBe('https://deploy-preview-70--grandsprojets.netlify.app/diagnostic/essai/grenoble-alpes-metropole/');
    expect(lireJetonAdresse(SECRET, lien.searchParams.get('confirmer'))).toEqual({ essai: VISITEUR, email: 'camille@ville.fr' });
    expect(m.texte).toContain('« Confirmer et continuer »');
    expect(m.html).toContain('Confirmer mon adresse');
    // Une origine inconnue renvoie au site de production ; un territoire illisible, à l'entrée de l'essai
    await demanderConfirmation({ ...demande, origine: 'https://pirate.example', site: 'https://openprojets.com/api/diagnostic/essai/adresse', territoire: '../admin' }, services());
    expect(envois[1].texte).toContain('https://openprojets.com/diagnostic/essai/?confirmer=');
    expect(await demanderConfirmation({ ...demande, email: 'pas une adresse' }, services())).toEqual({ issue: 'invalide' });
    expect(await demanderConfirmation(demande, services('recipient'))).toEqual({ issue: 'plafond' });
    expect((await demanderConfirmation(demande, services('reserved', 'echec'))).issue).toBe('echec');
    expect(envois).toHaveLength(3);
  });

  test('0.101.19 - Les territoires couverts, rangés par département, et le territoire qui couvre une commune cherchée', async () => {
    const territoires = [
      { ville: 'grand-besancon-metropole', epci: '242500361' },
      { ville: 'beaune-cote-et-sud', epci: '200006682', nom: 'Beaune Côte et Sud' },
      { ville: 'haute-savoie', departement: '74' },
      { ville: 'annecy', commune: '74010' },
    ];
    const annuaire = {
      '/departements?fields=nom,code': [{ code: '21', nom: 'Côte-d\'Or' }, { code: '25', nom: 'Doubs' }, { code: '74', nom: 'Haute-Savoie' }],
      '/epcis?fields=code,nom,codesDepartements': [{ code: '242500361', nom: 'Grand Besançon Métropole', codesDepartements: ['25'] }, { code: '200006682', nom: 'CA Beaune', codesDepartements: ['21'] }],
      '/communes/74010?fields=nom,codeDepartement': { nom: 'Annecy', codeDepartement: '74' },
    };
    const lire = async (chemin) => {
      if (chemin.startsWith('/communes?')) {
        expect(new URLSearchParams(chemin.split('?')[1]).get('nom')).toBe('Beaune');
        return [
          { code: '21054', nom: 'Beaune', codeEpci: '200006682', codeDepartement: '21', departement: { nom: 'Côte-d\'Or' } },
          { code: '43025', nom: 'Beaune-sur-Arzon', codeEpci: '200073419', codeDepartement: '43', departement: { nom: 'Haute-Loire' } },
        ];
      }
      return annuaire[chemin];
    };
    expect(await territoiresRanges(territoires, lire)).toEqual([
      { code: '21', nom: 'Côte-d\'Or', territoires: [{ ville: 'beaune-cote-et-sud', nom: 'Beaune Côte et Sud' }] },
      { code: '25', nom: 'Doubs', territoires: [{ ville: 'grand-besancon-metropole', nom: 'Grand Besançon Métropole' }] },
      { code: '74', nom: 'Haute-Savoie', territoires: [{ ville: 'annecy', nom: 'Annecy' }, { ville: 'haute-savoie', nom: 'Haute-Savoie' }] },
    ]);
    expect(await communesCouvertes('Beaune', territoires, lire)).toEqual([
      { code: '21054', nom: 'Beaune', departement: 'Côte-d\'Or', territoire: { ville: 'beaune-cote-et-sud', nom: 'Beaune Côte et Sud' } },
      { code: '43025', nom: 'Beaune-sur-Arzon', departement: 'Haute-Loire', territoire: null },
    ]);
  });

  test('0.101.20 - La tablette d\'un stand rouverte sans question garde son essai : la limite du réseau compte les visiteurs', () => {
    const v = { id: '00000000-0000-4000-8000-000000000001' };
    // Un visiteur qui revient garde le sien, questionné ou non ; un appareil sans témoin en commence un.
    expect(garderLEssai({ visiteur: v, questions: 3 })).toBe(true);
    expect(garderLEssai({ visiteur: null })).toBe(false);
    expect(garderLEssai({ neuf: true, visiteur: null })).toBe(false);
    // Le stand : l'essai du visiteur précédent qui a posé une question est laissé, celui que personne n'a questionné sert au suivant.
    expect(garderLEssai({ neuf: true, visiteur: v, questions: 1 })).toBe(false);
    expect(garderLEssai({ neuf: true, visiteur: v, questions: 0 })).toBe(true);
    // Un essai dont l'adresse est connue n'est jamais repris par le stand : le visiteur suivant la verrait.
    expect(garderLEssai({ neuf: true, visiteur: { ...v, email: 'a@exemple.fr', email_confirme_at: '2026-12-10T08:00:00Z' }, questions: 0 })).toBe(false);
  });

  test('0.101.21 - Le stand : signé dans le témoin, avec plus de crédit mais la même réserve par question', () => {
    const valeur = temoin(SECRET, VISITEUR, { stand: true }).split(';')[0];
    expect(visiteurDuTemoin(SECRET, valeur)).toEqual({ id: VISITEUR, stand: true });
    // On ne fait pas d'un témoin ordinaire celui du stand, ni l'inverse
    const ordinaire = temoin(SECRET, VISITEUR).split(';')[0];
    const [, sig] = ordinaire.split('=')[1].split('.');
    expect(visiteurDuTemoin(SECRET, `op_essai_diagnostic=${VISITEUR}.s.${sig}`)).toBeNull();
    const sigStand = valeur.split('.').at(-1);
    expect(visiteurDuTemoin(SECRET, `op_essai_diagnostic=${VISITEUR}.${sigStand}`)).toBeNull();

    const stand = { id: VISITEUR, email: null, email_confirme_at: null, stand: true };
    expect(limiteDe(stand)).toBe(ESSAI.creditStand);
    expect(creditDe(stand, 0)).toEqual({ part: 0, epuise: false, confirme: false, email: null, stand: true });
    expect(ESSAI.creditStand).toBeGreaterThan(ESSAI.creditConfirme);
    expect(ESSAI.parOrigineStand).toBeGreaterThan(ESSAI.parOrigine);
    // Le stand se compte sous une autre empreinte du même réseau, de la forme que la base accepte
    const reseau = 'a1b2c3d4e5f6a7b8c9d0e1f2';
    expect(origineDuStand(reseau)).toMatch(/^[0-9a-f]{24}$/);
    expect(origineDuStand(reseau)).not.toBe(reseau);
    expect(origineDuStand(reseau)).toBe(origineDuStand(reseau));
    // Le plafond par question et l'enveloppe du jour tiennent
    expect(RESERVE_MICRO).toBeLessThan(ESSAI.creditStand);
    expect(ESSAI.enveloppe).toBeGreaterThan(ESSAI.creditStand);
    // La tablette du stand ne reprend pas un essai ordinaire resté sur l'appareil, ni l'inverse
    const ordinaireLibre = { id: VISITEUR, email: null, stand: false };
    expect(garderLEssai({ neuf: true, stand: true, visiteur: ordinaireLibre, questions: 0 })).toBe(false);
    expect(garderLEssai({ neuf: true, stand: true, visiteur: stand, questions: 0 })).toBe(true);
    expect(garderLEssai({ neuf: true, stand: false, visiteur: stand, questions: 0 })).toBe(false);
  });

  test('0.101.22 - La fin d\'une réponse part sans attendre son règlement, et une suite posée aussitôt garde sa mémoire', async () => {
    // 22/12/2026 : la page attendait 2,4 s que la réponse soit archivée et son coût inscrit avant d'en recevoir la fin
    const SUITE = '5e4d3c2b-1a09-4f8e-9d7c-6b5a4f3e2d1c', cle = 'c'.repeat(40);
    const env = { ASSISTANT_URL: 'https://moteur.exemple', CLE_ADMINISTRATION: cle, SUPABASE_SERVICE_ROLE_KEY: 'service-de-test' };
    const avant = { env: Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]])), fetch: globalThis.fetch };
    const events = [{ type: 'model', total: 0.05 }, { type: 'zone', label: 'Lyon' }, { type: 'final', answer: 'Il y a eu 12 accidents.', total: 0.05 }];
    const question = { id: ID, ville: 'ville-exemple', essai_id: null, territoire: 'metropole-de-lyon', tour: 1, question: 'Combien d\'accidents ?', status: 'running', zone: null, answer: null, created_at: '2026-12-22T07:24:13Z' };
    const appels = []; let lance = null;
    Object.assign(process.env, env);
    globalThis.fetch = async (adresse, init = {}) => {
      const url = new URL(String(adresse)), corps = typeof init.body === 'string' ? JSON.parse(init.body) : null;
      const fonction = url.pathname.match(/\/rpc\/(\w+)$/)?.[1];
      if (url.pathname.startsWith('/storage/')) appels.push('archive');
      if (fonction) appels.push(fonction);
      if (url.pathname === '/api/events') { const depuis = Number(url.searchParams.get('from')); return Response.json({ events: depuis ? [] : events, done: true, next: 1 }); }
      if (url.pathname === '/.netlify/functions/ask-background') { lance = corps; return new Response(null, { status: 202 }); }
      if (url.pathname === '/api/administration/territoires') return Response.json([{ ville: 'metropole-de-lyon', communes: ['69123'], epci: '200046977' }]);
      if (url.hostname === 'geo.api.gouv.fr') return Response.json({ code: '69123', nom: 'Lyon', codeEpci: '200046977', codeDepartement: '69' });
      if (url.pathname === '/auth/v1/user') return Response.json({ id: CONVERSATION });
      if (fonction === 'settle_diagnostic_question') return Response.json(true);
      if (fonction === 'reserve_diagnostic_question') return Response.json({ status: 'reserved' });
      const table = url.pathname.split('/').at(-1);
      if (table === 'profiles') return Response.json([{ role: 'admin', ville: ['ville-exemple'] }]);
      if (table === 'city_modules') return Response.json([{ module_key: 'diagnostic' }]);
      if (table === 'city_branding') return Response.json([{ insee: '69123' }]);
      if (table === 'diagnostic_questions') return Response.json([question]);
      return Response.json([]);
    };
    const demander = async (chemin, init = {}) => (await relais(new Request(`https://openprojets.exemple/api/diagnostic/${chemin}`, { ...init, headers: { authorization: 'Bearer jeton', 'content-type': 'application/json' } }), {})).json();
    try {
      // La lecture qui porte la fin rend ses événements tout de suite ; la suivante règle la réponse
      expect(await demander(`evenements?id=${ID}&depuis=0`)).toEqual({ events, done: false, next: 1, status: 'running' });
      expect(appels).toEqual([]);
      expect(await demander(`evenements?id=${ID}&depuis=1`)).toEqual({ events: [], done: true, next: 1, status: 'complete' });
      expect(appels).toEqual(['archive', 'settle_diagnostic_question']);
      // Une suite posée avant ce règlement : le tour précédent est réglé d'abord, et le moteur reçoit sa réponse
      appels.length = 0;
      expect(await demander('question', { method: 'POST', body: JSON.stringify({ ville: 'ville-exemple', id: SUITE, conversation: CONVERSATION, tour: 2, question: 'Et la nuit ?' }) })).toEqual({ id: SUITE });
      expect(appels).toEqual(['archive', 'settle_diagnostic_question', 'reserve_diagnostic_question']);
      expect(lance.history).toEqual([{ question: 'Combien d\'accidents ?', zone: 'Lyon', answer_summary: 'Il y a eu 12 accidents.' }]);
    } finally {
      globalThis.fetch = avant.fetch;
      for (const [k, v] of Object.entries(avant.env)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
    }
  });
});
