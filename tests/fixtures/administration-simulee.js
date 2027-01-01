/**
 * L'administration sur une base simulée : aucun compte réel, aucun appel au
 * vrai projet Supabase. Les essais de l'administration (`unauth.administration.*`)
 * s'en servent pour parcourir chaque page avec un compte du rôle voulu, dans
 * un espace fictif (« Ville exemple ») dont tout le contenu est écrit ici.
 *
 * `simulerAdministration(page, { role })` pose, pour cette page :
 * - une session ouverte, gardée là où le client de l'administration la
 *   cherche (`grandsprojets-auth`), et un profil (admin, invited, ou global
 *   pour un super administrateur) ;
 * - une base simulée au niveau HTTP (`baseSimulee`) qui répond, dans la page,
 *   à toutes les requêtes que le vrai client supabase-js envoie au projet.
 *   Le code de données de l'administration (`admin-src/src/lib/donnees/`)
 *   tourne donc tel quel : ses filtres, ses tris, ses dépôts et ses erreurs
 *   passent par l'essai ;
 * - la fonction des signalements (`/api/participer/update`) ;
 * - le stockage public du projet : tracés et articles des projets.
 *
 * Chaque écriture reçue par la base est notée dans `window.__base.journal`
 * (lu par `journal`, `ecrits`). Les pannes se provoquent par l'adresse ou par
 * un drapeau posé sur `window` avant l'appel (`__stRefus`, `__modPanne`...),
 * listés dans PANNES et VIDES. `__ecartees` liste les tables dont une règle
 * d'accès écarte les lignes à supprimer : comme PostgREST, la suppression ne
 * retire rien et ne lève rien.
 */

import { readFileSync } from 'node:fs';
import { simulerMapbox } from './mapbox-simule.js';
import { SUPABASE_URL } from '../../netlify/lib/supabase-public.mjs';

export const STOCKAGE = `${SUPABASE_URL}/storage/v1/object/public`;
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

// Les fonds de la base : le plan Mapbox, réglé pour chaque thème (Mapbox simulé, mapbox-simule.js)
const FONDS = [
  { name: 'mapbox-couleur', label: 'Couleur', theme: 'light', is_default: true, config: { showPointOfInterestLabels: false, show3dObjects: false } },
  { name: 'mapbox-sombre', label: 'Crépuscule', theme: 'dark', is_default: false, config: { theme: 'default', lightPreset: 'dusk', showPointOfInterestLabels: false, show3dObjects: false } },
].map((b) => ({ ...b, kind: 'vector', style_url: 'mapbox://styles/mapbox/standard' }));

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

const DONNEES = { ESPACES, COMPTE, COMPTES, COUCHES, CATEGORIES, PROJETS, SIG_STATUTS, SIG_CATEGORIES, SIGNALEMENTS, CHANTIERS, BOUTONS, FONDS, MARQUE_EXEMPLE, STOCKAGE, DG_COUCHES, DG_QUESTIONS };

/* ---------------------------------------------------------------------------
 * Ce qui suit tourne dans la page : les deux fonctions sont recopiées telles
 * quelles dans un script posé avant ceux de la page, elles ne voient rien
 * d'autre que leurs paramètres.
 * ------------------------------------------------------------------------- */

/**
 * Le compte connecté, et une base Supabase simulée au niveau HTTP : le vrai
 * client supabase-js de l'administration lui envoie ses requêtes (PostgREST,
 * stockage, fonctions), elle les lit comme le ferait le serveur (filtres, tri,
 * pages, une ligne demandée, comptage) sur des tables en mémoire. Chaque
 * écriture est notée dans `window.__base.journal`. Les pannes se provoquent
 * par un drapeau posé sur `window` ou par l'adresse de la page (PANNES).
 */
function baseSimulee(D, roleCompte) {
  const copie = (x) => JSON.parse(JSON.stringify(x));
  const maintenant = () => new Date().toISOString();
  const adresse = new URLSearchParams(location.search);
  const role = roleCompte === 'global' ? 'admin' : roleCompte;
  const villesDuCompte = roleCompte === 'global' ? ['global', 'ville-exemple'] : ['ville-exemple'];
  let suivant = 500;
  const uuid = (prefixe) => `${prefixe}-aaaa-4bbb-8ccc-${String(suivant++).padStart(12, '0')}`;

  /* ── Les tables ── */
  // Un jeu de signalements plus fourni se pose avant le chargement (`window.__sigJeu`), pour regarder la page avec un vrai volume
  const jeu = window.__sigJeu || {};
  const scenarioTravaux = adresse.get('tw'); // absent | eteint | flux | flux-panne
  const enFlux = scenarioTravaux?.startsWith('flux');
  const marques = D.ESPACES.map((e) => ({
    ville: e.value, brand_name: e.label, primary_color: '#1B5FA8', center_lat: 45.764, center_lng: 4.835, zoom: 14,
    logo_url: '', dark_logo_url: null, favicon_url: null, default_basemap: null, enabled_toggles: ['filters', 'basemap', 'theme', 'search', 'location', 'info'], enabled_cities: null,
    indexable: !['noyal', 'saint-etienne'].includes(e.value),
    ...(e.value === 'ville-exemple' ? copie(D.MARQUE_EXEMPLE) : {}),
  }));
  const modules = [
    { ville: 'ville-exemple', module_key: 'carte', label: 'Carte', icon_class: 'fa-solid fa-map', sort_order: 0, enabled: true, config: {} },
    { ville: 'ville-exemple', module_key: 'participer', label: 'Signaler', icon_class: 'fa-solid fa-bullhorn', sort_order: 2, enabled: false, config: { photos: true } },
  ];
  if (scenarioTravaux !== 'absent') {
    modules.push({ ville: 'ville-exemple', module_key: 'travaux', label: 'Chantiers', icon_class: 'fa-solid fa-helmet-safety', sort_order: 1, enabled: scenarioTravaux !== 'eteint',
      config: { source_type: enFlux ? 'url' : 'city_travaux', url: enFlux ? `https://data.exemple.fr/${scenarioTravaux === 'flux-panne' ? 'panne' : 'chantiers'}.geojson` : null, color: '#E8590C', layers_to_display: ['travaux'] } });
  }
  const signalements = copie(jeu.signalements || D.SIGNALEMENTS).map((s) => ({ email_confirmed: true, ...s }));
  const tables = {
    profiles: [{ id: D.COMPTE.id, role, ville: villesDuCompte }, ...copie(D.COMPTES).map(({ id, role: r, ville }) => ({ id, role: r, ville }))],
    city_branding: marques,
    city_indexing_log: adresse.get('idx') === 'sans-journal' ? [] : [
      { id: 2, ville: 'noyal', indexable: false, changed_at: '2026-11-20T10:12:00Z', changed_by_email: 'agent@ville-exemple.fr' },
      { id: 1, ville: 'besancon', indexable: true, changed_at: '2026-09-14T09:50:00Z', changed_by_email: null },
    ],
    basemaps_v2: copie(D.FONDS).map((f, i) => ({ ...f, active: true, sort_order: i })),
    ui_toggles: copie(D.BOUTONS),
    layers: copie(D.COUCHES).map((c) => ({ ...c, ville: 'ville-exemple', icon_color: null })),
    category_icons: copie(D.CATEGORIES),
    contribution_uploads: copie(D.PROJETS),
    consultation_dossiers: [],
    city_modules: modules,
    city_travaux: copie(D.CHANTIERS),
    participer_signalements: signalements,
    participer_events: signalements.map((s, i) => ({ id: 'e' + i, signalement_id: s.id, ville: s.ville, type: 'creation', created_at: s.created_at })),
    participer_categories: copie(jeu.categories || D.SIG_CATEGORIES),
    participer_statuts: copie(jeu.statuts || D.SIG_STATUTS),
    participer_settings: [{ ville: 'ville-exemple', intro_text: null, success_text: null, notify_email: adresse.get('sig') === 'sans-adresse' ? null : 'participation@ville-exemple.fr', alerte_jours: 7, paused: false, pause_message: null, quota_email_jour: 5, quota_ip_jour: 20, retention_mois: 12 }],
    diagnostic_layers: copie(D.DG_COUCHES).map((c) => ({ ville: 'ville-exemple', ...c })),
    diagnostic_questions: copie(D.DG_QUESTIONS),
  };
  const comptes = copie(D.COMPTES);
  // Les vues : calculées à chaque lecture
  const vues = {
    city_indexing_overview: () => tables.city_branding.map((m) => {
      const dernier = tables.city_indexing_log.filter((x) => x.ville === m.ville).sort((a, b) => b.changed_at.localeCompare(a.changed_at))[0];
      return { ville: m.ville, brand_name: m.brand_name, indexable: m.indexable !== false, fiches_publiques: m.ville === 'noyal' ? 0 : 12, last_changed_at: dernier?.changed_at || null, last_changed_by_email: dernier?.changed_by_email || null };
    }),
  };
  // Ce que la base pose d'elle-même à l'insertion (identifiants, dates, valeurs par défaut)
  const DEFAUTS = {
    contribution_uploads: (l) => ({ id: suivant++, created_at: maintenant(), approved: false, cover_url: null, geojson_url: null, markdown_url: null, slug: 'nouveau', category_slug: l.category }),
    consultation_dossiers: () => ({ id: suivant++ }),
    city_travaux: () => ({ id: uuid('ffffffff'), created_at: maintenant() }),
    diagnostic_layers: () => ({ id: uuid('0d1a2b3c'), created_at: maintenant(), updated_at: maintenant() }),
    participer_categories: () => ({ id: 'c' + suivant++, icon_class: 'fa-solid fa-circle-question', color: '#6B7280' }),
    city_branding: () => ({ dark_logo_url: null, favicon_url: null, default_basemap: null, enabled_toggles: ['filters', 'basemap', 'theme', 'search', 'location', 'info'], enabled_cities: null, indexable: true }),
  };
  // Les clés uniques : un doublon est refusé comme par Postgres
  const CLES = { city_branding: ['ville'], category_icons: ['ville', 'category'], participer_categories: ['ville', 'category_key'], city_modules: ['ville', 'module_key'], participer_settings: ['ville'] };

  /* ── Les pannes : [quand, table, opération, réponse] ── */
  const refus = (message, code = '42501', status = 403) => ({ status, corps: { code, message, details: null, hint: null } });
  const rls = (table) => refus(`new row violates row-level security policy for table "${table}"`);
  const interdit = (table) => refus(`permission denied for table ${table}`);
  const sansDroit = (r) => !r.params.get('ville');
  const PANNES = [
    [() => adresse.get('villes') === 'panne', 'city_branding', 'select', interdit('city_branding'), (r) => sansDroit(r) && r.params.get('select') === '*'],
    [() => window.__vDoublon, 'city_branding', 'insert', refus('duplicate key value violates unique constraint "city_branding_pkey"', '23505', 409)],
    [() => window.__vRefusCreation, 'city_branding', 'insert', rls('city_branding')],
    [() => window.__vRefusSuppression, 'city_branding', 'delete', rls('city_branding')],
    [() => window.__stEnPanne, 'city_branding', 'select', interdit('city_branding'), (r) => !sansDroit(r)],
    [() => window.__stRefus, 'city_branding', 'update', rls('city_branding')],
    [() => window.__idxRefus, 'city_branding', 'update', refus('JSON object requested, multiple (or no) rows returned', 'PGRST116', 406)],
    // La garde de la base (city_indexing_guard) refuse en français, sous le code des droits
    [() => window.__idxGarde, 'city_branding', 'update', refus('Seul un super administrateur peut changer les espaces proposés aux moteurs de recherche', '42501', 403)],
    [() => adresse.get('idx') === 'panne', 'city_indexing_overview', 'select', interdit('city_indexing_overview'), sansDroit],
    [() => adresse.get('idx') === 'journal-panne', 'city_indexing_log', 'select', interdit('city_indexing_log')],
    [() => window.__modPanne, 'city_modules', 'select', interdit('city_modules')],
    [() => window.__modRefus, 'city_modules', 'update', rls('city_modules')],
    [() => window.__modRefusSuppression, 'city_modules', 'delete', interdit('city_modules')],
    [() => window.__dgRefus, 'diagnostic_layers', 'insert', rls('diagnostic_layers')],
    [() => window.__dgRefus, 'diagnostic_layers', 'update', interdit('diagnostic_layers')],
    [() => window.__dgRefus, 'diagnostic_layers', 'delete', interdit('diagnostic_layers')],
    [() => adresse.get('sig') === 'panne', 'participer_signalements', 'select', refus('Lecture impossible'), (r) => !r.params.get('select').includes('description')],
  ];
  // Des lectures vidées par l'adresse ou un drapeau
  const VIDES = [
    [() => adresse.get('villes') === 'vide', 'city_branding', (r) => sansDroit(r) && r.params.get('select') === '*'],
    [() => adresse.get('idx') === 'vide', 'city_indexing_overview', sansDroit],
    [() => adresse.get('mod') === 'vide', 'city_modules', (r) => !r.params.get('module_key')],
    [() => window.__stSansBoutons, 'ui_toggles', () => true],
  ];

  /* ── PostgREST ── */
  const journal = [];
  window.__base = { tables, journal, comptes };
  const note = (...ligne) => journal.push(copie(ligne));

  // Découpe « a.eq.1,b.ilike."%x,y%" » aux virgules hors guillemets et hors parenthèses
  function morceaux(texte) {
    const out = []; let cur = '', guill = false, prof = 0;
    for (const c of texte) {
      if (c === '"') guill = !guill;
      if (!guill && c === '(') prof++;
      if (!guill && c === ')') prof--;
      if (c === ',' && !guill && prof === 0) { out.push(cur); cur = ''; } else cur += c;
    }
    if (cur) out.push(cur);
    return out;
  }
  const sansGuillemets = (v) => (v.startsWith('"') && v.endsWith('"') ? v.slice(1, -1) : v);
  const texte = (v) => (v === null || v === undefined ? null : typeof v === 'object' ? JSON.stringify(v) : String(v));
  function teste(ligne, colonne, op, valeur) {
    const v = ligne[colonne];
    switch (op) {
      case 'eq': return texte(v) === valeur;
      case 'neq': return texte(v) !== valeur;
      case 'gt': return texte(v) > valeur;
      case 'gte': return texte(v) >= valeur;
      case 'lt': return texte(v) < valeur;
      case 'lte': return texte(v) <= valeur;
      case 'is': return valeur === 'null' ? v === null || v === undefined : texte(v) === valeur;
      case 'in': return morceaux(valeur.slice(1, -1)).map(sansGuillemets).includes(texte(v));
      case 'ilike': case 'like': {
        const motif = sansGuillemets(valeur).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/[%*]/g, '.*');
        return new RegExp(`^${motif}$`, op === 'ilike' ? 'is' : 's').test(texte(v) || '');
      }
      default: throw new Error(`opérateur ${op} non simulé`);
    }
  }
  const condition = (expr) => {
    const [colonne, op, ...reste] = expr.split('.');
    return (l) => teste(l, colonne, op, reste.join('.'));
  };
  function filtres(params) {
    const tests = [];
    const egalites = {};
    for (const [k, v] of params) {
      if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(k)) continue;
      if (k === 'or') { const ou = morceaux(v.slice(1, -1)).map(condition); tests.push((l) => ou.some((t) => t(l))); continue; }
      const [op, ...reste] = v.split('.');
      if (op === 'eq') egalites[k] = reste.join('.');
      tests.push((l) => teste(l, k, op, reste.join('.')));
    }
    return { garde: (l) => tests.every((t) => t(l)), egalites };
  }
  function trier(lignes, ordre) {
    if (!ordre) return lignes;
    const cles = ordre.split(',').map((o) => { const [col, sens] = o.split('.'); return [col, sens === 'desc' ? -1 : 1]; });
    return [...lignes].sort((a, b) => {
      for (const [col, s] of cles) {
        const x = a[col], y = b[col];
        if (x === y) continue;
        if (x === null || x === undefined) return 1;
        if (y === null || y === undefined) return -1;
        return (x > y ? 1 : -1) * s;
      }
      return 0;
    });
  }
  function projeter(lignes, select) {
    if (!select || select === '*') return copie(lignes);
    const cols = select.split(',').map((c) => c.trim()).filter(Boolean);
    return lignes.map((l) => Object.fromEntries(cols.map((c) => [c, l[c] ?? null])));
  }
  const reponse = (status, corps, entetes = {}) => new Response(corps === undefined ? null : JSON.stringify(corps), { status, headers: { 'content-type': 'application/json', ...entetes } });
  const erreur = ({ status, corps }) => reponse(status, corps);

  // Ce que la base fait d'elle-même après une écriture (triggers)
  function apres(table, op, avant, ligne) {
    if (table === 'city_branding' && op === 'update' && avant.indexable !== ligne.indexable) {
      tables.city_indexing_log.unshift({ id: suivant++, ville: ligne.ville, indexable: ligne.indexable, changed_at: maintenant(), changed_by_email: D.COMPTE.email });
    }
  }

  function rest(table, methode, params, entetes, corps) {
    const operation = methode === 'GET' ? 'select' : methode === 'DELETE' ? 'delete' : methode === 'PATCH' ? 'update'
      : (entetes.get('prefer') || '').includes('resolution=merge-duplicates') ? 'upsert' : 'insert';
    const requete = { table, operation, params };
    const { garde, egalites } = filtres(params);
    // Une écriture est notée dès qu'elle arrive, même refusée ensuite
    if (operation === 'insert' || operation === 'upsert') note(operation, table, corps);
    if (operation === 'update') note('update', table, egalites, corps);
    if (operation === 'delete') note('delete', table, egalites);
    const panne = PANNES.find(([quand, t, op, , cible]) => t === table && op === operation && quand() && (!cible || cible(requete)));
    if (panne) return erreur(panne[3]);
    const representation = (entetes.get('prefer') || '').includes('return=representation');
    const objet = (entetes.get('accept') || '').includes('vnd.pgrst.object');
    const rendre = (lignes, status = 200, entetesReponse = {}) => {
      const projetees = projeter(lignes, params.get('select'));
      if (objet) return projetees.length === 1 ? reponse(status, projetees[0], entetesReponse) : reponse(406, { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned', details: `The result contains ${projetees.length} rows`, hint: null });
      return reponse(status, projetees, entetesReponse);
    };

    if (operation === 'select') {
      if (VIDES.some(([quand, t, cible]) => t === table && quand() && cible(requete))) return rendre([]);
      const source = vues[table] ? vues[table]() : tables[table];
      if (!source) return erreur(refus(`relation "public.${table}" does not exist`, '42P01', 404));
      const toutes = trier(source.filter(garde), params.get('order'));
      const debut = Number(params.get('offset') || 0);
      const lignes = params.get('limit') ? toutes.slice(debut, debut + Number(params.get('limit'))) : toutes.slice(debut);
      const compte = (entetes.get('prefer') || '').includes('count=exact') ? { 'content-range': `${debut}-${debut + Math.max(0, lignes.length - 1)}/${toutes.length}` } : {};
      return rendre(lignes, 200, compte);
    }

    const t = tables[table];
    if (operation === 'insert' || operation === 'upsert') {
      const cles = CLES[table] || [];
      const ecrites = [];
      for (const brute of [].concat(corps)) {
        const existante = cles.length ? t.find((l) => cles.every((k) => texte(l[k]) === texte(brute[k]))) : null;
        if (existante && operation === 'insert') return erreur(refus(`duplicate key value violates unique constraint "${table}_pkey"`, '23505', 409));
        if (existante) { Object.assign(existante, brute); ecrites.push(existante); continue; }
        const ligne = { ...DEFAUTS[table]?.(brute), ...brute };
        t.push(ligne);
        ecrites.push(ligne);
      }
      return representation ? rendre(ecrites, 201) : reponse(201);
    }
    if (operation === 'update') {
      const visees = t.filter(garde);
      for (const l of visees) { const avant = { ...l }; Object.assign(l, corps); apres(table, 'update', avant, l); }
      return representation ? rendre(visees) : reponse(204);
    }
    const retirees = (window.__ecartees || []).includes(table) ? [] : t.filter(garde);
    tables[table] = t.filter((l) => !retirees.includes(l));
    return representation ? rendre(retirees) : reponse(204);
  }

  /* ── Fonctions de la base (rpc) ── */
  const RPC = {
    get_profiles_with_email: () => comptes.map(({ id, email, role: r, ville, created_at }) => ({ id, email, role: r, ville, created_at })),
    profils_etat_acces: () => comptes.map(({ id, last_sign_in_at }) => ({ id, last_sign_in_at })),
    set_profile_role: ({ p_profile, p_role }) => { comptes.find((c) => c.id === p_profile).role = p_role; return null; },
    remove_profile_space: ({ p_profile, p_ville }) => { const c = comptes.find((x) => x.id === p_profile); c.ville = c.ville.filter((v) => v !== p_ville); return null; },
    participer_seed_ville: () => null,
  };

  /* ── Stockage ── */
  // Le contenu texte des fichiers déposés, par adresse publique (le stockage public les relit)
  window.__geo = window.__geo || {};
  async function stockage(methode, chemin, corps) {
    const [, compartiment, ...reste] = chemin.replace(/^\/storage\/v1\/object\//, '').match(/^([^/]+)\/?(.*)$/) || [];
    if (methode === 'POST') {
      const fichier = corps instanceof FormData ? [...corps.values()].find((v) => v instanceof Blob) : corps;
      const nom = reste.join('/');
      note('depot', compartiment, nom, fichier?.type || null);
      // Un tracé compressé (couches du Diagnostic terrain) est gardé décompressé, pour être relu
      const lisible = nom.endsWith('.gz') ? new Response(fichier.stream().pipeThrough(new DecompressionStream('gzip'))) : /json|markdown|text/.test(fichier?.type || '') ? fichier : null;
      if (lisible) window.__geo[`${D.STOCKAGE}/${compartiment}/${nom}`] = await lisible.text();
      return reponse(200, { Id: nom, Key: `${compartiment}/${nom}` });
    }
    if (methode === 'DELETE') {
      const { prefixes } = JSON.parse(corps);
      note('retrait', compartiment, prefixes);
      return reponse(200, prefixes.map((name) => ({ name, bucket_id: compartiment })));
    }
    return reponse(404, { statusCode: '404', error: 'not_found', message: 'Object not found' });
  }

  /* ── L'invitation (/api/invite-user), appelée par la page Utilisateurs ── */
  window.__inviter = ({ email, ville, role: r }) => {
    note('fonction', 'invite-user', { email, ville, role: r });
    if (!comptes.some((c) => c.email === email)) comptes.push({ id: 'n' + suivant++, email, role: r, ville: [ville], created_at: maintenant(), last_sign_in_at: null });
    return { email, statut: 'invite', role: r };
  };

  const attente = (ms) => new Promise((r) => setTimeout(r, ms));
  return async function fetchSimule(entree, init = {}) {
    const url = new URL(typeof entree === 'string' ? entree : entree.url);
    const methode = (init.method || 'GET').toUpperCase();
    const entetes = new Headers(init.headers);
    const json = typeof init.body === 'string' ? (() => { try { return JSON.parse(init.body); } catch { return init.body; } })() : init.body;
    await attente(60);
    const chemin = url.pathname;
    if (chemin.startsWith('/rest/v1/rpc/')) {
      const nom = chemin.slice('/rest/v1/rpc/'.length);
      if (!RPC[nom]) return reponse(404, { code: 'PGRST202', message: `Could not find the function public.${nom}` });
      if (!nom.startsWith('get_') && !nom.startsWith('profils_')) note('rpc', nom, json || {});
      return reponse(200, RPC[nom](json || {}));
    }
    if (chemin.startsWith('/rest/v1/')) return rest(decodeURIComponent(chemin.slice('/rest/v1/'.length)), methode, url.searchParams, entetes, json);
    if (chemin.startsWith('/storage/v1/object/')) return stockage(methode, decodeURIComponent(chemin), init.body);
    if (chemin.startsWith('/auth/v1/')) return reponse(204);
    return reponse(404, { message: `${chemin} non simulé` });
  };
}

/** Ce qui est posé avant les scripts de la page : la session du compte, puis la base simulée, que les requêtes interceptées interrogent. */
function compteSimule(D, role) {
  localStorage.setItem('grandsprojets-auth', JSON.stringify({
    access_token: 'jeton-factice', refresh_token: 'renouvellement-factice', token_type: 'bearer',
    expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { ...D.COMPTE, aud: 'authenticated', role: 'authenticated' },
  }));
  const fetchSimule = baseSimulee(D, role);
  // Le corps de la requête tel que le client l'a donné : texte, formulaire de dépôt ou fichier
  const corps = (base64, type) => {
    if (base64 == null) return undefined;
    const octets = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    if (/multipart\/form-data/.test(type)) return new Request(location.href, { method: 'POST', body: octets, headers: { 'content-type': type } }).formData();
    if (!type || /json|text|urlencoded/.test(type)) return new TextDecoder().decode(octets);
    return new Blob([octets], { type });
  };
  window.__repondre = async ({ url, method, headers, base64 }) => {
    const r = await fetchSimule(url, { method, headers, body: await corps(base64, headers['content-type']) });
    return { status: r.status, headers: Object.fromEntries(r.headers), body: await r.text() };
  };
}

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };

/** Pose la base simulée et le compte du rôle demandé (admin, invited, global) sur la page. */
export async function simulerAdministration(page, { role = 'admin' } = {}) {
  await simulerMapbox(page);
  await page.addInitScript(`${baseSimulee}\n(${compteSimule})(${JSON.stringify(DONNEES)}, ${JSON.stringify(role)});`);
  // Toute requête au projet Supabase est lue par la base simulée de la page (le stockage public a sa route, plus bas)
  await page.route(`${SUPABASE_URL}/**`, async (route) => {
    const demande = route.request();
    if (demande.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    const tampon = demande.postDataBuffer();
    try {
      const r = await page.evaluate((d) => window.__repondre(d), {
        url: demande.url(), method: demande.method(), headers: await demande.allHeaders(), base64: tampon ? tampon.toString('base64') : null,
      });
      return await route.fulfill({ status: r.status, headers: { ...r.headers, ...CORS }, body: r.body });
    } catch {
      return route.abort().catch(() => {});
    }
  });
  // La fonction serveur des signalements (/api/participer/update), qui change la base simulée
  await page.route('**/api/participer/update', async (route) => {
    const demande = route.request().postDataJSON();
    const corps = await page.evaluate((d) => {
      const { tables, journal } = window.__base;
      journal.push(['participer', d]);
      const s = tables.participer_signalements.find((x) => x.id === d.id);
      if (d.action === 'delete') { tables.participer_signalements = tables.participer_signalements.filter((x) => x.id !== d.id); return { ok: true }; }
      if (d.action === 'set_statut') { s.statut_key = d.statut_key; return { signalement: { ...s }, notifie: !!tables.participer_statuts.find((x) => x.statut_key === d.statut_key)?.notify }; }
      if (d.action === 'publish' || d.action === 'unpublish') { s.published = d.action === 'publish'; return { signalement: { ...s } }; }
      return {};
    }, demande);
    await new Promise((r) => setTimeout(r, 150));
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify(corps) });
  });
  // L'invitation : la fonction serveur, jouée sur la base simulée
  await page.route('**/api/invite-user', async (route) => {
    const corps = await page.evaluate((d) => window.__inviter(d), route.request().postDataJSON());
    await new Promise((r) => setTimeout(r, 150));
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify(corps) });
  });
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

/**
 * Les écritures reçues par la base depuis l'ouverture de la page, dans l'ordre :
 * ['insert' | 'upsert', table, corps], ['update', table, égalités, corps],
 * ['delete', table, égalités], ['rpc', fonction, arguments],
 * ['depot', compartiment, chemin, type], ['retrait', compartiment, chemins],
 * ['fonction', nom, corps], ['participer', corps]. Les égalités sont les
 * filtres `colonne=eq.valeur` de la requête, valeurs en texte.
 */
export const journal = (page) => page.evaluate(() => window.__base.journal);

/** Les écritures d'une opération sur une table (ou une fonction, un compartiment). */
export const ecrits = async (page, operation, cible) => (await journal(page)).filter((l) => l[0] === operation && (!cible || l[1] === cible));

/** Le contenu texte d'un fichier déposé, par son chemin dans le compartiment. */
export const depose = (page, compartiment, chemin) => page.evaluate((u) => window.__geo[u], `${STOCKAGE}/${compartiment}/${chemin}`);

/** Les lignes d'une table de la base simulée, telles qu'elles sont maintenant. */
export const table = (page, nom) => page.evaluate((n) => window.__base.tables[n], nom);

/** Les messages affichés par le cadre (succès, erreur...), du plus ancien au plus récent. */
export const messages = (page) => page.locator('[data-sonner-toast]');
