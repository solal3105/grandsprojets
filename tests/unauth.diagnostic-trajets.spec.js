// @ts-check
import { test, expect } from '@playwright/test';
import { calculSimule, POINTE } from './fixtures/mapbox-simule.js';
import {
  creerTrajets, departAVenir, enMinutes, momentDe, niveauDe, passagesDeNuit, ralentissements, refaireLesTrajets, tempsDesLieux, tronconsParNiveau,
} from '../admin-src/src/ecrans/diagnostic/lib/trajets.js';
import { etapesDe } from '../admin-src/src/ecrans/diagnostic/lib/etapes.js';
import { famillesDeTemps, nomDeZoneAffiche } from '../admin-src/src/ecrans/diagnostic/lib/carte.js';
import { appliquer, nouvelleReponse } from '../admin-src/src/ecrans/diagnostic/lib/reponse.js';

/**
 * 0.107 - Diagnostic terrain : les calculs de Mapbox refaits dans la page
 *
 * Les conditions de Mapbox interdisent de garder un résultat de ses services
 * de trajet : le moteur n'envoie que la recette de chaque calcul, et la carte
 * de l'administration refait la même requête avec son jeton public. Ces essais
 * suivent ce que la page en fait, sans navigateur et sans Mapbox : les
 * recettes sont celles que le moteur écrit (navigation.mjs, recette()), les
 * réponses celles du Mapbox simulé des essais (calculSimule).
 */

const JETON = 'pk.essai';
const GARE = [4.835, 45.764];
const MAINTENANT = new Date('2026-12-06T10:00:00Z'); // un dimanche

/** Un Mapbox simulé qui note les adresses demandées ; `refus` : un service qui répond en erreur. */
function mapbox({ refus = null } = {}) {
  const demandes = [];
  const fetch = async (url) => {
    const u = new URL(url);
    demandes.push(u);
    if (refus && u.pathname.startsWith(`/${refus}/`)) return { ok: false, status: 422, json: async () => ({ message: 'No route found' }) };
    const corps = calculSimule(u.pathname, u.searchParams);
    return { ok: Boolean(corps), status: corps ? 200 : 404, json: async () => corps || { message: 'Not Found' } };
  };
  return { demandes, trajets: creerTrajets({ fetch, jeton: () => JETON }) };
}
const parametres = (u) => Object.fromEntries(u.searchParams);
const attendre = () => new Promise((fin) => setTimeout(fin, 0));
const isochrone = (contour, autres = {}) => ({ service: 'isochrone', profil: 'walking', points: [GARE], minutes: [5, 10, 15], contour, lissage: 10, ...autres });
const itineraire = (depart, autres = {}) => ({ service: 'itineraire', profil: 'driving-traffic', points: [GARE, [4.875, 45.744]], depart, reference: '03:00', ...autres });
/** Une réponse comme reponse.js la range : une zone sans tracé par recette, et la recette à refaire. */
function reponse(recettes) {
  const zones = recettes.map((calcul) => ({ type: 'Feature', geometry: null, properties: { label: 'Zone', mapbox: true, ...(calcul.service === 'isochrone' ? { minutes: calcul.contour } : {}) } }));
  return { zones, calculs: recettes.map((calcul, k) => ({ calcul, zone: zones[k] })), ov: [], labels: {}, echelleTemps: null, trajetsFaits: 0, trajetsManques: 0 };
}

test.describe('0.107 - Diagnostic terrain : calculs de Mapbox refaits dans la page', () => {

  test('0.107.1 - Une zone atteinte à pied se refait par la même requête que le moteur, une seule fois pour ses trois durées', async () => {
    const { demandes, trajets } = mapbox();
    const contours = await Promise.all([5, 10, 15].map((m) => trajets.isochrone(isochrone(m))));
    // Une recette par durée, une seule requête : celle du moteur (parametresIsochrone de mapbox.mjs), avec le jeton de la page
    expect(demandes).toHaveLength(1);
    expect(demandes[0].origin).toBe('https://api.mapbox.com');
    expect(demandes[0].pathname).toBe('/isochrone/v1/mapbox/walking/4.835,45.764');
    expect(parametres(demandes[0])).toEqual({ contours_minutes: '5,10,15', polygons: 'true', denoise: '1', generalize: '10', access_token: JETON });
    // Chaque zone reçoit le contour de sa durée, et lui seul
    expect(contours.map((g) => g.type)).toEqual(['Polygon', 'Polygon', 'Polygon']);
    const largeur = (g) => g.coordinates[0][1][0] - g.coordinates[0][0][0];
    expect(largeur(contours[0])).toBeCloseTo(2 * 0.0011 * 5, 6);
    expect(largeur(contours[2])).toBeCloseTo(2 * 0.0011 * 15, 6);
    // La même recette relue (conversation rouverte) ne redemande rien
    await trajets.isochrone(isochrone(10));
    expect(demandes).toHaveLength(1);
    // Une durée que Mapbox ne rend pas est une erreur, pas une zone vide
    await expect(trajets.isochrone(isochrone(20))).rejects.toThrow('Mapbox ne rend aucun contour pour cette durée.');
  });

  test('0.107.2 - Un refus de Mapbox se dit avec son message, et la requête se refait au tour suivant', async () => {
    const { demandes, trajets } = mapbox({ refus: 'isochrone' });
    await expect(trajets.isochrone(isochrone(5))).rejects.toThrow('No route found');
    await expect(trajets.isochrone(isochrone(5))).rejects.toThrow('No route found');
    // Un échec n'est pas gardé : chaque essai repart vers Mapbox
    expect(demandes).toHaveLength(2);
  });

  test('0.107.3 - Un départ passé se reporte de semaine en semaine, au même jour et à la même heure', () => {
    expect(departAVenir('2026-12-08T08:00', MAINTENANT)).toBe('2026-12-08T08:00');
    expect(departAVenir('2026-12-01T08:00', MAINTENANT)).toBe('2026-12-08T08:00');
    expect(departAVenir('2026-11-10T17:30', MAINTENANT)).toBe('2026-12-08T17:30');
    // Le jour même ne convient pas : le trafic habituel se demande pour demain au plus tôt
    expect(departAVenir('2026-12-06T08:00', MAINTENANT)).toBe('2026-12-13T08:00');
    // Le jour est celui de Paris : à 23 h 30 à Paris le samedi, on est déjà dimanche
    expect(departAVenir('2026-12-06T08:00', new Date('2026-12-05T23:30:00Z'))).toBe('2026-12-13T08:00');
    expect(departAVenir(null, MAINTENANT)).toBeNull();
    expect(momentDe('2026-12-08T08:00')).toBe('mardi à 8 h');
    expect(momentDe('2026-12-11T17:30')).toBe('vendredi à 17 h 30');
  });

  test('0.107.4 - En voiture à une heure donnée : l\'isochrone et le trajet prennent le départ reporté, le trajet de nuit sert de référence', async () => {
    const { demandes, trajets } = mapbox();
    const depart = departAVenir('2026-12-01T08:00');
    await trajets.isochrone(isochrone(20, { profil: 'driving-traffic', minutes: [10, 20, 30], lissage: 30, depart: '2026-12-01T08:00' }));
    expect(parametres(demandes[0])).toMatchObject({ contours_minutes: '10,20,30', generalize: '30', depart_at: depart });
    // À pied, l'heure ne compte pas : aucun départ n'est envoyé
    await trajets.isochrone(isochrone(5, { depart: '2026-12-01T08:00' }));
    expect(parametres(demandes[1]).depart_at).toBeUndefined();

    const t = await trajets.trajet(itineraire('2026-12-01T08:00'));
    const [heure, nuit] = demandes.slice(2);
    expect(heure.pathname).toBe('/directions/v5/mapbox/driving-traffic/4.835,45.764;4.875,45.744');
    expect(parametres(heure)).toEqual({ geometries: 'geojson', overview: 'full', steps: 'false', alternatives: 'false', annotations: 'duration,distance', depart_at: depart, access_token: JETON });
    expect(parametres(nuit).depart_at).toBe(`${depart.slice(0, 10)}T03:00`);
    // La nuit suit le chemin du trajet de l'heure voulue : six de ses sommets en points de passage silencieux, avec leur sens
    const sommets = nuit.pathname.split('/').pop().split(';');
    expect(sommets).toHaveLength(8);
    expect(sommets.slice(1, -1).every((c) => t.coords.some((p) => `${p[0]},${p[1]}` === c))).toBe(true);
    expect(parametres(nuit)).toMatchObject({ waypoints: '0;7', radiuses: 'unlimited;15;15;15;15;15;15;unlimited' });
    expect(parametres(nuit).bearings.split(';').slice(1, -1).every((b) => /^12[0-9],45$/.test(b))).toBe(true);
    // Le simulé ralentit le milieu du trajet à l'heure de pointe : les tronçons se suivent par niveau, sans trou
    expect(t.troncons.map((x) => x.niveau)).toEqual(['fluide', 'ralenti', 'dense', 'bouche', 'dense', 'ralenti', 'fluide']);
    expect(t.troncons.map((x) => x.coords.length - 1)).toEqual([2, 1, 1, 2, 1, 1, 2]);
    expect(t.troncons.flatMap((x, k) => (k ? x.coords.slice(1) : x.coords))).toEqual(t.coords);

    // Sans heure, le trajet n'a que son tracé
    const sansHeure = await trajets.trajet({ service: 'itineraire', profil: 'driving', points: [GARE, [4.875, 45.744]] });
    expect(sansHeure.troncons).toBeNull();
    expect(parametres(demandes.at(-1)).depart_at).toBeUndefined();
  });

  test('0.107.5 - Le ralentissement d\'un tronçon se mesure contre la nuit, aux seuils de Mapbox ; un tronçon que la nuit n\'emprunte pas n\'est pas mesuré', () => {
    expect(POINTE.map((p) => niveauDe(Math.round(100 * (1 - p))))).toEqual(['fluide', 'fluide', 'ralenti', 'dense', 'bouche', 'bouche', 'dense', 'ralenti', 'fluide', 'fluide']);
    expect([0, 39, 40, 59, 60, 79, 80, 100, null].map(niveauDe)).toEqual(['fluide', 'fluide', 'ralenti', 'ralenti', 'dense', 'dense', 'bouche', 'bouche', 'inconnu']);
    const c = [[0, 0], [1, 0], [2, 0], [3, 0]];
    const nuit = { coords: [[0, 0], [1, 0], [9, 9], [3, 0]], distances: [100, 100, 100], durees: [10, 10, 10] };
    const heure = { coords: c, distances: [100, 100, 100], durees: [10, 50, 0] };
    // Le deuxième tronçon n'existe pas la nuit, le troisième n'a pas de durée
    expect(ralentissements(heure, nuit)).toEqual([0, null, null]);
    expect(tronconsParNiveau(c, [0, null, null])).toEqual([{ niveau: 'fluide', coords: [[0, 0], [1, 0]] }, { niveau: 'inconnu', coords: [[1, 0], [2, 0], [3, 0]] }]);
    // Un tronçon coupé en deux la nuit (Mapbox découpe là où sa vitesse change) se compare à ses deux moitiés réunies
    const coupee = { coords: [[0, 0], [0.5, 0], [1, 0], [2, 0]], distances: [50, 50, 100], durees: [5, 5, 10] };
    expect(ralentissements({ coords: [[0, 0], [1, 0], [2, 0]], distances: [100, 100], durees: [20, 10] }, coupee)).toEqual([50, 0]);
    // Le même bout de route seulement : entre les deux mêmes sommets, une nuit plus longue est un autre chemin
    const detour = { coords: [[0, 0], [0.5, 1], [1, 0]], distances: [60, 60], durees: [6, 6] };
    expect(ralentissements({ coords: [[0, 0], [1, 0]], distances: [100], durees: [20] }, detour)).toEqual([null]);
  });

  test('0.107.6 - Un tableau de temps se refait par ses matrices, en ne gardant que les paires que le moteur a retenues', async () => {
    const { demandes, trajets } = mapbox();
    const points = [[4.83, 45.76], [4.84, 45.77], [4.85, 45.75], [4.86, 45.76]];
    // Deux départs et deux arrivées réunis en une requête ; « le plus proche » ne retient que deux paires
    const durees = await trajets.durees({ service: 'matrice', profil: 'walking', points, requetes: [{ sources: [0, 1], destinations: [2, 3] }], paires: [[0, 2], [1, 3]] });
    expect(demandes).toHaveLength(1);
    expect(demandes[0].pathname).toBe('/directions-matrix/v1/mapbox/walking/4.83,45.76;4.84,45.77;4.85,45.75;4.86,45.76');
    expect(parametres(demandes[0])).toEqual({ sources: '0;1', destinations: '2;3', annotations: 'duration,distance', access_token: JETON });
    expect([...durees.keys()]).toEqual(['0|2', '1|3']);
    // Toutes les paires quand le moteur n'en a pas choisi
    const toutes = await trajets.durees({ service: 'matrice', profil: 'cycling', points, requetes: [{ sources: [0, 1], destinations: [2, 3] }] });
    expect([...toutes.keys()].sort()).toEqual(['0|2', '0|3', '1|2', '1|3']);
    // Des requêtes séparées gardent les rangs du calcul entier, pas ceux de leur requête
    const separees = await trajets.durees({ service: 'matrice', profil: 'walking', points, requetes: [{ sources: [1], destinations: [3] }, { sources: [0], destinations: [2] }] });
    expect(separees.get('1|3')).toBe(durees.get('1|3'));
    expect(separees.get('0|2')).toBe(durees.get('0|2'));
    expect(parametres(demandes.at(-1))).toMatchObject({ sources: '0', destinations: '1' });
  });

  test('0.107.7 - En voiture à une heure donnée, un itinéraire par paire, au départ reporté', async () => {
    const { demandes, trajets } = mapbox();
    const points = [[4.83, 45.76], [4.84, 45.77], [4.85, 45.75]];
    const durees = await trajets.durees({ service: 'itineraires', profil: 'driving-traffic', points, paires: [[0, 2], [1, 2]], depart: '2026-12-01T08:00' });
    expect(demandes.map((u) => u.pathname)).toEqual(['/directions/v5/mapbox/driving-traffic/4.83,45.76;4.85,45.75', '/directions/v5/mapbox/driving-traffic/4.84,45.77;4.85,45.75']);
    expect(demandes.every((u) => u.searchParams.get('depart_at') === departAVenir('2026-12-01T08:00'))).toBe(true);
    expect([...durees.keys()]).toEqual(['0|2', '1|2']);
    expect(durees.get('0|2')).toBeGreaterThan(0);
  });

  test('0.107.8 - Les lieux prennent leurs minutes : un départ son trajet le plus court, une arrivée le sien ; le temps s\'écrit au point du calcul', () => {
    const points = [[4.83, 45.76], [4.84, 45.77], [4.85, 45.78], [4.9, 45.8]];
    const quartier = (i, text) => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: [[[[0, 0], [1, 0], [1, 1], [0, 0]]]] }, properties: { layer: 'temps_trajet', role: 'depart', i, text } });
    const arrivee = { type: 'Feature', geometry: { type: 'Point', coordinates: points[3] }, properties: { layer: 'temps_trajet', role: 'arrivee', j: 3, text: 'Gymnase' } };
    const couche = [quartier(0, 'Centre'), quartier(1, 'Gare'), quartier(2, 'Coteaux'), arrivee];
    const durees = new Map([['0|3', 270], ['1|3', 1234], ['2|3', null]]);
    const { lieux, etiquettes, echelle } = tempsDesLieux(couche, { lecture: 'departs', points }, durees);
    // Moins de dix minutes au dixième, au-delà à la minute ; sans trajet, pas de minutes
    expect(lieux.map((f) => f.properties.minutes)).toEqual([4.5, 21, undefined, undefined]);
    expect(lieux.every((f) => f.properties.mapbox)).toBe(true);
    // Ce qui n'est pas colorié (l'arrivée commune) garde son nom en étiquette
    expect(lieux[3].properties.etiquette).toBe('Gymnase');
    expect(lieux[0].properties.etiquette).toBeUndefined();
    // Le temps s'écrit au point d'où il a été calculé, pas au milieu du contour
    expect(etiquettes.map((f) => [f.geometry.coordinates, f.properties.etiquette, f.properties.text])).toEqual([[points[0], '4,5 min', 'Centre'], [points[1], '21 min', 'Gare']]);
    expect(echelle).toEqual({ min: 4.5, max: 21 });
    expect(enMinutes(12)).toBe('12 min');
    // Le médecin de la commune même : « de moins d'1 min à 25 min » en légende, plutôt que « de 0,4 min » (Pays Châtillonnais).
    expect(enMinutes(0.4)).toBe('moins d\'1 min');

    // Un départ et ses arrivées : les arrivées se colorient
    const depuisLaGare = tempsDesLieux(couche, { lecture: 'arrivees', points }, new Map([['1|3', 600]]));
    expect(depuisLaGare.lieux.map((f) => f.properties.minutes)).toEqual([undefined, undefined, undefined, 10]);
    // Un tableau croisé ne se colorie pas
    expect(tempsDesLieux(couche, { lecture: null, points }, durees).echelle).toBeNull();
  });

  test('0.107.16 - Une zone atteinte en N minutes montre son point de départ, nommé, tant que la zone reste', () => {
    // Alise-Sainte-Reine, nuit du 09/12/2026 : le contour à 10 minutes à pied du MuséoParc, sans le MuséoParc
    const r = nouvelleReponse({ id: 'q', question: 'Autour du MuséoParc' });
    for (const [id, label, m] of [['z1', 'À 5 min à pied d\'Alésia Muséoparc (Alise-Sainte-Reine)', 5], ['z2', 'À 10 min à pied d\'Alésia Muséoparc (Alise-Sainte-Reine)', 10], ['z3', 'À 20 min en voiture de la gare, mardi à 8 h', 20]]) {
      appliquer(r, { type: 'zone', id, label, calcul: [isochrone(m)] });
    }
    const departs = r.ov.filter((f) => f.properties.layer === 'depart_zone');
    // Un point par lieu de départ, pas un par durée ; l'heure de départ ne fait pas partie du nom
    expect(departs.map((f) => f.properties.etiquette)).toEqual(['Alésia Muséoparc (Alise-Sainte-Reine)', 'la gare']);
    expect(departs[0].geometry.coordinates).toEqual(GARE);
    // Les zones retirées emportent leur point
    appliquer(r, { type: 'zones_keep', ids: ['z2'] });
    expect(r.ov.filter((f) => f.properties.layer === 'depart_zone').map((f) => f.properties.text)).toEqual(['Alésia Muséoparc (Alise-Sainte-Reine)']);
  });

  test('0.107.15 - Avec la durée dite, l\'échelle et les minutes vont aux lieux du côté dont parle la réponse, les autres restent en retrait', () => {
    // Office de tourisme de Nuits-Saint-Georges (09/12/2026) : les monuments à 15 min à vélo se perdaient parmi tous ceux du
    // territoire, coloriés jusqu'à 110 min, et la carte se cadrait sur tout le territoire.
    const points = [[4.95, 47.13], [4.96, 47.13], [4.97, 47.14], [4.83, 47.27]]
    const monument = (j, text) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: points[j] }, properties: { layer: 'temps_trajet', role: 'arrivee', j, text } })
    const couche = [{ type: 'Feature', geometry: { type: 'Point', coordinates: points[0] }, properties: { layer: 'temps_trajet', role: 'depart', i: 0, text: 'Gare' } }, monument(1, 'Beffroi'), monument(2, 'Château'), monument(3, 'Abbaye')]
    const durees = new Map([['0|1', 330], ['0|2', 780], ['0|3', 6600]])
    const { lieux, etiquettes, echelle } = tempsDesLieux(couche, { lecture: 'arrivees', points, seuil_minutes: 15, retenus: 'en_deca' }, durees)
    expect(lieux.map((f) => f.properties.hors)).toEqual([undefined, undefined, undefined, true])
    expect(lieux[3].properties.minutes).toBe(110)
    expect(etiquettes.map((f) => f.properties.text)).toEqual(['Beffroi', 'Château'])
    expect(echelle).toEqual({ min: 5.5, max: 13, seuil: 15, hors: 1, retenus: 'en_deca' })
    // « À plus de 15 minutes » (Is-sur-Tille, nuit du 09/12/2026) : ceux d'au-delà sont ceux qu'on regarde
    const plus = tempsDesLieux(couche, { lecture: 'arrivees', points, seuil_minutes: 15, retenus: 'au_dela' }, durees)
    expect(plus.lieux.map((f) => f.properties.hors)).toEqual([undefined, true, true, undefined])
    expect(plus.etiquettes.map((f) => f.properties.text)).toEqual(['Abbaye'])
    expect(plus.echelle).toEqual({ min: 110, max: 110, seuil: 15, hors: 2, retenus: 'au_dela' })
    // Aucun lieu du côté retenu, ou le côté pas dit : le seuil ne trie rien, l'échelle les reprend tous
    for (const c of [{ seuil_minutes: 3, retenus: 'en_deca' }, { seuil_minutes: 15 }]) {
      const tous = tempsDesLieux(couche, { lecture: 'arrivees', points, ...c }, durees)
      expect(tous.lieux.some((f) => f.properties.hors)).toBe(false)
      expect(tous.echelle).toEqual({ min: 5.5, max: 110 })
    }
  });

  test('0.107.9 - Chaque calcul d\'une réponse se pose à sa place : contours, tracé et trafic, minutes des lieux', async () => {
    const { demandes, trajets } = mapbox();
    const r = reponse([isochrone(5), isochrone(10), itineraire('2026-12-08T08:00')]);
    const couche = [{ type: 'Feature', geometry: { type: 'Point', coordinates: [4.83, 45.76] }, properties: { layer: 'temps_trajet', role: 'depart', i: 0, text: 'École' } },
      { type: 'Feature', geometry: { type: 'Point', coordinates: GARE }, properties: { layer: 'temps_trajet', role: 'arrivee', j: 1, text: 'Gare' } }];
    r.ov.push(...couche);
    r.calculs.push({ calcul: { service: 'matrice', profil: 'walking', points: [[4.83, 45.76], GARE], requetes: [{ sources: [0], destinations: [1] }], lecture: 'departs' }, couche });
    const changes = [];
    refaireLesTrajets(r, trajets, (manque) => changes.push(manque ?? 'pose'));
    // Relancer pendant les calculs ne redemande rien
    refaireLesTrajets(r, trajets, () => changes.push('relance'));
    await expect.poll(() => r.trajetsFaits).toBe(4);
    expect(changes).toEqual(['pose', 'pose', 'pose', 'pose']);
    // La nuit part après le trajet de l'heure voulue, dont elle suit le chemin : l'ordre des demandes n'est pas fixe
    expect(demandes.map((u) => u.pathname.split('/')[1]).sort()).toEqual(['directions', 'directions', 'directions-matrix', 'isochrone']);
    expect(r.zones.map((z) => z.geometry.type)).toEqual(['Polygon', 'Polygon', 'LineString']);
    // Le trajet se dessine en couleurs de trafic : la zone garde sa marge sans son trait, la légende dit le moment
    expect(r.zones[2].properties.couverte).toBe(true);
    expect(r.labels.trafic).toBe('Trafic habituel du mardi à 8 h sur l\'itinéraire');
    const trafic = r.ov.filter((f) => f.properties.layer === 'trafic');
    expect(trafic.map((f) => f.properties.niveau)).toEqual(['fluide', 'ralenti', 'dense', 'bouche', 'dense', 'ralenti', 'fluide']);
    expect(trafic.every((f) => f.properties.mapbox && f.properties.moment === 'mardi à 8 h')).toBe(true);
    // Les lieux de la couche sont remplacés par leurs minutes, avec une étiquette au point de départ
    expect(r.ov.filter((f) => f.properties.layer === 'temps_trajet').map((f) => f.properties.minutes)).toEqual([expect.any(Number), undefined]);
    expect(r.ov.filter((f) => f.properties.layer === 'temps_trajet_label')).toHaveLength(1);
    expect(r.echelleTemps.min).toBe(r.echelleTemps.max);
  });

  test('0.107.10 - Un calcul manqué est compté et sa zone écartée de la légende ; un résultat arrivé pour une réponse relue est écarté', async () => {
    const refus = mapbox({ refus: 'isochrone' });
    const r = reponse([isochrone(5)]);
    const changes = [];
    refaireLesTrajets(r, refus.trajets, (manque) => changes.push(manque ?? 'pose'));
    await expect.poll(() => r.trajetsManques).toBe(1);
    expect(changes).toEqual(['isochrone']);
    expect(r.zones[0].properties.manque).toBe(true);
    expect(r.zones[0].geometry).toBeNull();

    // La réponse relue en entier repart d'une autre liste de calculs : le résultat de l'ancienne n'est pas posé
    const { trajets } = mapbox();
    const relue = reponse([isochrone(5)]);
    const ancienne = relue.calculs[0];
    refaireLesTrajets(relue, trajets, () => changes.push('pose'));
    relue.calculs = [];
    await attendre();
    await attendre();
    expect(ancienne.zone.geometry).toBeNull();
    expect(relue.trajetsFaits).toBe(0);
    // Une zone retirée de la réponse (zones gardées par le moteur) ne reçoit plus rien non plus
    const retiree = reponse([isochrone(10)]);
    refaireLesTrajets(retiree, trajets, () => changes.push('pose'));
    retiree.zones = [];
    await attendre();
    await attendre();
    expect(retiree.trajetsFaits).toBe(0);
    expect(changes).toEqual(['isochrone']);
  });

  test('0.107.11 - Les étapes des calculs de Mapbox : la phrase écrite par le moteur, sous l\'icône du trajet ou de la carte', () => {
    const outil = (name, avancement) => ({ type: 'tool', step: 1, name, ms: 300, avancement });
    const etapes = etapesDe([
      { type: 'model', role: 'agent', step: 1, ms: 800 },
      outil('zone_temps_de_trajet', 'Je calcule ce qu\'on atteint à pied en 5, 10 et 15 minutes depuis la gare'),
      outil('temps_de_trajet', 'Je calcule les temps de trajet à vélo de 9 lieux de départ'),
      outil('itinerary', 'Je calcule le trajet en voiture de la place Bellecour à l\'aéroport, mardi à 8 h'),
      outil('regler_carte', 'Je mets la carte en relief'),
    ]);
    expect(etapes.map((e) => [e.nature, e.texte])).toEqual([
      ['trajet', 'Je calcule ce qu\'on atteint à pied en 5, 10 et 15 minutes depuis la gare'],
      ['trajet', 'Je calcule les temps de trajet à vélo de 9 lieux de départ'],
      ['trajet', 'Je calcule le trajet en voiture de la place Bellecour à l\'aéroport, mardi à 8 h'],
      ['carte', 'Je mets la carte en relief'],
    ]);
  });

  test('0.107.12 - La nuit suit le chemin de l\'heure voulue : six points de passage silencieux, sur des sommets du tracé, avec leur sens', () => {
    const sommets = Array.from({ length: 21 }, (_, i) => [5 + i / 1000, 45]);
    const heure = { coords: sommets, distances: sommets.slice(1).map(() => 100), durees: sommets.slice(1).map(() => 10) };
    const chemin = passagesDeNuit([[4.9999, 45], [5.0201, 45]], heure);
    expect(chemin.points).toEqual([[4.9999, 45], ...[3, 6, 9, 12, 15, 18].map((i) => sommets[i]), [5.0201, 45]]);
    // Vers l'est : cap de 90°, à 45° près ; le départ et l'arrivée gardent leur accroche habituelle
    expect(chemin.params).toEqual({ waypoints: '0;7', bearings: ';90,45;90,45;90,45;90,45;90,45;90,45;', radiuses: 'unlimited;15;15;15;15;15;15;unlimited' });
    // Un sommet d'où ne part aucun tronçon (deux points confondus) cède sa place au suivant
    const confondus = { ...heure, distances: heure.distances.map((d, i) => (i === 3 ? 0 : d)) };
    expect(passagesDeNuit([[4.9999, 45], [5.0201, 45]], confondus).points[1]).toEqual(sommets[4]);
    // Un tracé sans sommet intérieur n'a pas de point de passage
    expect(passagesDeNuit([[5, 45], [5.001, 45]], { coords: [[5, 45], [5.001, 45]], distances: [100], durees: [10] })).toBeNull();
  });

  test('0.107.13 - Des zones à 10 min à pied de huit collèges : une ligne de légende, pas une par collège', () => {
    const colleges = Array.from({ length: 8 }, (_, i) => `À 10 min à pied de Collège ${i + 1} (Besançon)`);
    expect(famillesDeTemps(colleges)).toEqual([{ texte: 'À 10 min à pied d’un des 8 lieux', n: 1 }]);
    // Trois lieux se nomment encore chacun ; une famille de durées depuis un même lieu reste réunie
    expect(famillesDeTemps(colleges.slice(0, 3)).map((f) => f.texte)).toEqual(colleges.slice(0, 3));
    expect(famillesDeTemps(['À 5 min à pied de la gare', 'À 10 min à pied de la gare'])).toEqual([{ texte: 'À 5 et 10 min à pied de la gare', n: 2 }]);
    expect(nomDeZoneAffiche(colleges.join(' ; '))).toBe('À 10 min à pied d’un des 8 lieux');
    // Des noms élidés (« d'Alésia ») se réunissent de même
    const eli = ['Alésia', 'Ancy', 'Étais', 'Is'].map((n) => `À 10 min à pied d'${n}`);
    expect(famillesDeTemps(eli)).toEqual([{ texte: 'À 10 min à pied d’un des 4 lieux', n: 1 }]);
  });

  test('0.107.14 - La partie de la carte affichée, prise comme zone par l\'assistant, n\'est ni tracée ni nommée', () => {
    const r = nouvelleReponse();
    appliquer(r, { type: 'zone', id: 'z1', label: 'Partie de la carte affichée', affichee: true, geojson: { type: 'MultiPolygon', coordinates: [[[[6, 47], [6.1, 47], [6.1, 47.1], [6, 47.1], [6, 47]]]] } });
    expect(r.zones).toEqual([]);
    expect(r.zoneLabel).toBe('');
  });
});

