// @ts-check
import { test, expect } from '@playwright/test';
import { lectureDeLaCoupe } from '../admin-src/src/ecrans/diagnostic/lib/coupe.js';

/**
 * 0.116 - Diagnostic terrain : la coupe d'une rue sous une réponse
 *
 * Le moteur envoie la coupe d'une rue (largeurs mesurées par le gestionnaire
 * de voirie) ; l'écran (CoupeReponse.vue) la dessine d'après cette lecture.
 * Rien n'y est estimé : ce qui n'est pas publié est dit, pas dessiné.
 */

// Cours Émile Zola à Villeurbanne, tel que le moteur l'envoie (Métropole de Lyon).
const ZOLA = {
  ref: 'profil_1#2', titre: 'Cours Emile Zola, Séquence 3 : Rue Francis de Pressensé → Avenue Henri Barbusse', largeur_m: 23.4, vitesse_kmh: 50, source: 'Métropole de Lyon',
  bandes: [
    { usage: 'trottoir', cote: 'gauche', largeur_m: 6.7 },
    { usage: 'hors_circulation', largeur_m: 2, dans_la_chaussee: true },
    { usage: 'voies', largeur_m: 7, voies: 2, circulation: 'double sens', dans_la_chaussee: true },
    { usage: 'bus', largeur_m: 3.2, voies: 1, dans_la_chaussee: true },
    { usage: 'trottoir', cote: 'droit', largeur_m: 4.5 },
  ],
};

test.describe('0.116 - Coupe d\'une rue', () => {
  test('0.116.1 - Les bandes gardent leur ordre, leur largeur et leur part de la rue', () => {
    const c = lectureDeLaCoupe(ZOLA);
    expect(c.total_m).toBe(23.4);
    expect(c.bandes.map((b) => b.intitule)).toEqual(['Trottoir de gauche', 'Chaussée hors circulation', 'Voies circulées (2 voies, double sens)', 'Couloir de bus (1 voie)', 'Trottoir de droite']);
    expect(Math.abs(c.bandes[2].part - 7 / 23.4)).toBeLessThan(1e-9);
    expect(c.bandes.every((b) => !b.etroit)).toBe(true);
    expect(c.notes).toEqual(['La place de chaque usage dans la chaussée n\'est pas publiée : ils sont posés côte à côte.']);
  });

  test('0.116.2 - Un trottoir sous 1,40 m est signalé, une bande étroite passe en légende', () => {
    const c = lectureDeLaCoupe({ titre: 'Rue des Charmettes', bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 1.1 }, { usage: 'chaussee', largeur_m: 14, voies: 2 }, { usage: 'trottoir', cote: 'droit', largeur_m: 2.5 }] });
    expect(c.bandes[0].etroit).toBe(true);
    expect(c.bandes[0].cotee).toBe(false);
    expect(c.bandes[2].etroit).toBe(false);
  });

  test('0.116.3 - Ce qui n\'est pas publié est dit, une coupe vide n\'est pas dessinée', () => {
    const c = lectureDeLaCoupe({ titre: 'Rue B', bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 0 }, { usage: 'chaussee', largeur_m: 6 }], non_mesure: ['trottoir_droit'] });
    expect(c.notes).toContain('Le gestionnaire ne publie pas la largeur du trottoir de droite : la case en pointillé n\'est pas à l\'échelle.');
    expect(c.notes).toContain('Il n\'y a pas de trottoir à gauche.');
    expect(c.bandes[0].etroit).toBe(false);
    expect(c.bandes[0].legende).toBe(false);
    expect(c.inconnu).toEqual({ gauche: false, droite: true, chaussee: false });
    expect(c.complete).toBe(false);
    expect(c.avantChaussee).toBe(-1);
    expect(lectureDeLaCoupe({ bandes: [] })).toBeNull();
    expect(lectureDeLaCoupe(null)).toBeNull();
  });

  test('0.116.4 - Une chaussée non publiée a sa case entre les trottoirs, des usages mesurés sans elle sont dessinés avec une case pour le reste', () => {
    const vide = lectureDeLaCoupe({ bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 2 }, { usage: 'trottoir', cote: 'droit', largeur_m: 3 }], non_mesure: ['chaussee'] });
    expect(vide.inconnu.chaussee).toBe(true);
    expect(vide.avantChaussee).toBe(1);
    const seul = lectureDeLaCoupe({ bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 2 }], non_mesure: ['chaussee', 'trottoir_droit'] });
    expect(seul.avantChaussee).toBe(1);
    expect(seul.notes).toEqual(['Le gestionnaire ne publie pas la largeur de la chaussée ni celle du trottoir de droite : les cases en pointillé ne sont pas à l\'échelle.']);
    const bus = lectureDeLaCoupe({ bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 2.5 }, { usage: 'bus', largeur_m: 6.8, voies: 2, dans_la_chaussee: true }, { usage: 'trottoir', cote: 'droit', largeur_m: 0 }], non_mesure: ['chaussee_entiere'] });
    // Le reste de la chaussée, inconnu, a sa case après le couloir de bus : le couloir ne passe pas pour toute la rue
    expect(bus.inconnu.chaussee).toBe(true);
    expect(bus.avantChaussee).toBe(2);
    expect(bus.bandes.map((b) => b.intitule)).toEqual(['Trottoir de gauche', 'Couloir de bus (2 voies)', 'Trottoir de droite']);
    expect(bus.notes).toEqual(['Le gestionnaire ne publie pas la largeur de la chaussée entière : la case en pointillé n\'est pas à l\'échelle.', 'Il n\'y a pas de trottoir à droite.']);
    expect(bus.complete).toBe(false);
  });
});
