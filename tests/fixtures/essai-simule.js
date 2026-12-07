/**
 * Le relais de l'assistant (/api/diagnostic/*) vu par l'essai public, simulé :
 * aucun moteur, aucune base. Il répond comme
 * netlify/functions/assistant-diagnostic.mjs répond au témoin d'un visiteur :
 * les routes essai/* (territoires couverts, communes, crédit, adresse), puis
 * les questions sur le territoire choisi, refusées en 402 quand le crédit est
 * épuisé. Le crédit se calcule avec les vraies règles (creditDe, ESSAI) sur
 * ce que coûtent les réponses (le `total` de leur événement final).
 *
 * `simulerEssai(page, options)` :
 * - `visiteur` : null (premier passage), ou { engage, email, confirme } ;
 * - `reponse(question)` : les événements du moteur (par défaut ceux de
 *   l'administration simulée, une réponse de 3 centimes) ;
 * - `communes(nom)` : ce que rend la recherche d'une commune ;
 * - `pannes` : routes qui répondent en erreur ({ 'essai/commencer': { status: 429, error } }).
 * Les demandes reçues sont notées dans `relais.demandes` (route, paramètres,
 * corps, en-tête Authorization), et le visiteur dans `relais.visiteur`.
 */
import { CONTOUR, TERRITOIRE, reponseParDefaut } from './diagnostic-simule.js';
import { couchesDuTerritoire } from '../../netlify/functions/lib/assistant-diagnostic.mjs';
import { creditDe } from '../../netlify/functions/lib/essai-diagnostic.mjs';

export const COUVERTS = [
  { code: '21', nom: 'Côte-d\'Or', territoires: [{ ville: 'beaune-cote-et-sud', nom: 'Beaune Côte et Sud' }, { ville: 'dijon-metropole', nom: 'Dijon Métropole' }] },
  { code: '69', nom: 'Rhône', territoires: [{ ville: TERRITOIRE.ville, nom: 'Ville exemple' }] },
];

const communesParDefaut = (nom) => [
  { code: '69999', nom: `${nom}`, departement: 'Rhône', territoire: { ville: TERRITOIRE.ville, nom: null } },
  { code: '21999', nom: `${nom}-les-Vignes`, departement: 'Côte-d\'Or', territoire: null },
];

const json = (corps, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(corps) });

export async function simulerEssai(page, { visiteur = null, reponse = reponseParDefaut, communes = communesParDefaut, pannes = {}, parLecture = 3, nomTerritoire = null } = {}) {
  // `nomTerritoire` : le nom que le moteur donne au territoire simulé (les vrais sont souvent très longs)
  const nomDuTerritoire = (t) => (nomTerritoire && t.ville === TERRITOIRE.ville ? { ...t, nom: nomTerritoire } : t);
  const couverts = COUVERTS.map((d) => ({ ...d, territoires: d.territoires.map(nomDuTerritoire) }));
  const relais = { demandes: [], visiteur: visiteur && { id: 'visiteur-1', ...visiteur }, ouverts: visiteur ? 1 : 0 };
  const questions = [];
  const lues = new Map();
  const ligne = () => ({ id: relais.visiteur.id, email: relais.visiteur.email || null, email_confirme_at: relais.visiteur.confirme ? '2026-12-07T10:00:00Z' : null });
  const credit = () => creditDe(ligne(), relais.visiteur.engage || 0);

  await page.route('**/api/diagnostic/**', async (route) => {
    const req = route.request(), url = new URL(req.url());
    const nom = url.pathname.replace(/^\/api\/diagnostic\//, '');
    const corps = req.postDataJSON?.() ?? null;
    relais.demandes.push({ methode: req.method(), route: nom, params: Object.fromEntries(url.searchParams), corps, autorisation: req.headers().authorization || null });
    if (pannes[nom]) {
      const { status, error = 'Le service est indisponible pour le moment.' } = typeof pannes[nom] === 'number' ? { status: pannes[nom] } : pannes[nom];
      return route.fulfill(json({ error }, status));
    }

    if (nom === 'essai/territoires') return route.fulfill(json(couverts));
    if (nom === 'essai/communes') return route.fulfill(json(communes(url.searchParams.get('nom'))));
    if (nom === 'essai/etat') return route.fulfill(json({ credit: relais.visiteur ? credit() : null }));
    if (nom === 'essai/commencer') {
      // `neuf` (la tablette d'un stand) : un autre visiteur, même si l'appareil porte déjà un témoin
      if (corps?.neuf === true || !relais.visiteur) relais.visiteur = { id: `visiteur-${++relais.ouverts}`, engage: 0 };
      return route.fulfill(json({ credit: credit() }));
    }
    if (nom === 'essai/adresse') {
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(corps?.email || '')) return route.fulfill(json({ error: 'Cette adresse e-mail ne semble pas valide.' }, 400));
      return route.fulfill(json({ envoye: true }));
    }
    if (nom === 'essai/confirmer') {
      if (corps?.jeton !== 'jeton-valable') return route.fulfill(json({ error: 'Ce lien n\'est plus valable. Demandez-en un autre depuis l\'essai.' }, 400));
      relais.visiteur = { id: 'visiteur-1', engage: 0, ...relais.visiteur, email: 'camille@ville.fr', confirme: true };
      return route.fulfill(json({ credit: credit() }));
    }

    // Les routes de l'assistant : le témoin du visiteur, jamais une session
    if (!relais.visiteur) return route.fulfill(json({ error: 'Réservé aux administrateurs de cet espace.' }, 403));
    const territoire = url.searchParams.get('territoire') || corps?.territoire;
    if (nom === 'territoire') {
      if (territoire !== TERRITOIRE.ville) return route.fulfill(json({ territoire: null }));
      return route.fulfill(json({ territoire: { ...nomDuTerritoire(TERRITOIRE), layers: couchesDuTerritoire(TERRITOIRE.layers) }, espace: { couches: [], modules: [] } }));
    }
    if (nom === 'apercu') return route.fulfill(json({ error: 'Aperçu non publié.' }, 404));
    if (nom === 'contour') return route.fulfill(json(CONTOUR));
    if (nom === 'prechauffer') return route.fulfill(json({ job: 'prechauffage' }, 202));
    if (nom === 'job') return route.fulfill(json({ events: [{ type: 'chargement', etape: 'pret', deja: true, total_ms: 0 }], done: true, next: 1 }));
    if (nom === 'question') {
      if (credit().epuise) {
        return route.fulfill(json({ error: relais.visiteur.confirme ? 'Vous avez utilisé tout votre essai. Pour aller plus loin, demandez une démonstration.' : 'Votre essai gratuit est terminé. Confirmez votre adresse e-mail pour continuer.' }, 402));
      }
      questions.push({
        id: corps.id, conversation_id: corps.conversation, tour: corps.tour, question: corps.question, status: 'running', zone: null, territoire, essai: relais.visiteur.id,
        created_at: new Date().toISOString(), finished_at: null, events: reponse(corps.question),
      });
      lues.set(corps.id, 0);
      return route.fulfill(json({ id: corps.id }, 202));
    }
    if (nom === 'evenements') {
      const q = questions.find((x) => x.id === url.searchParams.get('id'));
      if (!q) return route.fulfill(json({ error: 'Question introuvable.' }, 404));
      if (q.status !== 'running') return route.fulfill(json({ events: q.events, done: true, complete: true, status: q.status }));
      const depuis = lues.get(q.id), events = q.events.slice(depuis, depuis + parLecture), next = depuis + events.length;
      lues.set(q.id, next);
      const fini = next >= q.events.length;
      if (fini) {
        // La question est réglée à son coût réel : il s'ajoute à ce que le visiteur a engagé
        q.status = 'complete';
        q.finished_at = new Date().toISOString();
        relais.visiteur.engage = (relais.visiteur.engage || 0) + Math.round((q.events.find((e) => e.type === 'final')?.total || 0) * 1e6);
      }
      return route.fulfill(json({ events, done: fini, next, status: fini ? 'complete' : 'running' }));
    }
    if (nom === 'questions') {
      const conversation = url.searchParams.get('conversation');
      // Celles du visiteur seul, comme le relais (essai_id)
      const miennes = questions.filter((q) => q.essai === relais.visiteur.id && q.territoire === territoire && (!conversation || q.conversation_id === conversation))
        .map(({ events: _e, territoire: _t, essai: _v, ...q }) => q);
      return route.fulfill(json(conversation ? miennes.sort((a, b) => a.tour - b.tour) : miennes.reverse()));
    }
    if (nom === 'arret') return route.fulfill({ status: 204, body: '' });
    if (nom === 'carte') return route.fulfill(json({ carte: null }));
    return route.fulfill(json({ error: 'Route inconnue.' }, 404));
  });
  return relais;
}

/** Une réponse qui coûte `total` dollars : celle de l'administration simulée, à ce prix. */
export const reponseQuiCoute = (total) => () => reponseParDefaut().map((e) => (e.type === 'final' ? { ...e, total } : e));
