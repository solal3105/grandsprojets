#!/usr/bin/env node
/**
 * Rassemble dans publication/ ce que le site sert, et rien d'autre.
 *
 * Netlify publie ce dossier (netlify.toml, `publish`). Le dépôt entier n'est
 * donc plus en ligne : ni node_modules, ni les essais, ni le SQL, ni les notes
 * internes. Une liste d'entrées autorisées plutôt qu'une liste d'exclusions :
 * un nouveau dossier du dépôt reste privé tant qu'on ne l'ajoute pas à
 * scripts/publication-entrees.mjs.
 *
 * Lancé en fin de `command` du déploiement, après les trois builds (site,
 * administration, carte). En local, `netlify dev` sert la racine du dépôt
 * (`[dev]` de netlify.toml) : les chemins sont les mêmes des deux côtés.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENTREES } from './publication-entrees.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SORTIE = path.join(RACINE, 'publication');

// Un build manquant ferait un site à moitié vide : on s'arrête plutôt.
const BUILDS = ['home/index.html', 'home/404.html', 'admin/index.html', 'carte-publique/index.html'];

const manquants = BUILDS.filter((f) => !fs.existsSync(path.join(RACINE, f)));
if (manquants.length) {
  console.error(`[publier] build absent : ${manquants.join(', ')}`);
  process.exit(1);
}

fs.rmSync(SORTIE, { recursive: true, force: true });
for (const entree of ENTREES) {
  const source = path.join(RACINE, entree);
  if (!fs.existsSync(source)) {
    console.error(`[publier] entrée introuvable : ${entree}`);
    process.exit(1);
  }
  fs.cpSync(source, path.join(SORTIE, entree), { recursive: true });
}
// La page introuvable du site, aussi à la racine : Netlify la sert pour toute
// réécriture qui mène à un fichier absent (un guide /ressources/… inconnu),
// là où la dernière règle de _redirects ne passe pas.
fs.copyFileSync(path.join(RACINE, 'home/404.html'), path.join(SORTIE, '404.html'));
console.log(`[publier] ${ENTREES.length} entrées copiées dans publication/`);
