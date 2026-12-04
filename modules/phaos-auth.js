// modules/phaos-auth.js
// SSO Phaos → Open Projets via iframe + postMessage
//
// Rôle : quand la carte tourne dans une iframe Phaos, recevoir le token Azure B2C
// envoyé par Phaos via postMessage et l'échanger contre une session Supabase
// (/api/auth/token). La carte ne l'attend pas : elle s'affiche tout de suite et
// suit la session quand elle arrive (onAuthStateChange du client de auth.js).
//
// Utilisé uniquement quand window.self !== window.top (iframe Phaos).
// En navigation directe (hors iframe), ce module n'a aucun effet.
//
// Intégration : chargé par carte-src/index.html après auth.js (defer).
//

;(function (win) {
  'use strict';

  // ── Origines autorisées pour postMessage ────────────────────────────────────
  // Domaines de l'app Phaos. C'est le garde-fou de sécurité réel du SSO :
  // tout message provenant d'une autre origine est ignoré.
  const PHAOS_ORIGINS = [
    'https://phaos.groupe-helios.com',       // prod
    'https://phaos-qa.groupe-helios.com',    // QA
    'http://localhost:3001',                 // dev local + tests E2E
    'http://localhost:8888',                 // dev local (netlify dev)
  ];

  const AUTH_TOKEN_URL = '/api/auth/token';

  // ── Détection iframe Phaos ──────────────────────────────────────────────────
  // Le seul critère fiable est `window.self !== window.top` (on est dans une iframe).
  // La sécurité repose sur la validation de `event.origin` du postMessage (whitelist
  // PHAOS_ORIGINS, garantie par le navigateur, non falsifiable) - PAS sur le referrer.
  //
  // document.referrer est volontairement traité comme un signal optionnel : il est
  // souvent VIDE dans l'iframe quand le parent (Phaos QA/prod) applique une
  // Referrer-Policy stricte (no-referrer / same-origin). S'y fier bloquait tout le SSO.
  // On l'utilise uniquement comme filtre négatif : si un referrer est présent ET pointe
  // vers un parent connu non-Phaos (ex : openprojets.com/), on reste no-op pour
  // éviter d'écouter inutilement. Referrer vide → on active (cas Phaos réel).
  function detectPhaosIframe() {
    if (win.self === win.top) return false;
    try {
      const referrerOrigin = document.referrer ? new URL(document.referrer).origin : '';
      if (referrerOrigin && !PHAOS_ORIGINS.includes(referrerOrigin)) return false;
    } catch {
      // referrer illisible → on continue : l'origin du postMessage tranchera
    }
    return true;
  }

  const isInPhaosIframe = detectPhaosIframe();

  if (!isInPhaosIframe) {
    win.PhaosAuth = { isHost: () => false };
    return;
  }

  console.log('[PhaosAuth] Mode iframe Phaos détecté - en attente du token');

  // ── Gestion du renouvellement ────────────────────────────────────────────────
  // Timer qui envoie TOKEN_EXPIRED ~60s avant que la session Supabase expire.
  // Phaos rafraîchit son token Azure si besoin et renvoie un ID_TOKEN → on reboucle.
  let renewalTimerId = null;
  let phaosOrigin = null; // domaine Phaos mémorisé à la première réception d'un ID_TOKEN

  function scheduleRenewal(expiresIn) {
    if (renewalTimerId) clearTimeout(renewalTimerId);
    const delayMs = Math.max((expiresIn - 60) * 1000, 0);
    renewalTimerId = setTimeout(() => {
      console.log('[PhaosAuth] Session Supabase bientôt expirée - notification Phaos');
      try {
        win.parent.postMessage({ type: 'TOKEN_EXPIRED' }, phaosOrigin ?? PHAOS_ORIGINS[0]);
      } catch (err) {
        console.error('[PhaosAuth] Impossible de notifier Phaos :', err.message);
      }
    }, delayMs);
  }

  // ── Échange de token ─────────────────────────────────────────────────────────
  async function exchangeToken(idToken, city) {
    const res = await fetch(AUTH_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken, city: city || null }),
    });

    if (!res.ok) {
      const { error } = await res.json().catch(() => ({}));
      throw new Error(`auth-token HTTP ${res.status}: ${error ?? 'inconnu'}`);
    }

    return res.json(); // { access_token, refresh_token, expires_in }
  }

  // ── Initialisation de la session Supabase ────────────────────────────────────
  async function applySession(idToken) {
    // La ville vient du chemin /ville/{ville}/… ; l'ancien ?city= reste lu
    // pour une iframe Phaos qui n'aurait pas encore changé d'adresse.
    const pathCity = /^\/ville\/([a-z0-9-]+)\//i.exec(win.location.pathname)?.[1]?.toLowerCase() || null;
    const city = pathCity || new URLSearchParams(win.location.search).get('city') || null;
    const { access_token, refresh_token, expires_in } = await exchangeToken(idToken, city);

    // win.__supabaseClient est initialisé par auth.js, chargé avant phaos-auth.js
    const client = win.__supabaseClient;
    if (!client) throw new Error('__supabaseClient introuvable - auth.js non chargé ?');

    const { error } = await client.auth.setSession({ access_token, refresh_token });
    if (error) throw error;

    console.log('[PhaosAuth] Session Supabase active');
    scheduleRenewal(expires_in);
    return true;
  }

  // ── Listener postMessage ─────────────────────────────────────────────────────
  // Un échec laisse la carte comme elle est, hors session : l'utilisateur voit
  // l'état non connecté plutôt qu'un écran vide. Un nouvel ID_TOKEN (renouvellement)
  // refait l'échange.
  win.addEventListener('message', async (event) => {
    // ① Valider l'origine
    if (PHAOS_ORIGINS.length > 0 && !PHAOS_ORIGINS.includes(event.origin)) {
      // Log silencieux - des messages légitimes d'autres origines existent (extensions, etc.)
      return;
    }

    if (!event.data || event.data.type !== 'ID_TOKEN') return;
    if (typeof event.data.idToken !== 'string' || !event.data.idToken) return;

    console.log('[PhaosAuth] ID_TOKEN reçu depuis', event.origin);
    phaosOrigin = event.origin;
    try {
      await applySession(event.data.idToken);
    } catch (err) {
      console.error('[PhaosAuth] Échec échange token :', err.message);
    }
  });

  // ── API publique ─────────────────────────────────────────────────────────────
  win.PhaosAuth = {
    /**
     * Vrai une fois qu'un jeton est arrivé d'une origine de PHAOS_ORIGINS : la
     * page qui nous encadre est bien Phaos, pas un autre site.
     */
    isHost: () => phaosOrigin !== null,
  };

}(window));
