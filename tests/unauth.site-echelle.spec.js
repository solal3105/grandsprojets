// @ts-check
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { TAILLES_TEXTE, cn } from '../home-src/src/lib/utils.js';

/**
 * L'échelle des textes du site vitrine (`--text-*` du `@theme` de
 * home-src/src/style.css) et la fusion de classes que lisent ses composants
 * partagés (alias `cn` de home-src/vite.config.js). Une taille de l'échelle
 * que la fusion ne connaît pas est prise pour une couleur : un bouton ou un
 * accordéon garde alors sa propre taille à côté de celle du site.
 *
 * Section : 0.107 - L'échelle des textes du site
 */

const echelle = () => [...readFileSync('home-src/src/style.css', 'utf8').matchAll(/^\s*--text-([a-z]+):/gm)].map((m) => m[1]);

test.describe('0.107 - L\'échelle des textes du site', () => {
  test('0.107.1 - la fusion connaît chaque taille de l\'échelle, et rien d\'autre', () => {
    expect(TAILLES_TEXTE).toEqual(echelle());
  });

  test('0.107.2 - une taille du site remplace celle du composant, sans toucher à la couleur', () => {
    for (const t of TAILLES_TEXTE) {
      expect(cn('text-sm text-ink', `text-${t}`)).toBe(`text-ink text-${t}`);
    }
    expect(cn('text-legende', 'text-white/70')).toBe('text-legende text-white/70');
  });
});
