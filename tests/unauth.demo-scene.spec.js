// @ts-check
import { test, expect } from '@playwright/test';
import { HEURES, JOURNEE_S, avancer, creerHorloge, franchi, heureDuTheme, lumiereA, secondesJusqua } from '../carte-src/src/lib/demo/lumiere.js';
import { DUREE_MIN_S, PREMIER_S, avancerLeTemps, creerMeteo, dansFenetre, episodeAOuvrir } from '../carte-src/src/lib/demo/meteo.js';
import { BATIMENTS_MAX, aireHa, batimentsAAllumer, creerEclairage } from '../carte-src/src/lib/demo/batiments.js';
import { ETAPES_MAX, cadrageDeVisite, ordreDeVisite } from '../carte-src/src/lib/demo/visite.js';
import { courbe, deplacer, distanceM, horsDe, metresParPixel, vueMercator, zoomPour } from '../carte-src/src/lib/demo/cadrage.js';
import { adresseDeLaMairie, boiteDeLaCommune, positionDeLAdresse, positionDeLaMairie } from '../netlify/lib/mairie.mjs';

/**
 * La scène de la démonstration (carte-src/src/lib/demo/) : ce qui se calcule
 * sans carte, essayé en pur JS. L'heure et la lumière des journées de
 * l'attente (lumiere.js), la pluie et la neige (meteo.js), les bâtiments
 * qu'un projet allume (batiments.js), l'ordre et le cadrage de la visite
 * (visite.js), les cadrages et distances (cadrage.js), la mairie où la
 * plongée se pose (netlify/lib/mairie.mjs, la règle du serveur). Ce que dessine Mapbox
 * se vérifie à l'œil (docs/demo.md) ; les essais qui posent sur la carte
 * passent par une carte factice qui note ce qu'on lui demande.
 *
 * Section : 0.90 - Scène de la démonstration
 */

// À Blois, autour de la mairie : un degré de longitude y fait environ 73 km
const ICI = [1.3355, 47.5862];
const metres = (dx, dy) => deplacer(deplacer(ICI, dx, 0), dy, Math.PI / 2);
const carre = (cx, cy, cote) => {
  const d = cote / 2;
  return [metres(cx - d, cy - d), metres(cx + d, cy - d), metres(cx + d, cy + d), metres(cx - d, cy + d), metres(cx - d, cy - d)];
};
const batiment = (id, cx, cy, cote = 12) => ({ id, geometry: { type: 'Polygon', coordinates: [carre(cx, cy, cote)] } });

test.describe('Démo - les journées de l\'attente', () => {
  test('0.90.1 - une journée dure quarante secondes et revient à son heure', () => {
    expect(JOURNEE_S).toBeCloseTo(39.5, 5);
    expect(avancer(13, JOURNEE_S)).toBeCloseTo(13, 6);
    // L'horloge passe minuit sans revenir en arrière
    const apres = avancer(23.5, 2);
    expect(apres).toBeGreaterThan(0);
    expect(apres).toBeLessThan(2);
    expect(franchi(23, apres, 0)).toBe(true);
    expect(franchi(1, 23, 0)).toBe(false);
  });

  test('0.90.2 - le temps jusqu\'à une heure se compte en avançant', () => {
    expect(secondesJusqua(13, 13)).toBe(0);
    expect(secondesJusqua(0, 5)).toBeCloseTo(HEURES[0].duree, 6);
    // Juste avant : presque une journée entière
    expect(secondesJusqua(13, 12.99)).toBeGreaterThan(JOURNEE_S - 0.1);
    for (const h of [0, 4.2, 13, 19.5, 22.75]) {
      expect(avancer(h, secondesJusqua(h, 7))).toBeCloseTo(7, 5);
    }
  });

  test('0.90.3 - le thème rend la main au jour en clair, au crépuscule en sombre', () => {
    expect(heureDuTheme('light')).toBe(13);
    expect(heureDuTheme('dark')).toBe(19.5);
    // Les heures du thème sont celles des lumières du plan (day, dusk)
    expect(lumiereA(13).clarte).toBe(1);
    expect(lumiereA(19.5).lumieres[1].properties.direction).toEqual([240, 80]);
  });

  test('0.90.4 - la lumière suit le jour, et le soleil tourne sans sauter', () => {
    expect(lumiereA(0).clarte).toBe(0);
    expect(lumiereA(23.9).clarte).toBe(0);
    expect(lumiereA(9).clarte).toBeGreaterThan(0.8);
    for (const h of [0, 3, 6.5, 13, 18.3, 23.9]) {
      const [ambiant, soleil] = lumiereA(h).lumieres;
      expect(ambiant.type).toBe('ambient');
      expect(soleil.type).toBe('directional');
      expect(soleil.properties['cast-shadows']).toBe(true);
      expect(soleil.properties.direction[0]).toBeGreaterThanOrEqual(0);
      expect(soleil.properties.direction[0]).toBeLessThan(360);
      expect(ambiant.properties.color).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
    }
    // Pas un saut de plus de trois degrés entre deux poses (un dixième de seconde) sur une journée
    let avant = null;
    let saut = 0;
    for (let s = 0; s < JOURNEE_S; s += 0.1) {
      const az = lumiereA(avancer(0, s)).lumieres[1].properties.direction[0];
      if (avant != null) saut = Math.max(saut, Math.abs(((az - avant + 540) % 360) - 180));
      avant = az;
    }
    expect(saut).toBeLessThan(3);
  });

  test('0.90.5 - le ciel couvert retient le soleil et adoucit les ombres', () => {
    const clair = lumiereA(16);
    const couvert = lumiereA(16, 1);
    expect(couvert.clarte).toBeLessThan(clair.clarte);
    expect(couvert.lumieres[1].properties.intensity).toBeLessThan(clair.lumieres[1].properties.intensity / 2);
    expect(couvert.lumieres[1].properties['shadow-intensity']).toBeLessThan(clair.lumieres[1].properties['shadow-intensity']);
  });

  /* Non-régression de conception : `setLights(null)` ne rend pas au plan ses
     lumières, qui suivent son réglage `lightPreset`. L'horloge les garde au
     départ et les repose telles quelles à la fin. */
  test('0.90.6 - l\'horloge rend au plan ses propres lumières', () => {
    const DU_PLAN = [{ id: 'du-plan', type: 'ambient', properties: { color: ['get', 'du-plan'] } }];
    const poses = [];
    const clartes = [];
    const carte = { getLights: () => DU_PLAN, setLights: (l) => poses.push(l) };
    const horloge = creerHorloge(carte, { surClarte: (c) => clartes.push(c) });
    horloge.demarrer(13);
    expect(horloge.actif).toBe(true);
    for (let i = 0; i < 100; i++) horloge.pas(0.1);
    expect(horloge.heure).not.toBeCloseTo(13, 1);
    expect(poses.length).toBeGreaterThan(20);
    expect(poses.every((l) => l !== null)).toBe(true);
    let fini = false;
    horloge.ramener(13, () => { fini = true; });
    for (let i = 0; i < 200 && !fini; i++) horloge.pas(0.1);
    expect(fini).toBe(true);
    expect(horloge.actif).toBe(false);
    expect(poses.at(-1)).toBe(DU_PLAN);
    expect(clartes.at(-1)).toBeNull();
    // Avant de rendre la main, la dernière lumière posée était celle de l'heure du thème
    expect(clartes.at(-2)).toBe(1);
  });
});

test.describe('Démo - la pluie et la neige', () => {
  test('0.90.7 - une averse l\'après-midi, la neige la nuit, jamais deux fois la même de suite', () => {
    expect(dansFenetre(23, [21, 6])).toBe(true);
    expect(dansFenetre(3, [21, 6])).toBe(true);
    expect(dansFenetre(12, [21, 6])).toBe(false);
    const libre = { ecoule: PREMIER_S + 10, depuisFin: Infinity, dernier: null };
    // La ville se montre d'abord sous un ciel clair
    expect(episodeAOuvrir(16, { ...libre, ecoule: PREMIER_S - 1 })).toBeNull();
    expect(episodeAOuvrir(16, libre)).toBe('pluie');
    expect(episodeAOuvrir(23, libre)).toBe('neige');
    expect(episodeAOuvrir(11, libre)).toBeNull();
    expect(episodeAOuvrir(16, { ...libre, depuisFin: 20, dernier: 'pluie' })).toBeNull();
    expect(episodeAOuvrir(23, { ...libre, depuisFin: 20, dernier: 'pluie' })).toBe('neige');
    // Un ciel clair sépare deux épisodes
    expect(episodeAOuvrir(23, { ...libre, depuisFin: 2, dernier: 'pluie' })).toBeNull();
    // Trop tard dans la fenêtre : l'averse n'aurait pas le temps de s'installer
    expect(secondesJusqua(19.5, 19.6)).toBeLessThan(DUREE_MIN_S);
    expect(episodeAOuvrir(19.5, libre)).toBeNull();
  });

  test('0.90.8 - un épisode vient et s\'en va par un fondu, et voile le ciel le temps qu\'il dure', () => {
    const pluie = [];
    const voiles = [];
    const carte = { setRain: (e) => pluie.push(e), setSnow: () => {} };
    const meteo = creerMeteo(carte, { surCouvert: (k) => voiles.push(k) });
    meteo.demarrer();
    let pas = 0;
    while (!meteo.episode && pas++ < 200) meteo.pas(16, 0.1);
    expect(meteo.episode).toBe('pluie');
    for (let i = 0; i < 30; i++) meteo.pas(16, 0.1);
    const montee = pluie.map((e) => e?.density ?? 0);
    expect(montee.at(-1)).toBeCloseTo(0.55, 5);
    expect(montee.every((d, i) => i === 0 || d >= montee[i - 1])).toBe(true);
    // Une averse établie ne se repose plus à chaque image
    const poses = pluie.length;
    for (let i = 0; i < 30; i++) meteo.pas(16, 0.1);
    expect(pluie.length).toBe(poses);
    // La fin de l'attente : l'averse s'en va par son fondu, le ciel redevient clair
    meteo.arreter();
    for (let i = 0; i < 30; i++) meteo.pas(16, 0.1);
    expect(meteo.episode).toBeNull();
    expect(pluie.at(-1)).toBeNull();
    expect(voiles.at(-1)).toBe(0);
    // Plus rien ne vient une fois l'attente finie
    for (let i = 0; i < 300; i++) meteo.pas(16, 0.1);
    expect(meteo.episode).toBeNull();
  });

  test('0.90.18 - la première nuit a sa neige, en sombre dès que la ville s\'est montrée', () => {
    // L'attente telle que la vit la scène : l'horloge part de l'heure du thème, la météo la suit
    const episodes = (theme) => {
      const meteo = creerMeteo({ setRain: () => {}, setSnow: () => {} });
      let heure = heureDuTheme(theme);
      let avant = null;
      const vus = [];
      meteo.demarrer();
      for (let t = 0; t < 60; t += 0.05) {
        heure = avancer(heure, 0.05);
        meteo.pas(heure, 0.05);
        if (meteo.episode && meteo.episode !== avant) vus.push({ nature: meteo.episode, t });
        avant = meteo.episode;
      }
      return vus;
    };
    const sombre = episodes('dark');
    expect(sombre[0].nature).toBe('neige');
    expect(sombre[0].t).toBeLessThan(PREMIER_S + 1);
    expect(sombre[1].nature).toBe('pluie');
    const clair = episodes('light');
    expect(clair.map((e) => e.nature)).toEqual(['neige', 'pluie']);
    expect(clair[0].t).toBeLessThan(JOURNEE_S / 2);
    expect(clair[1].t).toBeLessThan(JOURNEE_S + 5);
  });

  test('0.90.19 - la fin de l\'attente rend un ciel clair, même quand l\'horloge rejoint vite l\'heure du thème', () => {
    // L'attente finit à n'importe quel moment de deux journées, dans les deux thèmes, et la
    // scène avance le temps image par image : la pluie ou la neige en cours s'en va par son fondu.
    // En sombre, une averse de fin d'après-midi restait figée : l'horloge retrouvait le
    // crépuscule avant la fin du fondu, et la météo cessait d'avancer avec elle.
    const dt = 1 / 30;
    const restes = [];
    for (const theme of ['light', 'dark']) {
      for (let fin = PREMIER_S; fin < 2 * JOURNEE_S; fin += 0.5) {
        const ciel = { pluie: null, neige: null };
        const carte = {
          getLights: () => [],
          setLights: () => {},
          setRain: (e) => { ciel.pluie = e?.density ?? null; },
          setSnow: (e) => { ciel.neige = e?.density ?? null; },
        };
        const horloge = creerHorloge(carte);
        const meteo = creerMeteo(carte, { surCouvert: (k) => horloge.couvrir(k) });
        horloge.demarrer(heureDuTheme(theme));
        meteo.demarrer();
        for (let t = 0; t < fin; t += dt) avancerLeTemps(horloge, meteo, dt);
        const pendant = meteo.episode;
        meteo.arreter();
        horloge.ramener(heureDuTheme(theme));
        for (let t = 0; t < JOURNEE_S; t += dt) avancerLeTemps(horloge, meteo, dt);
        if (horloge.actif || meteo.episode || ciel.pluie || ciel.neige) restes.push({ theme, fin, pendant, ...ciel });
      }
    }
    expect(restes).toEqual([]);
  });
});

test.describe('Démo - les bâtiments qu\'un projet allume', () => {
  const quartier = [batiment('a', 0, 0), batiment('b', 30, 0), batiment('c', 0, 30), batiment('loin', 400, 0)];

  test('0.90.9 - une emprise allume les bâtiments qu\'elle couvre, du centre vers les bords', () => {
    const emprise = { type: 'Polygon', coordinates: [carre(10, 5, 80)] };
    expect(aireHa(emprise)).toBeCloseTo(0.64, 1);
    const p = { lng: metres(10, 5)[0], lat: metres(10, 5)[1], geometry: emprise };
    expect(batimentsAAllumer(p, quartier)).toEqual(['a', 'b', 'c']);
    // Un quartier entier (plus de deux hectares) : son emprise au sol le dit mieux
    const zac = { type: 'Polygon', coordinates: [carre(0, 0, 400)] };
    expect(aireHa(zac)).toBeGreaterThan(2);
    expect(batimentsAAllumer({ lng: ICI[0], lat: ICI[1], geometry: zac }, quartier)).toEqual([]);
  });

  test('0.90.10 - une adresse allume le bâtiment où elle tombe, ou le plus proche à moins de quinze mètres', () => {
    const [lng, lat] = metres(2, 1);
    expect(batimentsAAllumer({ lng, lat }, quartier)).toEqual(['a']);
    // Le point tombé sur le trottoir, à dix mètres de la façade de « b »
    const [lng2, lat2] = metres(30, 16);
    expect(batimentsAAllumer({ lng: lng2, lat: lat2, geometry: { type: 'Point', coordinates: [lng2, lat2] } }, quartier)).toEqual(['b']);
    // Au milieu d'une place, trop loin de tout bâtiment
    const [lng3, lat3] = metres(200, 200);
    expect(batimentsAAllumer({ lng: lng3, lat: lat3 }, quartier)).toEqual([]);
  });

  test('0.90.11 - un tracé n\'allume rien, et une grande emprise s\'arrête au plafond', () => {
    const piste = { type: 'LineString', coordinates: [metres(0, 0), metres(30, 0)] };
    expect(batimentsAAllumer({ lng: ICI[0], lat: ICI[1], geometry: piste }, quartier)).toEqual([]);
    const ilots = [];
    for (let x = -63; x <= 63; x += 9) for (let y = -63; y <= 63; y += 9) ilots.push(batiment(`${x}:${y}`, x, y, 6));
    const emprise = { type: 'Polygon', coordinates: [carre(0, 0, 130)] };
    const allumes = batimentsAAllumer({ lng: ICI[0], lat: ICI[1], geometry: emprise }, ilots);
    expect(allumes).toHaveLength(Math.min(BATIMENTS_MAX, ilots.length));
    expect(allumes[0]).toBe('0:0');
  });

  /* Non-régression : la carte ne règle l'état que d'une entité qu'elle a
     rendue elle-même. Un sélecteur écrit à la main levait « The source
     'undefined' does not exist » et rien ne s'allumait. */
  test('0.90.12 - les bâtiments s\'allument par les entités que la carte a rendues', async () => {
    const etats = [];
    const ecoutes = {};
    const rendus = quartier.map((b) => ({ ...b, rendue: true }));
    const carte = {
      on: (e, fn) => { ecoutes[e] = fn; },
      off: (e) => { delete ecoutes[e]; },
      getZoom: () => 16.2,
      getContainer: () => ({ clientWidth: 1200, clientHeight: 800 }),
      getBounds: () => ({ getWest: () => -180, getEast: () => 180, getSouth: () => -85, getNorth: () => 85 }),
      project: () => ({ x: 600, y: 400 }),
      queryRenderedFeatures: (_cadre, options) => (options?.target?.featuresetId === 'buildings' ? [...rendus, rendus[0]] : []),
      setFeatureState: (entite, etat) => etats.push({ entite, etat }),
    };
    const eclairage = creerEclairage(carte, { sansAnimation: () => true });
    const [lng, lat] = metres(2, 1);
    eclairage.ajouter({ lng, lat });
    await new Promise((r) => setTimeout(r, 700));
    expect(etats).toEqual([{ entite: rendus[0], etat: { select: true } }]);
    expect(etats[0].entite.rendue).toBe(true);
    // Un second regard n'allume pas deux fois le même bâtiment
    ecoutes.moveend();
    await new Promise((r) => setTimeout(r, 700));
    expect(etats).toHaveLength(1);
    eclairage.detruire();
    expect(etats.at(-1)).toEqual({ entite: rendus[0], etat: { highlight: false, select: false } });
    expect(ecoutes.moveend).toBeUndefined();
  });
});

test.describe('Démo - la visite des projets', () => {
  test('0.90.13 - la visite commence par ce qui se voit et va de proche en proche', () => {
    const projets = [
      { title: 'Piste', ...pt(340, 0), geometry: { type: 'LineString', coordinates: [metres(340, 0), metres(540, 0)] } },
      { title: 'École', ...pt(-200, 0), geometry: { type: 'Polygon', coordinates: [carre(-200, 0, 60)] } },
      { title: 'Halle', ...pt(100, 0), geometry: { type: 'Polygon', coordinates: [carre(100, 0, 60)] } },
      { title: 'Adresse', ...pt(50, 50) },
    ];
    const ordre = ordreDeVisite(projets, ICI).map((p) => p.title);
    expect(ordre).toEqual(['Halle', 'Adresse', 'École', 'Piste']);
    const beaucoup = Array.from({ length: 30 }, (_, i) => ({ title: `P${i}`, ...pt(i * 40, 0) }));
    expect(ordreDeVisite(beaucoup, ICI)).toHaveLength(ETAPES_MAX);
  });

  test('0.90.14 - chaque étape descend au niveau de la rue, plus haut et moins incliné pour un grand projet', () => {
    const adresse = cadrageDeVisite({ ...pt(0, 0) }, 600);
    expect(adresse).toEqual({ center: ICI, zoom: 16.5, pitch: 60 });
    const petit = cadrageDeVisite({ ...pt(0, 0), geometry: { type: 'Polygon', coordinates: [carre(0, 0, 80)] } }, 600);
    const grand = cadrageDeVisite({ ...pt(0, 0), geometry: { type: 'Polygon', coordinates: [carre(0, 0, 900)] } }, 600);
    // Toujours au-dessus du zoom des bâtiments (15)
    for (const c of [petit, grand]) {
      expect(c.zoom).toBeGreaterThanOrEqual(15.2);
      expect(c.zoom).toBeLessThanOrEqual(16.6);
      expect(distanceM(c.center, ICI)).toBeLessThan(1);
    }
    expect(grand.zoom).toBeLessThan(petit.zoom);
    expect(grand.pitch).toBeLessThan(petit.pitch);
  });
});

test.describe('Démo - les cadrages', () => {
  test('0.90.15 - zoom et mètres par pixel se répondent, la vue Mercator tient les points', () => {
    const z = zoomPour(500, 300, ICI[1]);
    expect(metresParPixel(z, ICI[1]) * 300).toBeCloseTo(500, 3);
    const a = metres(-1000, -500);
    const b = metres(1000, 500);
    const vue = vueMercator([a, b], 800, 400, 18);
    expect(distanceM(vue.center, ICI)).toBeLessThan(5);
    // 2 km sur 800 px : la largeur commande le zoom
    expect(vue.zoom).toBeCloseTo(zoomPour(distanceM(a, [b[0], a[1]]), 800, ICI[1]), 1);
    expect(vueMercator([ICI], 800, 400, 14.6).zoom).toBe(14.6);
  });

  test('0.90.16 - les vols partent sans à-coup et se posent lentement', () => {
    const plongee = courbe(0.42, 0, 0.1, 1);
    expect(plongee(0)).toBe(0);
    expect(plongee(1)).toBe(1);
    let avant = 0;
    for (let t = 0.05; t <= 1; t += 0.05) {
      expect(plongee(t)).toBeGreaterThanOrEqual(avant);
      avant = plongee(t);
    }
    expect(plongee(0.1)).toBeLessThan(0.1);
    expect(plongee(0.9)).toBeGreaterThan(0.97);
  });

  test('0.90.17 - le voile couvre le monde et laisse la commune en trou', () => {
    const commune = { type: 'Polygon', coordinates: [carre(0, 0, 2000).reverse()] };
    const voile = horsDe(commune);
    expect(voile.geometry.coordinates).toHaveLength(2);
    const sens = (anneau) => anneau.reduce((s, [x1, y1], i) => {
      const [x2, y2] = anneau[(i + 1) % anneau.length];
      return s + (x1 * y2 - x2 * y1);
    }, 0);
    // Le trou tourne à l'inverse de l'anneau du monde
    expect(Math.sign(sens(voile.geometry.coordinates[1]))).toBe(-Math.sign(sens(voile.geometry.coordinates[0])));
  });
});

/* La mairie où la plongée se pose : la même fiche de l'annuaire de
   l'administration, lue avec la même règle par l'écran et par le serveur.
   Toulouges (66213), relevé du 06/12/2026 : l'annuaire des communes la met
   boulevard de Clairfont, la fiche et le site de la ville avenue Jules-Ferry. */
test.describe('Démo - la mairie où la plongée se pose', () => {
  // L'emprise de Toulouges telle que la rend l'annuaire des communes (champ bbox)
  const EMPRISE = { type: 'Polygon', coordinates: [[[2.795999, 42.655106], [2.850701, 42.655106], [2.850701, 42.689569], [2.795999, 42.689569], [2.795999, 42.655106]]] };
  const fiche = (numero, lat, lng) => ({
    adresse: JSON.stringify([{ type_adresse: 'Adresse', numero_voie: numero, code_postal: '66350', nom_commune: 'Toulouges', latitude: String(lat), longitude: String(lng) }]),
  });

  test('0.90.20 - la position se lit dans l\'adresse de la fiche, libellé compris', () => {
    expect(positionDeLAdresse(fiche('1 avenue Jules-Ferry', 42.67012, 2.82949))).toEqual({ lat: 42.67012, lng: 2.82949, libelle: '1 avenue Jules-Ferry, 66350, Toulouges' });
    // L'adresse déjà lue (objet) vaut la chaîne
    expect(positionDeLAdresse({ adresse: [{ latitude: 45.9, longitude: 6.1 }] })).toEqual({ lat: 45.9, lng: 6.1, libelle: '' });
    expect(positionDeLAdresse({ adresse: '[{"numero_voie":"sans coordonnées"}]' })).toBeNull();
    expect(positionDeLAdresse({ adresse: 'pas du JSON' })).toBeNull();
    expect(positionDeLAdresse(null)).toBeNull();
  });

  test('0.90.21 - la première fiche qui tombe dans la commune l\'emporte, une position à 300 km est écartée', () => {
    const boite = boiteDeLaCommune(EMPRISE);
    // Gex, 2026 : la fiche portait la position de la mairie de Vénissieux
    const venissieux = fiche('77 rue de l\'Horloge', 45.696793, 4.885262);
    const juste = fiche('1 avenue Jules-Ferry', 42.67012, 2.82949);
    expect(positionDeLaMairie([venissieux, juste], boite)).toMatchObject({ lat: 42.67012, lng: 2.82949 });
    expect(positionDeLaMairie([venissieux], boite)).toBeNull();
    expect(positionDeLaMairie([], boite)).toBeNull();
    expect(positionDeLaMairie(undefined, boite)).toBeNull();
    // Sans boîte connue, la première position tout court
    expect(positionDeLaMairie([venissieux, juste], null)).toMatchObject({ lat: 45.696793 });
  });

  test('0.90.22 - la boîte de la commune déborde de 15 % : une mairie sur la limite reste dedans', () => {
    const boite = boiteDeLaCommune(EMPRISE);
    const dLng = (2.850701 - 2.795999) * 0.15;
    expect(boite.minLng).toBeCloseTo(2.795999 - dLng, 9);
    expect(boite.maxLat).toBeCloseTo(42.689569 + (42.689569 - 42.655106) * 0.15, 9);
    // Le contour donne la même boîte que l'emprise qui l'enferme : écran et serveur jugent pareil
    const contour = { type: 'MultiPolygon', coordinates: [[[[2.795999, 42.66], [2.83, 42.655106], [2.850701, 42.67], [2.82, 42.689569], [2.795999, 42.66]]]] };
    expect(boiteDeLaCommune(contour)).toEqual(boite);
    const surLaLimite = fiche('limite', 42.689569 + 0.001, 2.82);
    expect(positionDeLaMairie([surLaLimite], boite)).not.toBeNull();
    expect(boiteDeLaCommune(null)).toBeNull();
    expect(boiteDeLaCommune({ type: 'Polygon', coordinates: [] })).toBeNull();
  });

  test('0.90.23 - l\'annuaire est interrogé sur la fiche de mairie du code INSEE, champs choisis', () => {
    const url = new URL(adresseDeLaMairie('66213', ['adresse', 'site_internet']));
    expect(url.hostname).toBe('api-lannuaire.service-public.fr');
    expect(url.searchParams.get('where')).toBe('pivot LIKE "mairie" AND code_insee_commune = "66213"');
    expect(url.searchParams.get('select')).toBe('adresse,site_internet');
    expect(url.searchParams.get('limit')).toBe('3');
  });
});

function pt(dx, dy) {
  const [lng, lat] = metres(dx, dy);
  return { lng, lat };
}
