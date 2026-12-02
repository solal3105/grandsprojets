/* ============================================================================
   ÉCRANS VUE - essai de migration, un écran à la fois
   Un écran réécrit en Vue (admin-src/, construit dans admin/vue/) remplace
   l'ancien seulement si on l'a demandé : ?vue=1 dans l'adresse l'active pour
   ce navigateur, ?vue=0 revient à l'ancien. Par défaut, rien ne change.
   ============================================================================ */

import { store } from './store.js';
import * as api from './api.js';
import { toast, confirm, formatDate } from './components/ui.js';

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

/** Démonte l'écran Vue affiché, s'il y en a un. */
export function demonterEcranVue() {
  if (_demonter) { _demonter(); _demonter = null; }
}

/** Monte l'écran Vue `nom` dans le conteneur de la console. */
export async function monterEcranVue(nom, conteneur) {
  demonterEcranVue();
  conteneur.innerHTML = '';
  const module = await import(`/admin/vue/${nom}.js`);
  _demonter = module.monter(conteneur, { store, api, toast, confirm, formatDate });
}
