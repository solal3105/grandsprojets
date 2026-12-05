// @ts-check
import { test, expect } from '@playwright/test';
import { adresse, vueDe } from '../admin-src/src/ecrans/diagnostic/adresses.js';
import { applyJoin, buildJoinIndex, csvHead, decodeText, joinKey, parseCsv, textDecoderStream, toNumber, typedValue } from '../admin-src/src/ecrans/diagnostic/donnees/lib/csv.js';
import { colonne, recetteDe } from '../admin-src/src/ecrans/diagnostic/donnees/lib/recettes.js';
import { guessLatLng, lireDepot, objetsLisibles } from '../admin-src/src/ecrans/diagnostic/donnees/lib/depot.js';
import { CHAMPS_MAX, coucheDuReglage, descriptionCouche, reglageInitial } from '../admin-src/src/ecrans/diagnostic/donnees/lib/couche.js';

/**
 * 0.102 - Diagnostic terrain : les données de l'espace, sans interface
 *
 * Ce que l'onglet Données fait d'un fichier déposé (lecture, rattachement
 * d'un tableau, export reconnu, réglage, couche enregistrée) et les adresses
 * de l'écran. Fonctions pures
 * d'admin-src, essayées en Node : les shapefiles, lus par une bibliothèque du
 * navigateur, sont parcourus par l'essai de l'écran (20.10.6b et 20.10.6c).
 */

const UUID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const fichier = (nom, contenu) => new File([typeof contenu === 'string' ? contenu : JSON.stringify(contenu)], nom);
const collection = (features) => ({ type: 'FeatureCollection', features });
const point = (x, y, properties) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [x, y] }, properties });
const ligne = (coords, properties) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords }, properties });
const flux = (morceaux) => new ReadableStream({ start(c) { morceaux.forEach((m) => c.enqueue(new Uint8Array(m))); c.close(); } });
const lireFlux = async (morceaux) => { let s = ''; for await (const t of flux(morceaux).pipeThrough(textDecoderStream())) s += t; return s; };
const formatDate = () => '20 novembre 2026';

test.describe('0.102 - Diagnostic terrain : données de l\'espace', () => {

  test('0.102.1 - Chaque route ouvre sa vue, et chaque vue a sa route', () => {
    const route = (r) => ({ params: {}, ...r });
    expect(vueDe(route({ name: 'diagnostic-question' }))).toEqual({ vue: 'questions', id: null });
    expect(vueDe(route({ name: 'diagnostic-conversation', params: { id: UUID.toUpperCase() } }))).toEqual({ vue: 'questions', id: UUID });
    expect(vueDe(route({ name: 'diagnostic-donnees' }))).toEqual({ vue: 'donnees', id: null });
    // Les adresses inconnues sont ramenées à une question par le routeur (essai 20.10.9)
    for (const vue of [{ vue: 'questions', id: null }, { vue: 'questions', id: UUID }, { vue: 'donnees', id: null }]) {
      expect(vueDe(route(adresse(vue)))).toEqual(vue);
    }
  });

  test('0.102.2 - Un tableau se lit avec son séparateur, ses guillemets et ses nombres à la française', () => {
    const { headers, records } = parseCsv('nom;remarque;passages\r\n"Rue ""Neuve""";"Trottoir étroit,\nvélos sur le trottoir";12,5\r\n\r\nPlace;;3\n');
    expect(headers).toEqual(['nom', 'remarque', 'passages']);
    expect(records).toEqual([
      { nom: 'Rue "Neuve"', remarque: 'Trottoir étroit,\nvélos sur le trottoir', passages: '12,5' },
      { nom: 'Place', remarque: '', passages: '3' },
    ]);
    expect(parseCsv('a,b\n1,2').headers).toEqual(['a', 'b']);
    expect(toNumber('12,5')).toBe(12.5);
    expect(toNumber(' 7 ')).toBe(7);
    expect(toNumber('')).toBeNaN();
    expect(typedValue('0042')).toBe(42);
    expect(typedValue('4,2')).toBe(4.2);
    expect(typedValue('12 rue')).toBe('12 rue');
    expect(typedValue('')).toBeNull();
    expect(joinKey('0012')).toBe(joinKey(12));
    expect(joinKey(' AbC ')).toBe('abc');
  });

  test('0.102.3 - Un tableau enregistré par Excel garde ses accents, en entier comme en flux', async () => {
    const latin1 = [0x6e, 0x6f, 0x6d, 0x0a, 0x47, 0x72, 0xe9, 0x76, 0x65]; // « nom\nGréve » en Windows-1252
    expect(decodeText(new Uint8Array(latin1))).toBe('nom\nGréve');
    expect(decodeText(new TextEncoder().encode('nom\nGrève'))).toBe('nom\nGrève');
    // Un « é » UTF-8 coupé entre deux morceaux reste un « é »
    const e = new TextEncoder().encode('é');
    expect(await lireFlux([[0x61, e[0]], [e[1], 0x62]])).toBe('aéb');
    // Un fichier resté ASCII jusqu'au premier octet invalide se relit en Windows-1252
    expect(await lireFlux([[0x61, 0x62], [0xe9, 0x63]])).toBe('abéc');
    const { headers, sample } = await csvHead(new File([new Uint8Array([...'rue;état\n'].map((c) => (c === 'é' ? 0xe9 : c.charCodeAt(0)))), new Uint8Array([...'Gare;réparé\n'].map((c) => (c === 'é' ? 0xe9 : c.charCodeAt(0))))], 't.csv'));
    expect(headers).toEqual(['rue', 'état']);
    expect(sample).toEqual([{ rue: 'Gare', état: 'réparé' }]);
  });

  test('0.102.4 - Un tableau joint se rattache par sa clé, une seule année retenue, les objets sans ligne écartés', async () => {
    const table = fichier('comptages.csv', 'edge_uid,year,total,vitesse\n0101,2024,100,4\n101,2025,4715,7.19\n102,2025,12,3\n');
    const { index, rows } = await buildJoinIndex(table, { keyColumn: 'edge_uid', keepColumns: ['total'], filterColumn: 'year', filterValue: '2025' });
    expect(rows).toBe(3);
    expect([...index]).toEqual([['101', { total: 4715 }], ['102', { total: 12 }]]);
    const j = applyJoin([point(1, 1, { uid: 101 }), point(2, 2, { uid: '102' }), point(3, 3, { uid: 999 })], index, 'uid');
    expect(j).toMatchObject({ matched: 2, unmatched: 1 });
    expect(j.features.map((f) => f.properties)).toEqual([{ uid: 101, total: 4715 }, { uid: '102', total: 12 }]);
  });

  test('0.102.5 - Un export Strava Metro se reconnaît à ses colonnes, quelle que soit leur écriture', () => {
    expect(recetteDe(['edgeUID', 'osmId'], ['edge_uid', 'year', 'total_trip_count'])?.id).toBe('strava-metro');
    expect(recetteDe(['EDGE_UID'], ['EdgeUid', 'Year', 'Total Trip Count'])?.id).toBe('strava-metro');
    expect(recetteDe(['edgeUID'], ['edge_uid', 'total_trip_count'])).toBeNull();
    expect(recetteDe(['osmId'], ['edge_uid', 'year', 'total_trip_count'])).toBeNull();
    expect(colonne(['Edge UID', 'Year'], 'edge_uid')).toBe('Edge UID');
    expect(colonne(['Year'], 'month')).toBe('');
  });

  test('0.102.6 - Un GeoJSON de témoignages devient une couche réglée d\'office', async () => {
    const lecture = await lireDepot([fichier('remontees.geojson', collection([
      point(4.83, 45.76, { titre: 'Carrefour dangereux', texte: 'Les voitures tournent sans regarder les vélos.', note: 3 }),
      point(4.84, 45.77, { titre: 'Piste coupée', texte: 'La piste s\'arrête net avant le pont.', note: 4 }),
      { type: 'Feature', geometry: null, properties: { titre: 'Sans position' } },
    ]))]);
    expect(lecture).toMatchObject({ nom: 'remontees', champs: ['titre', 'texte', 'note'], nombres: ['note'], nature: 'temoignages', recette: null, rattache: null });
    expect(lecture.features).toHaveLength(2);
    expect(reglageInitial(lecture)).toEqual({ nom: 'remontees', nature: 'temoignages', titre: 'titre', champs: ['titre', 'texte', 'note'], mesures: [], description: '' });
  });

  test('0.102.7 - Un tableau de points avec latitude et longitude à virgule devient une couche de mesures', async () => {
    expect(guessLatLng(['Nom', 'Latitude', 'Longitude'])).toEqual({ lat: 'Latitude', lng: 'Longitude' });
    expect(guessLatLng(['x', 'y'])).toEqual({ lat: 'y', lng: 'x' });
    expect(guessLatLng(['nom', 'adresse'])).toEqual({ lat: '', lng: '' });
    const lecture = await lireDepot([fichier('compteurs.csv', 'site;lat;lon;passages\nC1;45,764;4,835;1240\nC2;45,770;4,840;860\nSans position;;;12\n')]);
    expect(lecture).toMatchObject({ nom: 'compteurs', nature: 'reference', nombres: ['lat', 'lon', 'passages'] });
    expect(lecture.features.map((f) => f.geometry.coordinates)).toEqual([[4.835, 45.764], [4.84, 45.77]]);
    await expect(lireDepot([fichier('liste.csv', 'nom;adresse\nGare;Place de la gare\n')])).rejects.toThrow('Nous ne trouvons pas de colonnes de latitude et de longitude');
  });

  test('0.102.8 - Les dépôts illisibles sont refusés avec ce qu\'il faut faire', async () => {
    // Coordonnées en Lambert 93 : refusées, avec l'export à demander
    await expect(lireDepot([fichier('l93.geojson', collection([point(842000, 6519000, {})]))])).rejects.toThrow('Demandez à votre service SIG un export en WGS 84');
    expect(() => objetsLisibles({ ...collection([point(4.8, 45.7, {})]), crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:EPSG::2154' } } })).toThrow('autre projection');
    expect(objetsLisibles({ ...collection([point(4.8, 45.7, {})]), crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' } } })).toHaveLength(1);
    await expect(lireDepot([fichier('a.geojson', collection([point(4.8, 45.7, {})])), fichier('b.geojson', collection([point(4.8, 45.7, {})]))])).rejects.toThrow('Ce dépôt contient 2 fichiers cartographiques (a.geojson, b.geojson)');
    await expect(lireDepot([fichier('vide.geojson', collection([]))])).rejects.toThrow('aucun point, tracé ni zone');
    await expect(lireDepot([fichier('casse.geojson', '{"type": "FeatureCo')])).rejects.toThrow('Ce fichier est illisible');
    await expect(lireDepot([fichier('notes.txt', 'rien')])).rejects.toThrow('Nous ne trouvons aucun fichier cartographique dans ce dépôt');
    await expect(lireDepot([fichier('casse.zip', 'pas une archive')])).rejects.toThrow('Cette archive zip est illisible');
    // Un tableau sans colonne commune n'est pas rattaché au hasard
    await expect(lireDepot([fichier('t.geojson', collection([point(4.8, 45.7, { uid: 1 })])), fichier('autre.csv', 'code,total\n1,4\n')])).rejects.toThrow('Le tableau « autre.csv » n\'a aucune colonne du même nom');
    await expect(lireDepot([fichier('t.geojson', collection([point(4.8, 45.7, { uid: 1 })])), fichier('autre.csv', 'uid,total\n2,4\n')])).rejects.toThrow('Aucun objet du fichier cartographique ne correspond aux 1 lignes du tableau par la colonne « uid »');
  });

  test('0.102.9 - Un export Strava Metro : la dernière année, ses colonnes utiles, ses totaux, sa description', async () => {
    const troncons = collection([
      ligne([[4.83, 45.76], [4.84, 45.76]], { edgeUID: 101, osmId: 9001 }),
      ligne([[4.84, 45.76], [4.85, 45.77]], { edgeUID: 102, osmId: 9002 }),
      ligne([[4.85, 45.77], [4.86, 45.77]], { edgeUID: 103, osmId: 9003 }),
    ]);
    const tableau = 'edge_uid,year,total_trip_count,ebike_ride_count,avg_speed\n101,2024,100,4,4.1\n101,2025,4715,310,7.19\n102,2025,812,40,6.5\n';
    const lecture = await lireDepot([fichier('abc123.geojson', troncons), fichier('abc123.csv', tableau)]);
    expect(lecture.nom).toBe('Flux Strava 2025');
    expect(lecture.recette?.id).toBe('strava-metro');
    expect(lecture.rattache).toEqual({ tableau: 'abc123.csv', colonne: 'edgeUID', rattaches: 2, ecartes: 1, annee: '2025' });
    expect(lecture.features.map((f) => f.properties)).toEqual([
      { edgeUID: 101, osmId: 9001, total_trip_count: 4715, ebike_ride_count: 310 },
      { edgeUID: 102, osmId: 9002, total_trip_count: 812, ebike_ride_count: 40 },
    ]);
    const reglage = reglageInitial(lecture);
    expect(reglage).toMatchObject({ nom: 'Flux Strava 2025', nature: 'reference', titre: '', champs: ['total_trip_count', 'ebike_ride_count'], mesures: [{ field: 'total_trip_count', agg: 'sum' }, { field: 'ebike_ride_count', agg: 'sum' }] });
    expect(reglage.description).toContain('Strava Metro');
    const { geojson, couche } = coucheDuReglage(lecture, reglage);
    expect(geojson.features[0].properties).toEqual({ total_trip_count: 4715, ebike_ride_count: 310 });
    expect(couche('storage:diagnostic/ville-exemple/flux.geojson.gz')).toEqual({
      label: 'Flux Strava 2025', group_label: 'Mobilité', source_type: 'storage', source_ref: 'storage:diagnostic/ville-exemple/flux.geojson.gz', ai_context: reglage.description,
      popup: { kind: 'reference', title_field: '', fields: ['total_trip_count', 'ebike_ride_count'], metrics: reglage.mesures, source: 'strava' },
    });
  });

  test('0.102.10 - Le réglage d\'une couche : douze champs au plus, et seuls les champs choisis partent', () => {
    const champs = Array.from({ length: 15 }, (_, i) => `champ${i + 1}`);
    const lecture = { nom: 'Gros fichier', nature: 'reference', recette: null, champs: ['code', 'Nom de la rue', ...champs], nombres: ['code'], features: [point(4.8, 45.7, { code: 7, 'Nom de la rue': 'Rue Neuve', champ1: 'a', champ2: 'b', secret: 'ne part pas' })] };
    const reglage = reglageInitial(lecture);
    expect(reglage.titre).toBe('Nom de la rue');
    expect(reglage.champs).toHaveLength(CHAMPS_MAX);
    // Témoignages : aucune mesure ne part, même réglée avant de changer de nature
    const temoignages = coucheDuReglage(lecture, { ...reglage, nom: '  Remarques  ', description: ' Saisies en 2025. ', nature: 'temoignages', champs: ['champ1'], mesures: [{ field: 'code', agg: 'sum' }] });
    expect(temoignages.geojson.features[0].properties).toEqual({ 'Nom de la rue': 'Rue Neuve', champ1: 'a' });
    expect(temoignages.couche('r')).toMatchObject({ label: 'Remarques', ai_context: 'Saisies en 2025.', group_label: '', popup: { kind: 'temoignages', title_field: 'Nom de la rue', fields: ['champ1'], metrics: [] } });
    expect(temoignages.couche('r').popup).not.toHaveProperty('source');
    // Mesures : seules les sommes et moyennes d'un champ nommé partent, et leur champ est gardé
    const mesures = coucheDuReglage(lecture, { ...reglage, champs: ['champ2'], mesures: [{ field: 'code', agg: 'mean' }, { field: 'code', agg: 'max' }, { field: '', agg: 'sum' }] });
    expect(mesures.couche('r').popup.metrics).toEqual([{ field: 'code', agg: 'mean' }]);
    expect(mesures.geojson.features[0].properties).toEqual({ code: 7, 'Nom de la rue': 'Rue Neuve', champ2: 'b' });
  });

  test('0.102.11 - La phrase sous une couche dit sa nature, sa provenance, ou pourquoi elle n\'est pas lue', () => {
    const base = { enabled: true, lue: true, created_at: '2026-11-20T09:00:00Z' };
    expect(descriptionCouche({ ...base, popup: { kind: 'reference' } }, formatDate)).toBe('Mesures, fichier déposé le 20 novembre 2026.');
    expect(descriptionCouche({ ...base, popup: { kind: 'temoignages' } }, formatDate)).toBe('Témoignages, fichier déposé le 20 novembre 2026.');
    expect(descriptionCouche({ ...base, popup: { kind: 'reference', source: 'strava' } }, formatDate)).toBe('Mesures, export Strava Metro déposé le 20 novembre 2026.');
    expect(descriptionCouche({ ...base, popup: { kind: 'temoignages', source: 'waze' } }, formatDate)).toBe('Témoignages, flux Waze for Cities, lu à chaque question.');
    expect(descriptionCouche({ ...base, enabled: false }, formatDate)).toBe('Éteinte : l\'assistant ne la lit pas.');
    expect(descriptionCouche({ ...base, lue: false }, formatDate)).toContain('Déposez le fichier lui-même');
  });
});
