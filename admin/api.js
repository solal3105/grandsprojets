import { store } from './store.js';

function svc() {
  const s = window.supabaseService;
  if (!s) throw new Error('supabaseService not loaded');
  return s;
}

function client() {
  return window.AuthModule?.getClient();
}

function requireCity() {
  const city = store.city;
  if (!city) throw new Error('Aucune structure sélectionnée');
  return city;
}

export async function listContributions({ search, category, page = 1, pageSize = 20, mineOnly = false, sortBy = 'created_at', sortDir = 'desc', approved, createdAfter } = {}) {
  return svc().listContributions({ search, category, page, pageSize, mineOnly, sortBy, sortDir, approved, createdAfter, city: requireCity() });
}

export async function getContribution(id) {
  return svc().getContributionById(id);
}

export async function approveContribution(id, approved) {
  const result = await svc().setContributionApproved(id, approved);
  window.OPAnalytics?.capture('contribution_approved', { approved: !!approved });
  return result;
}

export async function deleteContribution(id) {
  return svc().deleteContribution(id);
}

export async function updateContribution(id, patch) {
  return svc().updateContribution(id, patch);
}

export async function createContributionRow(projectName, category, meta, description, officialUrl, tags) {
  const row = await svc().createContributionRow(projectName, category, requireCity(), meta, description, officialUrl, tags);
  // Un projet créé par le client lui-même : la métrique d'activation d'un compte.
  window.OPAnalytics?.capture('contribution_created', { category: category || null });
  return row;
}

export async function uploadGeoJSON(file, category, projectName, rowId) {
  return svc().uploadGeoJSONToStorage(file, category, projectName, rowId);
}

export async function uploadCover(file, category, projectName, rowId) {
  return svc().uploadCoverToStorage(file, category, projectName, rowId);
}

export async function uploadMarkdown(blob, category, projectName, rowId) {
  return svc().uploadMarkdownToStorage(blob, category, projectName, rowId);
}

export async function uploadConsultationPdf(file, category, projectName, rowId) {
  return svc().uploadConsultationPdfToStorage(file, category, projectName, rowId);
}

export async function uploadArticleImage(file, category, projectName) {
  return svc().uploadArticleImageToStorage(file, category, projectName);
}

export async function getCategories() {
  return svc().getCategoryIconsByCity(requireCity());
}

export async function createCategory(data) {
  return svc().createCategoryIcon({ ...data, ville: requireCity() });
}

export async function updateCategory(originalName, updates) {
  return svc().updateCategoryIcon(requireCity(), originalName, updates);
}

export async function deleteCategory(categoryName) {
  return svc().deleteCategoryIcon(requireCity(), categoryName);
}

export async function getUsers() {
  const allUsers = await svc().getVisibleUsers();
  const city = requireCity();
  // Always filter by selected city - global admins see users of that city + global-access users
  return allUsers.filter(u => {
    const uVilles = Array.isArray(u.ville) ? u.ville : [];
    return uVilles.includes(city) || uVilles.includes('global');
  });
}

export async function updateUserRole(userId, newRole) {
  return svc().updateUserRole(userId, newRole);
}

export async function inviteUser(email, role) {
  const villes = [requireCity()];
  return svc().inviteUser(email, villes, role);
}

export async function getTravaux({ adminMode = true } = {}) {
  return svc().fetchCityTravaux(requireCity(), { adminMode });
}

export async function getTravauxItem(id) {
  return svc().getCityTravauxById(id);
}

export async function createTravaux(data) {
  return svc().createCityTravaux({ ...data, ville: requireCity() });
}

export async function updateTravaux(id, data) {
  return svc().updateCityTravaux(id, data);
}

export async function deleteTravaux(id) {
  return svc().deleteCityTravaux(id);
}

export async function uploadTravauxGeoJSON(geojson) {
  return svc().uploadTravauxGeoJSON(requireCity(), geojson);
}

export async function getTravauxConfig() {
  return svc().getTravauxConfig(requireCity());
}

export async function updateTravauxConfig(config) {
  return svc().updateTravauxConfig(requireCity(), config);
}

export async function getBranding() {
  return svc().getCityBranding(requireCity());
}

export async function getBrandingForCity(ville) {
  return svc().getCityBranding(ville);
}

export async function getBasemaps() {
  return svc().fetchBasemaps();
}

export async function getUIToggles() {
  return svc().fetchUIToggles();
}

export async function updateBranding(data) {
  return svc().updateCity(requireCity(), data);
}

export async function uploadBrandingAsset(file, type) {
  return svc().uploadBrandingAsset(file, requireCity(), type);
}

export async function getAvailableCities() {
  return svc().getAvailableCities();
}

export async function getAllCities() {
  return svc().getAllCitiesForManagement();
}

export async function createCity(data) {
  return svc().createCity(data);
}

export async function updateCity(ville, data) {
  return svc().updateCity(ville, data);
}

export async function deleteCity(ville) {
  return svc().deleteCity(ville);
}

/* ── Référencement (super administrateurs) ── */

export async function getIndexingOverview() {
  return svc().getCityIndexingOverview();
}

export async function setCityIndexable(ville, indexable) {
  return svc().setCityIndexable(ville, indexable);
}

export async function getIndexingLog(limit) {
  return svc().getCityIndexingLog(limit);
}

export async function getLayers() {
  const c = client();
  if (!c) return [];
  const city = requireCity();
  const { data, error } = await c
    .from('layers')
    .select('name, url, is_default, icon, icon_color')
    .eq('ville', city)
    .order('name');
  if (error) { console.error('[admin/api] getLayers:', error); return []; }
  return data || [];
}

export async function getConsultationDossiers(projectName) {
  return svc().getConsultationDossiersByProject(projectName);
}

export async function insertConsultationDossiers(projectName, category, docs, rowId) {
  return svc().insertConsultationDossiers(projectName, category, docs, rowId);
}

export async function deleteConsultationDossier(id) {
  return svc().deleteConsultationDossier(id);
}

export async function renameConsultationDossiers(rowId, projectName) {
  return svc().renameConsultationDossiers(rowId, projectName);
}

// ── City modules ──────────────────────────────────────────────────

export async function getCityModules() {
  return svc().listCityModules(requireCity());
}

export async function upsertCityModule(moduleKey, fields) {
  return svc().upsertCityModule(requireCity(), moduleKey, fields);
}

export async function deleteCityModule(moduleKey) {
  return svc().deleteCityModule(requireCity(), moduleKey);
}

// ── Diagnostic terrain : les données de l'espace ──────────────────

/**
 * Un import fixe sa collectivité au moment où il commence (`city`) : si
 * l'administrateur change d'espace pendant la lecture d'un fichier, la couche
 * est tout de même enregistrée là où il l'a demandée.
 */
export async function addDiagnosticLayer(layer, city = null) {
  const resultat = await svc().insertDiagnosticLayer(city || requireCity(), layer);
  if (!resultat?.error) window.OPAnalytics?.capture('assistant_data_added', { source: 'fichier' });
  return resultat;
}

/** Change le nom, la description pour l'assistant ou l'état d'une couche (label, ai_context, enabled). */
export async function updateDiagnosticLayer(id, fields) {
  return svc().updateDiagnosticLayer(requireCity(), id, fields);
}

export async function deleteDiagnosticLayer(id) {
  return svc().deleteDiagnosticLayer(requireCity(), id);
}

/** Arrondit les coordonnées à 6 décimales (~10 cm) : un tracé de SIG en porte souvent 12 pour rien. */
function compactGeoJSON(geojson) {
  const round = (n) => (typeof n === 'number' ? Math.round(n * 1e6) / 1e6 : n);
  const walk = (c) => (Array.isArray(c) ? (typeof c[0] === 'number' ? c.map(round) : c.map(walk)) : c);
  return {
    ...geojson,
    features: (geojson.features || []).map((f) => (f?.geometry?.coordinates
      ? { ...f, geometry: { ...f.geometry, coordinates: walk(f.geometry.coordinates) } }
      : f)),
  };
}

/** Dépose une couche dans le compartiment privé ; renvoie sa référence « storage:diagnostic/<ville>/<fichier> ». */
export async function uploadDiagnosticGeoJSON(geojson, city = null) {
  return svc().uploadDiagnosticGeoJSON(city || requireCity(), compactGeoJSON(geojson));
}

/** Lit une image de carte d'un ancien dossier de zone depuis le compartiment privé. */
export async function downloadDiagnosticFigure(path) {
  return svc().downloadDiagnosticFigure(requireCity(), path);
}

/** Les dossiers de zone de l'ancien Diagnostic terrain, en lecture seule (aperçus, puis un dossier entier). */
export async function getDiagnosticReports(limit) {
  return svc().fetchDiagnosticReports(requireCity(), limit);
}

export async function getDiagnosticReport(id) {
  return svc().fetchDiagnosticReport(requireCity(), id);
}

// ── Diagnostic terrain : l'assistant ──────────────────────────────

/**
 * Appel au relais de l'assistant (/api/diagnostic/*, netlify/functions/
 * assistant-diagnostic.mjs), avec la session du compte. Rend le corps JSON, ou
 * lève une erreur au message lisible ; `statut` porte le code HTTP (429 : la
 * journée de l'espace est épuisée, 409 : territoire pas encore prêt).
 */
async function relaisDiagnostic(route, { method = 'GET', params = {}, body, signal } = {}) {
  const ville = requireCity();
  const query = new URLSearchParams({ ville, ...params });
  const init = { method, headers: { Authorization: `Bearer ${store.session?.access_token || ''}` }, signal, cache: 'no-store' };
  if (body) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify({ ville, ...body });
  }
  let res;
  try {
    res = await fetch(`/api/diagnostic/${route}?${query}`, init);
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw Object.assign(new Error(e.name === 'TimeoutError' ? 'Le serveur a mis trop de temps à répondre. Réessayez dans quelques instants.' : 'Nous ne joignons pas le serveur. Vérifiez la connexion, puis réessayez.'), { statut: 0 });
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.error || `Le serveur a répondu ${res.status}.`), { statut: res.status });
  return data;
}

/** Le territoire de l'assistant qui couvre l'espace, ce qu'il lit, et les données de l'espace ({ territoire, espace }). */
export const getDiagnosticTerritory = () => relaisDiagnostic('territoire');
/** Aperçu des données du territoire pour la carte d'accueil (coordonnées entières, voir ecrans/diagnostic/lib/apercu.js). */
export const getDiagnosticOverview = () => relaisDiagnostic('apercu');
/** Contours des communes du territoire (FeatureCollection). */
export const getDiagnosticOutline = () => relaisDiagnostic('contour');
/** Pose une question : { id, conversation, tour, question, fichiers?, zone_tracee?, place?, note?, web? }. */
export const askDiagnostic = (demande) => relaisDiagnostic('question', { method: 'POST', body: demande });
/** Événements d'une réponse à partir du morceau `depuis` : { events, done, next, status, complete? }. */
export const getDiagnosticEvents = (id, depuis, signal) => relaisDiagnostic('evenements', { params: { id, depuis }, signal });
export const stopDiagnostic = (id) => relaisDiagnostic('arret', { method: 'POST', params: { id } });
/** Demande la carte composée d'une réponse terminée (description de ses couches, voir lib/carte.js). */
export const requestDiagnosticMap = (id, description) => relaisDiagnostic('carte', { method: 'POST', body: { id, ...description } });
export const getDiagnosticMap = (id) => relaisDiagnostic('carte', { params: { id } });
/** Lance les chiffres d'une zone tracée (sans modèle) : rend { job }, à suivre par getDiagnosticJob. */
export async function measureDiagnosticZone(geometry) {
  window.OPAnalytics?.capture('assistant_zone_drawn', {});
  return relaisDiagnostic('zone', { method: 'POST', body: { geometry } });
}
/** Charge le territoire dans le moteur avant la première question. */
export const preheatDiagnostic = () => relaisDiagnostic('prechauffer', { method: 'POST', body: {} });
export const getDiagnosticJob = (job, depuis = 0) => relaisDiagnostic('job', { params: { job, depuis } });
/** Relie le flux Waze for Cities de l'espace (ses deux couches remplacent celles d'un flux relié avant) : { alertes, ralentissements } du moment. */
export async function linkWazeFeed(feed) {
  const couches = await relaisDiagnostic('waze', { method: 'POST', body: { feed }, signal: AbortSignal.timeout(40000) });
  window.OPAnalytics?.capture('assistant_data_added', { source: 'waze' });
  return couches;
}

/**
 * Les questions posées dans l'espace, communes à ses administrateurs (la base
 * ne rend que celles des espaces du compte). `conversation` limite la liste
 * aux tours d'une conversation, dans l'ordre.
 */
export async function getDiagnosticQuestions({ conversation = null, limit = 60 } = {}) {
  const c = client();
  if (!c) return [];
  let q = c.from('diagnostic_questions')
    .select('id, conversation_id, tour, question, status, zone, created_at, finished_at, user_id')
    .eq('ville', requireCity());
  q = conversation ? q.eq('conversation_id', conversation).order('tour') : q.order('created_at', { ascending: false }).limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

// ── Participer (signalements citoyens) ────────────────────────────

export async function listParticiperSignalements(opts) {
  return svc().fetchParticiperSignalements(requireCity(), opts);
}

export async function getParticiperSignalement(id) {
  return svc().fetchParticiperSignalement(requireCity(), id);
}

export async function getParticiperApercu() {
  return svc().fetchParticiperApercu(requireCity());
}

export async function getParticiperEvents(signalementId) {
  return svc().fetchParticiperEvents(signalementId);
}

export async function getParticiperCategories() {
  return svc().fetchParticiperCategories(requireCity());
}

export async function upsertParticiperCategory(cat) {
  return svc().upsertParticiperCategory(requireCity(), cat);
}

export async function deleteParticiperCategory(id) {
  return svc().deleteParticiperCategory(requireCity(), id);
}

export async function getParticiperStatuts() {
  return svc().fetchParticiperStatuts(requireCity());
}

export async function updateParticiperStatut(id, patch) {
  return svc().updateParticiperStatut(requireCity(), id, patch);
}

export async function getParticiperSettings() {
  return svc().fetchParticiperSettings(requireCity());
}

export async function saveParticiperSettings(patch) {
  return svc().upsertParticiperSettings(requireCity(), patch);
}

export async function seedParticiper(ville) {
  // Appelé aussi depuis la section Modules AVANT sélection de ville active
  return svc().participerSeedVille(ville || requireCity());
}

/** Mutation d'un signalement via la fonction serveur (rôle revérifié côté serveur). */
export async function participerAction(action, id, extra = {}) {
  const result = await svc().participerAction({ action, id, ville: requireCity(), ...extra });
  if (action === 'publish') window.OPAnalytics?.capture('participer_published', {});
  if (action === 'set_statut') window.OPAnalytics?.capture('participer_status_changed', { statut: extra.statut_key || null });
  return result;
}
