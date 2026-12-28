// @ts-check
import { test, expect } from '@playwright/test';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import * as docx from 'docx';
import PptxGenJS from 'pptxgenjs';
import { lectureDeLaCoupe, metres, noteDuRuban, rubanDeLaRue } from '../admin-src/src/ecrans/diagnostic/lib/coupe.js';
import { geometrieDuProfil, noteDuProfil } from '../admin-src/src/ecrans/diagnostic/lib/profil-en-long.js';
import { LARGEUR, figureDuProfil, figuresDeLaCoupe, figuresDuDocument, svgDeLaCoupe, svgDuProfil, svgDuRuban, tableauDeLaRue, tableauDuProfil } from '../admin-src/src/ecrans/diagnostic/lib/dessins.js';
import { carteDeLaPartie, cartesDuDocument, dessinsDuDocument } from '../admin-src/src/ecrans/diagnostic/lib/document.js';
import { definitionNote, resumeNote } from '../admin-src/src/ecrans/diagnostic/lib/note.js';
import { chargerPdf, enPdf, lisible } from '../admin-src/src/ecrans/diagnostic/lib/pdf.js';
import { composerWord } from '../admin-src/src/ecrans/diagnostic/lib/word.js';
import { DESSIN_DIAPO, composerDiaporama, resumeDiaporama } from '../admin-src/src/ecrans/diagnostic/lib/diaporama.js';
import { composerClasseur } from '../admin-src/src/ecrans/diagnostic/lib/classeur.js';
import { texteACopier } from '../admin-src/src/ecrans/diagnostic/lib/emporter.js';

/**
 * 0.122 - Diagnostic terrain : les dessins d'une réponse dans les documents qu'on emporte
 *
 * La coupe d'une rue, la rue vue de haut et le profil en long partent dans la
 * note PDF (en vecteurs), le document Word et le diaporama (en images), et
 * leurs chiffres dans le classeur. Ils sont dessinés d'après les mêmes calculs
 * purs que l'écran (lectureDeLaCoupe, rubanDeLaRue, geometrieDuProfil) : ces
 * essais comparent le SVG du document à cette géométrie.
 */

// Rue Garibaldi à Lyon : trois chaussées (contre-allée, site propre de bus, chaussée), telle que le moteur l'envoie.
const GARIBALDI = {
  titre: 'Séquence 1', largeur_m: 43.4, chaussees: 3, axe_m: 21.7, source: 'Métropole de Lyon',
  bandes: [
    { usage: 'trottoir', cote: 'gauche', largeur_m: 3.9 },
    { usage: 'hors_circulation', largeur_m: 4, dans_la_chaussee: true, chaussee: 1 },
    { usage: 'voies', largeur_m: 3.6, voies: 1, circulation: 'sens unique, dans le sens du tracé', dans_la_chaussee: true, chaussee: 1 },
    { usage: 'separateur', largeur_m: 6.8, trottoirs_mesures_m: 6.8 },
    { usage: 'bus', largeur_m: 5.6, voies: 2, dans_la_chaussee: true, chaussee: 2 },
    { usage: 'separateur', largeur_m: 7.4, trottoirs_mesures_m: 1.5 },
    { usage: 'chaussee', largeur_m: 7.9, voies: 2, circulation: 'sens unique, dans le sens du tracé', chaussee: 3 },
    { usage: 'trottoir', cote: 'droit', largeur_m: 4.2 },
  ],
};
const simple = (gauche, droite) => ({ largeur_m: gauche + 7 + droite, non_mesure: [], source: 'Métropole de Lyon', bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: gauche }, { usage: 'voies', largeur_m: 7, voies: 2, circulation: 'double sens', dans_la_chaussee: true }, { usage: 'trottoir', cote: 'droit', largeur_m: droite }] });
const RUE = {
  ref: 'profil_1', titre: 'Rue Garibaldi', choisie: 0,
  sequences: [
    { ref: 'profil_1#0', numero: 1, du: 'Rue Montgolfier', au: 'Rue Sully', longueur_m: 240, coupe: GARIBALDI },
    { ref: 'profil_1#1', numero: 2, du: 'Rue Sully', au: 'Cours Vitton', longueur_m: 160, coupe: null },
    { ref: 'profil_1#2', numero: 3, du: 'Cours Vitton', au: 'Rue Bossuet', longueur_m: 240, coupe: simple(1.2, 3) },
  ],
};
// Un tronçon seul, son trottoir de droite non publié, celui de gauche trop étroit pour un fauteuil.
const TRONCON = { ref: 'voirie#12', titre: 'Rue du Canal', largeur_m: 8.2, vitesse_kmh: 30, source: 'Métropole de Lyon', non_mesure: ['trottoir_droit'], bandes: [{ usage: 'trottoir', cote: 'gauche', largeur_m: 1.2 }, { usage: 'chaussee', largeur_m: 7, voies: 2, circulation: 'double sens' }] };

// Une montée de 400 m lue tous les 10 m : 100 m à 2 %, un pont de 100 m, 160 m à 8 %, 40 m douteux.
const points = Array.from({ length: 41 }, (_, i) => { const s = i * 10; return [s, s <= 100 ? 200 + s * 0.02 : s < 200 ? 190 : 204 + (s - 200) * 0.08, 4.83 + i * 0.0001, 45.77 + i * 0.00005]; });
const PROFIL = {
  ref: 'relief_1', titre: 'Montée d\'essai (Ville exemple)', de: 'Rue du Bas', vers: 'Place du Haut', longueur_m: 400, pas_m: 10, source: 'IGN, RGE ALTI (Géoplateforme)', points,
  troncons: [
    { troncon: 1, ref: 'relief_1#0', de_m: 0, a_m: 100, longueur_m: 100, altitude_debut_m: 200, altitude_fin_m: 202, denivele_m: 2, pente_pct: 2, classe: 1 },
    { troncon: 2, ref: 'relief_1#1', de_m: 100, a_m: 200, longueur_m: 100, non_mesure: 'pont' },
    { troncon: 3, ref: 'relief_1#2', de_m: 200, a_m: 360, longueur_m: 160, altitude_debut_m: 204, altitude_fin_m: 216.8, denivele_m: 12.8, pente_pct: 8, classe: 3 },
    { troncon: 4, ref: 'relief_1#3', de_m: 360, a_m: 400, longueur_m: 40, altitude_debut_m: 216.8, altitude_fin_m: 220, denivele_m: 3.2, pente_pct: 8, classe: 3, douteux: true },
  ],
  croisements: [{ s_m: 2, nom: 'Rue du Bas' }, { s_m: 210, nom: 'Rue du Milieu' }, { s_m: 398, nom: 'Place du Haut' }],
  chiffres: { altitude_depart_m: 200, altitude_arrivee_m: 220, denivele_positif_m: 14.8, denivele_negatif_m: 0, pente_moyenne_pct: 5.7, pente_max_pct: 8, pente_max_sur_m: 160 },
};

const DOC = {
  titre: 'La rue Garibaldi garde trois chaussees', objet: 'Le profil de la rue Garibaldi et sa pente.',
  sections: [{ titre: 'Trois chaussées au nord', texte: 'La rue a trois chaussées.', carte: 'ici' }, { titre: 'Une montée régulière', texte: 'La voie monte de 20 m.' }],
  limites: 'Les largeurs sont celles du gestionnaire.',
};
const REPONSE = { coupes: [RUE, TRONCON], profilsEnLong: [PROFIL] };
const dessins = () => dessinsDuDocument(DOC, (k) => (k === 'ici' ? REPONSE : null));
// Une image d'un pixel, à la place de celle que la page fait d'un dessin.
const PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';
const enImages = (figures) => new Map([...figures].map(([s, fs]) => [s, fs.map((f) => ({ ...f, images: f.images.map((i) => ({ image: PIXEL, largeur: i.largeur, hauteur: i.hauteur })) }))]));
const rectangles = (svg) => [...svg.matchAll(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})"\/>/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5] }));

test.describe('0.122 - Dessins d\'une réponse dans ses documents', () => {
  test('0.122.1 - La coupe du document est un SVG autonome, ses bandes aux largeurs de la lecture de l\'écran', () => {
    const c = lectureDeLaCoupe(GARIBALDI), { svg, largeur, hauteur } = svgDeLaCoupe(GARIBALDI);
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg).toContain(`viewBox="0 0 ${largeur} ${hauteur}"`);
    expect(largeur).toBe(LARGEUR);
    // Chaque bande prend la part de la largeur que lui donne la lecture, entre les deux façades
    const bandes = rectangles(svg).filter((r) => r.fill !== '#ffffff');
    expect(bandes).toHaveLength(8);
    bandes.forEach((b, i) => expect(b.w).toBeCloseTo((LARGEUR - 8) * c.bandes[i].part, 1));
    // Trottoirs et séparateurs un cran plus haut que la chaussée, teintes de l'écran en clair
    expect(bandes[0].h).toBeGreaterThan(bandes[2].h);
    expect(bandes.map((b) => b.fill)).toEqual(['#e7e5e4', '#71717a', '#52525b', '#d6d3d1', '#78716c', '#d6d3d1', '#52525b', '#e7e5e4']);
    // Les cotes et les noms courts que la lecture dit tenir, à l'encre et aux gris ; aucun violet
    for (const b of c.bandes.filter((x) => x.cotee)) expect(svg).toContain(`>${metres(b.largeur_m)}</text>`);
    for (const b of c.bandes.filter((x) => x.nomme)) expect(svg).toContain(`>${b.court}</text>`);
    expect(svg).toContain('>Bus</text>');
    expect(svg).not.toContain('>Trottoir</text>');
    expect(svg.toLowerCase()).not.toContain('#5b33a8');
    // Une chaussée à deux voies a son marquage, blanc
    expect(svg).toContain('fill-opacity="0.85"');
  });

  test('0.122.2 - Un trottoir trop étroit est cerclé, ce qui n\'est pas publié a sa case en pointillé, une coupe vide ne se dessine pas', () => {
    const { svg } = svgDeLaCoupe(TRONCON);
    expect(svg).toContain('stroke="#b45309"');
    expect(svg).toContain('stroke-dasharray="3 2"');
    expect(svg).toContain('>?</text>');
    expect(svgDeLaCoupe({ titre: 'Rien', bandes: [] })).toBeNull();
    const [f] = figuresDeLaCoupe(TRONCON);
    expect(f.titre).toBe('Coupe : Rue du Canal');
    expect(f.mesure).toBe('8,2 m mesurés, 30 km/h');
    expect(f.lignes.map((l) => l.texte)).toEqual([
      'Trottoir de gauche : 1,2 m, sous les 1,4 m où passe un fauteuil roulant (mobilier compris)',
      'Chaussée (2 voies, double sens) : 7 m',
      'Le gestionnaire ne publie pas la largeur du trottoir de droite : la case en pointillé n\'est pas à l\'échelle.',
      'Largeurs mesurées par Métropole de Lyon.',
    ]);
    expect(f.lignes[0].alerte).toBe(true);
  });

  test('0.122.3 - La rue vue de haut est celle de l\'écran : mêmes séquences, mêmes flèches, mêmes noms, la séquence de la coupe encadrée', () => {
    const mesurer = (t) => t.length * 6;
    const r = rubanDeLaRue(RUE, LARGEUR, mesurer), { ruban, images } = svgDuRuban(RUE, { mesurer, choisie: 0 });
    expect(r.defile).toBe(false);
    expect(images).toHaveLength(1);
    expect(ruban.longueurPx).toBe(r.longueurPx);
    expect(images[0].hauteur).toBe(Math.round(r.hauteur * 100) / 100);
    const { svg } = images[0];
    expect((svg.match(/stroke-linejoin="round"/g) || []).length).toBe(r.sequences.reduce((a, q) => a + q.fleches.length, 0));
    for (const n of r.noms) expect(svg).toContain(`>${n.nom}</text>`);
    expect(svg).toContain('>BUS</text>');
    expect(svg).toContain('>Largeurs non publiées</text>');
    expect(svg).toContain('url(#hachures)');
    // La séquence choisie est encadrée à l'encre, son numéro en gras
    expect(svg).toContain('rx="4" fill="none" stroke="#1c2430" stroke-width="2"');
    expect(svg).toMatch(/font-weight="600">1<\/text>/);
  });

  test('0.122.4 - Une rue plus longue que la ligne revient à la ligne, trois lignes au plus, sans couper un nom', () => {
    const longue = { ...RUE, sequences: RUE.sequences.map((q, i) => ({ ...q, longueur_m: [900, 700, 1400][i] })) };
    const mesurer = (t) => t.length * 6;
    expect(rubanDeLaRue(longue, LARGEUR, mesurer).defile).toBe(true);
    const { ruban, images } = svgDuRuban(longue, { mesurer, choisie: 0 });
    expect(images).toHaveLength(3);
    expect(ruban.longueurPx).toBeCloseTo(3 * LARGEUR, 5);
    images.forEach((im, k) => expect(im.svg).toContain(`viewBox="${k * LARGEUR} 0 ${LARGEUR} ${im.hauteur}"`));
    // Aucun nom n'est à cheval sur deux lignes
    for (const m of images[0].svg.matchAll(/<text x="([\d.-]+)" y="[\d.-]+" font-size="11" fill="#5a6472">([^<]+)<\/text>/g)) {
      const gauche = Number(m[1]), droite = gauche + mesurer(m[2]);
      expect(Math.floor(gauche / LARGEUR)).toBe(Math.floor((droite - 0.01) / LARGEUR));
    }
    // Ses longueurs sont serrées : la note le dit avec le facteur réel
    expect(ruban.exageration).toBeGreaterThan(4);
    expect(noteDuRuban(ruban)).toContain(`ses largeurs sont dessinées ${String(ruban.exageration).replace('.', ',')} fois plus grandes que ses longueurs`);
    // Un diaporama la tient sur deux lignes plus larges
    expect(svgDuRuban(longue, { ...DESSIN_DIAPO, mesurer }).images).toHaveLength(2);
  });

  test('0.122.5 - Le profil en long du document suit la géométrie de l\'écran : tracé, pont hachuré, pente douteuse, légende', () => {
    const geo = geometrieDuProfil(PROFIL, { largeur: LARGEUR, hauteur: 200 }), { image } = svgDuProfil(PROFIL);
    for (const d of [...geo.lignes.sol, ...geo.lignes.douteux, ...geo.aires]) expect(image.svg).toContain(`d="${d}"`);
    expect(image.svg).toContain('url(#hachures)');
    expect(image.svg).toContain('>pont</text>');
    for (const a of geo.altitudes) expect(image.svg).toContain(`>${a.texte}</text>`);
    for (const c of geo.croisements.filter((x) => x.texte)) expect(image.svg).toContain(`>${c.texte}</text>`);
    // La flèche d'une pente est dessinée, pas écrite : la police d'un document n'a pas toujours ce signe
    expect(image.svg).not.toMatch(/[↗↘]/);
    expect(image.svg).toContain('>8 %</text>');
    // La légende : les classes présentes, la pente douteuse, ce qui n'est pas mesuré
    for (const t of ['Pente du tronçon', '2 à 5 %', '8 à 12 %', 'douteuse', 'non mesurée']) expect(image.svg).toContain(`>${t}</text>`);
    expect(image.svg).not.toContain('>12 % et plus</text>');
    const f = figureDuProfil(PROFIL);
    expect(f.titre).toBe('Profil en long : Montée d\'essai (Ville exemple)');
    expect(f.intro).toBe('De Rue du Bas vers Place du Haut');
    expect(f.chiffres.map((c) => c.libelle)).toEqual(['Altitude', 'Montée cumulée', 'Descente cumulée', 'Pente moyenne', 'Tronçon le plus raide']);
    expect(f.lignes).toEqual([{ texte: noteDuProfil(PROFIL, geo) }]);
    expect(f.lignes[0].texte).toContain('Source : IGN, RGE ALTI (Géoplateforme)');
    expect(f.lignes[0].texte).toContain('Une pente douteuse');
  });

  test('0.122.6 - Une rue en séquences donne sa vue de haut puis la coupe de la séquence choisie ; sans largeur, la figure le dit', () => {
    const [haut, coupe, ...reste] = figuresDeLaCoupe(RUE);
    expect(reste).toEqual([]);
    expect(haut).toMatchObject({ genre: 'rue', titre: 'Vue de haut : Rue Garibaldi', mesure: '3 séquences, 640 m' });
    expect(haut.lignes[0].texte).toMatch(/^La rue est déroulée de gauche à droite, côté gauche en haut/);
    expect(coupe).toMatchObject({ genre: 'coupe', titre: 'Coupe : Rue Garibaldi, séquence 1, de Rue Montgolfier à Rue Sully, 240 m', mesure: '43,4 m au total' });
    expect(coupe.lignes.at(-1).texte).toBe('Largeurs mesurées par Métropole de Lyon.');
    expect(coupe.lignes.some((l) => l.texte.startsWith('Chaussée 2, site propre de bus'))).toBe(true);
    const sans = figuresDeLaCoupe({ ...RUE, choisie: 1 });
    expect(sans).toHaveLength(1);
    expect(sans[0].lignes.map((l) => l.texte)).toContain('Le gestionnaire ne publie pas de largeur sur la séquence 2, de Rue Sully à Cours Vitton, 160 m.');
    expect(sans[0].lignes.at(-1).texte).toBe('Largeurs mesurées par Métropole de Lyon.');
  });

  test('0.122.7 - Un document emporte les dessins de sa réponse et ceux des réponses dont il montre la carte, chacun une fois', () => {
    // Ceux de sa réponse suivent la partie qui montre sa carte
    expect(dessins()).toEqual([{ section: DOC.sections[0], coupes: [RUE, TRONCON], profils: [PROFIL] }]);
    // Sans partie qui montre sa carte : après la dernière partie
    const sansCarte = { ...DOC, sections: DOC.sections.map((s) => ({ titre: s.titre, texte: s.texte })) };
    expect(dessinsDuDocument(sansCarte, () => REPONSE)[0].section).toBe(sansCarte.sections[1]);
    // Une note demandée après coup montre la carte d'une réponse précédente : ses dessins la suivent, une seule fois
    const apres = { ...DOC, sections: [{ titre: 'A', texte: 'a' }, { titre: 'B', texte: 'b', carte: 0 }] };
    const lus = dessinsDuDocument(apres, (k) => (k === 0 ? REPONSE : { coupes: [RUE], profilsEnLong: [] }));
    expect(lus).toEqual([{ section: apres.sections[1], coupes: [RUE, TRONCON], profils: [PROFIL] }]);
    // Un rapport de zone ne cite aucun tour, un document sans dessin n'en reçoit pas
    expect(dessinsDuDocument({ ...DOC, rapport: true }, () => REPONSE)).toEqual([]);
    expect(dessinsDuDocument(DOC, () => ({ coupes: [], profilsEnLong: [] }))).toEqual([]);
    const figures = figuresDuDocument(dessins());
    expect(figures.get(DOC.sections[0]).map((f) => f.genre)).toEqual(['rue', 'coupe', 'coupe', 'profil']);
    expect(resumeNote(DOC, 4)).toBe('2 parties, 1 carte, 4 dessins');
    // Un classeur n'a pas de dessin : sa carte annonce ses feuilles de mesures
    expect(resumeNote(DOC, 0, 3)).toBe('2 parties, 1 carte, 3 feuilles de mesures');
    expect(resumeDiaporama(DOC, 4)).toBe('8 diapositives');
  });

  test('0.122.12 - Une partie qui repose sur des couches montre la carte de son tour réduite à elles, chaque carte faite une fois', async () => {
    const doc = { sections: [
      { titre: 'A', texte: 'a', carte: 'ici', couches: ['accidents'] },
      { titre: 'B', texte: 'b', carte: 'ici', couches: ['barometre_points_noirs', 'barometre_stationnement'] },
      { titre: 'C', texte: 'c', carte: 'ici', couches: ['accidents'] },
      { titre: 'D', texte: 'd', carte: 0 },
      { titre: 'E', texte: 'e' },
    ] };
    const demandes = [];
    const cartes = await cartesDuDocument(doc, (k, couches) => { demandes.push([k, couches]); return { image: 'x', legende: [], titre: String(couches || k) }; });
    expect(demandes).toEqual([['ici', ['accidents']], ['ici', ['barometre_points_noirs', 'barometre_stationnement']], [0, null]]);
    expect(doc.sections.map((s) => cartes.get(carteDeLaPartie(s))?.titre ?? null)).toEqual(['accidents', 'barometre_points_noirs,barometre_stationnement', 'accidents', '0', null]);
  });

  test('0.122.8 - La note PDF pose chaque dessin en vecteurs après sa partie, dans un bloc qui ne se coupe pas', async () => {
    const def = await definitionNote(DOC, { territoire: 'Lyon', date: '14 décembre 2026', carteDe: () => null, dessins: dessins() });
    const blocs = def.content.filter((b) => b.stack?.some((x) => x.svg));
    expect(blocs).toHaveLength(4);
    expect(blocs.every((b) => b.unbreakable)).toBe(true);
    // Après la première partie et avant la seconde
    const rang = (titre) => def.content.findIndex((b) => b.text === titre);
    for (const b of blocs) { expect(def.content.indexOf(b)).toBeGreaterThan(rang('Trois chaussées au nord')); expect(def.content.indexOf(b)).toBeLessThan(rang('Une montée régulière')); }
    // Titre, mesure, dessin sur la largeur du texte, légende et source
    const [haut, coupe, , profil] = blocs;
    expect(haut.stack[0].columns.map((c) => c.text)).toEqual(['Vue de haut : Rue Garibaldi', '3 séquences, 640 m']);
    // Roboto n'a ni l'espace fine des milliers ni la flèche : le PDF écrit une espace insécable et « à »
    expect(lisible('1\u202f240 m → 2 m')).toBe('1\u00a0240 m à 2 m');
    expect(profil.stack.find((x) => x.table).table.body[0][0].stack[1].text).toBe('200 m à 220 m');
    expect(JSON.stringify(blocs)).not.toMatch(/\u202f|→/);
    expect(haut.stack.find((x) => x.svg).width).toBe(495);
    expect(coupe.stack.at(-1).text).toBe('Largeurs mesurées par Métropole de Lyon.');
    expect(profil.stack.some((x) => x.table?.body[0].length === 5)).toBe(true);
    expect(profil.stack.at(-1).text).toContain('Ce modèle décrit le sol, pas la chaussée');
    // Aucun texte de figure sous 7,5 points
    const tailles = JSON.stringify(blocs).match(/"fontSize":([\d.]+)/g).map((t) => Number(t.split(':')[1]));
    expect(Math.min(...tailles)).toBeGreaterThanOrEqual(7.5);
  });

  test('0.122.9 - Le document Word garde chaque dessin en image avec son titre, sa légende et sa source, tenus ensemble', async () => {
    const figures = enImages(figuresDuDocument(dessins()));
    const octets = await docx.Packer.toBuffer(composerWord(docx, DOC, { territoire: 'Lyon', date: '14 décembre 2026', dessins: figures }));
    const zip = await JSZip.loadAsync(octets), corps = await zip.file('word/document.xml').async('string');
    expect((corps.match(/<w:drawing>/g) || []).length).toBe(4);
    for (const t of ['Vue de haut : Rue Garibaldi', 'Coupe : Rue du Canal', 'Profil en long : Montée d&apos;essai (Ville exemple)', 'Largeurs mesurées par Métropole de Lyon.', 'Tronçon le plus raide']) expect(corps).toContain(t);
    // Chaque image tient à ce qui la suit, sur un interligne automatique (sinon Word la rogne)
    for (const p of corps.split('</w:p>').filter((x) => x.includes('<w:drawing>'))) { expect(p).toContain('<w:keepNext/>'); expect(p).toContain('w:lineRule="auto"'); }
    // Le dessin occupe la largeur du texte (17 cm), à ses proportions
    const [im] = figures.get(DOC.sections[0])[0].images;
    expect(corps).toContain(`<wp:extent cx="${642 * 9525}" cy="${Math.round((642 * im.hauteur) / im.largeur) * 9525}"/>`);
  });

  test('0.122.10 - Le diaporama donne une diapositive à chaque dessin, son image dans le cadre, sa source au pied', async () => {
    const figures = enImages(figuresDuDocument(dessins(), DESSIN_DIAPO));
    const p = composerDiaporama(PptxGenJS, DOC, { territoire: 'Lyon', date: '14 décembre 2026', dessins: figures });
    const zip = await JSZip.loadAsync(await p.write({ outputType: 'nodebuffer' }));
    const noms = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
    const xml = await Promise.all(noms.map((n) => zip.file(n).async('string')));
    // Couverture, deux parties, quatre dessins après la première, les limites
    expect(xml).toHaveLength(8);
    const rang = (t) => xml.findIndex((x) => x.includes(t));
    expect([rang('Trois chaussées au nord'), rang('Vue de haut : Rue Garibaldi'), rang('Coupe : Rue Garibaldi'), rang('Coupe : Rue du Canal'), rang('Profil en long'), rang('Une montée régulière')]).toEqual([1, 2, 3, 4, 5, 6]);
    // L'image reste dans la diapositive (12192000 x 6858000 EMU), au-dessus de son pied
    for (const x of xml.slice(2, 6)) {
      const images = [...x.matchAll(/<p:pic>.*?<a:off x="(\d+)" y="(\d+)"\/>\s*<a:ext cx="(\d+)" cy="(\d+)"\/>/gs)].map((m) => m.slice(1, 5).map(Number));
      expect(images.length).toBeGreaterThan(0);
      const bas = Math.max(...images.map(([, haut, , hauteur]) => haut + hauteur));
      for (const [gauche, , large] of images) expect(gauche + large).toBeLessThanOrEqual(12192000 - 548640 + 1000);
      expect(x).not.toContain('normAutofit');
      // Sa légende et sa source le suivent, en 11 points au moins, sans déborder du bas de la diapositive
      const pied = x.split('<p:sp>').find((b) => /Largeurs mesurées|La rue est déroulée|Ce modèle décrit le sol/.test(b));
      const [, hautDuPied, hauteurDuPied] = pied.match(/<a:off x="\d+" y="(\d+)"\/>\s*<a:ext cx="\d+" cy="(\d+)"\/>/).map(Number);
      expect(hautDuPied).toBeGreaterThanOrEqual(bas);
      expect(hautDuPied + hauteurDuPied).toBeLessThanOrEqual(6858000 * (6.8 / 7.5) + 1000);
      expect(Math.min(...[...pied.matchAll(/sz="(\d+)"/g)].map((m) => Number(m[1])))).toBeGreaterThanOrEqual(1100);
    }
    expect(xml[5]).toContain('Ce modèle décrit le sol, pas la chaussée');
  });

  test('0.122.13 - Sans essentiel écrit, le diaporama retient ce que disent ses parties ; un lien n\'y montre que son nom', async () => {
    const chiffres_cles = [{ valeur: '20 m', libelle: 'de montée' }], objet = 'Voir la [page de la rue](https://exemple.fr/rue).';
    const diapositives = async (doc) => {
      const zip = await JSZip.loadAsync(await composerDiaporama(PptxGenJS, doc, { territoire: 'Lyon', date: '28 décembre 2026' }).write({ outputType: 'nodebuffer' }));
      return Promise.all([1, 2].map((n) => zip.file(`ppt/slides/slide${n}.xml`).async('string')));
    };
    const [couverture, essentiel] = await diapositives({ ...DOC, objet, chiffres_cles });
    expect(couverture).toContain('Voir la page de la rue.');
    expect(couverture).not.toContain('exemple.fr');
    for (const t of ['Ce qu’il faut retenir', '20 m', 'Trois chaussées au nord', 'Une montée régulière']) expect(essentiel).toContain(t);
    const [, ecrit] = await diapositives({ ...DOC, chiffres_cles, en_bref: ['La rue monte partout.'] });
    expect(ecrit).toContain('La rue monte partout.');
    expect(ecrit).not.toContain('Une montée régulière');
    // La réponse collée ailleurs garde l'adresse de sa source
    expect(texteACopier({ answer: objet })).toBe('Voir la page de la rue (https://exemple.fr/rue).');
  });

  test('0.122.14 - Une diapositive montre tout le texte de sa partie quand il s\'y lit bien, sinon les phrases écrites pour elle', async () => {
    const court = 'La rue compte quatre accidents. Le carrefour en concentre deux. Ces effectifs ne suffisent pas à comparer les rues.';
    const diapositive = async (partie) => {
      const zip = await JSZip.loadAsync(await composerDiaporama(PptxGenJS, { titre: 'Essai', sections: [{ titre: 'La partie', ...partie }] }, { territoire: 'Lyon', date: '28 décembre 2026' }).write({ outputType: 'nodebuffer' }));
      return zip.file('ppt/slides/slide2.xml').async('string');
    };
    expect(await diapositive({ texte: court, diapo: ['Quatre accidents.'] })).toContain('Le carrefour en concentre deux.');
    const longue = await diapositive({ texte: `${court} `.repeat(20), diapo: ['Quatre accidents.'] });
    expect(longue).toContain('Quatre accidents.');
    expect(longue).not.toContain('Le carrefour en concentre deux.');
    // Une parole citée en plusieurs phrases reste d'un seul tenant
    expect(await diapositive({ texte: 'Deux témoignages lus.\n« Traversée complexe. Feux non cadencés. »', diapo: ['Deux témoignages.'] })).toContain('« Traversée complexe. Feux non cadencés. »');
    // Des phrases écrites pour la diapositive qui en disent plus que le texte restent les siennes
    expect(await diapositive({ texte: 'La rue est calme.', diapo: ['Quatre accidents en cinq ans, dont deux au carrefour.'] })).toContain('dont deux au carrefour');
  });

  test('0.122.15 - Un petit tableau se pose sous les phrases à côté de l\'autre visuel, un grand garde sa diapositive ; les questions à la salle restent', async () => {
    const partie = (n) => ({
      titre: 'La partie', texte: 'Deux carrefours concentrent les accidents de la rue.', diapo: ['Deux carrefours.', 'Où traversez-vous mal ?'],
      graphique: { titre: 'Accidents', barres: [{ libelle: 'Saxe', valeur: 11 }, { libelle: 'Pont', valeur: 10 }] },
      tableau: { colonnes: ['Période', 'Passages programmés, deux sens'], lignes: Array.from({ length: n }, (_, i) => [`Rang ${i + 1}`, n > 2 ? 'Une cellule qui prend plusieurs lignes dans une colonne étroite' : '668']) },
    });
    const diapositives = async (n) => {
      const zip = await JSZip.loadAsync(await composerDiaporama(PptxGenJS, { titre: 'Essai', sections: [partie(n)] }, { territoire: 'Lyon', date: '28 décembre 2026' }).write({ outputType: 'nodebuffer' }));
      return Promise.all(Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).sort().slice(1).map((f) => zip.file(f).async('string')));
    };
    const petit = await diapositives(2);
    expect(petit.length).toBe(1);
    for (const morceau of ['Rang 2', '<c:chart', 'concentrent les accidents', 'Où traversez-vous mal ?']) expect(petit[0]).toContain(morceau);
    // Le tableau commence sous les phrases, dans leur colonne, et finit avant le pied de page
    const cadre = petit[0].match(/<p:graphicFrame>(?:(?!<\/p:graphicFrame>)[^])*?<a:off x="(\d+)" y="(\d+)"\/><a:ext cx="(\d+)"(?:(?!<\/p:graphicFrame>)[^])*?<a:tbl>/);
    expect(Number(cadre?.[2]) / 914400).toBeGreaterThan(2.5);
    expect((Number(cadre?.[1]) + Number(cadre?.[3])) / 914400).toBeLessThan(5.05);
    const grand = await diapositives(9);
    expect(grand.length).toBe(2);
    expect(grand[0]).not.toContain('Rang 2');
    expect(grand[1]).toContain('Rang 2');
  });

  test('0.122.16 - Une note d\'une page en fait une quand la mise en page serrée le permet, et un intertitre ne reste jamais seul', async () => {
    // Un point noir : la carte se mesure à sa largeur, son contenu n'importe pas
    const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    const phrase = 'Le tronçon compte huit accidents, dont deux graves, et quatre impliquent un piéton sur la période. ';
    const doc = (n) => ({
      titre: 'La rue compte 51 accidents', objet: 'Note à l\'élue.', pages: 1, en_bref: [phrase, phrase], limites: phrase,
      sections: [{ titre: 'Un secteur ressort', texte: phrase.repeat(2), carte: 0 }, { titre: 'Les témoignages', texte: phrase.repeat(n) }],
    });
    const pdfMake = await chargerPdf();
    const pagesDe = async (n, voulues) => {
      const def = await definitionNote(doc(n), { territoire: 'Besançon', date: '28 décembre 2026', carteDe: () => ({ image, legende: [{ couleur: '#5b33a8', texte: 'La rue' }] }) });
      return (Buffer.from(await (await enPdf(pdfMake, def, voulues)).arrayBuffer()).toString('latin1').match(/\/Type \/Page\b/g) || []).length;
    };
    expect([await pagesDe(9), await pagesDe(9, 1)]).toEqual([2, 1]);
    // Trop longue même serrée, elle garde toutes ses pages et sa mise en page ordinaire
    expect(await pagesDe(60, 1)).toBe(await pagesDe(60));
    const { pageBreakBefore } = await definitionNote(doc(1), { territoire: 'Besançon', date: '28 décembre 2026', carteDe: () => null });
    const suivi = (n) => pageBreakBefore({ style: 'section', startPosition: { verticalRatio: 0.9 } }, { getFollowingNodesOnPage: () => Array(n).fill({}) });
    expect([suivi(0), suivi(1)]).toEqual([true, false]);
  });

  test('0.122.11 - Le classeur a une feuille par rue, ses séquences et leurs largeurs en nombres, et une par profil, ses tronçons', () => {
    const classeur = composerClasseur(XLSX, DOC, { territoire: 'Lyon', date: '14 décembre 2026', dessins: dessins() });
    expect(classeur.SheetNames).toEqual(['Synthèse', 'Séquences Rue Garibaldi', 'Coupe Rue du Canal', 'Profil Montée d\'essai (Ville']);
    const rue = XLSX.utils.sheet_to_json(classeur.Sheets['Séquences Rue Garibaldi'], { header: 1 });
    expect(rue[2]).toEqual(tableauDeLaRue(RUE).entetes);
    // Séquence 1 : trottoirs, chaussées, séparateurs et largeur mesurée, en nombres
    expect(rue[3].slice(0, 9)).toEqual([1, 'Rue Montgolfier', 'Rue Sully', 240, 3.9, 21.1, 14.2, 4.2, 43.4]);
    expect(rue[3][9]).toContain('Chaussée 2, site propre de bus (2 voies) : 5,6 m');
    // Séquence 2 : aucune largeur publiée, dit en toutes lettres
    expect(rue[4].slice(0, 4)).toEqual([2, 'Rue Sully', 'Cours Vitton', 160]);
    expect(rue[4][9]).toBe('Le gestionnaire ne publie pas de largeur sur cette séquence.');
    expect(rue.at(-1)).toEqual(['Largeurs mesurées par Métropole de Lyon.']);
    // Un tronçon seul n'a qu'une ligne, sans colonnes de séquence ; le titre et les notes n'élargissent pas la première colonne
    const canal = classeur.Sheets['Coupe Rue du Canal'];
    expect(XLSX.utils.sheet_to_json(canal, { header: 1 })[3].slice(0, 5)).toEqual([1.2, 7, 0, '', 8.2]);
    expect(classeur.Sheets['Séquences Rue Garibaldi']['!cols'][0].wch).toBeLessThan(20);
    const profil = XLSX.utils.sheet_to_json(classeur.Sheets[classeur.SheetNames[3]], { header: 1 });
    const debut = profil.findIndex((l) => l[0] === 'Tronçon');
    expect(profil[debut]).toEqual(tableauDuProfil(PROFIL).entetes);
    expect(profil[debut + 1]).toEqual([1, 0, 100, 100, 200, 202, 2, 2, '2 à 5 %', 'Mesurée']);
    expect(profil[debut + 2].at(-1)).toBe('Non mesurée : pont');
    expect(profil[debut + 4].at(-1)).toBe('Douteuse : creux ou bosse du modèle de terrain');
    expect(profil[1]).toEqual(['Altitude', '200 m → 220 m']);
  });
});
