// @ts-check
import { test, expect } from '@playwright/test';
import { EPOQUES, EPOQUES_PASSEES, CREDIT_IGN, epoque, nomEpoque } from '../admin-src/src/lib/carte/epoques.js';
import { sourceEpoque } from '../admin-src/src/lib/carte/tuiles-ign.js';
import { SOUS_LES_NOMS, SUR_LE_FOND, poserCouche } from '../admin-src/src/lib/carte/outils.js';
import { EPOQUES as DE_LA_CARTE_POSTALE } from '../carte-src/src/lib/carte-postale/epoques.js';
import { chargerTuile as deLaCartePostale } from '../carte-src/src/lib/carte-postale/tuiles.js';
import { chargerTuile } from '../admin-src/src/lib/carte/tuiles-ign.js';
import { EPOQUES_PROPOSEES, cranDeLaPart, epoqueDeLaVue, lectureDuCurseur, partBornee, partDuCran } from '../admin-src/src/ecrans/diagnostic/lib/epoque.js';
import { carteSombre, fondDiagnostic } from '../admin-src/src/ecrans/diagnostic/lib/fond.js';
import { CAPACITES_CARTE } from '../netlify/functions/lib/assistant-diagnostic.mjs';

/**
 * 0.117 - Diagnostic terrain : remonter le temps sur la carte
 *
 * Quand une question porte sur ce qu'un lieu était, l'assistant pose la carte
 * sur une photographie aérienne ou une carte ancienne de l'IGN (réglage
 * `epoque` de la vue), et un curseur fait passer de cette époque à
 * aujourd'hui. Ces essais tiennent ce qui se calcule sans navigateur : le
 * catalogue partagé avec la carte postale, le fond et les encres que l'époque
 * donne, les crans du curseur, la source des tuiles pour Mapbox et la place
 * de la couche. L'écran lui-même est parcouru par les essais 20.10.70 et
 * 20.10.71 (unauth.administration.diagnostic.spec.js).
 */

// Les identifiants que le moteur connaît (dépôt diagnostic-assistant, EPOQUES de vue-carte.mjs, tenus par son essai
// tests/epoque-carte.test.mjs) : une époque retirée ou renommée ici sans lui laisserait l'assistant la demander en vain.
const CONNUES_DU_MOTEUR = ['cassini', 'etat-major', 'scan50', 'photo-1950', 'photo-1965', 'photo-2000', 'photo-2011', 'photo-2021'];

test.describe('0.117 - Remonter le temps sur la carte du diagnostic', () => {
  test('0.117.1 - Le catalogue des époques est le même que celui de la carte postale, et le moteur en connaît chaque époque passée', () => {
    expect(DE_LA_CARTE_POSTALE).toBe(EPOQUES);
    expect(deLaCartePostale).toBe(chargerTuile);
    expect(EPOQUES_PASSEES.map((e) => e.id)).toEqual(CONNUES_DU_MOTEUR);
    expect(EPOQUES_PROPOSEES.map((e) => e.id)).toEqual(CONNUES_DU_MOTEUR);
    // La page annonce au moteur qu'elle sait remonter le temps
    expect(CAPACITES_CARTE).toEqual(expect.arrayContaining(['vue', 'epoques']));
  });

  test('0.117.2 - Chaque époque proposée a un nom entier et dit sa limite', () => {
    expect(EPOQUES_PROPOSEES.map((e) => e.nom)).toEqual([
      'Carte de Cassini, XVIIIe siècle', 'Carte de l\'état-major, 1820 - 1866', 'Carte de 1950',
      'Vue aérienne, 1950 - 1965', 'Vue aérienne, 1965 - 1980', 'Vue aérienne, 2000 - 2005', 'Vue aérienne, 2011 - 2015', 'Vue aérienne, 2021 - 2023',
    ]);
    expect(nomEpoque(epoque('aujourdhui'))).toBe('Aujourd\'hui');
    for (const e of EPOQUES_PROPOSEES) expect(e.limite, e.id).toMatch(/\.$/);
    // Ce qui a été mesuré sur de vraies tuiles : Cassini sans la Corse, un trait qui ne tient pas l'échelle d'une rue,
    // des photographies dont l'année varie
    expect(epoque('cassini').limite).toContain('ni la Corse ni l\'outre-mer');
    for (const id of ['cassini', 'etat-major', 'scan50']) expect(epoque(id).limite).toContain('ne se lit plus à l\'échelle d\'une rue');
    for (const e of EPOQUES_PASSEES.filter((x) => x.nature === 'photo')) expect(e.limite).toContain('L\'année de la prise de vue varie');
    expect(epoque('photo-1950').limite).toContain('En noir et blanc');
    // Jamais de tiret long (U+2013 à U+2015) dans un texte montré
    const tiretLong = new RegExp(`[${String.fromCharCode(0x2013, 0x2014, 0x2015)}]`);
    for (const e of EPOQUES) expect(`${e.titre}${e.periode}${e.limite || ''}`).not.toMatch(tiretLong);
  });

  test('0.117.3 - La vue ne retient qu\'une époque passée du catalogue', () => {
    expect(epoqueDeLaVue({ epoque: 'photo-1950' })).toBe(epoque('photo-1950'));
    for (const vue of [{}, { epoque: null }, { epoque: 'aujourdhui' }, { epoque: 'photo-1900' }, { epoque: 'constructor' }, undefined]) expect(epoqueDeLaVue(vue)).toBeNull();
  });

  test('0.117.4 - Une époque se pose sur la photo d\'aujourd\'hui, sans ses routes mais avec ses noms', () => {
    const fond = fondDiagnostic(false, { epoque: 'photo-1950' });
    expect(fond.style_url).toBe('mapbox://styles/mapbox/standard-satellite');
    expect(fond.config).toMatchObject({ lightPreset: 'day', showRoadsAndTransit: false, showPlaceLabels: true, showRoadLabels: true });
    // Le même style que la vue satellite : passer de l'une à l'autre ne recharge pas la carte
    const satellite = fondDiagnostic(false, { fond: 'satellite' });
    expect(satellite.style_url).toBe(fond.style_url);
    expect(satellite.config.showRoadsAndTransit).toBe(true);
    // Le plan demandé avant ne compte plus tant que l'époque est là, et revient avec aujourd'hui
    expect(fondDiagnostic(true, { fond: 'plan', epoque: 'cassini', noms: 'aucun' }).config).toMatchObject({ showRoadsAndTransit: false, showPlaceLabels: false });
    expect(fondDiagnostic(true, { fond: 'plan', epoque: null }).style_url).toBe('mapbox://styles/mapbox/standard');
    expect(fondDiagnostic(true, { epoque: 'photo-1900' }).style_url).toBe('mapbox://styles/mapbox/standard');
  });

  test('0.117.5 - Les encres sont claires sur une photographie, foncées sur une carte dessinée', () => {
    for (const id of ['photo-1950', 'photo-1965', 'photo-2000', 'photo-2021']) expect(carteSombre(false, { epoque: id }), id).toBe(true);
    for (const id of ['cassini', 'etat-major', 'scan50']) expect(carteSombre(true, { epoque: id, lumiere: 'nuit' }), id).toBe(false);
    // Sans époque, rien ne change
    expect(carteSombre(false, {})).toBe(false);
    expect(carteSombre(true, {})).toBe(true);
    expect(carteSombre(false, { fond: 'satellite' })).toBe(true);
  });

  test('0.117.6 - Le curseur va de l\'époque (à gauche) à aujourd\'hui (à droite), et dit ce qu\'il montre', () => {
    expect([1, 0.5, 0].map(cranDeLaPart)).toEqual([0, 50, 100]);
    expect([0, 25, 100].map(partDuCran)).toEqual([1, 0.75, 0]);
    for (const cran of [0, 5, 35, 100]) expect(cranDeLaPart(partDuCran(cran))).toBe(cran);
    expect([-1, 2, NaN, undefined].map(partBornee)).toEqual([0, 1, 1, 1]);
    const e = epoque('photo-1950');
    expect(lectureDuCurseur(e, 1)).toEqual({ nom: 'Vue aérienne, 1950 - 1965', periode: '1950 - 1965', montre: '1950 - 1965' });
    expect(lectureDuCurseur(e, 0).montre).toBe('Aujourd\'hui');
    expect(lectureDuCurseur(e, 0.4).montre).toBe('Entre 1950 - 1965 et aujourd\'hui');
  });

  test('0.117.7 - La source d\'une époque pour Mapbox demande ses tuiles à l\'IGN, crédite l\'IGN et ne laisse pas de trou', async () => {
    const e = epoque('photo-1950');
    const source = sourceEpoque(e);
    expect(source).toMatchObject({ type: 'custom', tileSize: 256, maxzoom: 18, attribution: CREDIT_IGN });
    expect(CREDIT_IGN).toBe('© IGN');
    const avant = { fetch: globalThis.fetch, bitmap: globalThis.createImageBitmap };
    const demandes = [];
    let reponse = () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/png' } });
    globalThis.fetch = async (adresse) => { demandes.push(new URL(adresse)); return reponse(); };
    globalThis.createImageBitmap = async (blob) => ({ image: blob.size });
    try {
      const signal = new AbortController().signal;
      expect(await source.loadTile({ z: 15, x: 16826, y: 11687 }, { signal })).toEqual({ image: 3 });
      expect(demandes).toHaveLength(1);
      expect(demandes[0].origin + demandes[0].pathname).toBe('https://data.geopf.fr/wmts');
      expect(Object.fromEntries(demandes[0].searchParams)).toMatchObject({
        LAYER: 'ORTHOIMAGERY.ORTHOPHOTOS.1950-1965', STYLE: 'BDORTHOHISTORIQUE', TILEMATRIXSET: 'PM_0_18', TILEMATRIX: '15', TILECOL: '16826', TILEROW: '11687',
      });
      // Une tuile que l'IGN n'a pas : rien, et Mapbox agrandit sa voisine du niveau au-dessus
      reponse = () => new Response('', { status: 404 });
      expect(await source.loadTile({ z: 15, x: 1, y: 1 }, { signal })).toBeUndefined();
      // Une tuile abandonnée (la carte a bougé) reste un abandon, pas une tuile vide
      const abandon = new AbortController();
      abandon.abort();
      await expect(source.loadTile({ z: 15, x: 2, y: 2 }, { signal: abandon.signal })).rejects.toThrow();
    } finally {
      globalThis.fetch = avant.fetch;
      globalThis.createImageBitmap = avant.bitmap;
    }
  });

  test('0.117.8 - La couche d\'une époque couvre le fond et reste sous tout ce que la réponse dessine', () => {
    const epoqueSurLeFond = { id: 'vue-epoque', type: 'raster', source: 'vue-epoque', metadata: SUR_LE_FOND, paint: { 'raster-opacity': 1 } };
    // Sur un plan Mapbox : l'étage du bas, sous les routes et les noms, éclairée pour garder ses teintes
    const plan = { ajouts: [], getLayer: () => null, getSlots: () => ['bottom', 'middle', 'top'], addLayer(couche, avant) { this.ajouts.push([couche, avant]); } };
    poserCouche(plan, epoqueSurLeFond);
    expect(plan.ajouts).toHaveLength(1);
    expect(plan.ajouts[0][0]).toMatchObject({ id: 'vue-epoque', slot: 'bottom', paint: { 'raster-opacity': 1, 'raster-emissive-strength': 1 } });
    // Sur une image posée seule, sans étages : sous la première de nos couches
    const photo = { ajouts: [], getLayer: () => null, getSlots: () => [], getStyle: () => ({ layers: [{ id: 'fond' }, { id: 'op-zones', metadata: SOUS_LES_NOMS }, { id: 'op-reperes' }] }), addLayer(couche, avant) { this.ajouts.push([couche.id, avant]); } };
    poserCouche(photo, { ...epoqueSurLeFond, id: 'op-epoque' });
    expect(photo.ajouts).toEqual([['op-epoque', 'op-zones']]);
  });
});
