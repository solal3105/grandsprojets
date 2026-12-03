/**
 * L'administration sur une base simulée : aucun compte réel, aucun appel à la
 * base. Les essais de l'administration en Vue (`unauth.administration.*`) s'en
 * servent pour parcourir chaque page avec un compte du rôle voulu, dans un
 * espace fictif (« Ville exemple ») dont tout le contenu est écrit ici.
 *
 * `simulerAdministration(page, { role })` remplace, pour cette page :
 * - `modules/auth.js` : une session et un profil (admin, invited, ou global
 *   pour un super administrateur) ;
 * - `modules/supabaseservice.js` : la couche de données, en mémoire, qui note
 *   chaque écriture dans `window.__journal` (lu par `journal(page)`) ;
 * - le stockage public (`faux.supabase.co`) : tracés et articles des projets.
 *
 * Les pannes se provoquent par l'adresse ou par un drapeau posé sur `window`
 * avant l'appel (`__stRefus`, `__modPanne`...), comme décrit à chaque méthode.
 */

import { readFileSync } from 'node:fs';

const STOCKAGE = 'https://faux.supabase.co/storage/v1/object/public';
const jours = (n) => new Date(Date.now() - n * 86400000).toISOString();
const date = (n) => jours(n).slice(0, 10);

// Les espaces de la plateforme. Besançon vient avant la Métropole de Lyon dans
// la liste : c'est ce qui cachait un lien de carte resté sur le premier espace.
export const ESPACES = [
  { value: 'ville-exemple', label: 'Ville exemple' },
  { value: 'agglo-exemple', label: 'Agglomération exemple' },
  { value: 'besancon', label: 'Besançon' },
  { value: 'grenoble-alpes', label: 'Grenoble-Alpes Métropole' },
  { value: 'metropole-lyon', label: 'Métropole de Lyon' },
  { value: 'noyal', label: 'Noyal-Châtillon-sur-Seiche' },
  { value: 'saint-etienne', label: 'Saint-Étienne Métropole' },
];

export const COMPTE = { id: 'moi', email: 'agent@ville-exemple.fr' };

const COMPTES = [
  { id: 'u1', email: 'camille.durand@ville-exemple.fr', role: 'admin', ville: ['ville-exemple'], created_at: '2026-03-14T09:00:00Z', last_sign_in_at: '2026-12-01T08:00:00Z' },
  { id: 'u2', email: 'julien.martin@ville-exemple.fr', role: 'admin', ville: ['ville-exemple'], created_at: '2026-05-02T09:00:00Z', last_sign_in_at: '2026-11-28T08:00:00Z' },
  { id: 'u3', email: 'service.voirie@ville-exemple.fr', role: 'invited', ville: ['ville-exemple'], created_at: '2026-09-21T09:00:00Z', last_sign_in_at: '2026-11-30T08:00:00Z' },
  { id: 'u4', email: 'agent.urbanisme@ville-exemple.fr', role: 'invited', ville: ['ville-exemple'], created_at: '2026-11-17T09:00:00Z', last_sign_in_at: null },
  { id: 'u5', email: 'communication@agglo-exemple.fr', role: 'invited', ville: ['ville-exemple', 'agglo-exemple'], created_at: '2026-10-08T09:00:00Z', last_sign_in_at: '2026-11-25T08:00:00Z' },
];

const CATEGORIES = [
  { category: 'urbanisme', icon_class: 'fa-solid fa-city', display_order: 10, category_styles: { color: '#C4002A', weight: 3, opacity: 0.8 }, layers_to_display: null },
  { category: 'mobilité', icon_class: 'fa-solid fa-bus', display_order: 20, category_styles: { color: '#1B5FA8', weight: 4, opacity: 0.9, dashArray: '8,4' }, layers_to_display: ['transports'] },
  { category: 'vélo', icon_class: 'fa-solid fa-bicycle', display_order: 30, category_styles: { color: '#0B7A4A', weight: 5, opacity: 0.9 }, layers_to_display: ['pistes cyclables'] },
  { category: 'patrimoine', icon_class: 'fa-solid fa-landmark', display_order: 40, category_styles: { color: '#B45309', weight: 3, opacity: 0.8 }, layers_to_display: null },
].map((c) => ({ ...c, ville: 'ville-exemple' }));

const COUCHES = [
  { name: 'transports', url: '', is_default: true, icon: 'fa-solid fa-train-tram' },
  { name: 'pistes cyclables', url: '', is_default: false, icon: 'fa-solid fa-person-biking' },
  { name: 'arrêts de bus', url: '', is_default: false, icon: 'fa-solid fa-bus' },
];

const PROJETS = [
  { id: 101, project_name: 'Réaménagement de la place de la Mairie', category: 'urbanisme', description: 'La place devient piétonne en semaine.', approved: false, created_at: jours(0.1), created_by: 'u4', official_url: 'https://ville-exemple.fr/place-mairie', article: true },
  { id: 102, project_name: 'Piste cyclable de la route de Lyon', category: 'vélo', description: 'Une piste bidirectionnelle relie le centre au collège.', approved: false, created_at: jours(1.2), created_by: 'moi', official_url: null },
  { id: 103, project_name: 'Sentier des coteaux', category: 'patrimoine', description: 'Un sentier balisé relie les trois hameaux.', approved: true, created_at: jours(9), created_by: 'u1', official_url: null },
  { id: 104, project_name: 'Nouvelle ligne de bus vers la gare', category: 'mobilité', description: 'Un bus toutes les vingt minutes.', approved: true, created_at: jours(40), created_by: 'u3', official_url: null },
];
// Assez de projets publiés pour qu'il y ait une deuxième page (vingt par page)
for (let i = 0; i < 20; i++) PROJETS.push({ id: 200 + i, project_name: `Abri vélo sécurisé n° ${i + 1}`, category: 'vélo', description: 'Un abri fermé de dix places.', approved: true, created_at: jours(70 + i * 5), created_by: 'u3', official_url: null });
// Le tracé de chaque projet, dispersé autour du centre de l'espace : une zone,
// des lignes, des points, pour que la carte de la liste montre chaque forme
const C = [4.835, 45.764];
const decale = (dx, dy) => [+(C[0] + dx).toFixed(5), +(C[1] + dy).toFixed(5)];
const TRACES = {
  101: { type: 'Polygon', coordinates: [[decale(-0.004, -0.002), decale(0.002, -0.003), decale(0.003, 0.002), decale(-0.003, 0.003), decale(-0.004, -0.002)]] },
  102: { type: 'LineString', coordinates: [decale(-0.03, -0.012), decale(-0.018, -0.006), decale(-0.008, -0.004), decale(0.001, 0.0)] },
  103: { type: 'LineString', coordinates: [decale(0.012, 0.018), decale(0.02, 0.024), decale(0.03, 0.022), decale(0.036, 0.03)] },
  104: { type: 'LineString', coordinates: [decale(0.003, 0.002), decale(0.012, -0.004), decale(0.022, -0.012), decale(0.03, -0.02)] },
};
export const traceProjet = (id) => TRACES[id] || { type: 'Point', coordinates: decale(Math.cos(id) * 0.025, Math.sin(id * 1.7) * 0.018) };
// Quelques couvertures, servies depuis tests/fixtures/couvertures (chemin lu depuis la racine du dépôt)
const COUVERTURES = { 101: 'mairie', 103: 'coteaux', 104: 'bourg' };
for (const p of PROJETS) {
  Object.assign(p, {
    ville: 'ville-exemple', cover_url: COUVERTURES[p.id] ? `${STOCKAGE}/uploads/img/${COUVERTURES[p.id]}.jpg` : null, tags: null, meta: null,
    slug: p.project_name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    category_slug: p.category.normalize('NFD').replace(/[̀-ͯ]/g, ''),
    geojson_url: `${STOCKAGE}/uploads/geojson/projects/${p.id}.geojson`,
    markdown_url: p.article ? `${STOCKAGE}/uploads/md/projects/${p.id}.md` : null,
  });
  delete p.article;
}

const SIG_STATUTS = [
  ['nouveau', 'Reçu', '#2563EB', false], ['pris_en_compte', 'Pris en compte', '#2563EB', true],
  ['en_cours', 'En cours de traitement', '#F59E0B', true], ['resolu', 'Résolu', '#10B981', true],
  ['rejete', 'Non retenu', '#6B7280', true],
].map(([statut_key, label, color, notify], i) => ({ id: 's' + i, ville: 'ville-exemple', statut_key, label, color, sort_order: i + 1, notify }));
const SIG_CATEGORIES = [
  ['chantier', 'Problème sur un chantier', 'fa-solid fa-person-digging', '#F59E0B', 'Bruit, horaires, clôture abîmée'],
  ['cheminement', 'Cheminement coupé ou dangereux', 'fa-solid fa-person-walking', '#EF4444', null],
  ['autre', 'Autre', 'fa-solid fa-circle-question', '#6B7280', null],
].map(([category_key, label, icon_class, color, help_text], i) => ({ id: 'c' + i, ville: 'ville-exemple', category_key, label, icon_class, color, help_text, sort_order: i + 1, enabled: true }));
const SIGNALEMENTS = [
  ['cheminement', 'nouveau', 'Le trottoir de la rue Haute est fermé par des barrières du chantier depuis lundi.', '12 rue Haute'],
  ['chantier', 'nouveau', 'Les engins démarrent à 6 h 30, avant l\'heure autorisée.', 'Place de la Mairie'],
  ['autre', 'en_cours', 'Plaque d\'égout descellée au milieu du passage piéton.', 'Carrefour rue du Commerce'],
  ['autre', 'resolu', 'Lampadaire éteint devant l\'école depuis la tempête.', 'Rue des Écoles'],
].map(([category_key, statut_key, description, adresse], i) => ({
  id: 'p' + i, ville: 'ville-exemple', reference: 'SIG-' + (2611 - i * 7), category_key, statut_key, description, adresse,
  photo_path: null, photo_url: null, lat: 45.764 + i / 600, lng: 4.835 + i / 500,
  published: statut_key === 'resolu', created_at: jours(0.05 + i * 1.7), closed_at: statut_key === 'resolu' ? jours(i * 0.4) : null, anonymized_at: null,
}));

const CHANTIERS = [
  ['Réfection de la chaussée, rue de la République', 'Voirie', 'en_cours', 'Rue de la République', 12, 40, true],
  ['Remplacement des conduites d\'eau potable', 'Réseaux', 'en_cours', 'Quai Saint-Antoine', 25, 20, true],
  ['Création d\'une piste cyclable', 'Voirie', 'prevu', 'Avenue Jean-Jaurès', -40, 120, false],
  ['Rénovation de la place des Terreaux', 'Espaces publics', 'termine', 'Place des Terreaux', 200, -30, true],
].map(([name, nature, etat, localisation, debut, fin, approved], i) => ({
  id: `0000000${i}-aaaa-4bbb-8ccc-${String(i).padStart(12, '0')}`, ville: 'ville-exemple', name, nature, etat, localisation, description: null,
  date_debut: date(debut), date_fin: date(-fin), approved, icon: 'fa-solid fa-helmet-safety', created_at: jours(i * 3 + 1), last_update: jours(i),
  geojson_url: `${STOCKAGE}/travaux-geojson/ville-exemple/c${i}.geojson`,
}));

// Les tracés des chantiers saisis (c0 à c3), servis par le stockage simulé
const TRACES_CHANTIERS = [
  { type: 'LineString', coordinates: [[4.8357, 45.7605], [4.8362, 45.7638], [4.8352, 45.7672]] },
  { type: 'LineString', coordinates: [[4.8286, 45.7612], [4.8298, 45.7655], [4.8305, 45.7698]] },
  { type: 'LineString', coordinates: [[4.8452, 45.7528], [4.8471, 45.7575], [4.8494, 45.7618]] },
  { type: 'Polygon', coordinates: [[[4.8327, 45.7666], [4.8346, 45.7666], [4.8346, 45.7680], [4.8327, 45.7680], [4.8327, 45.7666]]] },
];

const BOUTONS = [
  ['filters', 'Filtres de carte', 'fa-map'], ['basemap', 'Fond de carte', 'fa-globe'], ['theme', 'Thème clair/sombre', 'fa-moon'],
  ['search', 'Recherche', 'fa-search'], ['location', 'Ma position', 'fa-location-arrow'], ['city', 'Sélecteur d\'espace', 'fa-city'],
  ['info', 'Informations', 'fa-circle-info'], ['login', 'Connexion', 'fa-right-to-bracket'],
].map(([key, label, icon], i) => ({ key, label, icon, description: label, sort_order: i + 1 }));

const FONDS = [
  { name: 'ofm-bright', label: 'Couleur', theme: 'light', is_default: true },
  { name: 'ofm-dark', label: 'Sombre', theme: 'dark', is_default: false },
].map((b) => ({ ...b, kind: 'raster', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png' }));

const MARQUE_EXEMPLE = {
  logo_url: '/img/logos/classic_color-1.png', dark_logo_url: '/img/logos/square_white-4.png', favicon_url: '/img/logos/favicon.png',
  enabled_toggles: ['filters', 'basemap', 'theme', 'search', 'location', 'city', 'info', 'contribute'], enabled_cities: ['ville-exemple', 'agglo-exemple'],
};

/* Le flux open data des chantiers (data.exemple.fr, data.ville-exemple.fr), à la
 * manière de celui de la Métropole de Lyon : trois chantiers en cours (dont un
 * sans dates et un sans nom, nommé par sa nature), un à venir, un terminé. */
const point = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });
const FLUX = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', id: 'flux.1', geometry: point(4.836, 45.761), properties: { nature_travaux: 'Renouvellement du réseau d\'eau potable', nature_chantier: 'Réseau d\'eau potable', adresse: '12 rue Garibaldi', commune: 'Ville-Exemple', date_debut: date(30), date_fin: date(-30), etat: 'Ouvert' } },
    { type: 'Feature', id: 'flux.2', geometry: point(4.842, 45.758), properties: { nature_chantier: 'Branchement réseau électrique', adresse: '3 cours Gambetta', commune: 'Ville-Exemple', date_debut: date(5), date_fin: date(-10), etat: 'Ouvert' } },
    { type: 'Feature', id: 'flux.3', geometry: point(4.83, 45.765), properties: { nature_travaux: 'Pose de mobilier urbain', commune: 'Ville-Exemple', etat: 'Validé' } },
    { type: 'Feature', id: 'flux.4', geometry: point(4.845, 45.77), properties: { nature_travaux: 'Création de trottoir', nature_chantier: 'Création et entretien de trottoir', adresse: '40 avenue Berthelot', commune: 'Ville-Exemple', date_debut: date(-20), date_fin: date(-60), etat: 'Validé' } },
    { type: 'Feature', id: 'flux.5', geometry: point(4.825, 45.755), properties: { nature_travaux: 'Reprise de la chaussée', nature_chantier: 'Entretien des chaussées', adresse: 'Quai Perrache', commune: 'Ville-Exemple', date_debut: date(90), date_fin: date(10), etat: 'Ouvert' } },
  ],
};

/* Diagnostic terrain : les données que la collectivité a ajoutées (diagnostic_layers),
 * une conversation déjà posée par une collègue, et un dossier de zone de l'ancien outil. */
const DG_COUCHES = [
  { id: '0d1a2b3c-0000-4000-8000-000000000001', label: 'Comptages vélo 2025', group_label: null, source_type: 'storage', source_ref: 'storage:diagnostic/ville-exemple/comptages.geojson.gz',
    popup: { kind: 'reference', title_field: 'nom', fields: ['nom', 'passages'], metrics: [{ field: 'passages', agg: 'sum' }] }, ai_context: 'Comptages manuels des passages de vélos, relevés en 2025.', enabled: true, created_at: jours(40), updated_at: jours(40) },
  { id: '0d1a2b3c-0000-4000-8000-000000000002', label: 'Remontées des agents', group_label: null, source_type: 'storage', source_ref: 'storage:diagnostic/ville-exemple/remontees.geojson.gz',
    popup: { kind: 'temoignages', title_field: 'objet', fields: ['objet', 'description'], metrics: [] }, ai_context: 'Remarques des agents de terrain.', enabled: false, created_at: jours(12), updated_at: jours(3) },
];
export const DG_CONVERSATION = '7c1b2a3d-4e5f-4a6b-8c7d-0e1f2a3b4c5d';
const DG_QUESTIONS = [
  { id: '7c1b2a3d-0000-4a6b-8c7d-000000000001', conversation_id: DG_CONVERSATION, tour: 1, question: 'Combien d\'accidents impliquant un vélo près de la gare depuis 2020 ?', status: 'complete', zone: 'Abords de la gare', created_at: jours(2), finished_at: jours(2), user_id: 'u1', ville: 'ville-exemple' },
];
export const DG_DOSSIER = JSON.parse(readFileSync('tests/fixtures/diagnostic-dossier-ancien.json', 'utf8'));

const DONNEES = { ESPACES, COMPTES, CATEGORIES, PROJETS, SIG_STATUTS, SIG_CATEGORIES, SIGNALEMENTS, CHANTIERS, BOUTONS, FONDS, MARQUE_EXEMPLE, STOCKAGE, DG_COUCHES, DG_QUESTIONS, DG_DOSSIER };

/* ---------------------------------------------------------------------------
 * Ce qui suit tourne dans la page : les deux fonctions sont recopiées telles
 * quelles dans les scripts servis, elles ne voient rien d'autre que leurs
 * paramètres.
 * ------------------------------------------------------------------------- */

function compteSimule({ role, compte, couches }) {
  const session = { access_token: 'jeton-factice', user: compte };
  const profil = { role: role === 'global' ? 'admin' : role, ville: role === 'global' ? ['global', 'ville-exemple'] : ['ville-exemple'] };
  const requete = { select: () => requete, eq: () => requete, single: async () => ({ data: profil, error: null }) };
  const requeteCouches = { select: () => requeteCouches, eq: () => requeteCouches, order: async () => ({ data: couches, error: null }) };
  // Les questions du Diagnostic terrain (window.__dgQuestions, tenues par la base simulée et le relais simulé)
  const requeteQuestions = () => {
    const filtres = [], tri = { col: 'created_at', asc: false }
    let max = Infinity
    // Lue au tour suivant, une fois la requête entièrement chaînée (comme la vraie, qui part quand on l'attend)
    const lire = () => Promise.resolve().then(() => {
      const l = (window.__dgQuestions || []).filter((x) => filtres.every(([c, v]) => x[c] === v))
        .sort((a, b) => (a[tri.col] > b[tri.col] ? 1 : -1) * (tri.asc ? 1 : -1)).slice(0, max)
      return { data: JSON.parse(JSON.stringify(l)), error: null }
    })
    const q = {
      select: () => q,
      eq: (col, v) => { filtres.push([col, v]); return q },
      order: (col, o = {}) => { tri.col = col; tri.asc = o.ascending !== false; return Object.assign(lire(), { limit: (n) => { max = n; return lire() } }) },
    }
    return q
  };
  window.AuthModule = {
    getSession: async () => ({ data: { session } }),
    getClient: () => ({ from: (t) => (t === 'layers' ? requeteCouches : t === 'diagnostic_questions' ? requeteQuestions() : requete), auth: { signOut: async () => {}, getUser: async () => ({ data: { user: compte } }) } }),
    onAuthStateChange() {},
  };
}

function baseSimulee(D, roleCompte) {
  const attente = (ms) => new Promise((r) => setTimeout(r, ms));
  const copie = (x) => JSON.parse(JSON.stringify(x));
  const adresse = new URLSearchParams(location.search);
  const role = roleCompte === 'global' ? 'admin' : roleCompte;
  const journal = (window.__journal = []);
  const note = (...ligne) => journal.push(ligne);
  window.__geo = window.__geo || {};

  let comptes = copie(D.COMPTES);
  let projets = copie(D.PROJETS);
  let categories = copie(D.CATEGORIES);
  // Un jeu de signalements plus fourni se pose avant le chargement (`window.__sigJeu`), pour regarder la page avec un vrai volume
  const jeu = window.__sigJeu || {};
  let signalements = copie(jeu.signalements || D.SIGNALEMENTS);
  let sigCategories = copie(jeu.categories || D.SIG_CATEGORIES);
  let sigStatuts = copie(jeu.statuts || D.SIG_STATUTS);
  let sigReglages = { ville: 'ville-exemple', intro_text: null, success_text: null, notify_email: 'participation@ville-exemple.fr', alerte_jours: 7, paused: false, pause_message: null, quota_email_jour: 5, quota_ip_jour: 20, retention_mois: 12 };
  let chantiers = copie(D.CHANTIERS);
  let suivant = 500;
  // Diagnostic terrain : lus aussi par le relais simulé (diagnostic-simule.js), d'où leur place sur window
  window.__dgCouches = copie(D.DG_COUCHES);
  window.__dgQuestions = copie(D.DG_QUESTIONS);

  const marques = Object.fromEntries(D.ESPACES.map((e) => [e.value, {
    ville: e.value, brand_name: e.label, primary_color: '#1B5FA8', center_lat: 45.764, center_lng: 4.835, zoom: 14,
    logo_url: '', dark_logo_url: null, favicon_url: null, default_basemap: null, enabled_toggles: ['filters', 'basemap', 'theme', 'search', 'location', 'info'], enabled_cities: null,
  }]));
  Object.assign(marques['ville-exemple'], copie(D.MARQUE_EXEMPLE));
  const indexables = { noyal: false, 'saint-etienne': false };
  // Référencement : ?idx=panne|vide|journal-panne|sans-journal, __idxRefus et __idxGarde (écriture)
  const journalIdx = adresse.get('idx') === 'sans-journal' ? [] : [
    { id: 2, ville: 'noyal', indexable: false, changed_at: '2026-11-20T10:12:00Z', changed_by_email: 'agent@ville-exemple.fr' },
    { id: 1, ville: 'besancon', indexable: true, changed_at: '2026-09-14T09:50:00Z', changed_by_email: null },
  ];

  // Le module Travaux, selon l'adresse : ?tw=absent|eteint|flux|flux-panne (un flux qui ne répond pas)
  const scenarioTravaux = adresse.get('tw');
  const enFlux = scenarioTravaux?.startsWith('flux');
  let modules = [
    { ville: 'ville-exemple', module_key: 'carte', label: 'Carte', icon_class: 'fa-solid fa-map', sort_order: 0, enabled: true, config: {} },
    { ville: 'ville-exemple', module_key: 'participer', label: 'Signaler', icon_class: 'fa-solid fa-bullhorn', sort_order: 2, enabled: false, config: { photos: true } },
  ];
  if (scenarioTravaux !== 'absent') {
    modules.push({ ville: 'ville-exemple', module_key: 'travaux', label: 'Chantiers', icon_class: 'fa-solid fa-helmet-safety', sort_order: 1, enabled: scenarioTravaux !== 'eteint',
      config: { source_type: enFlux ? 'url' : 'city_travaux', url: enFlux ? `https://data.exemple.fr/${scenarioTravaux === 'flux-panne' ? 'panne' : 'chantiers'}.geojson` : null, color: '#E8590C', layers_to_display: ['travaux'] } });
  }
  const moduleTravaux = () => modules.find((m) => m.module_key === 'travaux') || null;
  chantiers.forEach((c, i) => {
    const x = 4.82 + i * 0.008, y = 45.757;
    window.__geo[c.geojson_url] = JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[x, y], [x + 0.004, y + 0.002]] } }] });
  });

  window.supabaseService = {
    getActiveCity: () => 'ville-exemple',
    getAvailableCities: async () => Object.values(marques).map((m) => ({ value: m.ville, label: m.brand_name || m.ville })),

    // Villes (super administrateur) : ?villes=vide|panne, __vDoublon, __vRefusCreation, __vRefusSuppression
    getAllCitiesForManagement: async () => {
      await attente(150);
      if (adresse.get('villes') === 'panne') throw new Error('permission denied for table city_branding');
      if (adresse.get('villes') === 'vide') return [];
      return Object.values(marques).map((m) => ({ ...m, admin_count: m.ville === 'ville-exemple' ? 2 : 0 }));
    },
    createCity: async (d) => {
      note('ville-create', d); await attente(150);
      if (window.__vRefusCreation) throw new Error('new row violates row-level security policy for table "city_branding"');
      if (marques[d.ville] || window.__vDoublon) throw Object.assign(new Error('duplicate key value violates unique constraint "city_branding_pkey"'), { code: '23505' });
      marques[d.ville] = { dark_logo_url: null, favicon_url: null, default_basemap: null, enabled_toggles: ['filters', 'basemap', 'theme', 'search', 'location', 'info'], enabled_cities: null, ...d };
      return { ...marques[d.ville] };
    },
    deleteCity: async (v) => {
      note('ville-delete', v); await attente(150);
      if (window.__vRefusSuppression) throw new Error('new row violates row-level security policy');
      delete marques[v];
    },

    getCityIndexingOverview: async () => {
      await attente(150);
      if (adresse.get('idx') === 'panne') throw new Error('permission denied for view city_indexing_overview');
      if (adresse.get('idx') === 'vide') return [];
      return Object.values(marques).map((m) => {
        const dernier = journalIdx.find((x) => x.ville === m.ville);
        return { ville: m.ville, brand_name: m.brand_name, indexable: indexables[m.ville] !== false, fiches_publiques: m.ville === 'noyal' ? 0 : 12,
          last_changed_at: dernier?.changed_at || null, last_changed_by_email: dernier?.changed_by_email || null };
      });
    },
    getCityIndexingLog: async (n) => {
      await attente(100);
      if (adresse.get('idx') === 'journal-panne') throw new Error('permission denied for table city_indexing_log');
      return journalIdx.slice(0, n).map((x) => ({ ...x }));
    },
    setCityIndexable: async (v, oui) => {
      note('idx-set', v, oui); await attente(150);
      if (window.__idxRefus) throw Object.assign(new Error('JSON object requested, multiple (or no) rows returned'), { code: 'PGRST116' });
      if (window.__idxGarde) throw new Error('Seul un super administrateur peut changer le référencement d\'un espace.');
      indexables[v] = !!oui;
      journalIdx.unshift({ id: journalIdx.length + 100, ville: v, indexable: !!oui, changed_at: new Date().toISOString(), changed_by_email: 'agent@ville-exemple.fr' });
      return { ville: v, brand_name: marques[v]?.brand_name, indexable: !!oui, fiches_publiques: 12, last_changed_at: journalIdx[0].changed_at, last_changed_by_email: 'agent@ville-exemple.fr' };
    },

    // Structure : __stEnPanne (lecture), __stRefus (écriture), __stSansBoutons
    getCityBranding: async (v) => { await attente(60); if (window.__stEnPanne || !marques[v]) return null; return { ...marques[v] }; },
    updateCity: async (v, d) => { note('st-update', v, d); await attente(150); if (window.__stRefus) throw new Error('new row violates row-level security policy'); marques[v] = { ...marques[v], ...d }; return { ...marques[v] }; },
    uploadBrandingAsset: async (f, v, type) => { note('st-upload', type, f.name); await attente(100); return URL.createObjectURL(f); },
    fetchUIToggles: async () => { await attente(50); return window.__stSansBoutons ? [] : copie(D.BOUTONS); },
    fetchBasemaps: async () => copie(D.FONDS),

    // Utilisateurs
    getVisibleUsers: async () => { await attente(200); return copie(comptes); },
    updateUserRole: async (id, r) => { note('role', id, r); comptes = comptes.map((c) => (c.id === id ? { ...c, role: r } : c)); },
    inviteUser: async (email, villes, r) => {
      note('invite', email, villes, r);
      comptes.push({ id: 'n' + comptes.length, email, role: r, ville: villes, created_at: new Date().toISOString(), last_sign_in_at: null });
      return { email, statut: 'invite', role: r };
    },

    // Carte : projets, catégories, dossiers de concertation
    listContributions: async ({ search = '', category, page = 1, pageSize = 10, mineOnly, sortBy = 'created_at', sortDir = 'desc', approved, createdAfter }) => {
      await attente(150);
      const q = search.toLowerCase();
      const l = projets.filter((p) => (!category || p.category === category)
        && (!q || (p.project_name + ' ' + (p.description || '')).toLowerCase().includes(q))
        && (typeof approved !== 'boolean' || p.approved === approved)
        && (!createdAfter || p.created_at >= createdAfter)
        && (mineOnly ? p.created_by === 'moi' : (role === 'admin' || p.created_by === 'moi' || p.approved)));
      l.sort((a, b) => (sortBy === 'project_name' ? a.project_name.localeCompare(b.project_name) : a.created_at.localeCompare(b.created_at)) * (sortDir === 'asc' ? 1 : -1));
      return { items: copie(l.slice((page - 1) * pageSize, page * pageSize)), count: l.length };
    },
    getContributionById: async (id) => { await attente(80); const p = projets.find((x) => x.id === Number(id)); return p ? { ...p } : null; },
    setContributionApproved: async (id, ok) => {
      note('approve', id, ok);
      if (role !== 'admin') return { error: { message: 'Droits insuffisants' } };
      projets = projets.map((p) => (p.id === id ? { ...p, approved: ok } : p));
      return { data: { id, approved: ok } };
    },
    deleteContribution: async (id) => { note('delete', id); await attente(100); projets = projets.filter((p) => p.id !== id); return { success: true }; },
    updateContribution: async (id, patch) => { note('update', id, patch); projets = projets.map((p) => (p.id === id ? { ...p, ...patch } : p)); return { data: projets.find((p) => p.id === id) }; },
    createContributionRow: async (name, category, ville, meta, description, url) => {
      const id = suivant++;
      note('create', id, name, category);
      projets.unshift({ id, project_name: name, category, ville, description, official_url: url, approved: false, created_at: new Date().toISOString(), created_by: 'moi', cover_url: null, geojson_url: null, markdown_url: null, slug: 'nouveau', category_slug: category });
      return id;
    },
    uploadGeoJSONToStorage: async (file, cat, name, id) => {
      const texte = await file.text();
      note('geojson', id, JSON.parse(texte).features.length);
      const u = `${D.STOCKAGE}/uploads/geojson/projects/${id}-n.geojson`;
      window.__geo[u] = texte;
      projets = projets.map((p) => (p.id === id ? { ...p, geojson_url: u } : p));
      return u;
    },
    uploadCoverToStorage: async (file, cat, name, id) => { note('cover', id, file.name); return URL.createObjectURL(file); },
    uploadMarkdownToStorage: async (blob, cat, name, id) => { note('markdown', id, (await blob.text()).length); return `${D.STOCKAGE}/uploads/md/projects/${id}-n.md`; },
    uploadConsultationPdfToStorage: async (file) => { note('pdf', file.name); return `${D.STOCKAGE}/uploads/pdfs/${encodeURIComponent(file.name)}`; },
    uploadArticleImageToStorage: async (file) => { note('image', file.name); return URL.createObjectURL(file); },
    getConsultationDossiersByProject: async () => [],
    insertConsultationDossiers: async (name, cat, docs) => { note('dossiers', docs.length); return { error: null }; },
    renameConsultationDossiers: async (rowId, name) => { note('dossiers-renommes', rowId, name); return { error: null }; },
    deleteConsultationDossier: async (id) => { note('dossier-supprime', id); return true; },
    getCategoryIconsByCity: async () => { await attente(80); return copie(categories).sort((a, b) => a.display_order - b.display_order); },
    createCategoryIcon: async (d) => { note('cat-create', d.category); categories.push({ ...d, category: d.category.toLowerCase() }); return { success: true }; },
    updateCategoryIcon: async (ville, nom, maj) => {
      note('cat-update', nom, maj);
      const neuf = (maj.category || nom).toLowerCase();
      categories = categories.map((c) => (c.category === nom ? { ...c, ...maj, category: neuf } : c));
      return { success: true };
    },
    deleteCategoryIcon: async (ville, nom) => { note('cat-delete', nom); categories = categories.filter((c) => c.category !== nom); return { success: true }; },

    // Signalement
    fetchParticiperSignalements: async (ville, { statutKeys, categoryKeys, page = 1, pageSize = 20, search = '' }) => {
      await attente(150);
      const q = search.toLowerCase();
      const l = signalements.filter((s) => (!statutKeys || statutKeys.includes(s.statut_key)) && (!categoryKeys?.length || categoryKeys.includes(s.category_key))
        && (!q || [s.reference, s.description, s.adresse].join(' ').toLowerCase().includes(q)))
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
      return { rows: copie(l.slice((page - 1) * pageSize, page * pageSize)), total: l.length };
    },
    // ?sig=panne : l'aperçu de la carte ne se lit pas
    fetchParticiperApercu: async () => {
      await attente(120);
      if (adresse.get('sig') === 'panne') throw new Error('Lecture impossible');
      const colonnes = ['id', 'reference', 'category_key', 'statut_key', 'lat', 'lng', 'adresse', 'published', 'created_at', 'closed_at'];
      return signalements.map((s) => Object.fromEntries(colonnes.map((c) => [c, s[c]]))).sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    fetchParticiperSignalement: async (ville, id) => { await attente(60); return copie(signalements.find((s) => s.id === id) || null); },
    fetchParticiperEvents: async (id) => {
      await attente(80);
      const s = signalements.find((x) => x.id === id);
      return s ? [{ type: 'creation', created_at: s.created_at }] : [];
    },
    fetchParticiperCategories: async () => { await attente(80); return copie(sigCategories).sort((a, b) => a.sort_order - b.sort_order); },
    upsertParticiperCategory: async (ville, cat) => {
      note('sig-categorie', cat);
      if (cat.id) { sigCategories = sigCategories.map((c) => (c.id === cat.id ? { ...c, ...cat } : c)); return { data: cat, error: null }; }
      if (sigCategories.some((c) => c.category_key === cat.category_key)) return { data: null, error: { message: 'duplicate key value violates unique constraint' } };
      const n = { ...cat, id: 'c' + suivant++, ville };
      sigCategories.push(n);
      return { data: n, error: null };
    },
    deleteParticiperCategory: async (ville, id) => { note('sig-categorie-supprimee', id); sigCategories = sigCategories.filter((c) => c.id !== id); return { success: true, error: null }; },
    fetchParticiperStatuts: async () => { await attente(80); return copie(sigStatuts).sort((a, b) => a.sort_order - b.sort_order); },
    updateParticiperStatut: async (ville, id, patch) => { note('sig-statut', id, patch); sigStatuts = sigStatuts.map((s) => (s.id === id ? { ...s, ...patch } : s)); return { data: sigStatuts.find((s) => s.id === id), error: null }; },
    fetchParticiperSettings: async () => { await attente(100); return { ...sigReglages }; },
    upsertParticiperSettings: async (ville, patch) => { note('sig-reglages', patch); sigReglages = { ...sigReglages, ...patch }; return { data: { ...sigReglages }, error: null }; },
    participerSeedVille: async () => { note('sig-amorce'); return { success: true, error: null }; },
    participerAction: async ({ action, id, statut_key, message_public }) => {
      note('sig-action', action, id, statut_key, message_public); await attente(150);
      if (action === 'delete') { signalements = signalements.filter((s) => s.id !== id); return { ok: true }; }
      const s = signalements.find((x) => x.id === id);
      if (action === 'set_statut') { s.statut_key = statut_key; return { signalement: { ...s }, notifie: !!sigStatuts.find((x) => x.statut_key === statut_key)?.notify }; }
      if (action === 'publish' || action === 'unpublish') { s.published = action === 'publish'; return { signalement: { ...s } }; }
      return {};
    },

    // Travaux
    fetchCityTravaux: async () => { await attente(150); return copie(chantiers).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    getCityTravauxById: async (id) => { await attente(80); const c = chantiers.find((x) => x.id === id); return c ? { ...c } : null; },
    createCityTravaux: async (d) => { note('tw-create', d); const c = { ...d, id: 'ffffffff-aaaa-4bbb-8ccc-' + String(suivant++).padStart(12, '0'), created_at: new Date().toISOString() }; chantiers.unshift(c); return c; },
    updateCityTravaux: async (id, d) => { note('tw-update', id, d); await attente(100); chantiers = chantiers.map((c) => (c.id === id ? { ...c, ...d } : c)); return { ...chantiers.find((c) => c.id === id) }; },
    deleteCityTravaux: async (id) => { note('tw-delete', id); await attente(100); chantiers = chantiers.filter((c) => c.id !== id); },
    uploadTravauxGeoJSON: async (ville, geojson) => {
      note('tw-geojson', geojson.features.length);
      const u = `${D.STOCKAGE}/travaux-geojson/${ville}/n${suivant++}.geojson`;
      window.__geo[u] = JSON.stringify(geojson);
      return u;
    },
    getTravauxConfig: async () => {
      await attente(100);
      const m = moduleTravaux();
      if (!m) return null;
      const cfg = m.config || {};
      return { ville: m.ville, label: m.label, enabled: m.enabled, icon_class: m.icon_class, display_order: m.sort_order, source_type: cfg.source_type || 'city_travaux', url: cfg.url || null, color: cfg.color || '#FF6B35', layers_to_display: cfg.layers_to_display || ['travaux'] };
    },
    updateTravauxConfig(ville, config) {
      note('tw-config', config);
      return this.upsertCityModule(ville, 'travaux', { label: config.label || 'Travaux', icon_class: config.icon_class || 'fa-solid fa-helmet-safety', sort_order: config.display_order ?? 5, enabled: config.enabled !== undefined ? config.enabled : true,
        config: { source_type: config.source_type || 'city_travaux', url: config.url || null, color: config.color || '#FF6B35', layers_to_display: config.layers_to_display || ['travaux'] } });
    },

    // Diagnostic terrain : __dgRefus (écriture des couches refusée)
    insertDiagnosticLayer: async (ville, couche) => {
      note('dg-ajout', couche.label, couche.popup?.kind); await attente(80);
      if (window.__dgRefus) return { data: null, error: { message: 'new row violates row-level security policy for table "diagnostic_layers"' } };
      const l = { ...couche, id: `0d1a2b3c-0000-4000-8000-${String(suivant++).padStart(12, '0')}`, enabled: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      window.__dgCouches.push(l);
      return { data: copie(l), error: null };
    },
    updateDiagnosticLayer: async (ville, id, champs) => {
      note('dg-maj', id, champs); await attente(80);
      if (window.__dgRefus) return { error: { message: 'permission denied for table diagnostic_layers' } };
      window.__dgCouches = window.__dgCouches.map((l) => (l.id === id ? { ...l, ...champs, updated_at: new Date().toISOString() } : l));
      return { error: null };
    },
    deleteDiagnosticLayer: async (ville, id) => {
      note('dg-retrait', id); await attente(80);
      if (window.__dgRefus) return { success: false };
      window.__dgCouches = window.__dgCouches.filter((l) => l.id !== id);
      return { success: true };
    },
    uploadDiagnosticGeoJSON: async (ville, geojson) => { note('dg-depot', geojson.features.length); await attente(80); return `storage:diagnostic/${ville}/n${suivant++}.geojson.gz`; },
    fetchDiagnosticReports: async () => { await attente(60); const d = D.DG_DOSSIER; return [{ id: d.id, title: d.title, created_at: d.created_at, point_count: d.point_count, zone: d.zone }]; },
    fetchDiagnosticReport: async (ville, id) => { await attente(60); return id === D.DG_DOSSIER.id ? copie(D.DG_DOSSIER) : null; },
    downloadDiagnosticFigure: async () => { throw new Error('Image introuvable'); },

    // Modules : ?mod=vide, __modPanne (lecture), __modRefus (écriture), __modRefusSuppression
    listCityModules: async () => {
      await attente(100);
      if (window.__modPanne) throw new Error('permission denied for table city_modules');
      if (adresse.get('mod') === 'vide') return [];
      return copie(modules);
    },
    upsertCityModule: async (ville, cle, champs) => {
      note('module', cle, champs); await attente(80);
      if (window.__modRefus) return { data: null, error: { message: 'new row violates row-level security policy for table "city_modules"' } };
      const ligne = { ville, module_key: cle, ...champs };
      modules = [...modules.filter((m) => m.module_key !== cle), ligne];
      return { data: { ...ligne }, error: null };
    },
    deleteCityModule: async (ville, cle) => {
      note('module-delete', cle); await attente(80);
      if (window.__modRefusSuppression) return { success: false, error: { message: 'permission denied for table city_modules' } };
      modules = modules.filter((m) => m.module_key !== cle);
      return { success: true, error: null };
    },
  };
}

/** Pose la base simulée et le compte du rôle demandé (admin, invited, global) sur la page. */
export async function simulerAdministration(page, { role = 'admin' } = {}) {
  const script = (corps) => (route) => route.fulfill({ contentType: 'text/javascript', body: corps });
  await page.route('**/modules/auth.js', script(`(${compteSimule})(${JSON.stringify({ role, compte: COMPTE, couches: COUCHES })});`));
  await page.route('**/modules/supabaseservice.js', script(`(${baseSimulee})(${JSON.stringify(DONNEES)}, ${JSON.stringify(role)});`));
  // Le client Supabase ne sert pas : tout passe par les deux modules simulés
  await page.route(/supabase-js@[^/]+\/dist\/umd\/supabase\.min\.js/, script(''));
  // Le stockage public : tracés déposés pendant l'essai, puis ceux des projets
  await page.route(`${STOCKAGE}/**`, async (route) => {
    const url = route.request().url();
    const depose = await page.evaluate((u) => window.__geo?.[u] || null, url).catch(() => null);
    if (depose) return route.fulfill({ contentType: 'application/geo+json', body: depose });
    const projet = PROJETS.find((p) => p.geojson_url === url);
    if (projet) {
      return route.fulfill({ contentType: 'application/geo+json', body: JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: traceProjet(projet.id) }] }) });
    }
    const couverture = url.match(/\/uploads\/img\/(\w+)\.jpg$/);
    if (couverture) return route.fulfill({ contentType: 'image/jpeg', body: readFileSync(`tests/fixtures/couvertures/${couverture[1]}.jpg`) });
    const chantier = url.match(/\/travaux-geojson\/ville-exemple\/c(\d)\.geojson$/);
    if (chantier) return route.fulfill({ contentType: 'application/geo+json', body: JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: TRACES_CHANTIERS[chantier[1]] }] }) });
    if (url.includes('/md/')) return route.fulfill({ contentType: 'text/markdown', body: '## Le projet\n\nLe chantier se déroule en trois phases.\n' });
    return route.fulfill({ status: 404, body: '' });
  });
  // Les flux open data des chantiers ; une adresse qui contient « panne » ne répond pas
  await page.route(/^https:\/\/data\.(ville-)?exemple\.fr\//, (route) => (route.request().url().includes('panne')
    ? route.fulfill({ status: 503, body: '' })
    : route.fulfill({ contentType: 'application/geo+json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(FLUX) })));
}

/** Ouvre une page de l'administration et attend que son écran soit monté. */
export async function ouvrirAdministration(page, chemin = '/admin/', { role = 'admin' } = {}) {
  await simulerAdministration(page, { role });
  await page.goto(chemin);
  await page.waitForSelector('#adm-splash', { state: 'detached', timeout: 15000 });
}

/** Les écritures faites par la page depuis son ouverture, dans l'ordre. */
export const journal = (page) => page.evaluate(() => window.__journal);

/** Les messages affichés par le cadre (succès, erreur...), du plus ancien au plus récent. */
export const messages = (page) => page.locator('[data-sonner-toast]');
