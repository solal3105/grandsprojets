/* ============================================================================
   L'IMAGE DE LA CARTE D'UNE COMMUNE, POUR LE MESSAGE DE LA DÉMO

   Pas de route : ce fichier est lu par `demo-apercu.mjs`, qui sert l'image.
   Ses calculs sont essayés sans réseau (tests/unauth.demo-apercu.spec.js).

   Le fond est le Plan IGN de la Géoplateforme (Licence Ouverte, crédité sous
   l'image dans le message), jamais le plan de Mapbox : ses conditions
   interdisent d'en diffuser une copie figée (Product Terms 1.7 et 2.8.1) et
   son service d'images statiques ne connaît pas le style Standard. C'est la
   règle des cartes figées du Diagnostic terrain (`FOND_DOCUMENT`).

   L'image fait 480 x 300 points, dessinée deux fois plus fine pour les écrans
   denses. Le Plan IGN est une pyramide d'images : demandé une fois et demie
   plus fin que les points, ses noms gardent une taille lisible sans le flou
   d'un simple agrandissement. Il est adouci (presque gris, éclairci) pour que
   les projets, à la couleur de la commune, ressortent. Le cadre est celui de
   la vue d'ensemble de la démo : le cœur des projets, sans celui posé au loin.
   ============================================================================ */

import { createCanvas, loadImage } from '@napi-rs/canvas';
import { coeurDesPoints, sommets, vueMercator } from '../../../carte-src/src/lib/demo/cadrage.js';
import { COULEUR_PAR_DEFAUT, couleurSure } from '../../lib/catalogue-cartes.mjs';
import { MODULES } from '../../../supabase/functions/_shared/courriel.mjs';

export const LARGEUR = 480;
export const HAUTEUR = 300;
// Pixels de l'image par point affiché
export const DENSITE = 2;
// Finesse demandée au Plan IGN, en pixels par point
const FINESSE_DU_FOND = 1.5;
// Marge autour des projets, en points, et zoom le plus serré (celui de la vue d'ensemble de la démo)
const MARGE = 36;
const ZOOM_MAX = 14.8;
const QUALITE_JPEG = 85;
// Un projet plus petit que ce nombre de points se signale aussi par une pastille
const TAILLE_VISIBLE = 10;

/* ─── Le cadre ─── */

// Mercator normalisé : [0, 1] d'ouest en est et du nord au sud
const mercX = (lng) => (lng + 180) / 360;
function mercY(lat) {
  const s = Math.sin((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180);
  return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
}

const geometries = (g) => (g?.type === 'GeometryCollection' ? (g.geometries || []).flatMap(geometries) : g ? [g] : []);

/** Les sommets de chaque projet, rangés par projet (`properties.id`). */
function sommetsParProjet(entites) {
  const parProjet = new Map();
  entites.forEach((f, i) => {
    const pts = geometries(f?.geometry).flatMap(sommets).filter((c) => Number.isFinite(c[0]) && Number.isFinite(c[1]));
    if (!pts.length) return;
    const cle = f.properties?.id ?? `sans-id-${i}`;
    if (!parProjet.has(cle)) parProjet.set(cle, []);
    parProjet.get(cle).push(...pts);
  });
  return [...parProjet.values()];
}

const milieu = (pts) => {
  const xs = pts.map((c) => c[0]);
  const ys = pts.map((c) => c[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};

/**
 * Le cadre de l'image en Mercator normalisé `{ x0, y0, x1, y1 }` : un point
 * par projet (le milieu de ses tracés), leur cœur tenu dans l'image avec sa
 * marge. `null` quand aucun projet n'a de tracé.
 */
export function cadrageApercu(entites) {
  const reperes = sommetsParProjet(entites).map(milieu);
  if (!reperes.length) return null;
  const vue = vueMercator(coeurDesPoints(reperes), LARGEUR - 2 * MARGE, HAUTEUR - 2 * MARGE, ZOOM_MAX);
  // Tuiles de 512 px, comme la carte de la démo
  const echelle = 512 * 2 ** vue.zoom;
  const cx = mercX(vue.center[0]);
  const cy = mercY(vue.center[1]);
  return { x0: cx - LARGEUR / 2 / echelle, x1: cx + LARGEUR / 2 / echelle, y0: cy - HAUTEUR / 2 / echelle, y1: cy + HAUTEUR / 2 / echelle };
}

/* ─── Le fond ─── */

const TOUR_DE_LA_TERRE = 40075016.68557849;

/** L'adresse du Plan IGN sur ce cadre (WMS raster de la Géoplateforme, en EPSG:3857). */
export function adresseDuFond({ x0, y0, x1, y1 }) {
  const metres = (v) => (v * TOUR_DE_LA_TERRE - TOUR_DE_LA_TERRE / 2).toFixed(1);
  const nord = (v) => (TOUR_DE_LA_TERRE / 2 - v * TOUR_DE_LA_TERRE).toFixed(1);
  const params = new URLSearchParams({
    SERVICE: 'WMS',
    VERSION: '1.3.0',
    REQUEST: 'GetMap',
    LAYERS: 'GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2',
    STYLES: '',
    CRS: 'EPSG:3857',
    BBOX: [metres(x0), nord(y1), metres(x1), nord(y0)].join(','),
    WIDTH: String(Math.round(LARGEUR * FINESSE_DU_FOND)),
    HEIGHT: String(Math.round(HAUTEUR * FINESSE_DU_FOND)),
    FORMAT: 'image/png',
  });
  return `https://data.geopf.fr/wms-r/wms?${params}`;
}

/* ─── La couleur ─── */

const lineaire = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const gamma = (c) => 255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
const rvbLineaire = (hex) => [1, 3, 5].map((i) => lineaire(parseInt(hex.slice(i, i + 2), 16)));

/** Luminance relative d'une couleur `#rrggbb` (WCAG). */
export function luminance(hex) {
  const [r, g, b] = rvbLineaire(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// OKLab (Björn Ottosson) : on y change la clarté sans toucher à la teinte
function versOklab(hex) {
  const [r, g, b] = rvbLineaire(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function depuisOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rvb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return `#${rvb.map((c) => Math.round(gamma(c)).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * La couleur des projets : celle de la commune quand son site en a livré une,
 * sinon celle du module Carte. Le fond adouci est clair : une couleur trop
 * pâle y perd ses tracés, elle est assombrie (sa teinte gardée) jusqu'à un
 * contraste de 3 pour 1.
 */
export function couleurDuDessin(couleurEspace) {
  const c = couleurSure(couleurEspace);
  const hex = c && c !== COULEUR_PAR_DEFAUT ? c : MODULES.carte.clair;
  if (luminance(hex) <= 0.23) return hex;
  const [L, a, b] = versOklab(hex);
  let sortie = hex;
  for (let k = L; luminance(sortie) > 0.23 && k > 0.2; k -= 0.01) sortie = depuisOklab([k, a, b]);
  return sortie;
}

/* ─── Le dessin ─── */

/* Le Plan IGN adouci : presque gris (un quart de sa couleur gardé, l'eau
 * reste lisible), éclairci et un peu moins contrasté, comme le fond des
 * documents du Diagnostic terrain. */
function adoucir(ctx, largeur, hauteur) {
  const image = ctx.getImageData(0, 0, largeur, hauteur);
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    const gris = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    for (let k = 0; k < 3; k++) {
      const v = d[i + k] + (gris - d[i + k]) * 0.75;
      d[i + k] = (255 * 0.3 + v * 0.7 - 128) * 0.85 + 128;
    }
  }
  ctx.putImageData(image, 0, 0);
}

function tracer(ctx, coords, enPixels) {
  coords.forEach((c, i) => {
    const [x, y] = enPixels(c);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
}

/**
 * Compose l'image : le fond adouci, le contour de la commune, puis les projets
 * (surfaces, tracés, pastilles). Rend un JPEG de LARGEUR x HAUTEUR points à
 * DENSITE pixels par point.
 * @param {Object} o
 * @param {Buffer} o.fond - l'image du Plan IGN sur le cadre
 * @param {Array} o.entites - les entités GeoJSON des projets
 * @param {Object|null} o.contour - la géométrie du contour de la commune
 * @param {string} o.couleur - `#rrggbb`
 * @param {{ x0: number, y0: number, x1: number, y1: number }} o.cadre
 * @returns {Promise<Buffer>}
 */
export async function composerApercu({ fond, entites, contour = null, couleur, cadre }) {
  const S = DENSITE;
  const W = LARGEUR * S;
  const H = HAUTEUR * S;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(await loadImage(fond), 0, 0, W, H);
  adoucir(ctx, W, H);

  const enPixels = ([lng, lat]) => [((mercX(lng) - cadre.x0) / (cadre.x1 - cadre.x0)) * W, ((mercY(lat) - cadre.y0) / (cadre.y1 - cadre.y0)) * H];
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Le contour de la commune, à l'encre, discret
  for (const g of geometries(contour)) {
    const polygones = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    ctx.beginPath();
    for (const anneau of polygones.flat()) tracer(ctx, anneau, enPixels);
    ctx.lineWidth = 1.5 * S;
    ctx.strokeStyle = 'rgba(11, 11, 12, 0.5)';
    ctx.stroke();
  }

  const toutes = entites.flatMap((f) => geometries(f?.geometry));
  // Les surfaces, teintées et cernées
  for (const g of toutes) {
    const polygones = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const anneaux of polygones) {
      ctx.beginPath();
      for (const anneau of anneaux) tracer(ctx, anneau, enPixels);
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = couleur;
      ctx.fill('evenodd');
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2 * S;
      ctx.strokeStyle = couleur;
      ctx.stroke();
    }
  }
  // Les tracés, sur un liseré blanc
  for (const g of toutes) {
    const lignes = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
    for (const ligne of lignes) {
      ctx.beginPath();
      tracer(ctx, ligne, enPixels);
      ctx.lineWidth = 5 * S;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.stroke();
      ctx.lineWidth = 3 * S;
      ctx.strokeStyle = couleur;
      ctx.stroke();
    }
  }
  // Les pastilles : chaque point, et chaque projet trop petit pour se voir
  const pastilles = toutes.flatMap((g) => (g.type === 'Point' ? [g.coordinates] : g.type === 'MultiPoint' ? g.coordinates : []));
  for (const pts of sommetsParProjet(entites)) {
    const px = pts.map(enPixels);
    const etendue = Math.max(...px.map((p) => p[0])) - Math.min(...px.map((p) => p[0])) + Math.max(...px.map((p) => p[1])) - Math.min(...px.map((p) => p[1]));
    if (pts.length > 1 && etendue < TAILLE_VISIBLE * S) pastilles.push(milieu(pts));
  }
  for (const c of pastilles) {
    const [x, y] = enPixels(c);
    if (x < -8 * S || y < -8 * S || x > W + 8 * S || y > H + 8 * S) continue;
    ctx.beginPath();
    ctx.arc(x, y, 6.75 * S, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(11, 11, 12, 0.16)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 6 * S, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 4 * S, 0, Math.PI * 2);
    ctx.fillStyle = couleur;
    ctx.fill();
  }
  return canvas.encode('jpeg', QUALITE_JPEG);
}
