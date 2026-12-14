/*
 * Une rue en séquences dessinée sur la carte, à l'échelle du terrain, le long du tracé de chaque séquence (envoyé par
 * le moteur avec sa coupe) : ses trottoirs, sa chaussée et ses usages, la séparation de ses voies, ses bordures et ses
 * façades, chacun à la largeur mesurée par le gestionnaire de voirie. Les séquences qui se suivent forment une seule
 * rue : d'une largeur à l'autre, bordures et façades se raccordent en biais sur quelques mètres, et aux carrefours la
 * chaussée de chaque rue croisée (sa largeur mesurée, sinon celle de l'IGN : carrefours du moteur) ouvre le trottoir
 * de son côté jusqu'à la façade, la bordure y tourne en arrondi pour longer la rue croisée, et les marquages de la
 * chaussée (couloir, terre-plein, séparation des voies) s'y interrompent. Une séquence dont la largeur de chaussée n'est
 * pas publiée ne se pose pas à l'échelle : elle n'est que son axe, en pointillé. La géométrie est calculée ici, en mètres (trace-decale.js) ; la
 * carte n'a plus qu'à remplir et tracer. Les teintes sont celles de la coupe et de la vue de haut (TEINTES de coupe.js).
 */
import { bande, decalee, ligneDuTrace, parPaliers, pointDecale, projeter, repereLocal, sansCoupures, traceMesure } from './trace-decale.js'

// Les teintes de la rue sur la carte, claires et sombres : les mêmes que TEINTES (coupe.js), en couleurs de carte.
export const COULEURS_RUE = {
  clair: { trottoir: '#e7e5e4', chaussee: '#52525b', bus: '#78716c', hors_circulation: '#71717a', trait: '#ffffff', bordure: '#a8a29e', facade: '#3f3f46', axe: '#71717a' },
  sombre: { trottoir: '#71717a', chaussee: '#3f3f46', bus: '#57534e', hors_circulation: '#52525b', trait: '#d4d4d8', bordure: '#a1a1aa', facade: '#e4e4e7', axe: '#a1a1aa' },
}

export const RUE = {
  raccord_m: 8, // longueur du biais qui raccorde deux largeurs (au plus 40 % de la plus courte des deux séquences)
  jointure_m: 2, // deux séquences dont les bouts sont à moins de 2 m se suivent
  carrefourPres_m: 15, // un carrefour à plus de 15 m de l'axe n'est pas sur la rue
  brancheOblique: 0.35, // une branche presque parallèle à la rue la longe : elle n'ouvre rien
  rayon_m: 3, // l'arrondi d'une bordure au coin d'un carrefour
  zoomDesBandes: 14, // de plus loin, la rue n'est qu'un trait
}

// Ce qui se dessine d'une coupe : la largeur de la chaussée, ses usages et leurs séparations en parts de la chaussée,
// et les trottoirs (null : non publié, ni trottoir ni façade dessinés de ce côté). null sans chaussée publiée.
function profilDe(coupe) {
  if (!coupe) return null
  const manque = coupe.non_mesure || [], bandes = (coupe.bandes || []).filter((b) => Number(b.largeur_m) >= 0)
  const usages = bandes.filter((b) => b.usage !== 'trottoir' && Number(b.largeur_m) > 0)
  if (!usages.length || manque.includes('chaussee') || manque.includes('chaussee_entiere')) return null
  const C = usages.reduce((a, b) => a + Number(b.largeur_m), 0)
  const parts = [], separations = []
  let o = 0
  usages.forEach((b, j) => {
    const w = Number(b.largeur_m), n = Math.max(1, Number(b.voies) || 1)
    parts.push({ usage: b.usage, f0: o / C, f1: (o + w) / C })
    for (let v = 1; v < n; v++) separations.push({ f: (o + (w * v) / n) / C, plein: false })
    o += w
    if (j < usages.length - 1) separations.push({ f: o / C, plein: true })
  })
  const trottoir = (cote) => { const b = bandes.find((x) => x.usage === 'trottoir' && x.cote === cote); return b ? Number(b.largeur_m) : manque.includes(`trottoir_${cote}`) ? null : 0 }
  return { C, tg: trottoir('gauche'), td: trottoir('droit'), parts, separations }
}

// Les séquences qui se suivent, en lignes continues : le tracé de chaque ligne en mètres, et pour chacune de ses
// séquences ses abscisses de début et de fin (a, b) et ce qui s'en dessine (profil).
function lignesDeLaRue(sequences, R) {
  const lignes = []
  for (const q of sequences) {
    const pts = ligneDuTrace(q.trace).map(R.versMetres), l = lignes.at(-1)
    if (l && Math.hypot(pts[0][0] - l.points.at(-1)[0], pts[0][1] - l.points.at(-1)[1]) <= RUE.jointure_m) { l.membres.push({ q, de: l.points.length - 1 }); l.points.push(...pts.slice(1)) }
    else lignes.push({ points: [...pts], membres: [{ q, de: 0 }] })
    lignes.at(-1).membres.at(-1).fin = lignes.at(-1).points.length - 1
  }
  return lignes.map((l) => {
    const t = traceMesure(l.points)
    return { t, spans: l.membres.map((m) => ({ q: m.q, a: t.s[m.de], b: t.s[m.fin], profil: profilDe(m.q.coupe) })) }
  })
}

// Les suites de séquences mesurées d'une ligne (une séquence sans mesure les interrompt).
function tenues(spans) {
  const out = []
  for (const s of spans) { if (!s.profil) continue; const d = out.at(-1); if (d && d.at(-1).b === s.a) d.push(s); else out.push([s]) }
  return out
}

// Les largeurs le long d'une tenue, raccordées en biais d'une séquence à l'autre : chaussée, bordures et façades de
// chaque côté (-1 à gauche, 1 à droite), et les abscisses où les biais commencent et finissent (à suivre, pour des biais
// droits).
function largeursDe(tenue) {
  const paliers = { C: [], tg: [], td: [] }, plus = []
  tenue.forEach((s, i) => {
    const avant = tenue[i - 1], apres = tenue[i + 1], L = s.b - s.a
    const ra = avant ? Math.min(RUE.raccord_m, 0.4 * L, 0.4 * (avant.b - avant.a)) / 2 : 0
    const rb = apres ? Math.min(RUE.raccord_m, 0.4 * L, 0.4 * (apres.b - apres.a)) / 2 : 0
    for (const [k, v] of [['C', s.profil.C], ['tg', s.profil.tg ?? 0], ['td', s.profil.td ?? 0]]) paliers[k].push([s.a + ra, v], [s.b - rb, v])
    plus.push(s.a + ra, s.b - rb)
  })
  const C = parPaliers(paliers.C), tg = parPaliers(paliers.tg), td = parPaliers(paliers.td)
  return { C, bordure: (k) => (x) => (k * C(x)) / 2, facade: (k) => (x) => k * (C(x) / 2 + (k < 0 ? tg(x) : td(x))), plus }
}

// Une courbe de Bézier du second degré de a à b, tirée vers k : l'arrondi d'une bordure au coin d'un carrefour.
function arrondi(a, k, b, n = 6) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n, p = (1 - s) * (1 - s), q = 2 * s * (1 - s), r = s * s
    return [p * a[0] + q * k[0] + r * b[0], p * a[1] + q * k[1] + r * b[1]]
  })
}

// Les ouvertures des carrefours d'une tenue (de A à B sur le tracé t). Chaque branche d'une rue croisée ouvre le
// trottoir de son côté sur la largeur de sa chaussée, de la bordure jusqu'à la façade : un polygone en mètres, aux
// coins arrondis (la bordure tourne dans la rue croisée et la longe jusqu'à la façade : bordures). Ce qu'elle coupe
// des bordures et des façades de ce côté est rendu en abscisses (coupures). Une branche qui déborde du bout de la
// tenue (une rue qui finit sur une autre, en T) n'a de coin que du côté de la rue : de l'autre, l'ouverture s'arrête
// au bout.
function ouverturesDe(carrefours, t, A, B, L, R) {
  const polygones = [], bordures = [], coupures = { bordure: { [-1]: [], [1]: [] }, facade: { [-1]: [], [1]: [] } }
  const dans = (x) => Math.min(B, Math.max(A, x)), dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  for (const k of carrefours || []) {
    const J = R.versMetres(k.point), pr = projeter(t, J)
    if (pr.d > RUE.carrefourPres_m || pr.x < A - RUE.jointure_m || pr.x > B + RUE.jointure_m) continue
    const e = [J[0] - pr.point[0], J[1] - pr.point[1]], en = dot(e, pr.n), et = dot(e, pr.dir), x = dans(pr.x)
    for (const br of k.branches || []) {
      const w = Number(br.chaussee_m); if (!(w > 0)) continue
      const V = R.versMetres(br.vers), l = Math.hypot(V[0] - J[0], V[1] - J[1]) || 1, u = [(V[0] - J[0]) / l, (V[1] - J[1]) / l]
      const un = dot(u, pr.n), ut = dot(u, pr.dir)
      if (Math.abs(un) < RUE.brancheOblique) continue
      const cote = Math.sign(un), bord = L.bordure(cote), facade = L.facade(cote), large = Math.abs(facade(x) - bord(x))
      // L'abscisse où le bord sg (-1 ou 1) de la chaussée croisée atteint le décalage o de notre rue.
      const vn = ((-u[1] * pr.n[0] + u[0] * pr.n[1]) * w) / 2, vt = ((-u[1] * pr.dir[0] + u[0] * pr.dir[1]) * w) / 2
      const aDecalage = (sg, o) => pr.x + et + ((o - en - sg * vn) / un) * ut + sg * vt
      const bords = [-1, 1].map((sg) => ({ k: aDecalage(sg, bord(x)), f: aDecalage(sg, facade(x)) })).sort((p, q) => p.k - q.k)
      if (bords[1].k < A || bords[0].k > B) continue
      if (large < 0.3) { coupures.bordure[cote].push([bords[0].k, bords[1].k]); continue }
      // Le rayon de l'arrondi : 3 m au plus, moins que le trottoir.
      const r = Math.min(RUE.rayon_m, (0.6 * large) / Math.abs(un))
      const cotes = bords.map((b, i) => {
        const s = i ? 1 : -1
        if (b.k < A || b.k > B) { const xb = dans(b.k); return { xa: xb, xf: xb, chemin: [pointDecale(t, xb, bord(xb)), pointDecale(t, xb, facade(xb))] } }
        const xa = dans(b.k + s * r), K = pointDecale(t, b.k, bord(b.k)), xf = dans(b.f), F = pointDecale(t, xf, facade(xf))
        const courbe = arrondi(pointDecale(t, xa, bord(xa)), K, [K[0] + u[0] * r, K[1] + u[1] * r])
        bordures.push([...courbe, F])
        return { xa, xf, chemin: [...courbe, F] }
      })
      const interieur = (xb) => pointDecale(t, xb, 0.8 * bord(xb))
      polygones.push([interieur(cotes[0].xa), ...cotes[0].chemin, ...[...cotes[1].chemin].reverse(), interieur(cotes[1].xa), interieur(cotes[0].xa)])
      coupures.bordure[cote].push([cotes[0].xa, cotes[1].xa])
      coupures.facade[cote].push([Math.min(cotes[0].xf, cotes[1].xf), Math.max(cotes[0].xf, cotes[1].xf)])
    }
  }
  return { polygones, bordures, coupures }
}

// Où s'interrompent les marquages (couloir, terre-plein, séparation des voies) de la part f0 à f1 de la chaussée (0 à
// gauche, 1 à droite) : là où une rue croisée la traverse, comme sur le terrain. Ceux d'une moitié s'arrêtent aux
// carrefours de son côté (coupures des bordures), ceux qui touchent l'axe seulement là où la rue est croisée des deux
// côtés : l'axe d'une rue continue au droit d'une rue qui y finit.
function marquagesCoupes({ [-1]: gauche, [1]: droite }) {
  const croisee = gauche.flatMap(([a, b]) => droite.map(([c, d]) => [Math.max(a, c), Math.min(b, d)]).filter(([u, v]) => v > u))
  return (f0, f1) => (f1 <= 0.5 && f0 < 0.5 ? gauche : f0 >= 0.5 && f1 > 0.5 ? droite : croisee)
}

/**
 * Les objets à poser sur la carte pour les coupes d'une réponse, en longitude et latitude : trottoirs (tout de façade à
 * façade), ouvertures des carrefours, chaussée et ses usages (bus, hors circulation), séparations des voies (trait,
 * plein ou non), bordures, façades, le contour de chaque séquence (enveloppe, pour la marquer quand on la choisit),
 * l'axe des séquences mesurées (vu de loin) et celui des séquences qui ne se posent pas à l'échelle (axe). Un objet qui
 * n'appartient qu'à une séquence porte sa ref.
 */
export function rueSurLaCarte(coupes) {
  const features = []
  for (const c of coupes || []) {
    const sequences = (c.sequences || []).filter((q) => q.trace?.[0]?.length >= 2)
    if (!sequences.length) continue
    const R = repereLocal(sequences[0].trace[0][0])
    const poser = (type, pts, props) => features.push({ type: 'Feature', geometry: { type, coordinates: type === 'Polygon' ? [pts.map(R.versDegres)] : pts.map(R.versDegres) }, properties: props })
    for (const { t, spans } of lignesDeLaRue(sequences, R)) {
      for (const s of spans) if (!s.profil) poser('LineString', decalee(t, s.a, s.b, () => 0), { ref: s.q.ref, usage: 'axe' })
      for (const tenue of tenues(spans)) {
        const A = tenue[0].a, B = tenue.at(-1).b, L = largeursDe(tenue), plus = L.plus
        const { polygones, bordures, coupures } = ouverturesDe(c.carrefours, t, A, B, L, R)
        poser('LineString', decalee(t, A, B, () => 0), { usage: 'axe_mesure' })
        poser('Polygon', bande(t, A, B, L.facade(-1), L.facade(1), plus), { usage: 'trottoir' })
        for (const p of polygones) poser('Polygon', p, { usage: 'ouverture' })
        poser('Polygon', bande(t, A, B, L.bordure(-1), L.bordure(1), plus), { usage: 'chaussee' })
        const coupes = marquagesCoupes(coupures.bordure)
        for (const s of tenue) {
          const P = s.profil, ref = s.q.ref, dans = (f) => (x) => L.bordure(-1)(x) + L.C(x) * f
          for (const p of P.parts) {
            if (p.usage !== 'bus' && p.usage !== 'hors_circulation') continue
            for (const [a, b] of sansCoupures([s.a, s.b], coupes(p.f0, p.f1))) poser('Polygon', bande(t, a, b, dans(p.f0), dans(p.f1), plus), { ref, usage: p.usage })
          }
          for (const sep of P.separations) for (const [a, b] of sansCoupures([s.a, s.b], coupes(sep.f, sep.f))) poser('LineString', decalee(t, a, b, dans(sep.f), plus), { ref, usage: 'trait', plein: sep.plein })
          // Le contour de la séquence, à ses propres largeurs (sans les biais qui la raccordent à ses voisines).
          const gauche = -(P.C / 2 + (P.tg ?? 0)), droite = P.C / 2 + (P.td ?? 0)
          poser('LineString', bande(t, s.a, s.b, () => gauche, () => droite), { ref, usage: 'enveloppe' })
        }
        // Bordures et façades, coupées aux carrefours de leur côté ; une façade seulement là où le trottoir est publié.
        for (const b of bordures) poser('LineString', b, { usage: 'bordure' })
        for (const k of [-1, 1]) {
          for (const [a, b] of sansCoupures([A, B], coupures.bordure[k])) poser('LineString', decalee(t, a, b, L.bordure(k), plus), { usage: 'bordure' })
          const publies = []
          for (const s of tenue) if ((k < 0 ? s.profil.tg : s.profil.td) != null) { const d = publies.at(-1); if (d && d[1] === s.a) d[1] = s.b; else publies.push([s.a, s.b]) }
          for (const p of publies) for (const [a, b] of sansCoupures(p, coupures.facade[k])) poser('LineString', decalee(t, a, b, L.facade(k), plus), { usage: 'facade' })
        }
      }
    }
  }
  return { type: 'FeatureCollection', features }
}

/** Le tracé d'une séquence de coupe d'une réponse, par sa ref, ou null. */
export function traceDeSequence(r, ref) {
  for (const c of r?.coupes || []) for (const q of c.sequences || []) if (q.ref === ref && q.trace?.length) return q.trace
  return null
}

/** Les tracés des séquences des coupes d'une réponse, en objets de carte (pour la cadrer sur la rue). */
export const tracesDeLaRue = (r) => (r?.coupes || []).flatMap((c) => c.sequences || []).filter((q) => q.trace?.length)
  .map((q) => ({ type: 'Feature', properties: { ref: q.ref }, geometry: { type: 'MultiLineString', coordinates: q.trace } }))

const usageEst = (u) => ['==', ['get', 'usage'], u]

/**
 * Les calques de la rue (source dg-rue) : de loin un trait ; de près les trottoirs, les ouvertures des carrefours, la
 * chaussée et ses usages, les séparations pointillées et pleines, les bordures et les façades ; l'axe des séquences qui
 * ne se posent pas à l'échelle ; et le contour de la séquence choisie ou survolée (marquerLaRue). marque : la couleur
 * d'un repère choisi sur la carte (son cercle), que prend aussi la séquence choisie.
 */
export function calquesDeLaRue({ sombre = false, marque }) {
  const C = COULEURS_RUE[sombre ? 'sombre' : 'clair'], Z = RUE.zoomDesBandes
  const finement = ['interpolate', ['linear'], ['zoom'], 15, 0.5, 19, 2]
  return [
    { id: 'dg-rue-axe', type: 'line', source: 'dg-rue', filter: usageEst('axe'), paint: { 'line-color': C.axe, 'line-width': 1.5, 'line-dasharray': [2, 2] } },
    { id: 'dg-rue-loin', type: 'line', source: 'dg-rue', maxzoom: Z, filter: usageEst('axe_mesure'), layout: { 'line-join': 'round' }, paint: { 'line-color': C.chaussee, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 2, Z, 4] } },
    { id: 'dg-rue-trottoir', type: 'fill', source: 'dg-rue', minzoom: Z, filter: usageEst('trottoir'), paint: { 'fill-color': C.trottoir } },
    { id: 'dg-rue-ouverture', type: 'fill', source: 'dg-rue', minzoom: Z, filter: usageEst('ouverture'), paint: { 'fill-color': C.chaussee } },
    { id: 'dg-rue-chaussee', type: 'fill', source: 'dg-rue', minzoom: Z, filter: ['in', ['get', 'usage'], ['literal', ['chaussee', 'bus', 'hors_circulation']]],
      layout: { 'fill-sort-key': ['case', usageEst('chaussee'), 0, 1] }, paint: { 'fill-color': ['match', ['get', 'usage'], 'bus', C.bus, 'hors_circulation', C.hors_circulation, C.chaussee] } },
    { id: 'dg-rue-pointilles', type: 'line', source: 'dg-rue', minzoom: 15, filter: ['all', usageEst('trait'), ['!', ['to-boolean', ['get', 'plein']]]], paint: { 'line-color': C.trait, 'line-width': finement, 'line-dasharray': [4, 4] } },
    { id: 'dg-rue-lignes', type: 'line', source: 'dg-rue', minzoom: 15, filter: ['all', usageEst('trait'), ['to-boolean', ['get', 'plein']]], paint: { 'line-color': C.trait, 'line-width': finement } },
    { id: 'dg-rue-bordures', type: 'line', source: 'dg-rue', minzoom: 15, filter: usageEst('bordure'), layout: { 'line-join': 'round' }, paint: { 'line-color': C.bordure, 'line-width': ['interpolate', ['linear'], ['zoom'], 15, 0.4, 19, 1.2] } },
    { id: 'dg-rue-facades', type: 'line', source: 'dg-rue', minzoom: Z, filter: usageEst('facade'), layout: { 'line-join': 'round' }, paint: { 'line-color': C.facade, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 0.6, 18, 2] } },
    { id: 'dg-rue-choisie', type: 'line', source: 'dg-rue', filter: usageEst('rien'), layout: { 'line-join': 'round' }, paint: { 'line-color': marque, 'line-width': 3 } },
  ]
}

/** Marque sur la carte les séquences choisies ou survolées (leurs refs). */
export function marquerLaRue(map, refs) {
  if (map.getLayer('dg-rue-choisie')) map.setFilter('dg-rue-choisie', ['all', usageEst('enveloppe'), ['in', ['get', 'ref'], ['literal', refs]]])
}
