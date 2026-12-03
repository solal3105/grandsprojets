/* ============================================================================
   ÉCRANS DE L'ADMINISTRATION
   Le cadre (menu, espace, compte, messages, confirmation) et les pages sont
   écrits en Vue dans admin-src/ et construits dans admin/vue/. Chaque module
   construit expose `monter(conteneur, contexte)` : il reçoit ce que
   l'administration partage (store, appels, routeur, messages, dialogue) et
   rend la fonction qui le démonte.
   ============================================================================ */

import { store } from './store.js';
import { router } from './router.js';
import * as api from './api.js';
import { toast, confirm, formatDate, formatDateTime, setCadreAffichage } from './components/ui.js';

let _demonter = null;

/** Ferme la session et ramène à la page de connexion. */
async function deconnecter() {
  try {
    const client = window.AuthModule?.getClient();
    if (client) await client.auth.signOut();
  } catch (e) { console.warn('[administration] déconnexion', e); }
  // Poste partagé : sans ce reset, la session suivante serait attribuée au
  // compte qui vient de se déconnecter.
  window.OPAnalytics?.reset();
  window.location.href = '/login/';
}

/**
 * Monte le cadre de l'administration. Il affiche ensuite les messages et les
 * confirmations de toutes les pages, Diagnostic terrain compris, qui les
 * demande à components/ui.js.
 */
export async function monterCadre() {
  const module = await import('/admin/vue/cadre.js');
  module.monter(document.body, {
    store, api, router, toast, confirm,
    compte: { deconnecter, basculerTheme: () => window.ThemeManager?.toggle() },
  });
  setCadreAffichage({ toast: module.toast, confirm: module.confirm });
}

// Chaque demande d'écran porte un numéro : un écran dont le module arrive
// après qu'on a demandé une autre page (changement d'espace puis navigation)
// n'est jamais monté, sinon deux écrans se superposeraient.
let _demande = 0;

/** Démonte l'écran affiché, s'il y en a un, et annule celui qui se charge. */
export function demonterEcran() {
  _demande++;
  if (_demonter) { _demonter(); _demonter = null; }
}

/** Monte l'écran `nom` dans le conteneur de l'administration ; il lit lui-même son adresse. */
export async function monterEcran(nom, conteneur) {
  demonterEcran();
  const numero = _demande;
  conteneur.innerHTML = '';
  const module = await import(`/admin/vue/${nom}.js`);
  if (numero !== _demande) return;
  _demonter = module.monter(conteneur, {
    store, api, router, toast, confirm, formatDate, formatDateTime,
  });
}
