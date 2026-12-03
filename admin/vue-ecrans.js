/* ============================================================================
   ÉCRANS VUE - essai de migration, un écran à la fois
   Un écran réécrit en Vue (admin-src/, construit dans admin/vue/) remplace
   l'ancien seulement si on l'a demandé : ?vue=1 dans l'adresse l'active pour
   ce navigateur, ?vue=0 revient à l'ancien. Par défaut, rien ne change.
   ============================================================================ */

import { store } from './store.js';
import { router } from './router.js';
import * as api from './api.js';
import { toast, confirm, formatDate, formatDateTime, formatRelativeDate, setCadreAffichage } from './components/ui.js';
import { createMiniMap, pickBasemap, styleForBasemap } from './components/minimap.js';
import { ICON_CATALOG, ICON_GROUPS } from './components/icon-picker.js';
import { logout } from './components/sidebar.js';

const CLE = 'adm-vue';
let _demonter = null;

function _lireChoix() {
  const demande = new URLSearchParams(location.search).get('vue');
  try {
    if (demande === '1') localStorage.setItem(CLE, '1');
    if (demande === '0') localStorage.removeItem(CLE);
    return localStorage.getItem(CLE) === '1';
  } catch {
    return demande === '1';
  }
}

export const vueActive = _lireChoix();

// Les écrans Vue rangent autrement certaines pages (les catégories vivent dans
// Contributions) : la feuille de l'administration le sait par cette classe.
if (vueActive) document.documentElement.classList.add('adm-vue');

/**
 * Monte le cadre en Vue (menu latéral, barre du téléphone) à la place de
 * l'ancien, que la feuille de l'administration cache sous `.adm-vue`.
 */
export async function monterCadreVue() {
  const module = await import('/admin/vue/cadre.js');
  module.monter(document.body, {
    store, api, router, toast, confirm,
    compte: { deconnecter: logout, basculerTheme: () => window.ThemeManager?.toggle() },
  });
  // Les messages et confirmations de toutes les pages passent désormais par le cadre
  setCadreAffichage({ toast: module.toast, confirm: module.confirm });
}

// Chaque demande d'écran porte un numéro : un écran dont le module arrive
// après qu'on a demandé une autre page (changement d'espace puis navigation)
// n'est jamais monté, sinon deux écrans se superposeraient.
let _demande = 0;

/** Démonte l'écran Vue affiché, s'il y en a un, et annule celui qui se charge. */
export function demonterEcranVue() {
  _demande++;
  if (_demonter) { _demonter(); _demonter = null; }
}

/**
 * Monte l'écran Vue `nom` dans le conteneur de l'administration. Il reçoit ce
 * que l'administration partage : compte, appels, messages, dialogue, routeur,
 * l'adresse demandée (`parametres`) et les outils déjà écrits pour elle (carte
 * d'aperçu, catalogue d'icônes).
 */
export async function monterEcranVue(nom, conteneur, parametres = {}) {
  demonterEcranVue();
  const numero = _demande;
  conteneur.innerHTML = '';
  const module = await import(`/admin/vue/${nom}.js`);
  if (numero !== _demande) return;
  _demonter = module.monter(conteneur, {
    store, api, router, toast, confirm, formatDate, formatDateTime, formatRelativeDate, parametres,
    carte: { createMiniMap, pickBasemap, styleForBasemap },
    icones: { catalogue: ICON_CATALOG, groupes: ICON_GROUPS },
  });
}
