import { store } from './store.js';
import { router } from './router.js';
import * as api from './api.js';
import { renderDiagnostic, destroyDiagnostic } from './sections/diagnostic.js';
import { esc } from './components/ui.js';
import { monterCadre, monterEcran, demonterEcran } from './vue-ecrans.js';

// Les sections de l'administration et leur écran (admin-src/, construit dans
// admin/vue/). Diagnostic terrain garde son code d'origine en attendant
// l'assistant qui le remplace.
const ECRANS_VUE = {
  contributions: 'contributions',
  participer: 'signalement',
  travaux: 'travaux',
  utilisateurs: 'utilisateurs',
  structure: 'structure',
  villes: 'villes',
  modules: 'modules',
  referencement: 'referencement',
};
const ECRANS = {
  ...Object.fromEntries(Object.entries(ECRANS_VUE).map(([section, nom]) => [section, (conteneur) => monterEcran(nom, conteneur)])),
  diagnostic: renderDiagnostic,
};

async function boot() {
  const splash = document.getElementById('adm-splash');

  // 0. Thème : celui de la carte (choix gardé, sinon celui du système)
  window.ThemeManager?.init();
  window.ThemeManager?.startOSThemeSync?.();

  try {
    // 1. Compte et profil
    const ok = await store.init();
    if (!ok) return; // renvoyé vers /login/

    // Un super administrateur n'a pas d'espace à lui : il arrive sur le premier
    if (!store.city) {
      const [premier] = await api.getAvailableCities().catch(() => []);
      if (premier) store.setCity(premier.value);
    }

    // Rattacher la mesure d'audience au compte : côté administration, savoir
    // QUELLE collectivité utilise quelle section est le seul angle qui a du sens.
    window.OPAnalytics?.identify(store.user?.id, {
      email: store.user?.email || null,
      role: store.role || null,
      city: store.city || null,
    });
    window.OPAnalytics?.setCity(store.city);

    // 2. Le cadre : menu, espace, compte, messages et confirmation
    await monterCadre();

    // 3. Routeur
    const main = document.getElementById('adm-content');
    router.setContainer(main);
    for (const [section, rendre] of Object.entries(ECRANS)) router.define(section, rendre);

    // Changer d'espace recharge la page ouverte
    store.subscribe(() => {
      window.OPAnalytics?.setCity(store.city);
      const section = router.currentSection || 'contributions';
      const rendre = ECRANS[section];
      if (!rendre) return;
      main.innerHTML = '';
      Promise.resolve(rendre(main)).finally(() => main.classList.remove('adm-content--refreshing'));
    });

    // Détruire la carte du diagnostic en quittant la section (WebGL + écouteurs)
    router.setBeforeNavigate((from, to) => {
      if (from === 'diagnostic' && to !== 'diagnostic') destroyDiagnostic();
      demonterEcran();
    });

    // 4. Départ
    router.start();

    if (splash) {
      splash.style.opacity = '0';
      setTimeout(() => splash.remove(), 300);
    }

  } catch (err) {
    console.error('[administration] démarrage', err);
    // `esc` vient d'un module déjà importé : pas de dépendance à une globale
    // qui pourrait manquer précisément quand le démarrage échoue.
    if (splash) splash.innerHTML = `<div class="adm-splash__erreur"><p><strong>L'administration ne s'est pas ouverte.</strong></p><p>${esc(err.message)}</p><a href="/admin/">Réessayer</a></div>`;
  }
}

boot();
