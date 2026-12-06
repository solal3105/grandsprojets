/* ============================================================================
   FONCTION DEMO-APERCU - route /api/demo-apercu/{espace}.jpg (GET)

   L'image de la carte d'une commune de démonstration, montrée dans le message
   envoyé au visiteur qui laisse son adresse : `demo-lead.mjs` la fait rendre
   avant l'envoi et ne la met dans le message que si elle existe. Le dessin
   est dans `lib/demo-apercu.mjs`.

   Rien que du public : les projets approuvés de l'espace, sa couleur, le
   contour de la commune (geo.api.gouv.fr) et le Plan IGN. Une seule adresse
   par espace : une demande qui porte des paramètres est refusée, pour qu'on
   ne fasse pas refaire le dessin à volonté, et le CDN garde l'image une
   semaine.
   ============================================================================ */

import { lireEntites } from './lib/geojson-aggregate.mjs';
import { enrichContribution, CONTRIBUTION_COLUMNS } from './lib/feature-enrich.mjs';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './lib/http.mjs';
import { adresseDuFond, cadrageApercu, composerApercu, couleurDuDessin } from './lib/demo-apercu.mjs';

const IMAGE_RE = /^(essai-[a-z0-9-]+)\.jpg$/;
const INSEE_RE = /^(?:\d{2}|2[AB])\d{3}$/i;

const SANS_CACHE = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' };
const refus = (status, texte) => new Response(texte, { status, headers: SANS_CACHE });

/** La couleur et le code INSEE de l'espace, `null` s'il n'existe pas. */
async function lireIdentite(ville) {
  const url = new URL('/rest/v1/city_branding', SUPABASE_URL);
  url.searchParams.set('select', 'primary_color,insee');
  url.searchParams.set('ville', `eq.${ville}`);
  const r = await fetch(url, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, Accept: 'application/json' } });
  if (!r.ok) throw new Error(`identité ${r.status}`);
  return (await r.json())[0] || null;
}

/** Le contour de la commune : un plus de l'image, jamais une condition. */
async function lireContour(insee) {
  if (!INSEE_RE.test(String(insee || ''))) return null;
  try {
    const r = await fetch(`https://geo.api.gouv.fr/communes/${insee}?format=geojson&geometry=contour`, { signal: AbortSignal.timeout(4000) });
    return r.ok ? (await r.json()).geometry || null : null;
  } catch {
    return null;
  }
}

export default async (req, context) => {
  if (req.method !== 'GET') return refus(405, 'Méthode non autorisée');
  const ville = IMAGE_RE.exec(context?.params?.image || '')?.[1];
  if (!ville || new URL(req.url).search) return refus(400, 'Adresse invalide');

  try {
    const [identite, entites] = await Promise.all([
      lireIdentite(ville),
      lireEntites({ table: 'contribution_uploads', select: CONTRIBUTION_COLUMNS, enrich: enrichContribution, ville, batchSize: 30 }),
    ]);
    const cadre = identite && cadrageApercu(entites);
    if (!cadre) return refus(404, 'Aucune carte à montrer');

    const [fond, contour] = await Promise.all([
      fetch(adresseDuFond(cadre), { signal: AbortSignal.timeout(8000) }).then((r) => {
        if (!r.ok || !(r.headers.get('content-type') || '').startsWith('image/')) throw new Error(`Plan IGN ${r.status}`);
        return r.arrayBuffer();
      }),
      lireContour(identite.insee),
    ]);
    const image = await composerApercu({ fond: Buffer.from(fond), entites, contour, couleur: couleurDuDessin(identite.primary_color), cadre });
    return new Response(image, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=86400',
        'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=604800, stale-while-revalidate=2592000',
      },
    });
  } catch (e) {
    console.error(`[demo-apercu] ${ville} :: ${e?.message}`);
    return refus(502, 'Image indisponible');
  }
};

export const config = { path: '/api/demo-apercu/:image' };
