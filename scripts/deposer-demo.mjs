// Dépose les fichiers d'un dossier local dans un espace qu'Open Projets prépare, par
// la fonction Supabase depot-demo (supabase/functions/depot-demo/depot.mjs).
//
//   1. Ouvrir un dépôt, par une connexion à la base :
//        select public.ouvrir_depot_demo('essai-ma-commune');
//   2. JETON_DEPOT_DEMO=<jeton> node scripts/deposer-demo.mjs <dossier> <destination>
//      destination : uploads/demo/essai-ma-commune[/sous-dossier]
//                 ou travaux-geojson/essai-ma-commune[/sous-dossier]
//
// Chaque fichier garde son chemin relatif au dossier. Un fichier déjà en ligne
// n'est pas remplacé (il est signalé, le dépôt continue) : une nouvelle version
// prend un nouveau nom. Rend l'adresse publique de chaque fichier déposé.

import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { SUPABASE_URL } from '../netlify/lib/supabase-public.mjs';

const [dossier, destination] = process.argv.slice(2);
const jeton = process.env.JETON_DEPOT_DEMO;
if (!dossier || !destination || !jeton) {
  console.error('Usage : JETON_DEPOT_DEMO=<jeton> node scripts/deposer-demo.mjs <dossier> <destination>');
  process.exit(2);
}

const fichiers = (await readdir(dossier, { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name))
  .sort();

let echecs = 0;
for (const fichier of fichiers) {
  const chemin = `${destination.replace(/\/+$/, '')}/${relative(dossier, fichier).split(sep).join('/')}`;
  const r = await fetch(`${SUPABASE_URL}/functions/v1/depot-demo?chemin=${encodeURIComponent(chemin)}`, {
    method: 'PUT',
    headers: { 'x-jeton-depot': jeton },
    body: await readFile(fichier),
  });
  const reponse = await r.json().catch(() => ({ erreur: `réponse ${r.status}` }));
  if (r.status === 201) console.log(reponse.url);
  else {
    if (r.status !== 409) echecs += 1;
    console.error(`${r.status} ${chemin} : ${reponse.erreur}`);
  }
}
process.exit(echecs ? 1 : 0);
