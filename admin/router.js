const _routes = new Map();
let _currentSection = null;
let _container = null;
let _beforeNavigate = null;
let _suivreAdresse = null;

export const router = {
  /** Register a route: path → render(container, params) */
  define(path, handler) {
    _routes.set(path, handler);
  },

  /** Set the DOM container for section rendering */
  setContainer(el) {
    _container = el;
  },

  /** Optional hook before navigation (return false to cancel) */
  setBeforeNavigate(fn) {
    _beforeNavigate = fn;
  },

  /** Navigate to a path programmatically */
  navigate(path, { replace = false, skipRender = false } = {}) {
    if (replace) {
      history.replaceState({}, '', path);
    } else {
      history.pushState({}, '', path);
    }
    if (!skipRender) _dispatch(path);
  },

  /**
   * Un écran qui relit lui-même son adresse : un retour arrière qui reste
   * dans sa section lui est confié, sans le remonter (Diagnostic terrain garde
   * ainsi sa carte et sa conversation). null le retire.
   */
  suivreAdresse(fn) {
    _suivreAdresse = fn;
  },

  /** Get the currently active section key */
  get currentSection() { return _currentSection; },

  /** Start listening for navigation events (the menu calls navigate itself) */
  start() {
    // Handle back/forward
    window.addEventListener('popstate', () => _dispatch(location.pathname));

    // Initial dispatch
    _dispatch(location.pathname);
  },
};

function _dispatch(pathname) {
  // Une adresse inconnue mène à la première page, la Carte
  if (!_routes.has(_parseSectionFromPath(pathname))) {
    pathname = '/admin/contributions/';
    history.replaceState({}, '', pathname);
  }
  const section = _parseSectionFromPath(pathname);
  const handler = _routes.get(section);
  if (_suivreAdresse && section === _currentSection) { _suivreAdresse(pathname); return; }
  _suivreAdresse = null;

  if (_beforeNavigate && _beforeNavigate(_currentSection, section) === false) return;

  _currentSection = section;

  // L'admin est une SPA : sans cet appel, PostHog ne verrait que la page d'entrée.
  window.OPAnalytics?.pageview({ section });

  // Le menu (le cadre, dans une ombre) marque ainsi la page ouverte
  document.dispatchEvent(new CustomEvent('adm:navigation', { detail: { section } }));

  // Render section
  if (_container && handler) {
    _container.innerHTML = '';
    handler(_container, _parseParams(pathname));
  }
}

function _parseSectionFromPath(pathname) {
  // /admin/contributions/123 → 'contributions'
  const segments = pathname.replace(/^\/admin\/?/, '').split('/').filter(Boolean);
  return segments[0] || 'contributions';
}

function _parseParams(pathname) {
  const segments = pathname.replace(/^\/admin\/?/, '').split('/').filter(Boolean);
  return {
    section: segments[0] || 'contributions',
    id: segments[1] || null,
    sub: segments[2] || null,
  };
}
