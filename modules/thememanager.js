// modules/thememanager.js
// Thème clair/sombre de l'administration : choix enregistré, sinon celui du
// système, qu'on suit tant qu'on n'a pas choisi.

;(function(win) {
  'use strict';

  const ThemeManager = {
    osThemeMediaQuery: null,
    osThemeHandler: null,

    /**
     * Détermine le thème initial selon les préférences système
     */
    getInitialTheme() {
      const prefersDark = win.matchMedia && win.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'dark' : 'light';
    },

    /**
     * Applique le thème et met à jour l'UI
     * Désactive temporairement les transitions pour un changement instantané
     */
    applyTheme(theme) {
      const root = document.documentElement;
      
      // Désactiver toutes les transitions temporairement
      root.classList.add('theme-transitioning');
      
      // Changer le thème (data-theme pour notre CSS + classe dark pour Tailwind)
      root.setAttribute('data-theme', theme);
      if (theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }

      // Forcer un reflow pour appliquer les changements
      void root.offsetHeight;
      
      // Réactiver les transitions après un court délai
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          root.classList.remove('theme-transitioning');
        });
      });
    },

    /**
     * Vérifie si l'utilisateur a une préférence sauvegardée
     */
    hasSavedPreference() {
      try {
        const v = localStorage.getItem('theme');
        return v === 'dark' || v === 'light';
      } catch (e) { 
        console.debug('[theme] localStorage read failed:', e);
        return false; 
      }
    },

    /**
     * Démarre la synchronisation avec les préférences système
     */
    startOSThemeSync() {
      try {
        // Ne pas synchroniser si l'utilisateur a une préférence explicite
        if (this.hasSavedPreference()) return;
        if (!win.matchMedia) return;

        if (!this.osThemeMediaQuery) {
          this.osThemeMediaQuery = win.matchMedia('(prefers-color-scheme: dark)');
        }

        const applyFromOS = () => {
          const next = this.osThemeMediaQuery.matches ? 'dark' : 'light';
          this.applyTheme(next);
        };

        // Appliquer immédiatement
        applyFromOS();

        // Écouter les changements
        this.osThemeHandler = applyFromOS;
        this.osThemeMediaQuery.addEventListener('change', this.osThemeHandler);
      } catch (e) { console.debug('[theme] OS theme sync setup failed:', e); }
    },

    /**
     * Arrête la synchronisation avec les préférences système
     */
    stopOSThemeSync() {
      try {
        if (!this.osThemeMediaQuery) return;
        
        if (this.osThemeHandler) this.osThemeMediaQuery.removeEventListener('change', this.osThemeHandler);
        
        this.osThemeMediaQuery = null;
        this.osThemeHandler = null;
      } catch (e) { console.debug('[theme] OS theme sync cleanup failed:', e); }
    },

    /**
     * Initialise le thème au chargement
     */
    init() {
      try {
        const stored = localStorage.getItem('theme');
        if (stored === 'dark' || stored === 'light') {
          this.applyTheme(stored);
          return;
        }
      } catch (e) { console.debug('[theme] localStorage read failed:', e); }

      // Sinon, utiliser la préférence système
      const initial = this.getInitialTheme();
      this.applyTheme(initial);
    },

    /**
     * Bascule entre les thèmes
     */
    toggle() {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      
      this.applyTheme(next);

      try { 
        localStorage.setItem('theme', next); 
      } catch (e) { console.debug('[theme] localStorage write failed:', e); }
      
      try { 
        this.stopOSThemeSync(); 
      } catch (e) { console.debug('[theme] OS sync stop failed:', e); }
    }
  };

  // Exposer le module globalement
  win.ThemeManager = ThemeManager;

})(window);
