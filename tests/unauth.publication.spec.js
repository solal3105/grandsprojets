// @ts-check
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { ENTREES } from '../scripts/publication-entrees.mjs';

/**
 * Ce que Netlify publie : la liste d'entrées de scripts/publication-entrees.mjs, recopiée par scripts/publier.mjs.
 * Le dépôt entier n'est plus en ligne ; ces essais tiennent la liste à jour
 * avec ce que les pages et les réécritures demandent, sans construire le site.
 */

// Le premier segment d'un chemin servi : « /home/index.html » donne « home ».
const racine = (chemin) => chemin.replace(/^\//, '').split('/')[0];
const publie = (chemin) => ENTREES.some((e) => e === racine(chemin) || chemin.replace(/^\//, '') === e);

test.describe('0.106 Publication : seul ce que le site sert est en ligne', () => {
  test('0.106.1 chaque réécriture vers un fichier mène à une entrée publiée', () => {
    const cibles = fs.readFileSync('_redirects', 'utf8').split('\n')
      .map((l) => l.split('#')[0].trim().split(/\s+/))
      .filter((l) => l.length >= 3 && /^20[01]/.test(l[2]) && l[1].startsWith('/') && !l[1].startsWith('/.netlify'))
      .map((l) => l[1]);
    expect(cibles.length).toBeGreaterThan(20);
    expect(cibles.filter((c) => !publie(c))).toEqual([]);
  });

  test('0.106.2 les scripts et feuilles partagés chargés par les pages sont publiés', () => {
    const pages = ['carte-src/index.html', 'carte-src/fiche.html', 'carte-src/ville.html', 'admin-src/index.html', 'home-src/index.html'];
    const chemins = pages.flatMap((p) => [...fs.readFileSync(p, 'utf8').matchAll(/(?:src|href)="(\/(?:modules|charte|img|video)\/[^"]+)"/g)].map((m) => m[1]));
    expect(chemins.length).toBeGreaterThan(5);
    expect(chemins.filter((c) => !publie(c))).toEqual([]);
  });

  test('0.106.3 rien de privé n’est publié', () => {
    for (const prive of ['node_modules', 'tests', 'supabase', 'netlify', 'scripts', 'docs', 'CLAUDE.md', 'package.json', 'home-src', 'admin-src', 'carte-src']) {
      expect(ENTREES).not.toContain(prive);
    }
  });
});
