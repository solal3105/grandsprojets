// @ts-check
import { test, expect } from '@playwright/test';
import { lectureDeLaCoupe, rubanDeLaRue } from '../admin-src/src/ecrans/diagnostic/lib/coupe.js';
import { rueSurLaCarte, traceDeSequence, tracesDeLaRue } from '../admin-src/src/ecrans/diagnostic/lib/rue-sur-la-carte.js';
import { aUneCarte } from '../admin-src/src/ecrans/diagnostic/lib/reponse.js';
import { lectureDuSchema } from '../admin-src/src/ecrans/diagnostic/lib/composition.js';

/**
 * 0.116 - Diagnostic terrain : la coupe d'une rue sous une réponse
 *
 * Le moteur envoie la coupe d'une rue (largeurs mesurées par le gestionnaire
 * de voirie) ; l'écran (CoupeReponse.vue) la dessine d'après cette lecture.
 * Rien n'y est estimé : ce qui n'est pas publié est dit, pas dessiné. Une rue
 * en séquences se voit aussi de haut sur toute sa longueur (rubanDeLaRue) et
 * sur la carte, à l'échelle, le long du tracé de chaque séquence
 * (rue-sur-la-carte.js).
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

  test('0.116.5 - La vue de haut déroule la rue à l\'échelle de ses longueurs, ses largeurs exagérées 4 fois au plus, ses voies fléchées dans leur sens', () => {
    const r = rubanDeLaRue(RUE, 600);
    const [a, b, c] = r.sequences;
    // Les longueurs à l'échelle, bout à bout
    expect(b.x).toBe(a.x + a.w);
    expect(c.w / a.w).toBeCloseTo(2, 5);
    expect(a.w / b.w).toBeCloseTo(3, 5);
    expect(c.x + c.w).toBe(r.longueurPx);
    // Les largeurs : le côté gauche en haut, chaque bande à sa largeur mesurée, au même facteur pour toute la rue
    expect(r.exageration).toBeLessThanOrEqual(4);
    expect(a.bandes.map((x) => x.usage)).toEqual(['trottoir', 'voies', 'trottoir']);
    expect(a.bandes[0].cote).toBe('gauche');
    const parMetre = a.bandes[1].h / a.bandes[1].m;
    for (const x of [...a.bandes, ...c.bandes]) expect(x.h / x.m).toBeCloseTo(parMetre, 5);
    expect(a.bandes[0].y).toBeLessThan(a.bandes[1].y);
    // À double sens, on roule à droite : les voies du haut vont vers la gauche, celles du bas vers la droite
    const milieu = a.bandes[1].y + a.bandes[1].h / 2;
    expect(a.fleches.length).toBeGreaterThan(1);
    for (const f of a.fleches) expect(f.sens).toBe(f.y < milieu ? -1 : 1);
    // Un sens unique à rebours du tracé n'a que des flèches vers la gauche, le couloir de bus porte BUS
    expect(c.fleches.length).toBeGreaterThan(0);
    expect(c.fleches.every((f) => f.sens === -1)).toBe(true);
    expect(c.mots.length).toBeGreaterThan(0);
    expect(a.complete).toBe(true);
  });

  test('0.116.6 - Une séquence sans largeur publiée est hachurée et le dit, les rues croisées sont nommées sans se chevaucher', () => {
    const r = rubanDeLaRue(RUE, 600);
    const b = r.sequences[1];
    expect(b.mesuree).toBe(false);
    expect(b.avis.map((x) => x.texte)).toEqual(['Largeurs non publiées']);
    expect(r.hachures).toBe(true);
    expect(r.croisees.map((x) => [x.nom, x.x])).toEqual([['Rue B', r.sequences[1].x], ['Rue C', r.sequences[2].x]]);
    // Le début et la fin d'abord, puis les rues croisées
    expect(r.noms.slice(0, 2).map((x) => [x.nom, x.ancre])).toEqual([['Rue A', 'debut'], ['Rue D', 'fin']]);
    // Une rue aux croisements serrés : des noms sur deux rangées, jamais l'un sur l'autre
    const serree = { titre: 'Rue serrée', sequences: Array.from({ length: 8 }, (_, i) => ({ ref: `p#${i}`, numero: i + 1, du: `Rue numéro ${i}`, au: `Rue numéro ${i + 1}`, longueur_m: 80, coupe: { non_mesure: [], bandes: bandes(2, 2) } })) };
    const n = rubanDeLaRue(serree, 300, (t) => t.length * 7).noms;
    expect(n.length).toBe(9);
    for (const rangee of new Set(n.map((x) => x.rangee))) {
      const ligne = n.filter((x) => x.rangee === rangee).sort((x, y) => x.gauche - y.gauche);
      for (let i = 1; i < ligne.length; i++) expect(ligne[i].gauche).toBeGreaterThanOrEqual(ligne[i - 1].gauche + ligne[i - 1].largeur);
    }
  });

  test('0.116.7 - Sur la carte, la rue est à ses largeurs mesurées de part et d\'autre de l\'axe ; une séquence sans largeur de chaussée n\'est que son axe', () => {
    const fc = rueSurLaCarte([RUE]);
    const de = (usage, ref) => fc.features.filter((f) => f.properties.usage === usage && (!ref || f.properties.ref === ref));
    // Vers l'est, la gauche est au nord : les façades de la première séquence à 5,5 m au nord et 6,5 m au sud de l'axe
    const facades = de('facade').filter((f) => f.geometry.coordinates[0][0] < 4.8715).map((f) => Number(nord(f.geometry.coordinates[0]).toFixed(3))).sort((a, b) => a - b);
    expect(facades).toEqual([-6.5, 5.5]);
    // La chaussée de 7 m centrée sur l'axe, ses deux voies séparées en pointillé sur l'axe
    const chaussee = de('chaussee')[0].geometry.coordinates[0].map(nord);
    expect(Math.max(...chaussee)).toBeCloseTo(3.5, 3);
    expect(Math.min(...chaussee)).toBeCloseTo(-3.5, 3);
    expect(de('trait', 'profil_1#0').map((f) => [f.properties.plein, Number(nord(f.geometry.coordinates[0]).toFixed(3))])).toEqual([[false, 0]]);
    // Troisième séquence : le couloir de bus contre le trottoir de gauche, une ligne pleine entre lui et la voie
    const bus = de('bus', 'profil_1#2')[0].geometry.coordinates[0].map(nord);
    expect(Math.max(...bus)).toBeCloseTo(3.35, 3);
    expect(Math.min(...bus)).toBeCloseTo(0.15, 3);
    expect(de('trait', 'profil_1#2').map((f) => [f.properties.plein, Number(nord(f.geometry.coordinates[0]).toFixed(3))])).toEqual([[true, 0.15]]);
    // La séquence sans mesure : son axe seul, qui coupe la rue en deux morceaux dessinés
    expect(fc.features.filter((f) => f.properties.ref === 'profil_1#1').map((f) => f.properties.usage)).toEqual(['axe']);
    expect(de('trottoir')).toHaveLength(2);
    // Chaque séquence mesurée a son contour fermé, pour la marquer quand on la choisit
    const contour = de('enveloppe', 'profil_1#0')[0].geometry.coordinates;
    expect(contour[0]).toEqual(contour.at(-1));
    // Une chaussée non publiée : rien à l'échelle, l'axe seul ; une séquence sans tracé n'est pas posée
    const sansChaussee = rueSurLaCarte([{ sequences: [{ ...RUE.sequences[0], coupe: { non_mesure: ['chaussee'], bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 2 }] } }] }]);
    expect(sansChaussee.features.map((f) => f.properties.usage)).toEqual(['axe']);
    expect(rueSurLaCarte([{ sequences: [{ ...RUE.sequences[0], trace: null }] }]).features).toEqual([]);
  });

  test('0.116.8 - Sur la carte, deux largeurs se raccordent en biais, et un carrefour ouvre les trottoirs de son côté à la largeur de la rue croisée, aux coins arrondis', () => {
    // Deux séquences qui se suivent : 7 m de chaussée et 2 m de trottoir à gauche, puis 10 m et 4 m
    const large = { ...RUE.sequences[0], ref: 'p#1', trace: ligne(4.872, 4.8733), coupe: { non_mesure: [], bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 4 }, { usage: 'voies', largeur_m: 10, voies: 3 }, { usage: 'trottoir', cote: 'droit', largeur_m: 4 }] } };
    const rue = { sequences: [RUE.sequences[0], large], carrefours: [] };
    const auNord = (fc, usage) => fc.features.filter((f) => f.properties.usage === usage && nord(f.geometry.coordinates[0]) > 0);
    const plan = (f) => (f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates).map((c) => [est(c), nord(c)]);
    // Une seule façade de chaque côté, sans marche : elle passe de 5,5 m à 9 m en biais, sur 8 m autour de la jointure
    const [facade] = auNord(rueSurLaCarte([rue]), 'facade');
    expect(auNord(rueSurLaCarte([rue]), 'facade')).toHaveLength(1);
    const pts = plan(facade);
    const jointure = est([4.872, 45.77]);
    const en = (x) => pts.find((p) => Math.abs(p[0] - x) < 0.01)?.[1];
    expect(en(jointure - 4)).toBeCloseTo(5.5, 3);
    expect(en(jointure + 4)).toBeCloseTo(9, 3);
    expect(pts.filter((p) => p[0] > jointure - 4 && p[0] < jointure + 4).every((p) => p[1] > 5.5 && p[1] < 9)).toBe(true);
    // Un carrefour au milieu de la première séquence, une rue croisée de 6 m qui part vers le nord (à gauche)
    const x0 = 4.871, carrefour = { nom: 'Rue B', point: [x0, 45.77], branches: [{ vers: [x0, 45.7702], chaussee_m: 6, largeur: 'mesuree' }] };
    const fc = rueSurLaCarte([{ ...rue, carrefours: [carrefour] }]);
    // La façade de gauche est coupée sur les 6 m de la rue croisée, celle de droite reste entière
    const morceaux = auNord(fc, 'facade').map((f) => f.geometry.coordinates.map(est)).sort((a, b) => a[0] - b[0]);
    expect(morceaux).toHaveLength(2);
    expect(morceaux[1][0] - morceaux[0].at(-1)).toBeCloseTo(6, 2);
    expect((morceaux[0].at(-1) + morceaux[1][0]) / 2).toBeCloseTo(est([x0, 45.77]), 1);
    expect(fc.features.filter((f) => f.properties.usage === 'facade' && nord(f.geometry.coordinates[0]) < 0)).toHaveLength(1);
    // La bordure de gauche s'interrompt plus large, de l'arrondi de chaque coin (1,2 m : 60 % du trottoir de 2 m)
    const bordures = auNord(fc, 'bordure').map(plan);
    const droites = bordures.filter((b) => Math.abs(b[0][1] - 3.5) < 1e-6 && Math.abs(b[1][1] - 3.5) < 1e-6).sort((a, b) => a[0][0] - b[0][0]);
    expect(droites).toHaveLength(2);
    expect(droites[1][0][0] - droites[0].at(-1)[0]).toBeCloseTo(8.4, 2);
    // Aux deux coins, la bordure tourne dans la rue croisée et la longe jusqu'à la façade
    const coins = bordures.filter((b) => !droites.includes(b));
    expect(coins).toHaveLength(2);
    for (const c of coins) {
      expect(c[0][1]).toBeCloseTo(3.5, 3);
      expect(Math.abs(c[0][0] - est([x0, 45.77]))).toBeCloseTo(4.2, 2);
      expect(c.at(-1)[1]).toBeCloseTo(5.5, 3);
      expect(Math.abs(c.at(-1)[0] - est([x0, 45.77]))).toBeCloseTo(3, 2);
    }
    // La chaussée de la rue croisée, de la chaussée de notre rue jusqu'à la façade, sans la dépasser
    const ouverture = plan(fc.features.find((f) => f.properties.usage === 'ouverture'));
    expect(Math.max(...ouverture.map((p) => p[1]))).toBeCloseTo(5.5, 3);
    expect(Math.min(...ouverture.map((p) => p[1]))).toBeLessThan(3.5);
    const enFacade = ouverture.filter((p) => Math.abs(p[1] - 5.5) < 1e-6).map((p) => p[0]);
    expect(Math.max(...enFacade) - Math.min(...enFacade)).toBeCloseTo(6, 2);
    // Une rue qui finit sur une autre (en T) : l'ouverture s'arrête au bout de la rue, un seul coin arrondi de chaque côté
    const bout = est([4.8733, 45.77]), T = { nom: 'Rue T', point: [4.8733, 45.77], branches: [{ vers: [4.8733, 45.7702], chaussee_m: 8 }, { vers: [4.8733, 45.7698], chaussee_m: 8 }] };
    const enT = rueSurLaCarte([{ ...rue, carrefours: [T] }]);
    const ouvertures = enT.features.filter((f) => f.properties.usage === 'ouverture').map(plan);
    expect(ouvertures).toHaveLength(2);
    for (const o of ouvertures) expect(Math.max(...o.map((p) => p[0]))).toBeCloseTo(bout, 3);
    const tournants = enT.features.filter((f) => f.properties.usage === 'bordure').map(plan).filter((b) => Math.abs(Math.abs(b.at(-1)[1]) - 9) < 1e-6);
    expect(tournants).toHaveLength(2);
    for (const b of tournants) expect(b.at(-1)[0]).toBeCloseTo(bout - 4, 3);
    // Une branche sans largeur connue n'ouvre rien
    const sansLargeur = rueSurLaCarte([{ ...rue, carrefours: [{ ...carrefour, branches: [{ ...carrefour.branches[0], chaussee_m: null }] }] }]);
    expect(sansLargeur.features.filter((f) => f.properties.usage === 'ouverture')).toHaveLength(0);
  });

  test('0.116.11 - Sur la carte, les marquages s\'interrompent où une rue croisée traverse la chaussée, et le contour d\'une séquence garde ses largeurs', () => {
    // Deux séquences qui se suivent : 2 voies (axe en pointillé), puis un couloir de bus contre le trottoir de gauche
    const bus = { ...RUE.sequences[2], trace: ligne(4.872, 4.879) };
    const x = (lon) => est([lon, 45.77]);
    const carrefour = (lon, ...vers) => ({ nom: `Rue ${lon}`, point: [lon, 45.77], branches: vers.map((n) => ({ vers: [lon, 45.77 + n * 0.0002], chaussee_m: 8, largeur: 'mesuree' })) });
    // Un carrefour à la jointure (des deux côtés), une rue qui finit à gauche dans chaque séquence, une à droite
    const fc = rueSurLaCarte([{ sequences: [RUE.sequences[0], bus], carrefours: [carrefour(4.872, 1, -1), carrefour(4.871, 1), carrefour(4.875, -1), carrefour(4.877, 1)] }]);
    const de = (usage, ref) => fc.features.filter((f) => f.properties.usage === usage && f.properties.ref === ref).map((f) => (f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates).map(est));
    const etendue = (xs) => [Math.min(...xs), Math.max(...xs)];
    // L'axe de la première séquence passe au droit de la rue qui y finit, et s'arrête avant le carrefour de la jointure
    const axe = de('trait', 'profil_1#0').map(etendue);
    expect(axe).toHaveLength(1);
    expect(axe[0][0]).toBeCloseTo(0, 3);
    expect(axe[0][1]).toBeLessThan(x(4.872) - 4);
    // Le couloir de bus (moitié gauche) commence après le carrefour de la jointure, s'interrompt à la rue qui part à
    // gauche, pas à celle qui part à droite ; sa ligne pleine aussi
    const couloir = de('bus', 'profil_1#2').map(etendue).sort((a, b) => a[0] - b[0]);
    expect(couloir).toHaveLength(2);
    expect(couloir[0][0]).toBeGreaterThan(x(4.872) + 4);
    expect(couloir[0][1]).toBeLessThan(x(4.877) - 4);
    expect(couloir[1][0]).toBeGreaterThan(x(4.877) + 4);
    expect(couloir[1][1]).toBeCloseTo(x(4.879), 3);
    expect(de('trait', 'profil_1#2').map(etendue).sort((a, b) => a[0] - b[0])).toEqual(couloir.map(([a, b]) => [expect.closeTo(a, 3), expect.closeTo(b, 3)]));
    // Le contour de la séquence suit ses propres largeurs, sans le biais qui la raccorde à la précédente
    const contour = fc.features.find((f) => f.properties.usage === 'enveloppe' && f.properties.ref === 'profil_1#2').geometry.coordinates.map(nord);
    expect(Math.max(...contour)).toBeCloseTo(3.35 + 1.2, 3);
    expect(Math.min(...contour)).toBeCloseTo(-3.35 - 1, 3);
  });

  test('0.116.9 - Une réponse qui dessine la coupe d\'une rue avec son tracé a une carte, cadrée sur la rue', () => {
    const r = { zones: [], ov: [], coupes: [RUE] };
    expect(aUneCarte(r)).toBe(true);
    expect(aUneCarte({ ...r, coupes: [{ ...RUE, sequences: RUE.sequences.map((q) => ({ ...q, trace: null })) }] })).toBe(false);
    expect(tracesDeLaRue(r).map((f) => [f.properties.ref, f.geometry.type])).toEqual([['profil_1#0', 'MultiLineString'], ['profil_1#1', 'MultiLineString'], ['profil_1#2', 'MultiLineString']]);
    expect(traceDeSequence(r, 'profil_1#2')).toEqual(RUE.sequences[2].trace);
    expect(traceDeSequence(r, 'profil_1#9')).toBeNull();
  });

  test('0.116.10 - La vue de haut dessine chaque rue croisée à la largeur de sa chaussée, du seul côté où elle part, et y interrompt la façade', () => {
    // Rue X traverse au milieu de la première séquence (6 m au nord, 10 m au sud) ; Rue B finit sur la rue par le nord
    const carrefours = [
      { nom: 'Rue X', point: [4.871, 45.77], branches: [{ vers: [4.871, 45.7702], chaussee_m: 6 }, { vers: [4.871, 45.7698], chaussee_m: 10 }] },
      { nom: 'Rue B', point: [4.872, 45.77], branches: [{ vers: [4.872, 45.7702], chaussee_m: 8 }] },
    ];
    const r = rubanDeLaRue({ ...RUE, carrefours }, 600);
    const [s0, s1] = r.sequences, kl = s0.w / 300, milieu = s0.x + s0.w / 2;
    expect(r.croisees.map((c) => [c.nom, Number(c.x.toFixed(6))])).toEqual([['Rue X', Number(milieu.toFixed(6))], ['Rue B', Number(s1.x.toFixed(6))]]);
    const largeurs = (c) => Object.fromEntries(c.cotes.map((p) => [p.cote, Number((p.x1 - p.x0).toFixed(6))]));
    expect(largeurs(r.croisees[0])).toEqual({ haut: Number((6 * kl).toFixed(6)), bas: Number((10 * kl).toFixed(6)) });
    expect(largeurs(r.croisees[1])).toEqual({ haut: Number((8 * kl).toFixed(6)) });
    // Elle va de l'axe de la rue jusqu'au-delà de la façade, ses coins arrondis sur la bordure de chaque côté
    const nordX = r.croisees[0].cotes[0];
    expect(nordX.fin).toBeLessThan(s0.haut);
    expect(nordX.coins.every((k) => k.bord === s0.bords[0] && k.r > 0 && k.r <= 4)).toBe(true);
    // La façade du haut s'interrompt aux deux rues, celle du bas à la seule Rue X
    const morceaux = (cote) => s0.facades.filter((f) => f.y === (cote === 'haut' ? s0.haut : s0.bas)).map((f) => [f.de, f.a]);
    expect(morceaux('haut')).toHaveLength(2);
    expect(morceaux('haut')[0][1]).toBeCloseTo(milieu - 3 * kl, 6);
    expect(morceaux('haut')[1][1]).toBeCloseTo(s1.x - 4 * kl, 6);
    expect(morceaux('bas')).toHaveLength(2);
    expect(morceaux('bas')[1][0]).toBeCloseTo(milieu + 5 * kl, 6);
    expect(morceaux('bas')[1][1]).toBeCloseTo(s0.x + s0.w + 0.5, 6);
    // La cote du trottoir du haut s'écarte de Rue X pour rester lisible, celle du bas aussi
    for (const cote of s0.cotes.filter((t) => t.sur === 'trottoir')) {
      const demi = (cote.texte.length * 6) / 2, rue = cote.y < s0.bords[0] ? 3 * kl : 5 * kl;
      expect(Math.abs(cote.x - milieu)).toBeGreaterThanOrEqual(rue + demi + 4);
    }
    expect(s0.cotes.filter((t) => t.sur === 'trottoir')).toHaveLength(2);
    // Les rues qui bornent les séquences sont nommées d'abord
    expect(r.noms.find((n) => n.nom === 'Rue B')).toBeTruthy();
  });

  test('0.116.12 - Une jointure au droit d\'un carrefour s\'y raccorde : façades droites jusqu\'à la rue croisée, bouche jusqu\'à la plus éloignée', () => {
    // 7 m de chaussée et des façades à 5,5 m au nord et 6,5 m au sud, puis 10 m et 9 m de chaque côté ; une rue
    // croisée en biais (de 8 m) traverse à la jointure
    const large = { ...RUE.sequences[0], ref: 'p#1', trace: ligne(4.872, 4.8733), coupe: { non_mesure: [], bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 4 }, { usage: 'voies', largeur_m: 10, voies: 3 }, { usage: 'trottoir', cote: 'droit', largeur_m: 4 }] } };
    const carrefour = { nom: 'Rue B', point: [4.872, 45.77], branches: [{ vers: [4.8722, 45.7702], chaussee_m: 8 }, { vers: [4.8718, 45.7698], chaussee_m: 8 }] };
    const fc = rueSurLaCarte([{ sequences: [RUE.sequences[0], large], carrefours: [carrefour] }]);
    const de = (usage) => fc.features.filter((f) => f.properties.usage === usage).map((f) => (f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates).map(nord));
    // Chaque façade arrive droite à la rue croisée : aucun point dans le biais, qui passe dans la bouche
    const largeurs = de('facade').flat().map((n) => Number(n.toFixed(6)));
    expect([...new Set(largeurs)].sort((a, b) => a - b)).toEqual([-9, -6.5, 5.5, 9]);
    // Chaque bouche va de la chaussée jusqu'à la plus éloignée des deux façades de son côté
    const bouches = de('ouverture').map((o) => [Math.min(...o), Math.max(...o)]).sort((a, b) => a[0] - b[0]);
    expect(bouches).toHaveLength(2);
    expect(bouches[0][0]).toBeCloseTo(-9, 6);
    expect(bouches[1][1]).toBeCloseTo(9, 6);
  });

  test('0.116.14 - Un marquage interrompu par le carrefour d\'une jointure y change de place : il reprend droit, à la place que lui donne la séquence suivante', () => {
    // 7 m de chaussée en deux voies, puis 10 m en trois ; à la jointure, une rue croisée part en biais au nord (8 m), une
    // autre droit au sud (6 m) : leurs bouches ne tombent pas au même endroit, ni les biais de chaque bordure
    const large = { ...RUE.sequences[0], ref: 'p#1', trace: ligne(4.872, 4.8733), coupe: { non_mesure: [], bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 4 }, { usage: 'voies', largeur_m: 10, voies: 3 }, { usage: 'trottoir', cote: 'droit', largeur_m: 4 }] } };
    const carrefour = { nom: 'Rue B', point: [4.872, 45.77], branches: [{ vers: [4.8723, 45.7703], chaussee_m: 8 }, { vers: [4.872, 45.7697], chaussee_m: 6 }] };
    const fc = rueSurLaCarte([{ sequences: [RUE.sequences[0], large], carrefours: [carrefour] }]);
    const traits = (ref) => fc.features.filter((f) => f.properties.usage === 'trait' && f.properties.ref === ref).map((f) => f.geometry.coordinates.map(nord));
    const places = (ref) => traits(ref).map((t) => [...new Set(t.map((n) => Number(n.toFixed(6))))]);
    // Chaque trait est droit d'un bout à l'autre, à la place que lui donne sa séquence : l'axe des deux voies, puis les
    // séparations des trois voies au tiers et aux deux tiers des 10 m
    expect(places('profil_1#0')).toEqual([[0]]);
    expect(places('p#1').sort((a, b) => a[0] - b[0])).toEqual([[-5 / 3], [5 / 3]].map(([n]) => [Number(n.toFixed(6))]));
    // Et chacun reprend après la rue croisée qui l'interrompt
    expect(traits('p#1').every((t) => t.length >= 2)).toBe(true);
  });

  test('0.116.13 - La vue de haut interrompt les marquages où une rue croisée traverse la chaussée, comme la carte', () => {
    // Rue X traverse la première séquence, Rue B y finit par le nord ; dans la troisième (couloir de bus au nord), une
    // rue part au nord, une autre au sud
    const carrefours = [
      { nom: 'Rue X', point: [4.871, 45.77], branches: [{ vers: [4.871, 45.7702], chaussee_m: 6 }, { vers: [4.871, 45.7698], chaussee_m: 10 }] },
      { nom: 'Rue B', point: [4.8715, 45.77], branches: [{ vers: [4.8715, 45.7702], chaussee_m: 8 }] },
      { nom: 'Rue N', point: [4.876, 45.77], branches: [{ vers: [4.876, 45.7702], chaussee_m: 8 }] },
      { nom: 'Rue S', point: [4.878, 45.77], branches: [{ vers: [4.878, 45.7698], chaussee_m: 8 }] },
    ];
    const r = rubanDeLaRue({ ...RUE, carrefours }, 900);
    const [s0, , s2] = r.sequences, traverse = (nom, cote) => r.croisees.find((c) => c.nom === nom).cotes.find((p) => p.cote === cote);
    const ouverte = (p) => [p.x0 - p.coins[0].r, p.x1 + p.coins[1].r];
    // L'axe de la première séquence s'arrête à Rue X, qui la traverse, et continue au droit de Rue B, qui y finit
    const [axe] = s0.traits;
    expect(axe.morceaux).toHaveLength(2);
    const [x0, x1] = ouverte(traverse('Rue X', 'haut'));
    expect(axe.morceaux[0][1]).toBeCloseTo(x0, 6);
    expect(axe.morceaux[1][0]).toBeCloseTo(x1, 6);
    expect(axe.morceaux[1][1]).toBeCloseTo(s0.x + s0.w - 3, 6);
    // Le couloir de bus (au nord) et sa ligne s'interrompent à Rue N, pas à Rue S ; aucun mot BUS dans le carrefour
    const [n0, n1] = ouverte(traverse('Rue N', 'haut'));
    const couloir = s2.bandes.find((b) => b.usage === 'bus');
    expect(couloir.morceaux.map(([a, b]) => [Number(a.toFixed(6)), Number(b.toFixed(6))])).toEqual([[Number(s2.x.toFixed(6)), Number(n0.toFixed(6))], [Number(n1.toFixed(6)), Number((s2.x + s2.w + 0.5).toFixed(6))]]);
    expect(s2.traits.find((t) => t.plein).morceaux).toHaveLength(2);
    expect(s2.mots.every((m) => m.x + 2 * m.taille < n0 || m.x - 2 * m.taille > n1)).toBe(true);
    // La voie, au sud, garde ses flèches hors de Rue S
    const [z0, z1] = ouverte(traverse('Rue S', 'bas'));
    expect(s2.fleches.every((f) => f.x + f.long / 2 < z0 || f.x - f.long / 2 > z1)).toBe(true);
  });

  test('0.116.15 - Une rue à plusieurs chaussées se lit en entier : chaque chaussée numérotée, ce qui les sépare, un site propre de bus', () => {
    const c = lectureDeLaCoupe(GARIBALDI);
    expect(c.total_m).toBe(43.4);
    expect(c.chaussees).toBe(3);
    expect(c.bandes.map((b) => b.intitule)).toEqual(['Trottoir de gauche', 'Chaussée 1, hors circulation', 'Chaussée 1, voies circulées (1 voie, sens unique)', 'Séparateur entre deux chaussées', 'Chaussée 2, site propre de bus (2 voies)', 'Séparateur entre deux chaussées (dont 1,5 m de trottoirs mesurés)', 'Chaussée 3 (1 voie, sens unique)', 'Trottoir de droite']);
    // Les séparateurs sont relevés comme les trottoirs, toujours en légende, jamais signalés comme un trottoir étroit
    const separateurs = c.bandes.filter((b) => b.usage === 'separateur');
    expect(separateurs.map((b) => [b.releve, b.legende, b.etroit, b.trottoir])).toEqual([[true, true, false, false], [true, true, false, false]]);
    expect(c.notes).toEqual(['La place de chaque usage dans la chaussée n\'est pas publiée : ils sont posés côte à côte.', 'La largeur d\'un séparateur est l\'écart entre les bords des deux chaussées, d\'après les tracés et les largeurs du gestionnaire, qui ne publie pas ce qui s\'y trouve.']);
    // Une cote ne s'écrit sous sa bande que si elle y tient en entier (jamais « 4,1... ») ; sinon la légende la donne
    const horsCirculation = c.bandes[1];
    expect([horsCirculation.largeur_m, horsCirculation.cotee, horsCirculation.legende]).toEqual([4, true, true]);
    const serree = lectureDeLaCoupe({ ...GARIBALDI, bandes: GARIBALDI.bandes.map((b, i) => (i === 1 ? { ...b, largeur_m: 4.1 } : b)) }).bandes[1];
    expect([serree.cotee, serree.legende]).toEqual([false, true]);
    // Un couloir de bus que le gestionnaire ne permet pas de placer est dit dans une note, à part de la chaussée, sans être dessiné
    const couloir = lectureDeLaCoupe({ bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 2 }, { usage: 'chaussee', largeur_m: 5.6, voies: 2, circulation: 'sens unique, dans le sens du tracé', couloir_bus_m: 3.2, voies_bus: 1 }, { usage: 'trottoir', cote: 'droit', largeur_m: 2 }] });
    expect([couloir.bandes[1].intitule, couloir.bandes[1].usage, couloir.total_m]).toEqual(['Chaussée (2 voies, sens unique)', 'chaussee', 9.6]);
    expect(couloir.notes).toEqual(['Le gestionnaire publie aussi un couloir de bus (3,2 m) sans dire s\'il est compris dans la largeur de la chaussée : il n\'est pas dessiné.']);
    const deux = lectureDeLaCoupe({ chaussees: 2, bandes: [{ usage: 'chaussee', largeur_m: 5, voies: 1, chaussee: 1, couloir_bus_m: 3 }, { usage: 'separateur', largeur_m: 13 }, { usage: 'chaussee', largeur_m: 5.1, voies: 1, chaussee: 2, couloir_bus_m: 2.9 }] });
    expect(deux.notes[0]).toBe('Le gestionnaire publie aussi un couloir de bus (3 m pour la chaussée 1, 2,9 m pour la chaussée 2) sans dire s\'il est compris dans la largeur de la chaussée : il n\'est pas dessiné.');
    // Une rue à une seule chaussée ne change pas : ni numéro, ni note
    expect(lectureDeLaCoupe(ZOLA).chaussees).toBe(1);
    expect(lectureDeLaCoupe({ bandes: [{ usage: 'bus', largeur_m: 6.9, voies: 2, dans_la_chaussee: true }] }).bandes[0].intitule).toBe('Site propre de bus (2 voies)');
  });

  test('0.116.16 - La vue de haut pose les chaussées de part et d\'autre du tracé, là où la coupe le place, et n\'ouvre un séparateur que où une rue traverse toute la rue', () => {
    const carrefours = [
      { nom: 'Rue T', point: [4.871, 45.77], branches: [{ vers: [4.871, 45.7705], chaussee_m: 6 }, { vers: [4.871, 45.7695], chaussee_m: 6 }] },
      { nom: 'Rue N', point: [4.873, 45.77], branches: [{ vers: [4.873, 45.7705], chaussee_m: 6 }] },
    ];
    const r = rubanDeLaRue({ ...AVENUE, carrefours }, 900);
    const [q] = r.sequences, kw = (q.bords[1] - q.bords[0]) / 35.3;
    // Le tracé est à 21,7 m de la façade de gauche (axe_m), donc à 17,8 m de la bordure de gauche : pas au milieu
    expect((r.axe - q.bords[0]) / kw).toBeCloseTo(17.8, 6);
    expect((r.axe - q.haut) / kw).toBeCloseTo(21.7, 6);
    expect(q.bandes.map((b) => b.usage)).toEqual(['trottoir', 'hors_circulation', 'voies', 'separateur', 'bus', 'separateur', 'chaussee', 'trottoir']);
    // Chaque chaussée a sa cote, les séparateurs n'en ont pas
    expect(q.cotes.filter((t) => t.sur === 'chaussee').map((t) => t.texte)).toEqual(['7,6 m', '5,6 m', '7,9 m']);
    // Les séparateurs s'ouvrent à Rue T, qui traverse, pas à Rue N, qui finit sur la rue ; la contre-allée de gauche,
    // elle, perd son marquage aux deux
    const traverse = (nom) => { const p = r.croisees.find((c) => c.nom === nom).cotes[0]; return [p.x0 - p.coins[0].r, p.x1 + p.coins[1].r]; };
    const [t0, t1] = traverse('Rue T');
    for (const b of q.bandes.filter((b) => b.usage === 'separateur')) expect(b.morceaux.map(([a, z]) => [Number(a.toFixed(4)), Number(z.toFixed(4))])).toEqual([[q.x, Number(t0.toFixed(4))], [Number(t1.toFixed(4)), Number((q.x + q.w + 0.5).toFixed(4))]]);
    expect(q.bandes.find((b) => b.usage === 'hors_circulation').morceaux).toHaveLength(3);
    // Pas de ligne peinte le long d'un séparateur : une seule ligne continue, entre les deux usages de la chaussée 1
    expect(q.traits.filter((t) => t.plein)).toHaveLength(1);
    // Une rue à une seule chaussée reste centrée sur son tracé
    const simple = rubanDeLaRue(RUE, 900).sequences[0];
    expect(rubanDeLaRue(RUE, 900).axe - simple.bords[0]).toBeCloseTo(simple.bords[1] - rubanDeLaRue(RUE, 900).axe, 6);
  });

  test('0.116.17 - Sur la carte, les bordures extérieures sont posées de part et d\'autre du tracé là où la coupe le place, les séparateurs sur la chaussée avec leurs bordures', () => {
    const carrefours = [
      { nom: 'Rue T', point: [4.871, 45.77], branches: [{ vers: [4.871, 45.7705], chaussee_m: 6 }, { vers: [4.871, 45.7695], chaussee_m: 6 }] },
      { nom: 'Rue N', point: [4.873, 45.77], branches: [{ vers: [4.873, 45.7705], chaussee_m: 6 }] },
    ];
    const fc = rueSurLaCarte([{ ...AVENUE, carrefours }]);
    const de = (usage) => fc.features.filter((f) => f.properties.usage === usage).map((f) => (f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates));
    const etendue = (pts, axe) => [Math.min(...pts.map(axe)), Math.max(...pts.map(axe))].map((v) => Number(v.toFixed(2)));
    // Vers l'est, la gauche est au nord : la chaussée entière de 17,8 m au nord à 17,5 m au sud du tracé, les façades au-delà
    expect(etendue(de('chaussee')[0], nord)).toEqual([-17.5, 17.8]);
    expect(etendue(de('trottoir')[0], nord)).toEqual([-21.7, 21.7]);
    expect(etendue(de('enveloppe')[0], nord)).toEqual([-21.7, 21.7]);
    // Les deux séparateurs, à leur place : 6,8 m après la contre-allée de gauche, 7,4 m avant celle de droite
    const separateurs = de('separateur');
    expect([...new Set(separateurs.map((p) => etendue(p, nord).join(' à ')))].sort()).toEqual(['-9.6 à -2.2', '3.4 à 10.2']);
    // Chacun s'ouvre à Rue T, qui traverse la rue, pas à Rue N : deux morceaux par séparateur
    expect(separateurs).toHaveLength(4);
    const x = (lon) => est([lon, 45.77]);
    for (const p of separateurs) { const [a, b] = etendue(p, est); expect(b <= x(4.871) - 3 || a >= x(4.871) + 3).toBe(true); expect(a > x(4.873) || b < x(4.873) || (a < x(4.873) - 10 && b > x(4.873) + 10)).toBe(true); }
    // Leurs bordures : deux le long de chaque morceau, et une qui le ferme à chaque bout
    const bordures = de('bordure').map((l) => [etendue(l, nord), etendue(l, est)]);
    expect(bordures.filter(([n]) => n[0] === 10.2 && n[1] === 10.2)).toHaveLength(2);
    expect(bordures.filter(([n, e]) => n[0] === 3.4 && n[1] === 10.2 && e[0] === e[1])).toHaveLength(4);
    // La contre-allée de gauche garde sa bande hors circulation, interrompue aux deux rues de son côté ; aucune ligne
    // peinte le long des séparateurs
    expect(de('hors_circulation')).toHaveLength(3);
    expect(fc.features.filter((f) => f.properties.usage === 'trait' && f.properties.plein).map((f) => Number(nord(f.geometry.coordinates[0]).toFixed(2)))).toEqual([13.8, 13.8, 13.8]);
  });
});

// Rue Garibaldi à Lyon 6e, de la rue Montgolfier à la rue Sully, telle que le moteur l'envoie : une contre-allée, un
// site propre de bus au milieu, une contre-allée, et le tracé de la rue à 21,7 m de la façade de gauche.
const GARIBALDI = {
  ref: 'profil_1#2', titre: 'Séquence 3', largeur_m: 43.4, chaussees: 3, axe_m: 21.7, source: 'Métropole de Lyon',
  bandes: [
    { usage: 'trottoir', cote: 'gauche', largeur_m: 3.9 },
    { usage: 'hors_circulation', largeur_m: 4, dans_la_chaussee: true, chaussee: 1 },
    { usage: 'voies', largeur_m: 3.6, voies: 1, circulation: 'sens unique, dans le sens du tracé', dans_la_chaussee: true, chaussee: 1 },
    { usage: 'separateur', largeur_m: 6.8, trottoirs_mesures_m: 6.8 },
    { usage: 'bus', largeur_m: 5.6, voies: 2, dans_la_chaussee: true, chaussee: 2 },
    { usage: 'separateur', largeur_m: 7.4, trottoirs_mesures_m: 1.5 },
    { usage: 'chaussee', largeur_m: 7.9, voies: 1, circulation: 'sens unique, dans le sens du tracé', chaussee: 3 },
    { usage: 'trottoir', cote: 'droit', largeur_m: 4.2 },
  ],
};

// Une rue en trois séquences d'ouest en est, la deuxième sans mesure, la troisième à sens unique avec un couloir de bus.
function bandes(gauche, droite) {
  return [{ usage: 'trottoir', cote: 'gauche', largeur_m: gauche }, { usage: 'voies', largeur_m: 7, voies: 2, circulation: 'double sens', dans_la_chaussee: true }, { usage: 'trottoir', cote: 'droit', largeur_m: droite }];
}
const ligne = (de, a) => [[[de, 45.77], [a, 45.77]]];
const RUE = {
  ref: 'profil_1', titre: 'Cours Emile Zola', choisie: 0,
  sequences: [
    { ref: 'profil_1#0', numero: 1, du: 'Rue A', au: 'Rue B', longueur_m: 300, trace: ligne(4.87, 4.872), coupe: { largeur_m: 12, non_mesure: [], bandes: bandes(2, 3) } },
    { ref: 'profil_1#1', numero: 2, du: 'Rue B', au: 'Rue C', longueur_m: 100, trace: ligne(4.872, 4.873), coupe: null },
    { ref: 'profil_1#2', numero: 3, du: 'Rue C', au: 'Rue D', longueur_m: 600, trace: ligne(4.873, 4.88), coupe: { largeur_m: 8.9, non_mesure: [], bandes: [
      { usage: 'trottoir', cote: 'gauche', largeur_m: 1.2 },
      { usage: 'bus', largeur_m: 3.2, voies: 1, dans_la_chaussee: true },
      { usage: 'voies', largeur_m: 3.5, voies: 1, circulation: 'sens unique, contre le sens du tracé', dans_la_chaussee: true },
      { usage: 'trottoir', cote: 'droit', largeur_m: 1 },
    ] } },
  ],
};
// La même, en une seule séquence d'ouest en est, pour la vue de haut et la carte.
const AVENUE = { ref: 'profil_1', titre: 'Rue Garibaldi', choisie: 0, sequences: [{ ref: 'profil_1#0', numero: 1, du: 'Rue A', au: 'Rue B', longueur_m: 400, trace: ligne(4.87, 4.875), coupe: GARIBALDI }] };
// Mètres vers le nord et vers l'est d'un point [lon, lat], depuis le début de la rue d'essai (4,87 ; 45,77).
const M_PAR_DEGRE = 40075016.686 / 360;
const nord = (c) => (c[1] - 45.77) * M_PAR_DEGRE;
const est = (c) => (c[0] - 4.87) * M_PAR_DEGRE * Math.cos((45.77 * Math.PI) / 180);

test.describe('0.116 - Diagnostic terrain : la composition d\'une rue que personne ne mesure', () => {
  test('0.116.18 - Une rue que personne ne mesure n\'a pas de vue de haut ; sa composition se lit sans aucune largeur, un trottoir non saisi en pointillé', () => {
    const schema = { schema: true, bandes: [{ usage: 'trottoir', cote: 'gauche', non_renseigne: true }, { usage: 'voies', voies: 2, circulation: 'sens inverse' }, { usage: 'trottoir', cote: 'droite', detail: 'trottoir' }], non_renseigne: ['trottoir à gauche', 'stationnement à droite'], aucun: [] };
    const rue = { ref: 'profil_1', titre: 'Rue X', sequences: [{ ref: 'profil_1#0', numero: 1, longueur_m: 100, coupe: null, schema }] };
    expect(rubanDeLaRue(rue, 600)).toBeNull();
    const s = lectureDuSchema(schema);
    expect(s.bandes.map((b) => b.intitule)).toEqual(['Trottoir à gauche non renseigné', 'Chaussée (2 voies, sens unique)', 'Trottoir à droite']);
    expect(s.bandes[0].inconnu).toBe(true);
    expect(s.bandes[1].poids).toBeGreaterThan(s.bandes[2].poids);
    expect(s.notes.join(' ')).toContain('Non renseigné : stationnement à droite.');
    expect(JSON.stringify(s)).not.toMatch(/largeur_m/);
  });
});
