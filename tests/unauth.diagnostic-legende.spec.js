// @ts-check
import { test, expect } from '@playwright/test';
import { SEQUENCE, ordreDesNoms, NEUTRE, PALETTE, confondues, lisibles, titreDitDeja, planDeCarte, legendeDe, texteCondition, voisines, rampeTemps, tempsRecouverts, etiquettesDe, etiquettesEnDouble, retenuDuClassement, tailleDEmpreinte } from '../admin-src/src/ecrans/diagnostic/lib/carte.js';
import { sansRedite } from '../admin-src/src/ecrans/diagnostic/lib/document.js';
import { masquerNomsEnDouble } from '../admin-src/src/ecrans/diagnostic/lib/noms-en-double.js';

/**
 * 0.111 - Diagnostic terrain : la légende et l'échelle de couleur de la carte d'une réponse
 *
 * Les cas viennent des cartes du banc jugées le 06/12/2026 : une légende disait
 * trois fois la même chose (le titre de l'assistant, le nom du champ, la
 * taille) avec des mots un peu différents, et le bout sombre du dégradé, un
 * brun presque noir en aplat translucide, salissait les couleurs.
 */

test.describe('0.111 - Légende et dégradé de la carte d\'une réponse', () => {
  test('0.111.1 - Un nom de champ que le titre dit déjà avec d\'autres mots ne se répète pas', () => {
    // B7 : « passages entre 7 h et 9 h » sous un titre qui dit « passages de 7 h à 9 h »
    expect(titreDitDeja('Arrêts de bus et de tram, passages de 7 h à 9 h', 'passages entre 7 h et 9 h')).toBe(true);
    // B7, troisième tour : la taille selon les habitants à 300 m est dans le titre, pas les heures des passages
    const titre = 'Arrêts avec au moins 10 passages, taille selon les habitants à moins de 300 m';
    expect(titreDitDeja(titre, 'habitants à moins de 300 m')).toBe(true);
    expect(titreDitDeja(titre, 'passages programmés de 7 h à 9 h')).toBe(false);
    // L4 : l'unité ne compte pas, les accents et les pluriels non plus
    expect(titreDitDeja('Part des ménages sans voiture en 2023', 'Part des menage sans voitures (%)')).toBe(true);
    // Un nom sans nombre n'est dit que si tous ses mots longs sont dans le titre
    expect(titreDitDeja('Mesure par îlot', 'Niveau mesuré (dB)')).toBe(false);
    expect(titreDitDeja('Accidents de nuit, 2023, taille selon l’année de l’accident', 'année de l’accident')).toBe(true);
    // Sans titre, ou un nom sans rien de comparable : rien n'est dit
    expect(titreDitDeja('', 'passages')).toBe(false);
    expect(titreDitDeja('Arrêts', 'mode')).toBe(false);
  });

  test('0.111.2 - Le dégradé va du jaune clair au rouge franc, chaque marche plus foncée, sans brun ni bordeaux', () => {
    // Clarté perçue (OKLab) de chaque teinte
    const clarte = (hex) => {
      const lin = (c) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
      const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16)));
      const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      return 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    };
    const ls = SEQUENCE.map(clarte);
    for (let i = 1; i < ls.length; i++) expect(ls[i]).toBeLessThan(ls[i - 1] - 0.05);
    // Le plus foncé reste un rouge franc : ni le brun presque noir d'avant, ni le bordeaux des anciens classements
    expect(ls.at(-1)).toBeGreaterThanOrEqual(clarte('#b91c1c') - 0.001);
    expect(SEQUENCE).not.toContain('#9b1c31');
  });

  test('0.111.4 - Quand les petites valeurs sont les défavorables, le rouge va aux plus petites', () => {
    // Banc B2, L8 : les communes « les moins bien équipées » en bornes de recharge étaient en jaune pâle, les mieux
    // équipées en rouge.
    const ov = Array.from({ length: 12 }, (_, i) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[i, 0], [i + 1, 0], [i + 1, 1], [i, 0]]] }, properties: { layer: 'carte_1', v: i + 1 } }));
    const degrade = (inverse) => planDeCarte({ ov, labels: {}, carte: [{ key: 'carte_1', titre: 'Équipement', couleur_par: 'v', ...(inverse ? { degrade_inverse: true } : {}) }], pres: {}, reglages: {} }, { nom: (k) => k }).degrade('carte_1');
    expect(degrade(false).paliers[0]).toEqual([1, SEQUENCE[0]]);
    expect(degrade(true).paliers[0]).toEqual([1, SEQUENCE.at(-1)]);
    expect(degrade(true).paliers.at(-1)).toEqual([12, SEQUENCE[0]]);
  });

  test('0.111.6 - Une baisse fonce en bleu, en dégradé comme pour quelques valeurs ; en rouge seulement quand elle est défavorable', () => {
    // Banc B5, R10 : les quartiers où les accidents avaient le plus baissé (quatre valeurs, de -6 à -1) passaient par une
    // autre échelle que le dégradé, du jaune au rouge, sans tenir compte du signe ni du sens donné par l'assistant.
    const plan = (valeurs, inverse) => {
      const ov = valeurs.map((v, i) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[i, 0], [i + 1, 0], [i + 1, 1], [i, 0]]] }, properties: { layer: 'carte_1', v } }));
      return planDeCarte({ ov, labels: {}, carte: [{ key: 'carte_1', titre: 'Évolution', couleur_par: 'v', ...(inverse ? { degrade_inverse: true } : {}) }], pres: {}, reglages: {} }, { nom: (k) => k });
    };
    const baisses = Array.from({ length: 12 }, (_, i) => -12 + i);
    const d = plan(baisses, false).degrade('carte_1');
    expect(d.paliers[0]).toEqual([-12, '#1d4ed8']);
    expect(d.couleurs.some((c) => SEQUENCE.includes(c))).toBe(false);
    expect(plan(baisses, true).degrade('carte_1').paliers[0]).toEqual([-12, SEQUENCE.at(-1)]);
    // Quatre valeurs : la même règle
    const peu = Object.fromEntries(plan([-6, -3, -2, -1], false).echelle('carte_1'));
    expect(peu['-6']).toBe('#1d4ed8');
    expect(Object.values(peu).some((c) => SEQUENCE.includes(c))).toBe(false);
    expect(Object.fromEntries(plan([-6, -3, -2, -1], true).echelle('carte_1'))['-6']).toBe(SEQUENCE.at(-1));
    // Quelques valeurs positives dont les petites sont défavorables : le rouge va à la plus petite
    const positives = Object.fromEntries(plan([1, 2, 5], true).echelle('carte_1'));
    expect(positives['1']).toBe(SEQUENCE.at(-1));
    expect(positives['5']).toBe(SEQUENCE[0]);
    // Des ex aequo nombreux comptent pour leur nombre d'objets (Pays d'Alésia, nuit du 10/12/2026 : 17 communes à 0 % des
    // habitants desservis, sept entre 50 et 100 %) : 88,6 % se colorie près de 100 %, loin du rouge de 0 %.
    const desservis = Object.fromEntries(plan([...Array(17).fill(0), 50.8, 88.6, 91.4, 94.7, 96.5, 100], true).echelle('carte_1'));
    expect(desservis['0']).toBe(SEQUENCE.at(-1));
    expect(desservis['100']).toBe(SEQUENCE[0]);
    expect(SEQUENCE.indexOf(desservis['88.6'])).toBeLessThanOrEqual(1);
  });

  test('0.111.11 - Un chiffre ni bon ni mauvais se colorie en un seul bleu, du clair au foncé, sans rouge', () => {
    // Banc B23, AJ11 et AJ12 : les arrêts de tram les mieux pourvus en commerces et les quartiers aux trois crèches
    // passaient au rouge, la couleur d'un défaut, l'assistant n'ayant aucun côté défavorable à dire.
    const plan = (valeurs, neutre) => {
      const ov = valeurs.map((v, i) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[i, 0], [i + 1, 0], [i + 1, 1], [i, 0]]] }, properties: { layer: 'carte_1', v } }));
      return planDeCarte({ ov, labels: {}, carte: [{ key: 'carte_1', titre: 'Commerces à moins de 500 m', couleur_par: 'v', ...(neutre ? { degrade_neutre: true } : {}) }], pres: {}, reglages: {} }, { nom: (k) => k });
    };
    const d = plan(Array.from({ length: 31 }, (_, i) => i * 2), true).degrade('carte_1');
    expect(d.couleurs).toEqual(NEUTRE);
    expect(d.paliers[0]).toEqual([0, NEUTRE[0]]);
    expect(d.paliers.at(-1)).toEqual([60, NEUTRE.at(-1)]);
    // Quelques valeurs : le même bleu, la plus grande la plus foncée
    const peu = Object.fromEntries(plan([0, 1, 2, 3], true).echelle('carte_1'));
    expect(peu['0']).toBe(NEUTRE[0]);
    expect(peu['3']).toBe(NEUTRE.at(-1));
    expect(Object.values(peu).some((c) => SEQUENCE.includes(c))).toBe(false);
    // Chaque marche plus foncée que la précédente, et aucune n'est le violet de la zone étudiée
    const clarte = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    for (let i = 1; i < NEUTRE.length; i++) expect(clarte(NEUTRE[i])).toBeLessThan(clarte(NEUTRE[i - 1]));
    expect(NEUTRE).not.toContain('#7546cc');
    // Une évolution sans côté défavorable : les baisses en bleu, les hausses sans rouge
    const evolution = plan(Array.from({ length: 12 }, (_, i) => -6 + i), true).degrade('carte_1');
    expect(evolution.couleurs.some((c) => SEQUENCE.slice(2).includes(c))).toBe(false);
    // Sans réglage, le rouge va toujours aux grandes valeurs
    expect(plan(Array.from({ length: 12 }, (_, i) => i), false).degrade('carte_1').couleurs).toEqual(SEQUENCE);
  });

  test('0.111.22 - Une catégorie au nom long garde sa couleur et sa ligne de légende quand l\'assistant colorie par ce champ', () => {
    // Secteurs scolaires de Chevigny-Saint-Sauveur, nuit du 10/12/2026 : « Ecole primaire privée Elisabeth de La Trinité »
    // (45 signes) restait grise et hors de la légende, les quatre autres écoles coloriées.
    const ecoles = ['École élémentaire des Allouères', 'École primaire du Breuil', 'École élémentaire Henri-Marc', 'Ecole primaire privée Elisabeth de La Trinité'];
    const ov = ecoles.flatMap((e, i) => [0, 1].map((j) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[i, j], [i + 1, j], [i + 1, j + 1], [i, j]]] }, properties: { layer: 'carte_1', ecole: e } })));
    const plan = planDeCarte({ ov, labels: {}, carte: [{ key: 'carte_1', titre: 'Secteur de chaque école', couleur_par: 'ecole' }], pres: {}, reglages: {} }, { nom: (k) => k });
    const ech = Object.fromEntries(plan.echelle('carte_1'));
    expect(Object.keys(ech).sort()).toEqual([...ecoles].sort());
    expect(new Set(Object.values(ech)).size).toBe(4);
    // Les écoles elles-mêmes, en noir par l'assistant, restent noires : un noir n'a pas de teinte voisine du rose
    const avecEcoles = planDeCarte({ ov: [...ov, ...ecoles.map((e, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [i + 0.5, 1] }, properties: { layer: 'carte_2', nom: e } }))], labels: {},
      carte: [{ key: 'carte_1', titre: 'Secteur de chaque école', couleur_par: 'ecole' }, { key: 'carte_2', titre: 'Écoles élémentaires', couleur: '#111111', etiquette_par: 'nom', fond: true }], pres: {}, reglages: {} }, { nom: (k) => k });
    expect(avecEcoles.couleur('carte_2')).toBe('#111111');
    expect(voisines('#111111', '#e11d48')).toBe(false);
    expect(voisines('#111111', '#9a9a9a')).toBe(true);
  });

  test('0.111.7 - La médiane d\'un dégradé s\'écrit à la précision de son étendue', () => {
    // Banc B7, T7 : « de 0 à 149, médiane 23,3 » pour des résidences secondaires estimées par le recensement.
    const legende = (valeurs) => {
      const ov = valeurs.map((v, i) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[i, 0], [i + 1, 0], [i + 1, 1], [i, 0]]] }, properties: { layer: 'carte_1', v } }));
      const r = { ov, zones: [], labels: {}, carte: [{ key: 'carte_1', titre: 'Résidences secondaires', couleur_par: 'v' }], pres: {}, reglages: {} }, T = { nom: (k) => k };
      return legendeDe(r, planDeCarte(r, T), T).map((x) => x.texte).join(' | ');
    };
    expect(legende([0, 2.4, 5.1, 9.8, 14.2, 23.1, 23.45, 40.7, 66.3, 80.2, 110.6, 149])).toContain('de 0 à 149, médiane 23');
    expect(legende([0, 2.4, 5.1, 9.8, 14.2, 23.1, 23.45, 40.7, 66.3, 80.2, 110.6, 149])).not.toContain('23,3');
    // Une petite étendue garde sa décimale (des parts de 1,2 % à 11,1 %)
    expect(legende([1.2, 1.5, 1.8, 2.2, 2.5, 3.0, 3.6, 4.2, 5.1, 5.9, 6.6, 11.1])).toContain('médiane 3,6');
  });

  test('0.111.5 - L\'unité d\'un nom de champ suit ses valeurs, sans couper un mot comme dB(A)', () => {
    const T = { champ: (k) => k, valeur: (k, v) => v };
    // L4 : l'unité entre parenthèses passe après les valeurs
    expect(texteCondition({ champ: 'part', valeurs: ['25'] }, T, { part: 'Part des ménages sans voiture (%)' })).toBe('part des ménages sans voiture : 25 %');
    // Banc B3, N8 : la légende disait « bruit routier sur 24 heures, dB : 70 A »
    expect(texteCondition({ champ: 'db', valeurs: ['70'] }, T, { db: 'bruit routier sur 24 heures, dB(A)' })).toBe('bruit routier sur 24 heures, dB(A) : 70');
  });

  test('0.111.12 - Une année ou une période entre parenthèses n\'est pas une unité', () => {
    const T = { champ: (k) => k, valeur: (k, v) => v };
    // Banc B24, AK2 : chaque valeur de la légende s'écrivait « 3 2020-2024 »
    expect(texteCondition({ champ: 'a', valeurs: ['3'] }, T, { a: 'accidents impliquant un cycliste (2020-2024)' })).toBe('accidents impliquant un cycliste (2020-2024) : 3');
    expect(texteCondition({ champ: 'a', valeurs: ['12'] }, T, { a: 'ventes (2025)' })).toBe('ventes (2025) : 12');
    // Une vraie unité suit toujours la valeur, et une longue parenthèse reste dans le nom
    expect(texteCondition({ champ: 'p', valeurs: ['408'] }, T, { p: 'prix médian en 2024 (€/m²)' })).toBe('prix médian en 2024 : 408 €/m²');
    expect(texteCondition({ champ: 'x', valeurs: ['7'] }, T, { x: 'lignes (hors voies rapides et autoroutes)' })).toBe('lignes (hors voies rapides et autoroutes) : 7');
  });

  test('0.111.3 - Une couleur imposée qu\'on confondrait avec la zone étudiée ou avec une autre valeur est remplacée', () => {
    // L6 : un violet voisin de celui de la zone, et un presque noir à côté d'un gris foncé
    expect(confondues('#7c3aed', '#7546cc')).toBe(true);
    expect(confondues('#4b5563', '#0f172a')).toBe(true);
    expect(confondues('#2563eb', '#7546cc')).toBe(false);
    expect(confondues('#4b5563', '#1d4ed8')).toBe(false);
    const c = lisibles({ 'Plein jour': '#4b5563', 'Nuit avec éclairage': '#1d4ed8', 'Nuit sans éclairage': '#0f172a', 'Nuit, éclairage non allumé': '#7c3aed' });
    expect(c['Plein jour']).toBe('#4b5563');
    expect(c['Nuit avec éclairage']).toBe('#1d4ed8');
    const toutes = Object.values(c);
    for (let i = 0; i < toutes.length; i++) {
      expect(confondues(toutes[i], '#7546cc')).toBe(false);
      for (let j = i + 1; j < toutes.length; j++) expect(confondues(toutes[i], toutes[j])).toBe(false);
    }
    // Une couleur nommée n'est pas jugée : elle reste
    expect(lisibles({ a: 'red' }).a).toBe('red');
    // Banc B14, AA9 : la même couleur donnée à plusieurs valeurs les range ensemble, elles la gardent toutes
    const voies = lisibles({ lane: '#2563eb', lanes: '#2563EB', right_lane: '#2563eb', opposite_lane: '#16a34a' });
    expect(new Set([voies.lane, voies.lanes, voies.right_lane]).size).toBe(1);
    expect(voies.opposite_lane).not.toBe(voies.lane);
    // Un violet donné à deux valeurs cède pour les deux, à la même couleur
    const zone = lisibles({ a: '#7c3aed', b: '#7c3aed' });
    expect(zone.a).toBe(zone.b);
    expect(confondues(zone.a, '#7546cc')).toBe(false);
  });

  test('0.111.8 - La couleur que l\'assistant donne à une couche cède quand la carte porte déjà sa teinte, pas celle de la personne', () => {
    // Banc B9, V10 : des quartiers en bleu pétrole posés sur les temps de trajet en bleu ne se distinguaient plus
    const carre = (x) => ({ type: 'MultiPolygon', coordinates: [[[[x, 0], [x + 1, 0], [x + 1, 1], [x, 0]]]] });
    const ov = [
      ...[3, 12, 28].map((minutes, i) => ({ type: 'Feature', geometry: carre(i), properties: { layer: 'temps_trajet', role: 'depart', i, minutes } })),
      { type: 'Feature', geometry: carre(5), properties: { layer: 'analyse_1', ref: 'q1', nom: 'Torcols' } },
    ];
    const plan = (reglages) => planDeCarte({ ov, labels: {}, carte: [{ key: 'analyse_1', titre: 'Quartiers à plus de 10 minutes', forme: 'surfaces', couleur: '#1678a2' }], pres: {}, reglages }, { nom: (k) => k });
    const c = plan({}).couleur('analyse_1');
    expect(c).not.toBe('#1678a2');
    expect(voisines(c, rampeTemps(false)[3])).toBe(false);
    // Une couleur que l'assistant donne sans conflit reste
    const sansTemps = planDeCarte({ ov: ov.slice(3), labels: {}, carte: [{ key: 'analyse_1', titre: 'Quartiers', forme: 'surfaces', couleur: '#1678a2' }], pres: {}, reglages: {} }, { nom: (k) => k });
    expect(sansTemps.couleur('analyse_1')).toBe('#1678a2');
    // La personne a choisi cette couleur : elle reste, même voisine
    expect(plan({ analyse_1: { couleur: '#1678a2' } }).couleur('analyse_1')).toBe('#1678a2');
  });

  test('0.111.9 - Une seule valeur chiffrée garde la couleur de sa couche, et la légende la dit', () => {
    // Bancs B9 et B10 : Caluire-et-Cuire en aplat jaune pour « 0,8 point de charge pour 1 000 habitants »
    const commune = { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[[[0, 0], [1, 0], [1, 1], [0, 0]]]] }, properties: { layer: 'analyse_1', ref: '69034', nom: 'Caluire-et-Cuire', v: 0.8 } };
    const r = { ov: [commune], zones: [], labels: {}, carte: [{ key: 'analyse_1', titre: 'Points de charge pour 1 000 habitants', forme: 'surfaces', couleur_par: 'v' }], pres: {}, reglages: {} }, T = { nom: (k) => k, champ: (k) => k, valeur: (k, v) => v };
    const plan = planDeCarte(r, T);
    expect(PALETTE).toContain(plan.couleur('analyse_1'));
    expect(plan.echelle('analyse_1')).toEqual([['0.8', plan.couleur('analyse_1')]]);
    // Une seule entrée, qui dit ce que vaut le champ : pas un « 0,8 » seul sous le titre (Talant, nuit du 09/12/2026 : un
    // « 1 » seul sous les rues où un piéton a été renversé)
    const legende = legendeDe(r, plan, T);
    expect(legende).toHaveLength(1);
    expect(legende[0]).toMatchObject({ texte: 'Points de charge pour 1 000 habitants (v : 0,8)', forme: 'surface', couleur: plan.couleur('analyse_1') });
    // Deux valeurs se comparent : l'échelle de couleurs revient
    const deux = { ...r, ov: [commune, { ...commune, properties: { ...commune.properties, ref: '69029', v: 1.7 } }] };
    expect(planDeCarte(deux, T).echelle('analyse_1').map(([, c]) => c)).toEqual([SEQUENCE[0], SEQUENCE.at(-1)]);
  });

  test('0.111.10 - Une couche de fond coloriée par un champ dit son échelle, les couleurs mêmes de la carte', () => {
    // Banc B11, X2 : le bruit routier en fond, colorié par tranche (65, 70, 75 dB(A)) sur la carte, et une seule pastille
    // bleu-vert dans la légende
    const tranche = (i, db) => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[i, 0], [i + 1, 0], [i + 1, 1], [i, 0]]] }, properties: { layer: 'carte_2', ref: `b${i}`, db_min: db } });
    const r = { ov: [tranche(0, 65), tranche(1, 70), tranche(2, 75), tranche(3, 70)], zones: [], labels: {}, carte: [{ key: 'carte_2', titre: 'Bruit routier sur 24 heures, au moins 65 dB(A)', forme: 'surfaces', couleur_par: 'db_min', fond: true, noms: { db_min: 'niveau minimal de bruit, dB(A)' } }], pres: {}, reglages: {} };
    const T = { nom: (k) => k, champ: (k) => k, valeur: (k, v) => v };
    const plan = planDeCarte(r, T), legende = legendeDe(r, plan, T);
    const couleurs = legende.filter((x) => x.forme === 'surface').map((x) => x.couleur);
    expect(couleurs).toEqual(plan.echelle('carte_2').map(([, c]) => c));
    expect(couleurs).toHaveLength(3);
    expect(legende.map((x) => x.texte).join(' | ')).toContain('niveau minimal de bruit, dB(A) | 65 | 70 | 75');
    // En retrait, comme tout fond
    expect(legende.every((x) => x.fond)).toBe(true);
  });

  test('0.111.13 - Une couche dont les points tombent tous sur ceux d\'une autre se dessine au-dessus d\'elle', () => {
    // Essai public de Dijon, 09/12/2026 : les extrémités des trous entre bancs, en rouge, étaient posées sur les bancs,
    // en bleu, dessinés au-dessus. La légende annonçait du rouge que la carte ne montrait pas.
    const point = (layer, i, p = {}) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [5 + i / 1000, 47] }, properties: { layer, ref: `osm:node/${i}`, ...p } });
    const ov = [...Array.from({ length: 10 }, (_, i) => point('carte_1', i)), point('carte_2', 3, { ecart_m: 675 }), point('carte_2', 7, { ecart_m: 58 })];
    const plan = planDeCarte({ ov, labels: {}, carte: [{ key: 'carte_1', titre: 'Bancs', couleur: '#1677b8' }, { key: 'carte_2', titre: 'Extrémités des trous', couleur: '#d1495b' }], pres: {}, reglages: {} }, { nom: (k) => k });
    // L'ordre du plan (la légende) ne change pas ; le dessin met les extrémités au-dessus, et leur renvoi prend leur couleur.
    expect(plan.ordre).toEqual(['carte_1', 'carte_2']);
    expect(plan.ordreDessin).toEqual(['carte_2', 'carte_1']);
    expect(plan.ouEst['osm:node/3']).toBe('carte_2');
    expect(plan.ouEst['osm:node/4']).toBe('carte_1');
    // Des points qui ne tombent pas tous sur l'autre couche gardent l'ordre du plan
    const ailleurs = [...ov, point('carte_2', 42)];
    const plan2 = planDeCarte({ ov: ailleurs, labels: {}, carte: [{ key: 'carte_1', titre: 'Bancs' }, { key: 'carte_2', titre: 'Extrémités' }], pres: {}, reglages: {} }, { nom: (k) => k });
    expect(plan2.ordreDessin).toEqual(['carte_1', 'carte_2']);
  });

  test('0.111.14 - Un gris de l\'assistant ne reste qu\'à une couche de fond', () => {
    // Essai public de Thonon, 09/12/2026 : les rues sans trottoir, sujet de la réponse, en gris sur le plan gris, moins
    // visibles que les écoles et les équipements de santé autour d'elles.
    const ligne = (layer, i) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: [[6.47 + i / 1000, 46.37], [6.471 + i / 1000, 46.371]] }, properties: { layer, ref: `rue:${i}` } });
    const point = (layer, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [6.47 + i / 1000, 46.372] }, properties: { layer, ref: `ecole:${i}` } });
    const ov = [ligne('carte_1', 1), ligne('carte_1', 2), point('carte_2', 3)];
    const plan = (rues, reglages = {}) => planDeCarte({ ov, labels: {}, carte: [{ key: 'carte_1', titre: 'Rues sans trottoir', ...rues }, { key: 'carte_2', titre: 'Écoles', couleur: '#d95f02' }], pres: {}, reglages }, { nom: (k) => k });
    expect(plan({ couleur: '#6b7280' }).couleur('carte_1')).not.toBe('#6b7280');
    expect(plan({ couleur: '#6b7280' }).couleur('carte_2')).toBe('#d95f02');
    // En fond, ou choisi par la personne, le gris reste ; une couleur qui a sa teinte aussi
    expect(plan({ couleur: '#6b7280', fond: true }).couleur('carte_1')).toBe('#6b7280');
    expect(plan({ couleur: '#6b7280' }, { carte_1: { couleur: '#6b7280' } }).couleur('carte_1')).toBe('#6b7280');
    expect(plan({ couleur: '#1677b8' }).couleur('carte_1')).toBe('#1677b8');
  });
  test('0.111.15 - La figure d\'un document ne dit pas deux fois la même chose sous sa carte', () => {
    // Talant, nuit du 09/12/2026 : « Rues de Talant avec accident impliquant un piéton » en titre de la figure, puis en
    // titre de la légende.
    const titre = 'Rues de Talant avec accident impliquant un piéton';
    const echelle = [{ texte: titre, titre: true }, { couleur: '#1677b8', texte: 'Tué' }, { couleur: '#c62828', texte: 'Blessé hospitalisé' }];
    expect(sansRedite(echelle, titre)).toEqual({ titre, legende: echelle.slice(1) });
    // Une couche qui le redit garde sa couleur : c'est le titre qui s'efface
    const couche = [{ couleur: '#1677b8', texte: titre }, { couleur: '#c62828', texte: 'Accidents impliquant un piéton' }];
    expect(sansRedite(couche, titre)).toEqual({ titre: null, legende: couche });
    expect(sansRedite(couche, 'Autre titre').titre).toBe('Autre titre');
  });

  test('0.111.16 - Un lieu d\'un temps de trajet qu\'une couche colorie déjà ne prend pas un second aplat', () => {
    // Nuit du 09/12/2026, Q34 : les villages à plus de 15 minutes de la gare d'Is-sur-Tille, coloriés par leurs habitants,
    // posés sur leurs minutes en bleu : deux bleus mêlés sur chaque village.
    const carre = (x) => ({ type: 'Polygon', coordinates: [[[x, 0], [x + 1, 0], [x + 1, 1], [x, 1], [x, 0]]] });
    const temps = [9, 17, 22].map((minutes, i) => ({ type: 'Feature', geometry: carre(i), properties: { layer: 'temps_trajet', role: 'depart', i, minutes, ...(minutes <= 15 ? { hors: true } : {}) } }));
    const villages = [1, 2].map((x) => ({ type: 'Feature', geometry: carre(x), properties: { layer: 'carte_1', ref: `c${x}`, nom: `Village ${x}`, population: 100 * x } }));
    // Une zone d'activités qui ne couvre qu'un coin du premier lieu n'est pas ce lieu
    const coin = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[0.1, 0.1], [0.3, 0.1], [0.3, 0.3], [0.1, 0.3], [0.1, 0.1]]] }, properties: { layer: 'carte_1', ref: 'za', nom: 'Zone', population: 0 } };
    const T = { nom: (k) => k, champ: (k) => k, valeur: (k, v) => v };
    const r = { ov: [...temps, ...villages, coin], zones: [], labels: { temps_trajet: 'Temps en voiture jusqu\'à la gare' }, carte: [{ key: 'carte_1', titre: 'Villages à plus de 15 minutes', forme: 'surfaces', couleur_par: 'population' }], pres: {}, reglages: {}, echelleTemps: { min: 17, max: 22, seuil: 15, hors: 1, retenus: 'au_dela' } };
    const plan = planDeCarte(r, T);
    expect(tempsRecouverts(r, plan)).toEqual(['depart:1', 'depart:2']);
    // Aucun lieu retenu ne reste en bleu : la légende dit que les minutes sont écrites, sans dégradé
    const legende = legendeDe(r, plan, T);
    expect(legende.find((x) => x.texte.startsWith('Temps en voiture'))).toEqual({ texte: 'Temps en voiture jusqu\'à la gare, écrit sur la carte : de 17 min à 22 min', forme: 'texte' });
    expect(legende.some((x) => x.texte.startsWith('À 15 min ou moins'))).toBe(true);
    // Les minutes s'écrivent bien, et le nom de l'arrivée aussi : depuis le 06/12, les étiquettes des calques fixes de la
    // carte étaient écartées comme celles d'une couche absente du plan, et aucune n'était dessinée.
    const minutes = [17, 22].map((m, i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [1.5 + i, 0.5] }, properties: { layer: 'temps_trajet_label', text: `Village ${i + 1}`, etiquette: `${m} min` } }));
    const gare = { type: 'Feature', geometry: { type: 'Point', coordinates: [0.5, 0.5] }, properties: { layer: 'temps_trajet', role: 'arrivee', j: 3, text: 'Gare', etiquette: 'Gare' } };
    const avecMinutes = { ...r, ov: [...r.ov, ...minutes, gare] };
    expect(etiquettesDe(avecMinutes, planDeCarte(avecMinutes, T), retenuDuClassement(avecMinutes)).map((f) => f.properties.etiquette)).toEqual(expect.arrayContaining(['17 min', '22 min', 'Gare']));
    // Une couche en fond, ou masquée, ne prend pas la place des minutes
    const enFond = { ...r, carte: [{ ...r.carte[0], fond: true }] };
    expect(tempsRecouverts(enFond, planDeCarte(enFond, T))).toEqual([]);
    expect(legendeDe(enFond, planDeCarte(enFond, T), T).find((x) => x.texte.startsWith('Temps en voiture')).forme).toBe('degrade');
  });

  test('0.111.17 - Un nom que portent des objets de plusieurs communes s\'écrit avec sa commune', () => {
    // Forêts, Seine et Suzon (nuit du 09/12/2026) : trois « Château » et cinq « Croix » parmi les monuments historiques.
    const f = (nom, commune) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [5, 47] }, properties: { layer: 'carte_1', nom, commune } });
    const r = { ov: [f('Château', 'Turcey'), f('Château', 'Villotte-Saint-Seine'), f('Croix', 'Léry'), f('Croix', 'Léry'), f('Église Saint-Vallier', 'Messigny-et-Vantoux'), f('Niche', '21408'), f('Niche', '21409')] };
    expect(etiquettesEnDouble(r, 'carte_1', 'nom')).toEqual(['Château']);
    // Le nom d'une commune étiquetée par son nom ne se double pas.
    expect(etiquettesEnDouble(r, 'carte_1', 'commune')).toEqual([]);
  });

  test('0.111.18 - L\'empreinte d\'une pastille a la taille de son cercle à chaque zoom, pour que les noms des rues s\'en écartent', () => {
    // Chenôve (nuit du 10/12/2026) : le nom de la rue couvrait le seul accident de nuit de la carte.
    const selon = ['case', ['has', 'cite'], 6, 4];
    expect(tailleDEmpreinte(['interpolate', ['linear'], ['zoom'], 12, selon, 17, 10]))
      .toEqual(['interpolate', ['linear'], ['zoom'], 12, ['/', selon, 12], 17, ['/', 10, 12]]);
  });

  test('0.111.19 - Une couche faite surtout de points se dessine en pastilles, même avec quelques aires', () => {
    // Dijon (nuit du 10/12/2026) : 26 abris à vélos dessinés en surface parmi 1 157 stationnements faisaient de la couche
    // une couche d'aires, et ses 1 131 points ne se dessinaient plus sous les collèges qui en manquent.
    const point = (i) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [i / 100, 0] }, properties: { layer: 'carte_2', ref: `osm${i}` } });
    const abri = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[0, 0], [0.001, 0], [0.001, 0.001], [0, 0]]] }, properties: { layer: 'carte_2', ref: 'osm-abri' } };
    const T = { nom: (k) => k, champ: (k) => k, valeur: (k, v) => v };
    const r = { ov: [abri, point(1), point(2), point(3)], zones: [], labels: {}, carte: [{ key: 'carte_2', titre: 'Stationnements vélo existants', fond: true }], pres: {}, reglages: {} };
    const plan = planDeCarte(r, T);
    expect(plan.styles.carte_2.forme).toBe('pastilles');
    expect(legendeDe(r, plan, T)[0]).toMatchObject({ texte: 'Stationnements vélo existants', forme: 'point' });
    // Surtout des aires : la couche reste une couche d'aires
    const aires = { ...r, ov: [abri, { ...abri, properties: { ...abri.properties, ref: 'osm-abri-2' } }, point(1)] };
    expect(planDeCarte(aires, T).styles.carte_2.forme).toBe('surfaces');
    // Quelques traits parmi des points (des bancs saisis comme une ligne, Dijon Métropole) : la couche, en pastilles,
    // se légende d'un point ; surtout des traits, elle reste une ligne.
    const banc = { type: 'Feature', geometry: { type: 'LineString', coordinates: [[0, 0], [0.001, 0]] }, properties: { layer: 'carte_2', ref: 'osm-banc' } };
    const bancs = { ...r, ov: [banc, point(1), point(2), point(3)] };
    const planBancs = planDeCarte(bancs, T);
    expect(planBancs.styles.carte_2.forme).toBe('pastilles');
    expect(legendeDe(bancs, planBancs, T)[0]).toMatchObject({ forme: 'point' });
    const traits = { ...r, ov: [banc, { ...banc, properties: { ...banc.properties, ref: 'osm-banc-2' } }, point(1)] };
    expect(legendeDe(traits, planDeCarte(traits, T), T)[0]).toMatchObject({ forme: 'ligne' });
  });

  test('0.111.20 - Une légende trop longue resserre les catégories d\'une couche, et ne perd aucune couche', () => {
    // Is-sur-Tille (nuit du 10/12/2026) : huit sortes de commerces coupaient les services et les parkings de la légende.
    const T = { nom: (k) => k, champ: (k) => k, valeur: (k, v) => v };
    const pt = (layer, i, props = {}) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [i / 1000, 0] }, properties: { layer, ref: `${layer}-${i}`, ...props } });
    const sortes = ['Alimentation', 'Santé', 'Habillement', 'Maison', 'Presse', 'Garage', 'Local vacant', 'CBD'];
    const couches = ['carte_2', 'carte_3', 'carte_4', 'carte_5', 'carte_6'];
    const ov = [...sortes.map((sorte, i) => pt('carte_1', i, { sorte })), ...couches.map((k, i) => pt(k, 100 + i))];
    const carte = [{ key: 'carte_1', titre: 'Commerces', couleur_par: 'sorte' }, ...couches.map((k, i) => ({ key: k, titre: `Couche ${i + 2}` }))];
    const r = { ov, zones: [], labels: {}, carte, pres: {}, reglages: {} };
    const legende = legendeDe(r, planDeCarte(r, T), T);
    expect(legende).toHaveLength(12);
    expect(legende.map((x) => x.texte)).toEqual(expect.arrayContaining(['Couche 2', 'Couche 3', 'Couche 4', 'Couche 5', 'Couche 6', 'Commerces : 3 autres catégories']));
    expect(legende.filter((x) => x.couleur && sortes.includes(x.texte))).toHaveLength(5);
    expect(legende.some((x) => 'categorie_de' in x || 'autres' in x)).toBe(false);
  });
  test('0.111.21 - Le fond de carte n\'écrit pas une seconde fois un nom que la réponse écrit, et ne l\'efface pas quand elle ne l\'écrit pas', () => {
    // Vallées de la Tille (nuit du 10/12/2026) : Til-Châtel écrit deux fois ; Marey-sur-Tille, que la réponse n'arrivait
    // pas à poser entre ses voisines, ne devait pas perdre aussi le nom du fond.
    const fond = [{ id: 1, properties: { name: 'Til-Châtel' } }, { id: 2, properties: { name: 'Marey-sur-Tille' } }, { id: 3, properties: { name: 'Selongey' } }];
    let ecrits = [{ layer: { id: 'carte_1~lab' }, properties: { commune: 'Til-Châtel' } }];
    const etats = new Map(), rendus = [];
    const map = {
      on: (evt, fn) => { if (evt === 'idle') rendus.push(fn); },
      getLayer: (id) => id === 'carte_1~lab',
      queryRenderedFeatures: (o) => (o.target ? fond.filter((f) => !etats.get(f.id)?.hide) : ecrits),
      setFeatureState: (f, etat) => etats.set(f.id, etat),
    };
    masquerNomsEnDouble(map, [{ calque: 'carte_1~lab', champ: 'commune' }, { calque: 'dg-aires-rang', champ: 'text' }]);
    expect([...etats].filter(([, e]) => e.hide).map(([id]) => id)).toEqual([1]);
    // La réponse n'écrit plus Til-Châtel (on a zoomé) : le fond le reprend au rendu suivant.
    ecrits = [];
    rendus.forEach((fn) => fn());
    expect(etats.get(1)).toEqual({ hide: false });
    expect(etats.has(2)).toBe(false);
  });

  test('0.111.22 - Quand deux noms se chevauchent, celui de l\'objet que l\'échelle dit défavorable passe le premier', () => {
    // Nuit du 10/12/2026 : des villages de la Tille sans aucun commerce alimentaire perdaient leur nom devant des
    // voisins mieux dotés. Mapbox place d'abord la plus petite clé ; un objet sans valeur passe en dernier.
    const couche = { nombres: { commerces: { min: 0, max: 12 } } };
    const cle = (style, props) => {
      const lire = (e) => !Array.isArray(e) ? e : e[0] === 'get' ? props[e[1]] ?? null : e[0] === 'literal' ? e[1]
        : e[0] === 'to-number' ? Number(lire(e[1]) ?? lire(e[2])) : e[0] === '-' ? lire(e[1]) - lire(e[2])
          : e[0] === '==' ? lire(e[1]) === lire(e[2]) : e[0] === 'any' ? e.slice(1).some((x) => lire(x))
            : e[0] === 'case' ? (lire(e[1]) ? lire(e[2]) : lire(e[3])) : null;
      return lire(ordreDesNoms(style, couche));
    };
    const petites = { couleur_par: 'commerces', degrade_inverse: true };
    expect(cle(petites, { commerces: 0 })).toBeLessThan(cle(petites, { commerces: 12 }));
    expect(cle(petites, { commerces: null })).toBeGreaterThan(cle(petites, { commerces: 12 }));
    const grandes = { couleur_par: 'commerces' };
    expect(cle(grandes, { commerces: 12 })).toBeLessThan(cle(grandes, { commerces: 0 }));
    // Aucun côté défavorable, une couleur par catégorie, ou pas de couleur : Mapbox garde son ordre.
    expect(ordreDesNoms({ couleur_par: 'commerces', degrade_neutre: true }, couche)).toBeNull();
    expect(ordreDesNoms({ couleur_par: 'sorte' }, couche)).toBeNull();
    expect(ordreDesNoms({}, couche)).toBeNull();
  });
});
