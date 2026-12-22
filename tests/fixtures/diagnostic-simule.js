/**
 * Le relais de l'assistant du Diagnostic terrain (/api/diagnostic/*), simulé
 * pour les essais de l'administration : aucun moteur, aucune base. Il répond
 * comme netlify/functions/assistant-diagnostic.mjs, avec ses propres règles
 * (légende des données de l'espace, couches du territoire remplacées, flux
 * Waze), et lit dans la page ce que la base simulée tient : les couches de
 * l'espace et les questions posées (tables `diagnostic_layers` et
 * `diagnostic_questions` de `window.__base`).
 *
 * `simulerRelaisDiagnostic(page, options)` :
 * - `territoire`, `apercu`, `contour` : ce que le moteur décrit (`apercu` peut
 *   être une fonction du rang de la lecture ; par défaut un
 *   petit territoire fictif autour de « Ville exemple ») ;
 * - `reponse(question)` : les événements du moteur pour une question (par
 *   défaut une réponse courte sur les accidents, avec une zone et trois objets) ;
 * - `parLecture` : événements rendus à chaque lecture, pour voir la réponse
 *   s'écrire ;
 * - `pannes` : routes qui répondent en erreur, par leur statut ({ territoire: 503 })
 *   ou par leur statut et leur message ({ question: { status: 429, error } }) ;
 *   `fois` borne la panne à ses premières demandes ({ territoire: { status: 502, fois: 1 } }) ;
 * - `module` : false si Diagnostic terrain n'est pas allumé pour l'espace (le
 *   relais le dit à la lecture du territoire, et refuse le reste) ;
 * - `territoire` : null si aucun territoire du moteur ne couvre l'espace.
 * Les demandes reçues sont notées dans `relais.demandes`.
 */
import { cleDeCouche, couchesDuTerritoire, couchesWaze, estLue, jeuxDuTerritoire, legendeDeLespace } from '../../netlify/functions/lib/assistant-diagnostic.mjs';
import { isAllowedFeedUrl } from '../../netlify/functions/lib/waze-feed.mjs';
import { preparationDemandee } from '../../netlify/functions/lib/fabrique-territoire.mjs';

const CENTRE = [4.835, 45.764];
const carre = ([x, y], d) => ({ type: 'Polygon', coordinates: [[[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d], [x - d, y - d]]] });
const point = (dx, dy) => ({ type: 'Point', coordinates: [CENTRE[0] + dx, CENTRE[1] + dy] });

/** Un territoire fictif, décrit comme le moteur le décrit : couches de données et de calcul, champs, lieux. */
export const TERRITOIRE = {
  ville: 'ville-exemple-territoire', nom: 'Ville exemple', centre: CENTRE, commune_centre: 'Ville exemple', ready: true,
  donnees: { horaires: true, 'rp-logement-iris': true, 'rp-activite-iris': true, bpe: true, dvf: true, communes: 1, quartiers_centre: 8 },
  layers: {
    accidents: { label: 'Accidents corporels 2020 à 2024 (fichier national)', short: 'Accidents', source: 'Fichier national des accidents (BAAC)', kind: 'donnees', enabled: true, count: 128, periode: '2020-2024' },
    amenagements: { label: 'Aménagements cyclables (OpenStreetMap)', short: 'Aménagements', source: 'OpenStreetMap', kind: 'donnees', enabled: true, count: 312, periode: null },
    barometre_points_noirs: { label: 'Points à améliorer en priorité · Baromètre vélo 2025', short: 'Points noirs', source: 'Baromètre vélo FUB', kind: 'donnees', enabled: true, count: 54, periode: '2025' },
    compteurs: { label: 'Compteurs vélo', short: 'Compteurs', source: 'Eco-Visio', kind: 'donnees', enabled: true, count: null, periode: null },
    // Confiée par la collectivité au moteur, et ses modules : l'administration les remplace par ceux de l'espace
    remontees: { label: 'Remontées terrain (copie)', source: 'Ville exemple', kind: 'donnees', enabled: true, count: 40, origine: 'espace' },
    projets: { label: 'Projets publiés sur Open Projets', source: 'Open Projets', kind: 'donnees', enabled: true, count: 9 },
    named: { label: 'Rues et itinéraires cités dans la réponse', short: 'Lieux cités', source: 'OpenStreetMap', kind: 'calcul', enabled: true, count: null },
    hotspots: { label: 'Rues ou lieux classés', kind: 'calcul', enabled: true, count: null },
  },
  // Tous les jeux de données que lit le moteur, rangés par thème comme il les donne : ses couches, puis les sources
  // nationales chargées. Les projets sont retirés par le relais (l'espace les remplace), une source vide par la page.
  jeux: [
    { cle: 'barometre_points_noirs', nom: 'Points à améliorer en priorité · Baromètre vélo 2025', producteur: 'Baromètre vélo FUB', periode: '2025', n: 54, theme: 'Baromètre vélo' },
    { cle: 'projets', nom: 'Projets publiés sur Open Projets', producteur: 'Open Projets', periode: null, n: 9, theme: 'Open Projets' },
    { cle: 'amenagements', nom: 'Aménagements cyclables (OpenStreetMap)', producteur: 'OpenStreetMap', periode: null, n: 312, theme: 'Mobilité' },
    { cle: 'compteurs', nom: 'Compteurs vélo', producteur: 'Eco-Visio', periode: null, n: null, theme: 'Mobilité' },
    { cle: 'zfe', nom: 'Zones à faibles émissions', producteur: 'transport.data.gouv.fr', periode: null, n: 0, theme: 'Mobilité' },
    { cle: 'accidents', nom: 'Accidents corporels 2020 à 2024 (fichier national)', producteur: 'Fichier national des accidents (BAAC)', periode: '2020-2024', n: 128, theme: 'Sécurité' },
    { cle: 'delinquance', nom: 'Crimes et délits enregistrés', producteur: 'SSMSI', periode: '2024', n: 230, theme: 'Sécurité' },
    { cle: 'dpe_logements', nom: 'Diagnostics de performance énergétique des logements', producteur: 'ADEME', periode: '2026-12-09', n: 2038, theme: 'Logement' },
    { cle: 'bpe', nom: 'Base permanente des équipements', producteur: 'Insee', periode: '2024', n: 415, theme: 'Équipements' },
  ],
  fields: { gravite: 'Gravité', annee: 'Année', text: 'Texte' },
  values: {},
  // Ce qui distingue le territoire de ceux de sa taille, tel que le moteur le choisit et l'écrit.
  faits: [
    { theme: 'reseau', unite: 'km', dit: 'd\'aménagements cyclables pour 1 000 habitants', question: 'Dans quelles communes du territoire manque-t-il le plus d\'aménagements cyclables ?', valeur: 0.68, mediane: 1.21, moitie_centrale: [0.86, 1.64], rang: 57, sur: 66, compares: '70 intercommunalités de taille proche' },
    { theme: 'securite', dit: 'accidents graves à vélo par an pour 1 000 personnes qui vont travailler à vélo', question: 'Où se concentrent les accidents graves à vélo du territoire ?', valeur: 10.6, mediane: 1.65, moitie_centrale: [0, 4.1], rang: 20, sur: 291, compares: '303 communes de taille proche', comptes: '5 accidents de 2021 à 2025' },
  ],
  lieux: [{ nom: 'Gare de Ville exemple', type: 'gare' }, { nom: 'Rue de la République', type: 'rue' }, { nom: 'Place de la Mairie', type: 'place' }],
};

export const CONTOUR = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { nom: 'Ville exemple' }, geometry: carre(CENTRE, 0.03) }] };

/** Une réponse courte, comme le moteur l'envoie : étapes, zone étudiée, objets posés, puis la réponse et ses renvois. */
export function reponseParDefaut() {
  const accidents = [[0.002, 0.001, 'Blessé léger', 2023], [-0.001, 0.002, 'Blessé hospitalisé', 2022], [0.001, -0.002, 'Blessé léger', 2024]]
    .map(([dx, dy, gravite, annee], i) => ({ type: 'Feature', geometry: point(dx, dy), properties: { ref: `accidents#${i + 1}`, layer: 'accidents', text: `${gravite} · ${annee} · Rue de la République`, gravite, annee } }));
  const refs = accidents.map((f) => ({ ref: f.properties.ref, layer: 'Accidents corporels', lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], text: f.properties.text, props: { gravite: f.properties.gravite, annee: f.properties.annee } }));
  return [
    { type: 'model', role: 'agent', step: 1, model: 'essai', ms: 900 },
    { type: 'zone', id: 'z1', label: 'Abords de la gare', geojson: carre(CENTRE, 0.004) },
    { type: 'tool', step: 1, name: 'count', ms: 120, avancement: 'Je compte les accidents de la zone', args: { zone_id: 'z1', layer: 'accidents' } },
    { type: 'overlay', layer: 'accidents', label: 'Accidents corporels 2020 à 2024 (fichier national)', context: false, total: 3, features: accidents },
    { type: 'model', role: 'agent', step: 2, model: 'essai', ms: 700 },
    { type: 'delta', text: 'Autour de la gare, le fichier national recense ' },
    { type: 'delta', text: '**3 accidents corporels** depuis 2020.' },
    {
      type: 'final',
      answer: 'Autour de la gare, le fichier national recense **3 accidents corporels** depuis 2020 : deux blessés légers [[accidents#1]] [[accidents#3]] et un blessé hospitalisé [[accidents#2]], tous rue de la République.',
      refs, sources: ['Fichier national des accidents (BAAC)'], suites: ['Quels carrefours de la rue de la République cumulent le plus d\'accidents ?'], total: 0.031, steps: 2,
    },
  ];
}

const json = (corps, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(corps) });

export async function simulerRelaisDiagnostic(page, { territoire = TERRITOIRE, apercu = null, contour = CONTOUR, reponse = reponseParDefaut, parLecture = 3, pannes = {}, module = true, preparation = {} } = {}) {
  const relais = { demandes: [] };
  const lues = new Map(); // question → événements déjà rendus
  const evenements = new Map(); // question → tous ses événements

  await page.route('**/api/diagnostic/**', async (route) => {
    const req = route.request(), url = new URL(req.url()), nom = url.pathname.split('/').pop();
    const corps = req.postDataJSON?.() ?? null;
    relais.demandes.push({ methode: req.method(), route: nom, params: Object.fromEntries(url.searchParams), corps });
    if (pannes[nom]) {
      const { status, error = 'Le service est indisponible pour le moment.', fois = Infinity } = typeof pannes[nom] === 'number' ? { status: pannes[nom] } : pannes[nom];
      if (relais.demandes.filter((d) => d.route === nom).length <= fois) return route.fulfill(json({ error }, status));
    }
    if (!module) {
      return route.fulfill(nom === 'territoire' ? json({ territoire: null, module: false })
        : json({ error: 'Diagnostic terrain n\'est pas allumé pour cet espace. Un super administrateur l\'allume dans la page Modules.' }, 403));
    }
    const dansLaPage = (fn, arg) => page.evaluate(fn, arg);

    if (nom === 'territoire') {
      // `territoire` peut dépendre de la lecture : celui d'un espace dont les données viennent d'être préparées arrive plus tard.
      const t = typeof territoire === 'function' ? territoire(relais.demandes.filter((d) => d.route === 'territoire').length) : territoire;
      if (!t) return route.fulfill(json({ territoire: null }));
      const lignes = await dansLaPage(() => window.__base.tables.diagnostic_layers);
      const modules = ['carte', 'travaux'];
      return route.fulfill(json({
        territoire: { ...t, layers: { ...couchesDuTerritoire(t.layers), ...legendeDeLespace(lignes, modules, 'ville-exemple') }, jeux: jeuxDuTerritoire(t) },
        espace: { couches: lignes.map(({ source_ref, ...l }) => ({ ...l, cle: cleDeCouche(l.id), lue: estLue({ ...l, source_ref }) })), modules: modules.map((m) => ({ module_key: m, label: m })) },
      }));
    }
    if (nom === 'apercu') {
      // `apercu` peut dépendre de la lecture : le moteur ajoute celui des couches de l'espace une fois préchauffé.
      const a = typeof apercu === 'function' ? apercu(relais.demandes.filter((d) => d.route === 'apercu').length) : apercu;
      return route.fulfill(a ? json(a) : json({ error: 'Aperçu non publié.' }, 404));
    }
    if (nom === 'contour') return route.fulfill(json(contour));
    // La préparation des données d'un espace sans territoire : `preparation.etats`, l'un après l'autre à chaque lecture
    // (le dernier reste), `preparation.peutLancer` pour un super administrateur. Une préparation lancée passe à la suite.
    if (nom === 'preparation') {
      const { etats = [null], peutLancer = false } = preparation;
      if (req.method() === 'POST') return route.fulfill(json({ preparation: preparationDemandee() }, 202));
      const n = relais.demandes.filter((d) => d.route === 'preparation' && d.methode === 'GET').length - 1;
      return route.fulfill(json({ preparation: etats[Math.min(n, etats.length - 1)], peutLancer }));
    }
    if (nom === 'prechauffer') return route.fulfill(json({ job: 'prechauffage' }, 202));
    if (nom === 'zone') return route.fulfill(json({ job: 'zone' }, 202));
    if (nom === 'job') {
      const job = url.searchParams.get('job');
      const events = job === 'zone'
        ? [{ type: 'zone_chiffres', data: { area_km2: 0.42, communes: ['Ville exemple'], presentes: ['accidents', 'barometre_points_noirs'], sources: ['Fichier national des accidents (BAAC)', 'Baromètre vélo FUB'], tiles: [{ t: 'accidents corporels depuis 2020', v: '3' }, { t: 'remarques du Baromètre vélo', v: '7' }] } }]
        : [{ type: 'chargement', etape: 'pret', deja: true, total_ms: 0 }];
      return route.fulfill(json({ events, done: true, next: events.length }));
    }
    if (nom === 'question') {
      evenements.set(corps.id, reponse(corps.question));
      lues.set(corps.id, 0);
      await dansLaPage((q) => window.__base.tables.diagnostic_questions.push(q), {
        id: corps.id, conversation_id: corps.conversation, tour: corps.tour, question: corps.question, status: 'running', zone: corps.zone_tracee?.label || null,
        created_at: new Date().toISOString(), finished_at: null, user_id: 'moi', ville: 'ville-exemple',
      });
      return route.fulfill(json({ id: corps.id }, 202));
    }
    if (nom === 'evenements') {
      const id = url.searchParams.get('id');
      const q = await dansLaPage((i) => window.__base.tables.diagnostic_questions.find((x) => x.id === i) || null, id);
      if (!q) return route.fulfill(json({ error: 'Question introuvable.' }, 404));
      // Une question posée avant l'essai, ou déjà terminée : rendue en entier
      if (!evenements.has(id) || q.status !== 'running') return route.fulfill(json({ events: evenements.get(id) || reponse(q.question), done: true, complete: true, status: q.status }));
      const tous = evenements.get(id), depuis = lues.get(id), events = tous.slice(depuis, depuis + parLecture), next = depuis + events.length;
      lues.set(id, next);
      const fini = next >= tous.length;
      if (fini) await dansLaPage((i) => { const x = window.__base.tables.diagnostic_questions.find((y) => y.id === i); x.status = 'complete'; x.finished_at = new Date().toISOString(); }, id);
      return route.fulfill(json({ events, done: fini, next, status: fini ? 'complete' : 'running' }));
    }
    if (nom === 'arret') return route.fulfill({ status: 204, body: '' });
    if (nom === 'waze') {
      if (!isAllowedFeedUrl(corps?.feed || '')) return route.fulfill(json({ error: 'Ce lien n\'est pas un flux Waze for Cities : l\'adresse attendue est sur waze.com, dans la partie PartnerHub de votre compte partenaire.' }, 400));
      await dansLaPage((couches) => {
        const { tables } = window.__base
        tables.diagnostic_layers = tables.diagnostic_layers.filter((l) => !String(l.source_ref).startsWith('waze:?'))
        couches.forEach((c, i) => tables.diagnostic_layers.push({ ville: 'ville-exemple', ...c, id: `0d1a2b3c-0000-4000-9000-00000000000${i}`, enabled: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }))
      }, couchesWaze(corps.feed));
      return route.fulfill(json({ alertes: 12, ralentissements: 4 }));
    }
    return route.fulfill(json({ error: 'Route inconnue.' }, 404));
  });
  return relais;
}
