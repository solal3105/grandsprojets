// Dépôt d'un fichier dans un espace qu'Open Projets prépare : une démonstration, ou
// la carte d'une collectivité qui démarre (fonction Supabase depot-demo).
//
//   PUT /functions/v1/depot-demo?chemin=<compartiment>/<dossier de l'espace>/<fichier>
//   x-jeton-depot: <jeton rendu par public.ouvrir_depot_demo('<espace>')>
//   corps : le fichier
//
// Deux dossiers seulement, ceux qu'un tel espace lit :
// uploads/demo/<espace>/… (tracés, couvertures, articles, PDF, photos) et
// travaux-geojson/<espace>/… (chantiers). Le jeton ne vaut que pour un espace,
// trois heures. Un fichier déjà là n'est jamais remplacé : une nouvelle
// version prend un nouveau nom. Le type vient de l'extension, jamais de ce
// que l'appel déclare. Écrit sans Deno ni dépendance : la fonction le sert,
// les essais (tests/unauth.depot-demo.spec.js) le jouent dans Node.

export const OCTETS_MAX = 25 * 1024 * 1024;

const TYPES = {
  geojson: 'application/geo+json',
  json: 'application/json',
  md: 'text/markdown; charset=utf-8',
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const DOSSIERS = [
  { compartiment: 'uploads', prefixe: ['demo'] },
  { compartiment: 'travaux-geojson', prefixe: [] },
];

const ESPACE = /^[a-z0-9][a-z0-9-]*$/;
const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/;

/**
 * Lit le chemin demandé : { compartiment, espace, nom, type } ou { erreur }.
 * `nom` est le chemin dans le compartiment.
 */
export function lireChemin(chemin) {
  const segments = String(chemin ?? '').split('/');
  if (segments.length > 10 || segments.some((s) => !SEGMENT.test(s) || s.includes('..'))) {
    return { erreur: 'Chemin invalide' };
  }
  const [compartiment, ...reste] = segments;
  const dossier = DOSSIERS.find((d) => d.compartiment === compartiment
    && d.prefixe.every((p, i) => reste[i] === p));
  const espace = dossier && reste[dossier.prefixe.length];
  const fichier = dossier ? reste.slice(dossier.prefixe.length + 1) : [];
  if (!dossier || !ESPACE.test(espace ?? '') || fichier.length === 0) {
    return { erreur: 'Hors des dossiers d’un espace' };
  }
  const extension = fichier.at(-1).split('.').at(-1).toLowerCase();
  const type = fichier.at(-1).includes('.') ? TYPES[extension] : undefined;
  if (!type) return { erreur: `Type refusé (acceptés : ${Object.keys(TYPES).join(', ')})` };
  return { compartiment, espace, nom: reste.join('/'), type };
}

async function empreinte(jeton) {
  const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(jeton));
  return [...new Uint8Array(octets)].map((o) => o.toString(16).padStart(2, '0')).join('');
}

const reponse = (status, corps) => new Response(JSON.stringify(corps), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
});

/**
 * Traite un appel. `base` est l'adresse du projet Supabase, `cle` sa clé de
 * service, `fetch` celui qui parle au projet (remplacé dans les essais).
 */
export async function deposer(req, { base, cle, fetch = globalThis.fetch }) {
  if (req.method !== 'PUT') return reponse(405, { erreur: 'Déposer par PUT' });
  const jeton = req.headers.get('x-jeton-depot') ?? '';
  if (!/^[0-9a-f]{64}$/.test(jeton)) return reponse(401, { erreur: 'Jeton absent' });

  const lu = lireChemin(new URL(req.url).searchParams.get('chemin'));
  if (lu.erreur) return reponse(400, { erreur: lu.erreur });
  if (Number(req.headers.get('content-length') ?? 0) > OCTETS_MAX) {
    return reponse(413, { erreur: `Fichier de plus de ${OCTETS_MAX} octets` });
  }

  const service = { apikey: cle, Authorization: `Bearer ${cle}` };
  const filtre = new URLSearchParams({
    select: 'id,espace',
    empreinte: `eq.${await empreinte(jeton)}`,
    expire_at: `gt.${new Date().toISOString()}`,
  });
  const r = await fetch(`${base}/rest/v1/depot_demo_jetons?${filtre}`, { headers: service });
  if (!r.ok) return reponse(502, { erreur: 'Base injoignable' });
  const [ouvert] = await r.json();
  if (!ouvert) return reponse(401, { erreur: 'Jeton inconnu ou expiré' });
  if (ouvert.espace !== lu.espace) return reponse(403, { erreur: `Ce jeton ne vaut que pour ${ouvert.espace}` });

  const corps = await req.arrayBuffer();
  if (corps.byteLength > OCTETS_MAX) return reponse(413, { erreur: `Fichier de plus de ${OCTETS_MAX} octets` });
  if (corps.byteLength === 0) return reponse(400, { erreur: 'Fichier vide' });

  const envoi = await fetch(`${base}/storage/v1/object/${lu.compartiment}/${lu.nom}`, {
    method: 'POST',
    headers: { ...service, 'Content-Type': lu.type, 'x-upsert': 'false' },
    body: corps,
  });
  if (!envoi.ok) {
    const texte = await envoi.text();
    // Le stockage dit « Duplicate » (409, ou 400 selon sa version) pour un fichier déjà là
    if (envoi.status === 409 || /duplicate|already exists/i.test(texte)) {
      return reponse(409, { erreur: 'Fichier déjà là : un nouveau fichier prend un nouveau nom' });
    }
    return reponse(502, { erreur: `Stockage : ${envoi.status}` });
  }

  const chemin = `${lu.compartiment}/${lu.nom}`;
  const note = await fetch(`${base}/rest/v1/depot_demo_fichiers`, {
    method: 'POST',
    headers: { ...service, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ jeton_id: ouvert.id, espace: lu.espace, chemin, octets: corps.byteLength }),
  });
  if (!note.ok) return reponse(500, { erreur: 'Fichier déposé mais non noté', chemin });

  return reponse(201, { chemin, url: `${base}/storage/v1/object/public/${chemin}`, octets: corps.byteLength });
}
