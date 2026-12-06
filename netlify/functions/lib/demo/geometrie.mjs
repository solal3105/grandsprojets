/* ============================================================================
   LA GÉOMÉTRIE DU GÉNÉRATEUR DE DÉMO

   Étendues, distances, centre, fusion et simplification des tracés, points
   dans un polygone : des calculs purs, sans réseau.
   ============================================================================ */

/* Etendue d'une geometrie, en kilometres (largeur, hauteur).
   Sert a refuser une emprise trop vaste pour designer un projet : la requete
   « Vannes, Vannes » rend a Nominatim le CONTOUR ADMINISTRATIF de la commune,
   9,9 x 8,2 km, qui passait tous les controles precedents (son nom contient
   celui de la commune, et il tient forcement dans sa propre boite). Un projet
   etale sur toute sa commune ne dit rien a personne. */
export function geometryExtentKm(geometry) {
  let minLng = Infinity; let minLat = Infinity; let maxLng = -Infinity; let maxLat = -Infinity;
  const walk = (coords) => {
    if (typeof coords[0] === 'number') {
      minLng = Math.min(minLng, coords[0]); maxLng = Math.max(maxLng, coords[0]);
      minLat = Math.min(minLat, coords[1]); maxLat = Math.max(maxLat, coords[1]);
    } else coords.forEach(walk);
  };
  if (geometry?.coordinates) walk(geometry.coordinates);
  if (!isFinite(minLng)) return { w: 0, h: 0 };
  const midLat = (minLat + maxLat) / 2;
  return {
    w: (maxLng - minLng) * 111.32 * Math.cos((midLat * Math.PI) / 180),
    h: (maxLat - minLat) * 111.32,
  };
}

// Une emprise de projet credible ne depasse pas ce gabarit, ni cette part de
// l'etendue de la commune. Au-dela, ce n'est plus un projet : c'est un secteur.
const PROJECT_MAX_EXTENT_KM = 1.6;
const PROJECT_MAX_SHARE = 0.30;

export function extentAcceptable(geometry, bbox) {
  const e = geometryExtentKm(geometry);
  if (e.w > PROJECT_MAX_EXTENT_KM || e.h > PROJECT_MAX_EXTENT_KM) return false;
  if (bbox) {
    const c = geometryExtentKm({ coordinates: [[[bbox.minLng, bbox.minLat], [bbox.maxLng, bbox.maxLat]]] });
    if (c.w && e.w / c.w > PROJECT_MAX_SHARE) return false;
    if (c.h && e.h / c.h > PROJECT_MAX_SHARE) return false;
  }
  return true;
}

export function geometryInBbox(geometry, bbox) {
  if (!bbox) return true;
  let ok = true;
  const walk = (coords) => {
    if (typeof coords[0] === 'number') {
      if (coords[0] < bbox.minLng || coords[0] > bbox.maxLng || coords[1] < bbox.minLat || coords[1] > bbox.maxLat) ok = false;
    } else coords.forEach(walk);
  };
  walk(geometry.coordinates);
  return ok;
}

/* ─── Localisation hybride ─── */

export function centroidOf(geometry) {
  const pts = [];
  const walk = (c) => { if (typeof c[0] === 'number') pts.push(c); else c.forEach(walk); };
  walk(geometry.coordinates);
  const n = pts.length || 1;
  return {
    lng: pts.reduce((s, p) => s + p[0], 0) / n,
    lat: pts.reduce((s, p) => s + p[1], 0) / n,
  };
}

/* ─── Ce que la carte publiée reçoit pour un projet ───

   Une emprise réelle est l'argument le plus fort de la démonstration, mais à
   l'échelle où la carte s'ouvre, une cour d'école de quarante mètres est un
   point de deux pixels : elle existe sans se voir. On publie donc, EN PLUS du
   contour et jamais à sa place, un repère ponctuel dès que l'emprise est trop
   petite pour se lire.

   Rien à ajouter côté carte : celle-ci pose déjà un marqueur de catégorie sur
   toute forme ponctuelle d'une contribution, et cadre la fiche sur l'ensemble
   des formes, si bien qu'un point posé à l'intérieur du contour ne déplace pas
   le cadrage. L'écran de génération fait d'ailleurs exactement ce choix depuis
   toujours : il pose une épingle et lève l'emprise pour chaque projet. La carte
   livrée ressemble enfin à celle que le visiteur a vue se construire. */

// Taille minimale, en pixels d'écran, sous laquelle une forme n'est plus lue
// comme une forme mais comme une bavure. L'épingle en fait quarante de haut.
const REPERE_MIN_PX = 24;
// Longueur de l'équateur en mètres, divisée par la taille d'une tuile : c'est
// la résolution d'une carte web au zoom 0, à l'équateur.
const RESOLUTION_ZOOM_0 = 156543.03;

export function tailleMinimaleVisible(zoom, lat) {
  return (REPERE_MIN_PX * RESOLUTION_ZOOM_0 * Math.cos((lat * Math.PI) / 180)) / (2 ** zoom);
}

/* Point de repère d'une géométrie.
   Sur un tracé, le sommet du milieu, qui est forcément SUR le tracé ; sur une
   surface, son centre, c'est-à-dire exactement le point où l'écran de
   génération a fait apparaître l'épingle devant le visiteur. */
export function pointDeRepere(geometry) {
  if (/LineString/.test(geometry.type)) {
    const pts = [];
    const walk = (c) => { if (typeof c[0] === 'number') pts.push(c); else c.forEach(walk); };
    walk(geometry.coordinates);
    if (!pts.length) return null;
    return pts[Math.floor(pts.length / 2)];
  }
  const c = centroidOf(geometry);
  return Number.isFinite(c.lat) && Number.isFinite(c.lng) ? [c.lng, c.lat] : null;
}

export function featuresDuProjet(geometry, title, zoom, lat) {
  const emprise = { type: 'Feature', geometry, properties: { name: title } };
  if (!geometry || geometry.type === 'Point') return [emprise];

  const { w, h } = geometryExtentKm(geometry);
  if (Math.max(w, h) * 1000 >= tailleMinimaleVisible(zoom, lat)) return [emprise];

  const repere = pointDeRepere(geometry);
  if (!repere) return [emprise];
  /* L'emprise reste EN PREMIER : la carte interroge les formes avant les
     marqueurs, et le survol doit continuer à souligner le contour. */
  return [emprise, { type: 'Feature', geometry: { type: 'Point', coordinates: repere }, properties: { name: title } }];
}

// Distance approchee en metres entre deux points (suffisant a l'echelle d'une
// commune, ou l'erreur de la projection plate est negligeable)
export function haversineM(a, b) {
  const dLat = (b.lat - a.lat) * 111320;
  const dLng = (b.lng - a.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.sqrt(dLat * dLat + dLng * dLng);
}

export function pointsDe(g) {
  const pts = [];
  const walk = (c) => { if (typeof c[0] === 'number') pts.push(c); else c.forEach(walk); };
  if (g?.coordinates) walk(g.coordinates);
  return pts;
}

/* Fusionne des géométries de même famille en une seule.
   Une voie nommée de la BD TOPO est déjà multiple ; une route numérotée y est
   découpée en dizaines de tronçons. Deux familles différentes ne se mêlent
   pas : on garde la première, qui est celle désignée en premier. */
export function fusionnerGeometries(geoms) {
  const gs = geoms.filter(Boolean);
  if (gs.length <= 1) return gs[0] || null;
  const famille = (g) => (/Polygon/.test(g.type) ? 'surface' : /Line/.test(g.type) ? 'ligne' : 'point');
  const f0 = famille(gs[0]);
  const memes = gs.filter((g) => famille(g) === f0);
  if (memes.length === 1) return memes[0];
  const parties = (g) => (g.type.startsWith('Multi') ? g.coordinates : [g.coordinates]);
  const type = f0 === 'surface' ? 'MultiPolygon' : f0 === 'ligne' ? 'MultiLineString' : 'MultiPoint';
  return { type, coordinates: memes.flatMap(parties) };
}

/* L'angle de deux voies : le milieu des deux sommets les plus proches l'un de
   l'autre. Une opération « à l'angle de la rue du Gué et de la rue des
   Thermes » (Dialog, à Noyal) est un bâtiment, pas deux rues entières. Si les
   deux voies ne se touchent pas (plus de 60 m entre leurs sommets les plus
   proches), il n'y a pas d'angle et le projet garde les deux tracés. */
const CROISEMENT_MAX_M = 60;
export function pointDeCroisement(g1, g2) {
  let best = null;
  for (const a of pointsDe(g1)) {
    for (const b of pointsDe(g2)) {
      const d = haversineM({ lng: a[0], lat: a[1] }, { lng: b[0], lat: b[1] });
      if (!best || d < best.d) best = { d, pt: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
    }
  }
  return best && best.d <= CROISEMENT_MAX_M ? { type: 'Point', coordinates: best.pt } : null;
}

/* ─── Plafond de taille des géométries ───
   Le brouillon est relu et réécrit à chaque tranche : une emprise de plusieurs
   dizaines de kilooctets l'alourdit pour rien. Au-delà du plafond, la forme
   était remplacée par un simple point, et une voie de deux kilomètres perdait
   son tracé. On la simplifie plutôt (Douglas-Peucker), avec une tolérance qui
   double jusqu'à tenir sous le plafond ; au-delà d'une tolérance d'environ
   cinquante mètres la forme ne ressemble plus à rien et on renonce. */
const GEOMETRIE_MAX_CHARS = 15000;
const TOLERANCE_MIN_DEG = 0.000005;
const TOLERANCE_MAX_DEG = 0.0005;

function douglasPeucker(pts, tol) {
  if (pts.length <= 2) return pts;
  const garder = new Uint8Array(pts.length);
  garder[0] = 1; garder[pts.length - 1] = 1;
  const pile = [[0, pts.length - 1]];
  while (pile.length) {
    const [a, b] = pile.pop();
    const [ax, ay] = pts[a]; const [bx, by] = pts[b];
    const dx = bx - ax; const dy = by - ay; const l2 = dx * dx + dy * dy;
    let max = -1; let k = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i];
      const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
      const ex = px - (ax + t * dx); const ey = py - (ay + t * dy);
      const d = ex * ex + ey * ey;
      if (d > max) { max = d; k = i; }
    }
    if (k > 0 && max > tol * tol) { garder[k] = 1; pile.push([a, k], [k, b]); }
  }
  return pts.filter((_, i) => garder[i]);
}

function simplifierGeometrie(g, tol) {
  const arrondi = (c) => [Math.round(c[0] * 1e6) / 1e6, Math.round(c[1] * 1e6) / 1e6];
  const ligne = (l) => douglasPeucker(l.map(arrondi), tol);
  const anneau = (a) => { const s = ligne(a); return s.length >= 4 ? s : a.map(arrondi); };
  switch (g.type) {
    case 'Point': return { type: 'Point', coordinates: arrondi(g.coordinates) };
    case 'MultiPoint': return { type: g.type, coordinates: g.coordinates.map(arrondi) };
    case 'LineString': return { type: g.type, coordinates: ligne(g.coordinates) };
    case 'MultiLineString': return { type: g.type, coordinates: g.coordinates.map(ligne) };
    case 'Polygon': return { type: g.type, coordinates: g.coordinates.map(anneau) };
    case 'MultiPolygon': return { type: g.type, coordinates: g.coordinates.map((p) => p.map(anneau)) };
    default: return g;
  }
}

export function allegerLaGeometrie(g, maxChars = GEOMETRIE_MAX_CHARS) {
  if (!g) return null;
  let s = simplifierGeometrie(g, 0);
  for (let tol = TOLERANCE_MIN_DEG; JSON.stringify(s).length >= maxChars; tol *= 2) {
    if (tol > TOLERANCE_MAX_DEG) return null;
    s = simplifierGeometrie(g, tol);
  }
  return s;
}

function anneauxDe(g) {
  if (g?.type === 'Polygon') return [g.coordinates[0]];
  if (g?.type === 'MultiPolygon') return g.coordinates.map((p) => p[0]);
  return [];
}
function pointDansAnneau([x, y], anneau) {
  let dedans = false;
  for (let i = 0, j = anneau.length - 1; i < anneau.length; j = i++) {
    const [xi, yi] = anneau[i]; const [xj, yj] = anneau[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}
export const contientPoint = (g, pt) => anneauxDe(g).some((a) => pointDansAnneau(pt, a));
export function surfaceM2(g) {
  let total = 0;
  for (const a of anneauxDe(g)) {
    const kx = 111320 * Math.cos(a[0][1] * Math.PI / 180); const ky = 110540;
    let s = 0;
    for (let i = 1; i < a.length; i++) s += (a[i - 1][0] * kx) * (a[i][1] * ky) - (a[i][0] * kx) * (a[i - 1][1] * ky);
    total += Math.abs(s) / 2;
  }
  return total;
}
