// modules/sidebar.js
// Sidebar controller - Level 1 module buttons (Carte / Travaux) + auth-aware bottom actions
// Delegates to NavPanel for Level 2/3 navigation.

;(function(win) {
  'use strict';

  const SidebarModule = {

    _sidebar: null,
    _activeModule: null, // 'carte' | 'travaux' | null

    /* ──────────────────────────────────────────────────────────────────── */
    /*  PUBLIC API                                                         */
    /* ──────────────────────────────────────────────────────────────────── */

    init() {
      this._sidebar = document.getElementById('gp-sidebar');
      if (!this._sidebar) return;

      this._updateAuthState();
      this._bindAuthListener();
      this._renderModuleButtons();
      this._bindModules();
      this._bindActions();
    },


    /**
     * Génère dynamiquement les boutons modules depuis win._cityModules
     */
    _renderModuleButtons() {
      const container = this._sidebar?.querySelector('.gp-sidebar__modules');
      if (!container) return;

      // Seuls les modules qui ont un panneau sur la carte y ont un bouton (pas Diagnostic terrain, réservé à l'administration)
      const modules = (win._cityModules || []).filter(m => m.enabled && win.NavPanel?.hasModule?.(m.module_key) !== false);
      if (!modules.length) return;

      container.innerHTML = '';
      modules.forEach(mod => {
        const btn = document.createElement('button');
        btn.className = 'gp-sidebar__btn gp-sidebar__btn--module';
        btn.dataset.module = mod.module_key;
        btn.dataset.tooltip = mod.label;
        btn.setAttribute('aria-label', mod.label);

        const icon = win.normalizeIconClass(mod.icon_class, 'fas fa-layer-group');
        btn.innerHTML = `
          <i class="${icon}" aria-hidden="true"></i>
          <span class="gp-sidebar__label">${win.SecurityUtils.escapeHtml(mod.label)}</span>
        `;
        container.appendChild(btn);
      });
    },

    /* ──────────────────────────────────────────────────────────────────── */
    /*  MODULE SWITCHING (Carte / Travaux)                                 */
    /* ──────────────────────────────────────────────────────────────────── */

    _bindModules() {
      if (!this._sidebar) return;
      this._sidebar.querySelectorAll('.gp-sidebar__btn--module').forEach(btn => {
        btn.addEventListener('click', () => this._activateModule(btn.dataset.module));
      });
    },

    /**
     * Ouvre un module comme le ferait un clic sur son bouton : etat actif de
     * la barre laterale compris. Utilise par le deep-link ?module= de main.js,
     * qui passait auparavant par NavPanel.openModule et laissait donc le
     * bouton eteint.
     * @param {string} mod - module_key
     */
    openModule(mod) {
      this._activateModule(mod);
    },

    _activateModule(mod) {
      // Same module: toggle collapse/expand
      if (this._activeModule === mod) {
        if (win.NavPanel?.isCollapsed()) {
          win.NavPanel.expand();
        } else if (win.NavPanel?.isOpen()) {
          win.NavPanel.collapse();
        }
        return;
      }

      this._activeModule = mod;

      // Update active state on sidebar buttons
      this._sidebar.querySelectorAll('.gp-sidebar__btn--module').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.module === mod);
      });

      // Delegate to NavPanel for Level 2
      if (win.NavPanel?.openModule) {
        win.NavPanel.openModule(mod);
      }
    },

    /**
     * Called by NavPanel when panel is closed to deactivate sidebar buttons
     */
    _deactivateModules() {
      this._activeModule = null;
      if (this._sidebar) {
        this._sidebar.querySelectorAll('.gp-sidebar__btn--module').forEach(btn => {
          btn.classList.remove('active');
        });
      }
    },

    /* ──────────────────────────────────────────────────────────────────── */
    /*  AUTH STATE                                                         */
    /* ──────────────────────────────────────────────────────────────────── */

    _updateAuthState() {
      if (!this._sidebar) return;
      this._sidebar.setAttribute('data-connected', String(this._isConnected()));
    },

    _bindAuthListener() {
      if (win.AuthModule?.onAuthStateChange) {
        win.AuthModule.onAuthStateChange(() => this._updateAuthState());
      }
    },

    _isConnected() {
      if (win.AuthModule?.isAuthenticated) return win.AuthModule.isAuthenticated();
      const keys = Object.keys(localStorage);
      const sbKey = keys.find(k => k.startsWith('sb-') && k.endsWith('-auth-token'));
      if (sbKey) {
        try {
          const d = JSON.parse(localStorage.getItem(sbKey));
          return !!(d?.access_token || d?.user);
        } catch (e) {
          console.debug('[sidebar] auth token parse error:', e);
          return false;
        }
      }
      return false;
    },

    /* ──────────────────────────────────────────────────────────────────── */
    /*  BOTTOM ACTION BUTTONS                                              */
    /* ──────────────────────────────────────────────────────────────────── */

    _bindActions() {
      if (!this._sidebar) return;

      // Theme → toggle dark mode
      this._bindAction('theme', () => {
        const themeBtn = this._sidebar.querySelector('[data-action="theme"]');
        const icon = themeBtn?.querySelector('i');
        
        if (win.ThemeManager?.toggle) {
          win.ThemeManager.toggle();
          // Update icon based on new state
          const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
          if (icon) {
            icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
          }
          if (themeBtn) {
            themeBtn.setAttribute('data-tooltip', isDark ? 'Mode clair' : 'Mode sombre');
          }
        } else if (win.toggleManager) {
          win.toggleManager.toggle('theme');
        }
        // Update 3D buildings colors + sky for new theme
        const map = win.MapModule?.map;
        if (map?.updateBuildings3DTheme) map.updateBuildings3DTheme();
        if (map?.updateSkyTheme) map.updateSkyTheme();
      });

      // Info → l'accueil du site
      this._bindAction('info', () => { win.location.href = '/'; });

      // Help → le centre d'aide du site
      this._bindAction('help', () => { win.location.href = '/aide'; });

      // Login → /login
      this._bindAction('login', () => { win.SecurityUtils.openAccountPage('/login'); });

      // Contribute → admin panel
      this._bindAction('contribute', () => { win.SecurityUtils.openAccountPage('/admin/'); });

      // Logout
      this._bindAction('logout', async () => {
        if (win.AuthModule?.signOut) {
          await win.AuthModule.signOut();
          // Poste partagé : sans ce reset, la navigation suivante resterait
          // attribuée au compte qui vient de se déconnecter.
          win.OPAnalytics?.reset();
          win.location.href = '/';
        } else {
          win.location.href = '/logout';
        }
      });
    },

    _bindAction(name, handler) {
      const btn = this._sidebar.querySelector(`[data-action="${name}"]`);
      if (btn) btn.addEventListener('click', handler);
    }
  };

  win.SidebarModule = SidebarModule;

})(window);