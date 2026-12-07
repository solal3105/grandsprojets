// Dépose l'espace de démonstration essai-cremieu : fichiers dans le stockage, puis lignes de la base.
// Lancement depuis la racine du dépôt grandsprojets : npx netlify dev:exec node demo-data/essai-cremieu/publier.mjs
import { readdir, readFile } from 'node:fs/promises';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const VILLE = 'essai-cremieu';
const DOSSIER = `demo/${VILLE}/op-2026-12`;
const SUPA = 'https://wqqsuybmyqemhojsamgq.supabase.co';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY absente : lancez le script sous « npx netlify dev:exec ».');

const TYPES = { geojson: 'application/json', md: 'text/markdown; charset=utf-8', jpg: 'image/jpeg', pdf: 'application/pdf' };
async function deposer(bucket, chemin, fichier) {
  const res = await fetch(`${SUPA}/storage/v1/object/${bucket}/${chemin}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, apikey: key, 'Content-Type': TYPES[fichier.split('.').pop()], 'x-upsert': 'true', 'Cache-Control': 'max-age=300' },
    body: await readFile(fichier),
  });
  if (!res.ok) throw new Error(`${bucket}/${chemin} : ${res.status} ${await res.text()}`);
  console.log('déposé', `${bucket}/${chemin}`);
}

const projets = JSON.parse(await readFile(join(ICI, 'projets.json'), 'utf8'));
const modules = JSON.parse(await readFile(join(ICI, 'modules.json'), 'utf8'));

for (const f of projets.fichiers) {
  const cible = f.startsWith('docs/') ? f : basename(f);
  await deposer('uploads', `${DOSSIER}/${cible}`, join(ICI, f));
}
for (const f of await readdir(join(ICI, 'travaux'))) {
  await deposer('travaux-geojson', `${VILLE}/${f}`, join(ICI, 'travaux', f));
}

const entetes = { Authorization: `Bearer ${key}`, apikey: key, 'Content-Type': 'application/json' };
async function appel(methode, chemin, corps, prefer = 'return=minimal') {
  const res = await fetch(`${SUPA}/rest/v1/${chemin}`, {
    method: methode, headers: { ...entetes, Prefer: prefer }, body: corps ? JSON.stringify(corps) : undefined,
  });
  if (!res.ok) throw new Error(`${methode} ${chemin} : ${res.status} ${await res.text()}`);
  return prefer.includes('representation') ? res.json() : null;
}
const sansCle = (lignes) => lignes.map(({ cle, ...l }) => l);

await appel('POST', 'city_modules?on_conflict=ville,module_key', modules.city_modules, 'resolution=merge-duplicates,return=minimal');
await appel('POST', 'participer_settings?on_conflict=ville', modules.participer_settings, 'resolution=merge-duplicates,return=minimal');
await appel('POST', 'participer_compteurs?on_conflict=ville,annee', modules.participer_compteurs, 'resolution=merge-duplicates,return=minimal');

// L'espace est vidé de ses anciennes lignes (dont le projet unique de la génération automatique).
const anciens = await appel('GET', `contribution_uploads?ville=eq.${VILLE}&select=id`, null, 'return=representation');
if (anciens.length) await appel('DELETE', `consultation_dossiers?contribution_id=in.(${anciens.map((a) => a.id).join(',')})`);
for (const table of ['participer_events', 'participer_signalements', 'participer_categories', 'participer_statuts', 'city_travaux', 'contribution_uploads', 'category_icons']) {
  await appel('DELETE', `${table}?ville=eq.${VILLE}`);
}

await appel('POST', 'category_icons', projets.category_icons);
const ecrits = await appel('POST', 'contribution_uploads?select=id,project_name', sansCle(projets.contribution_uploads), 'return=representation');
const idDe = Object.fromEntries(ecrits.map((c) => [c.project_name, c.id]));
const dossiers = sansCle(projets.consultation_dossiers).map((d) => {
  if (!idDe[d.project_name]) throw new Error(`projet introuvable pour le dossier : ${d.project_name}`);
  return { ...d, contribution_id: idDe[d.project_name] };
});
await appel('POST', 'consultation_dossiers', dossiers);
console.log('écrit projets', ecrits.length, 'dossiers', dossiers.length);

for (const table of ['city_travaux', 'participer_statuts', 'participer_categories', 'participer_signalements', 'participer_events']) {
  await appel('POST', table, modules[table]);
  console.log('écrit', table, modules[table].length);
}
// Un déclencheur remet « approved » à false à l'insertion des chantiers : on les valide ensuite.
await appel('PATCH', `city_travaux?ville=eq.${VILLE}`, { approved: true });
// Les projets sont publiés explicitement.
await appel('PATCH', `contribution_uploads?ville=eq.${VILLE}`, { approved: true });
console.log('terminé');
