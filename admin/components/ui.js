/* ============================================================================
   Outils partagés de l'administration : messages, confirmation, panneau
   latéral, échappement et dates.
   Les messages et la confirmation sont affichés par le cadre (admin-src),
   qui s'inscrit ici en montant (admin/vue-ecrans.js). Le panneau latéral et
   l'échappement servent à Diagnostic terrain, seule page encore écrite en
   HTML, et partent avec elle.
   ============================================================================ */

let _cadre = null;
export function setCadreAffichage(cadre) { _cadre = cadre; }

/* ── Messages et confirmation, affichés par le cadre ── */

export function toast(message, type = 'info') {
  _cadre?.toast(message, type);
}

/** Demande une confirmation ; la promesse rend true si la personne confirme. */
export function confirm({ title, message, confirmLabel = 'Confirmer', danger = false }) {
  return _cadre ? _cadre.confirm({ title, message, confirmLabel, danger }) : Promise.resolve(false);
}

/* ── Slide Panel ── */

export const slidePanel = {
  open({ title, body, footer, onClose }) {
    const panel = document.getElementById('adm-slide-panel');
    const content = document.getElementById('adm-slide-content');
    const backdrop = document.getElementById('adm-slide-backdrop');
    if (!panel || !content) return;

    content.innerHTML = `
      <div class="adm-slide-panel__header">
        <span class="adm-slide-panel__title">${esc(title)}</span>
        <button class="adm-btn adm-btn--ghost adm-btn--icon" id="adm-slide-close" aria-label="Fermer">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="adm-slide-panel__body">${body}</div>
      ${footer ? `<div class="adm-slide-panel__footer">${footer}</div>` : ''}
    `;

    panel.setAttribute('aria-hidden', 'false');

    const close = () => {
      panel.setAttribute('aria-hidden', 'true');
      if (onClose) onClose();
    };

    content.querySelector('#adm-slide-close').onclick = close;
    backdrop.onclick = close;

    // Le pied est rendu à part : ses boutons se relient dans le pied, jamais
    // par une recherche dans tout le panneau, dont le corps peut afficher le
    // texte d'un contributeur.
    return { close, content, footer: content.querySelector('.adm-slide-panel__footer') };
  },

  close() {
    const panel = document.getElementById('adm-slide-panel');
    if (panel) panel.setAttribute('aria-hidden', 'true');
  },
};

/* ── Formatting helpers ── */

export function esc(str) {
  if (!str) return '';
  // Échappe TOUS les caractères HTML dangereux, guillemets compris - sûr aussi bien
  // en contenu texte qu'en VALEUR D'ATTRIBUT (évite les breakouts `"`/`'`).
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Échappement d'attribut - désormais identique à esc() (qui couvre les guillemets).
 *  Conservé comme marqueur d'intention sur les sinks d'attribut. */
export function escAttr(str) {
  return esc(str);
}

/**
 * Valide/nettoie une URL avant injection en href/src.
 * Allowlist de schémas : bloque `javascript:`, `data:text/html`, etc.
 * Retourne '' si l'URL est dangereuse. Aligné sur window.SecurityUtils.sanitizeUrl (carte).
 */
export function sanitizeUrl(url) {
  if (!url) return '';
  const urlStr = String(url).trim();
  // URLs relatives (chemin, ancre, query) - sûres
  if (urlStr.startsWith('/') || urlStr.startsWith('#') || urlStr.startsWith('?')) return urlStr;
  try {
    const parsed = new URL(urlStr);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) return urlStr;
  } catch {
    // Pas de schéma explicite (ex: "page.html") - accepter si aucun schéme dangereux
    if (!/^[a-z][a-z0-9+.-]*:/i.test(urlStr)) return urlStr;
  }
  console.warn('[ui] URL dangereuse bloquée:', url);
  return '';
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** « 14 sept. 2026 à 11:50 » : pour un journal, le jour seul ne suffit pas. */
export function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '-';
  const day = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${day} à ${time}`;
}
