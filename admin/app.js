import { store } from './store.js';
import { router } from './router.js';
import * as api from './api.js';
import { initSidebar } from './components/sidebar.js';
import { renderContributions } from './sections/contributions.js';
import { renderParticiper } from './sections/participer.js';
import { renderCategories } from './sections/categories.js';
import { renderUsers } from './sections/users.js';
import { renderTravaux } from './sections/travaux.js';
import { renderDiagnostic, destroyDiagnostic } from './sections/diagnostic.js';
import { renderStructure } from './sections/structure.js';
import { renderVilles } from './sections/villes.js';
import { renderModules } from './sections/modules.js';
import { renderReferencement } from './sections/referencement.js';
import { toast, esc } from './components/ui.js';
import { initTheme } from './theme.js';
import { vueActive, monterCadreVue, monterEcranVue, demonterEcranVue } from './vue-ecrans.js';

// Les écrans Contributions et Utilisateurs existent aussi en Vue : ils ne remplacent
// les anciens que sur demande (vue-ecrans.js). En Vue, les catégories sont un onglet
// de Contributions : leur ancienne adresse y mène.
const renderUsersScreen = vueActive ? (c, p) => monterEcranVue('utilisateurs', c, p) : renderUsers;
const renderContributionsScreen = vueActive ? (c, p) => monterEcranVue('contributions', c, p) : renderContributions;
const renderCategoriesScreen = vueActive
  ? () => router.navigate('/admin/contributions/categories/', { replace: true })
  : renderCategories;

async function boot() {
  const splash = document.getElementById('adm-splash');

  // 0. Thème (avant l'auth : le splash et le login doivent déjà être thémés)
  initTheme();

  try {
    // 1. Auth + profile
    const ok = await store.init();
    if (!ok) return; // redirected to /login/

    // 1 bis. Rattacher la mesure d'audience au compte : côté admin, savoir QUELLE
    // collectivité utilise quelle section est le seul angle qui a du sens.
    window.OPAnalytics?.identify(store.user?.id, {
      email: store.user?.email || null,
      role: store.role || null,
      city: store.city || null,
    });
    window.OPAnalytics?.setCity(store.city);

    // 2. Sidebar (city selector, user info, role visibility)
    await initSidebar();
    if (vueActive) await monterCadreVue();

    // Apply branding color for the initial city
    _loadAndApplyBrandColor();

    // Re-évaluer le logo (dark_logo_url) quand le thème bascule
    document.addEventListener('adm:themechange', () => _loadAndApplyBrandColor());

    // 3. Router
    const main = document.getElementById('adm-content');
    router.setContainer(main);

    router.define('contributions',  (c, p) => renderContributionsScreen(c, p));
    router.define('participer',     (c, p) => renderParticiper(c, p));
    router.define('categories',     (c, p) => renderCategoriesScreen(c, p));
    router.define('utilisateurs',   (c, p) => renderUsersScreen(c, p));
    router.define('travaux',        (c, p) => renderTravaux(c, p));
    router.define('diagnostic',     (c, p) => renderDiagnostic(c, p));
    router.define('structure',      (c, p) => renderStructure(c, p));
    router.define('villes',         (c, p) => renderVilles(c, p));
    router.define('modules',        (c, p) => renderModules(c, p));
    router.define('referencement',  (c, p) => renderReferencement(c, p));

    // Re-render current section when city changes
    store.subscribe(() => {
      window.OPAnalytics?.setCity(store.city);
      _loadAndApplyBrandColor();
      const section = router.currentSection || 'contributions';
      const handler = {
        contributions: renderContributionsScreen,
        participer: renderParticiper,
        categories: renderCategoriesScreen,
        utilisateurs: renderUsersScreen,
        travaux: renderTravaux,
        diagnostic: renderDiagnostic,
        structure: renderStructure,
        villes: renderVilles,
        modules: renderModules,
        referencement: renderReferencement,
      }[section];
      if (handler && main) {
        main.innerHTML = '';
        const p = handler(main, { section, id: null, sub: null });
        // Remove refreshing class once section finishes loading
        if (p && typeof p.finally === 'function') {
          p.finally(() => {
            document.getElementById('adm-content')?.classList.remove('adm-content--refreshing');
          });
        }
      }
    });

    // Détruire la carte du diagnostic en quittant la section (WebGL + listeners)
    router.setBeforeNavigate((from, to) => {
      if (from === 'diagnostic' && to !== 'diagnostic') destroyDiagnostic();
      demonterEcranVue();
    });

    // 4. Start
    router.start();

    // Hide splash
    if (splash) {
      splash.style.opacity = '0';
      setTimeout(() => splash.remove(), 300);
    }

  } catch (err) {
    console.error('[admin/app] Boot failed:', err);
    // `esc` vient du module admin déjà importé : pas de dépendance à une globale
    // qui pourrait manquer précisément quand le boot échoue.
    if (splash) splash.innerHTML = `<div style="color:var(--color-danger);text-align:center;padding:40px;"><p style="font-size:18px;font-weight:600;">Erreur de chargement</p><p style="margin-top:8px;">${esc(err.message)}</p><a href="/admin/" style="color:var(--primary);margin-top:16px;display:inline-block;">Réessayer</a></div>`;
    toast('Erreur de démarrage - vérifiez votre connexion', 'error');
  }
}

boot();

function _applyBrandColor(hex) {
  if (!hex) return;
  const m = /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(hex.trim());
  if (!m) return;
  document.documentElement.style.setProperty(
    '--adm-primary-rgb',
    `${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)}`
  );
}

async function _loadAndApplyBrandColor() {
  // L'administration en Vue garde le vert de son design system, et son cadre lit lui-même la marque de l'espace
  if (vueActive) return;
  try {
    const branding = await api.getBranding();
    if (branding?.primary_color) _applyBrandColor(branding.primary_color);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const logoSrc = (isDark && branding?.dark_logo_url) || branding?.logo_url || '/img/logos/classic_color-1.png';
    const logoAlt = branding?.brand_name || 'Open Projets';
    const img = document.getElementById('adm-sidebar-logo');
    if (img) { img.src = logoSrc; img.alt = logoAlt; }
    const mobileImg = document.getElementById('adm-mobile-logo');
    if (mobileImg) { mobileImg.src = logoSrc; mobileImg.alt = logoAlt; }
    const mapCard = document.getElementById('adm-map-card');
    if (mapCard && store.city) {
      mapCard.href = `/ville/${encodeURIComponent(store.city)}/carte`;
    }
    const mapCardCity = document.getElementById('adm-map-card-city');
    if (mapCardCity) mapCardCity.textContent = branding?.brand_name || store.city || '';
  } catch (e) { console.warn('[admin-app] loadAndApplyBrandColor', e); }
}
