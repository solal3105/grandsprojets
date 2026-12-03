// @ts-check
import { test, expect } from '@playwright/test';
import {
  FILTERS, displayName, filterSpaces, changeLabel, fichesLabel, authorLabel, confirmCopy,
} from '../admin-src/src/ecrans/referencement/modele.js';

/**
 * Référencement : les calculs et les textes de la page (recherche, onglets,
 * libellés, confirmation), essayés en pur JS. La page les lit
 * dans admin-src/src/ecrans/referencement/modele.js.
 */

test.describe('19.3 - Référencement : calculs et textes', () => {

  const ROWS = [
    { ville: 'metropole-lyon', brand_name: 'Métropole de Lyon', indexable: true, fiches_publiques: 312 },
    { ville: 'france', brand_name: 'Carte de france des projets', indexable: false, fiches_publiques: 700 },
    { ville: 'essai-albi', brand_name: 'Albi', indexable: true, fiches_publiques: 0 },
    { ville: 'test-e2e', brand_name: '', indexable: false, fiches_publiques: 1 },
  ];

  test('19.3.1 - La recherche ignore la casse et les accents, sur le nom comme sur le code', () => {
    expect(filterSpaces(ROWS, { query: '  Métropole DE Lyon ' }).map((r) => r.ville)).toEqual(['metropole-lyon']);
    expect(filterSpaces(ROWS, { query: 'METROPOLE' }).map((r) => r.ville)).toEqual(['metropole-lyon']);
    expect(filterSpaces(ROWS, { query: 'métro' }).map((r) => r.ville)).toEqual(['metropole-lyon']);
    expect(filterSpaces(ROWS, { query: 'essai' }).map((r) => r.ville)).toEqual(['essai-albi']);
    expect(filterSpaces(ROWS, { query: 'zzz' })).toEqual([]);
  });

  test('19.3.2 - Les onglets filtrent, et la liste est triée par code', () => {
    expect(filterSpaces(ROWS).map((r) => r.ville)).toEqual(['essai-albi', 'france', 'metropole-lyon', 'test-e2e']);
    expect(filterSpaces(ROWS, { filter: FILTERS.on }).map((r) => r.ville)).toEqual(['essai-albi', 'metropole-lyon']);
    expect(filterSpaces(ROWS, { filter: FILTERS.off }).map((r) => r.ville)).toEqual(['france', 'test-e2e']);
    expect(filterSpaces(ROWS, { filter: FILTERS.off, query: 'test' }).map((r) => r.ville)).toEqual(['test-e2e']);
    // Un réglage absent (ancienne ligne) compte comme proposé : c'est la valeur par défaut en base
    expect(filterSpaces([{ ville: 'x', brand_name: 'X' }], { filter: FILTERS.on })).toHaveLength(1);
  });

  test('19.3.3 - Les libellés sont des phrases, avec le bon pluriel', () => {
    expect(displayName(ROWS[3])).toBe('test-e2e');
    expect(displayName(ROWS[0])).toBe('Métropole de Lyon');
    expect(changeLabel(false)).toBe('retiré des moteurs');
    expect(fichesLabel(0)).toBe('Aucune fiche publique');
    expect(fichesLabel(1)).toBe('1 fiche publique');
    expect(fichesLabel(2)).toBe('2 fiches publiques');
    expect(fichesLabel(1234)).toMatch(/^1[   ]234 fiches publiques$/);
    expect(authorLabel('solal@example.org')).toBe('par solal@example.org');
    expect(authorLabel(null)).toBe('depuis la base');
  });

  test('19.3.4 - La confirmation nomme l\'espace, la conséquence, et le bouton dit ce qui va se passer', () => {
    const off = confirmCopy(ROWS[0], false);
    expect(off.title).toBe('Retirer Métropole de Lyon des moteurs de recherche ?');
    expect(off.message).toContain('ses 312 fiches publiques');
    expect(off.message).toContain('restent consultables par lien');
    expect(off.confirmLabel).toBe('Retirer des moteurs');

    const on = confirmCopy(ROWS[1], true);
    expect(on.title).toBe('Proposer Carte de france des projets aux moteurs de recherche ?');
    expect(on.message).toContain('reviendront dans le plan du site');
    expect(on.confirmLabel).toBe('Proposer aux moteurs');

    // Sans fiche, on ne parle que de la page de ville
    const empty = confirmCopy(ROWS[2], false);
    expect(empty.message.startsWith('Sa page de ville sortira')).toBe(true);
    expect(empty.message).not.toContain('fiche');
  });
});
