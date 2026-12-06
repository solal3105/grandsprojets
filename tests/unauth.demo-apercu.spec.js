// @ts-check
import { test, expect } from '@playwright/test';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import apercu from '../netlify/functions/demo-apercu.mjs';
import { adresseDuFond, cadrageApercu, composerApercu, couleurDuDessin, luminance, LARGEUR, HAUTEUR, DENSITE } from '../netlify/functions/lib/demo-apercu.mjs';

/**
 * L'image de la carte d'une commune que montre le message de la démo
 * (/api/demo-apercu/{espace}.jpg, netlify/functions/demo-apercu.mjs) : son
 * cadre, son fond (le Plan IGN, jamais Mapbox), sa couleur, son dessin, et la
 * fonction qui la sert. Node seul, `fetch` remplacé : aucune requête réelle.
 *
 * Section : 0.107 - Démo salon / image de la carte du message
 */

const BASE = 'https://wqqsuybmyqemhojsamgq.supabase.co';
const STOCKAGE = `${BASE}/storage/v1/object/public`;
const point = (lng, lat, id) => ({ type: 'Feature', properties: { id }, geometry: { type: 'Point', coordinates: [lng, lat] } });
const mercX = (lng) => (lng + 180) / 360;
const mercY = (lat) => { const s = Math.sin((lat * Math.PI) / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };

/** Un Plan IGN de synthèse : un PNG uni. */
async function fondUni(couleur = '#ffffff', largeur = 720, hauteur = 450) {
  const c = createCanvas(largeur, hauteur);
  const ctx = c.getContext('2d');
  ctx.fillStyle = couleur;
  ctx.fillRect(0, 0, largeur, hauteur);
  return c.encode('png');
}

test.describe('0.107 - Démo salon : l\'image de la carte du message', () => {

  test('0.107.1 - le cadre tient le cœur des projets, sans celui posé au loin', () => {
    const coeur = [[2.34, 48.85], [2.35, 48.855], [2.36, 48.85], [2.345, 48.845], [2.355, 48.86]];
    const entites = [...coeur.map(([lng, lat], i) => point(lng, lat, i)), point(3.4, 48.85, 'loin')];
    const cadre = cadrageApercu(entites);
    expect(cadre).not.toBeNull();
    // Les points du cœur sont dans l'image, à distance des bords
    for (const [lng, lat] of coeur) {
      const x = (mercX(lng) - cadre.x0) / (cadre.x1 - cadre.x0);
      const y = (mercY(lat) - cadre.y0) / (cadre.y1 - cadre.y0);
      expect(x).toBeGreaterThan(0.05);
      expect(x).toBeLessThan(0.95);
      expect(y).toBeGreaterThan(0.05);
      expect(y).toBeLessThan(0.95);
    }
    // Le projet posé au loin reste hors du cadre au lieu de le dézoomer
    expect(mercX(3.4)).toBeGreaterThan(cadre.x1);
    // Des pixels carrés : le cadre a les proportions de l'image
    expect((cadre.x1 - cadre.x0) / (cadre.y1 - cadre.y0)).toBeCloseTo(LARGEUR / HAUTEUR, 5);
  });

  test('0.107.2 - un seul projet : le cadre s\'arrête au zoom de la vue d\'ensemble ; aucun tracé : pas d\'image', () => {
    const cadre = cadrageApercu([point(4.85, 45.75, 1)]);
    expect(cadre.x1 - cadre.x0).toBeCloseTo(LARGEUR / (512 * 2 ** 14.8), 10);
    // Les entités d'un même projet comptent pour un seul repère, les géométries vides pour rien
    const polygone = { type: 'Feature', properties: { id: 2 }, geometry: { type: 'Polygon', coordinates: [[[4.84, 45.74], [4.86, 45.74], [4.86, 45.76], [4.84, 45.74]]] } };
    expect(cadrageApercu([polygone, { type: 'Feature', properties: { id: 3 }, geometry: null }])).not.toBeNull();
    expect(cadrageApercu([])).toBeNull();
    expect(cadrageApercu([{ type: 'Feature', properties: { id: 4 }, geometry: null }])).toBeNull();
  });

  test('0.107.3 - le fond est le Plan IGN de la Géoplateforme, une fois et demie plus fin que l\'image', () => {
    const cadre = cadrageApercu([point(2.35, 48.85, 1), point(2.36, 48.86, 2)]);
    const url = new URL(adresseDuFond(cadre));
    expect(url.origin + url.pathname).toBe('https://data.geopf.fr/wms-r/wms');
    expect(url.searchParams.get('LAYERS')).toBe('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2');
    expect(url.searchParams.get('CRS')).toBe('EPSG:3857');
    expect(url.searchParams.get('WIDTH')).toBe(String(LARGEUR * 1.5));
    expect(url.searchParams.get('HEIGHT')).toBe(String(HAUTEUR * 1.5));
    const [ouest, sud, est, nord] = url.searchParams.get('BBOX').split(',').map(Number);
    // Paris en mètres Web Mercator : environ 262 km à l'est de Greenwich, 6 250 km au nord de l'équateur
    expect(ouest).toBeLessThan(est);
    expect(sud).toBeLessThan(nord);
    expect((ouest + est) / 2).toBeGreaterThan(260000);
    expect((ouest + est) / 2).toBeLessThan(264000);
    expect((sud + nord) / 2).toBeGreaterThan(6248000);
    expect((sud + nord) / 2).toBeLessThan(6254000);
  });

  test('0.107.4 - la couleur de la commune, assombrie si elle est trop pâle, celle de la Carte sinon', () => {
    expect(couleurDuDessin('#1d3a8a')).toBe('#1d3a8a');
    // La couleur posée par défaut n'est pas celle de la commune ; une valeur illisible non plus
    expect(couleurDuDessin('#14AE5C')).toBe('#c4002a');
    expect(couleurDuDessin('rgb(1, 2, 3)')).toBe('#c4002a');
    expect(couleurDuDessin('')).toBe('#c4002a');
    // Un or pâle devient un or profond : même teinte, contraste de 3 pour 1 sur le fond clair
    const or = couleurDuDessin('#ffd700');
    expect(luminance(or)).toBeLessThanOrEqual(0.23);
    const [r, v, b] = [1, 3, 5].map((i) => parseInt(or.slice(i, i + 2), 16));
    expect(r).toBeGreaterThan(v);
    expect(v).toBeGreaterThan(b);
  });

  test('0.107.5 - l\'image : un JPEG deux fois plus fin, le fond adouci, les projets à leur couleur', async () => {
    const x0 = mercX(2.34);
    const x1 = mercX(2.36);
    const y0 = mercY(48.86);
    const cadre = { x0, x1, y0, y1: y0 + ((x1 - x0) * HAUTEUR) / LARGEUR };
    // Le projet au milieu du cadre
    const lat = (y) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
    const centre = point(2.35, lat((cadre.y0 + cadre.y1) / 2), 1);
    const jpeg = await composerApercu({ fond: await fondUni(), entites: [centre], contour: null, couleur: '#1d3a8a', cadre });
    expect([...jpeg.subarray(0, 2)]).toEqual([0xff, 0xd8]);
    const image = await loadImage(jpeg);
    expect([image.width, image.height]).toEqual([LARGEUR * DENSITE, HAUTEUR * DENSITE]);
    const c = createCanvas(image.width, image.height);
    const ctx = c.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixel = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data.subarray(0, 3));
    // La pastille du projet, au centre, à la couleur de la commune
    const [r, v, b] = pixel(image.width / 2, image.height / 2);
    expect(Math.abs(r - 0x1d) + Math.abs(v - 0x3a) + Math.abs(b - 0x8a)).toBeLessThan(40);
    // Le blanc du fond est adouci : un gris très clair, plus le blanc pur
    const [fr, fv, fb] = pixel(10, 10);
    for (const canal of [fr, fv, fb]) {
      expect(canal).toBeGreaterThan(225);
      expect(canal).toBeLessThan(245);
    }
  });

  test.describe('la fonction', () => {
    const fetchReel = globalThis.fetch;
    let appels;
    let espace;
    let planEnPanne;

    test.beforeEach(async () => {
      appels = [];
      espace = { identite: [{ primary_color: '#1d3a8a', insee: '41018' }], lignes: [{ id: 7, project_name: 'Quartier gare', category: 'urbanisme', cover_url: '', geojson_url: `${STOCKAGE}/uploads/demo/essai-blois/gare.geojson` }] };
      planEnPanne = false;
      const plan = await fondUni('#f2efe9');
      globalThis.fetch = async (url) => {
        const adresse = String(url);
        appels.push(adresse);
        if (adresse.startsWith(`${BASE}/rest/v1/city_branding`)) return Response.json(espace.identite);
        if (adresse.startsWith(`${BASE}/rest/v1/contribution_uploads`)) return Response.json(espace.lignes);
        if (adresse.startsWith(`${STOCKAGE}/`)) return Response.json({ type: 'FeatureCollection', features: [point(1.331, 47.586)] });
        if (adresse.startsWith('https://geo.api.gouv.fr/communes/41018')) {
          return Response.json({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[1.3, 47.56], [1.36, 47.56], [1.36, 47.61], [1.3, 47.56]]] } });
        }
        if (adresse.startsWith('https://data.geopf.fr/wms-r/wms?')) {
          return planEnPanne ? new Response('panne', { status: 503 }) : new Response(plan, { headers: { 'Content-Type': 'image/png' } });
        }
        throw new Error(`appel inattendu : ${adresse}`);
      };
    });
    test.afterEach(() => { globalThis.fetch = fetchReel; });

    const demander = (image, suite = '') => apercu(new Request(`https://openprojets.com/api/demo-apercu/${image}${suite}`), { params: { image } });

    test('0.107.6 - une seule adresse par espace de démonstration : le reste est refusé sans rien lire', async () => {
      expect((await demander('essai-blois.jpg', '?v=2')).status).toBe(400);
      expect((await demander('essai-blois.png')).status).toBe(400);
      expect((await demander('metropole-lyon.jpg')).status).toBe(400);
      expect((await demander('essai-../x.jpg')).status).toBe(400);
      const post = await apercu(new Request('https://openprojets.com/api/demo-apercu/essai-blois.jpg', { method: 'POST' }), { params: { image: 'essai-blois.jpg' } });
      expect(post.status).toBe(405);
      expect(appels).toEqual([]);
    });

    test('0.107.7 - l\'image d\'un espace : JPEG gardé par le CDN, fond IGN, jamais Mapbox', async () => {
      const r = await demander('essai-blois.jpg');
      expect(r.status).toBe(200);
      expect(r.headers.get('content-type')).toBe('image/jpeg');
      expect(r.headers.get('netlify-cdn-cache-control')).toContain('durable');
      const image = await loadImage(Buffer.from(await r.arrayBuffer()));
      expect([image.width, image.height]).toEqual([LARGEUR * DENSITE, HAUTEUR * DENSITE]);
      expect(appels.some((a) => a.includes('PLANIGNV2'))).toBe(true);
      expect(appels.some((a) => a.includes('mapbox'))).toBe(false);
    });

    test('0.107.8 - un espace inconnu ou sans projet n\'a pas d\'image', async () => {
      espace.identite = [];
      expect((await demander('essai-blois.jpg')).status).toBe(404);
      espace.identite = [{ primary_color: '#1d3a8a', insee: '41018' }];
      espace.lignes = [];
      const r = await demander('essai-blois.jpg');
      expect(r.status).toBe(404);
      expect(r.headers.get('cache-control')).toBe('no-store');
      expect(appels.some((a) => a.includes('geopf'))).toBe(false);
    });

    test('0.107.9 - sans contour de la commune, l\'image se fait ; sans Plan IGN, elle est indisponible', async () => {
      espace.identite = [{ primary_color: '#1d3a8a', insee: '' }];
      expect((await demander('essai-blois.jpg')).status).toBe(200);
      expect(appels.some((a) => a.includes('geo.api.gouv.fr'))).toBe(false);
      planEnPanne = true;
      const r = await demander('essai-blois.jpg');
      expect(r.status).toBe(502);
      expect(r.headers.get('cache-control')).toBe('no-store');
    });
  });
});
