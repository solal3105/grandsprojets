/* ============================================================================
   EDGE FUNCTION - Les adresses courtes : /l/{code}

   Renvoie le visiteur vers l'adresse marquée enregistrée par la page /lien
   (table share_links). Les marqueurs utm_* voyagent dans la redirection, donc
   PostHog voit arriver la visite avec sa campagne, comme si le lien long avait
   été cliqué directement.

   Redirection temporaire, jamais permanente : un 301 se grave dans le cache
   des navigateurs et interdirait de corriger une cible mal saisie.

   Adresse inconnue : la page de carte-src qui dit quoi faire, en 404 et hors
   des moteurs.
   ============================================================================ */

import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../cartes/catalogue.js';

const CODE_VALIDE = /^[a-z0-9][a-z0-9-]{1,39}$/;

/* La page d'une adresse inconnue est celle de carte-src (lien-inconnu.html,
   réécrite par _redirects) : elle relit le code dans l'adresse. Le serveur
   n'en change que le statut et la met hors des moteurs. */
async function pageInconnue(context) {
  const entetes = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' };
  try {
    const page = await context.next();
    if (page.ok) return new Response(page.body, { status: 404, headers: entetes });
  } catch {
    // La page manque (build absent) : le message seul
  }
  return new Response("<!doctype html><meta charset=\"utf-8\"><title>Ce lien n'existe pas | Open Projets</title><h1>Ce lien n'existe pas</h1><p><a href=\"/\">Voir la page d'accueil</a></p>", { status: 404, headers: entetes });
}

export default async (request, context) => {
  const url = new URL(request.url);
  let code = '';
  try {
    code = decodeURIComponent(url.pathname.replace(/^\/l\//, '').replace(/\/$/, '')).toLowerCase();
  } catch {
    // Un % mal formé ne fait pas tomber la fonction : l'adresse est inconnue
  }
  if (!CODE_VALIDE.test(code)) return pageInconnue(context);

  let cible = '';
  try {
    const api = new URL(`${SUPABASE_URL}/rest/v1/share_links`);
    api.searchParams.set('select', 'target_url');
    api.searchParams.set('code', `eq.${code}`);
    api.searchParams.set('limit', '1');
    const r = await fetch(api.toString(), {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    });
    if (r.ok) {
      const rows = await r.json();
      cible = Array.isArray(rows) && rows.length ? String(rows[0].target_url || '') : '';
    }
  } catch {
    cible = '';
  }

  if (!cible.startsWith('https://')) return pageInconnue(context);

  return new Response(null, {
    status: 302,
    headers: {
      location: cible,
      // Assez court pour qu'une correction se propage dans la journée.
      'cache-control': 'public, max-age=300',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
};

export const config = { path: '/l/*' };
