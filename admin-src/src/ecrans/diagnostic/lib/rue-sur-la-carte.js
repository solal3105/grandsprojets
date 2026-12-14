/*
 * Une rue en séquences dessinée sur la carte, à l'échelle du terrain, le long du tracé de chaque séquence (envoyé par
 * le moteur avec sa coupe) : ses trottoirs, sa chaussée et ses usages, la séparation de ses voies, ses bordures et ses
 * façades, chacun à la largeur mesurée par le gestionnaire de voirie. Les séquences qui se suivent forment une seule
 * rue : d'une largeur à l'autre, bordures et façades se raccordent en biais sur quelques mètres, ou dans la bouche
 * d'un carrefour quand la jointure y tombe ; aux carrefours (carrefours.js), la chaussée de chaque rue croisée ouvre le
 * trottoir de son côté, la bordure y tourne en arrondi pour longer la rue croisée, et les marquages de la chaussée
 * (couloir, terre-plein, séparation des voies) s'y interrompent ; quand la rue y change de largeur, ils y changent de
 * place et reprennent droits après. Une rue à plusieurs chaussées (contre-allées, site propre de bus) est le même
 * dessin : ses bordures extérieures de part et d'autre du tracé, là où la coupe le place (axe_m), et, posé sur toute
 * la chaussée, ce qui sépare deux chaussées, avec ses bordures, ouvert seulement là où une rue croisée traverse toute
 * la rue. Une séquence dont la largeur de chaussée n'est pas
 * publiée ne se pose pas à l'échelle : elle n'est que son axe, en pointillé. La géométrie est calculée ici, en mètres
 * (trace-decale.js) ; la carte n'a plus qu'à remplir et tracer. Les teintes sont celles de la coupe et de la vue de haut (TEINTES de coupe.js).
 */
import { bouchesDe, marquagesCoupes, surLeTrace, traversee } from './carrefours.js'
import { gaucheDuTrace } from './coupe.js'
import { bande, decalee, ligneDuTrace, parPaliers, pointDecale, repereLocal, sansCoupures, traceMesure } from './trace-decale.js'

// Les teintes de la rue sur la carte, claires et sombres : les mêmes que TEINTES (coupe.js), en couleurs de carte.
export const COULEURS_RUE = {
  clair: { trottoir: '#e7e5e4', separateur: '#d6d3d1', chaussee: '#52525b', bus: '#78716c', hors_circulation: '#71717a', trait: '#ffffff', bordure: '#a8a29e', facade: '#3f3f46', axe: '#71717a' },
  sombre: { trottoir: '#71717a', separateur: '#78716c', chaussee: '#3f3f46', bus: '#57534e', hors_circulation: '#52525b', trait: '#d4d4d8', bordure: '#a1a1aa', facade: '#e4e4e7', axe: '#a1a1aa' },
}

export const RUE = {
  raccord_m: 8, // longueur du biais qui raccorde deux largeurs (au plus 40 % de la plus courte des deux séquences)
  jointure_m: 2, // deux séquences dont les bouts sont à moins de 2 m se suivent
  zoomDesBandes: 14, // de plus loin, la rue n'est qu'un trait
}

// Ce qui se dessine d'une coupe : la largeur entre ses deux bordures extérieures (C : la chaussée, ou toutes les
// chaussées et ce qui les sépare), la distance du tracé à chacune (g à gauche, d à droite), ce qui s'y pose en parts de
// cette largeur (usages d'une chaussée, séparateurs) et les marquages peints, et les trottoirs (null : non publié, ni
// trottoir ni façade dessinés de ce côté). null sans chaussée publiée.
function profilDe(coupe) {
  if (!coupe) return null
  const manque = coupe.non_mesure || [], bandes = (coupe.bandes || []).filter((b) => Number(b.largeur_m) >= 0)
  const usages = bandes.filter((b) => b.usage !== 'trottoir' && Number(b.largeur_m) > 0), roulee = (b) => b && b.usage !== 'separateur'
  if (!usages.some(roulee) || manque.includes('chaussee') || manque.includes('chaussee_entiere')) return null
  const C = usages.reduce((a, b) => a + Number(b.largeur_m), 0)
  const parts = [], separations = []
  let o = 0
  usages.forEach((b, j) => {
    const w = Number(b.largeur_m), n = roulee(b) ? Math.max(1, Number(b.voies) || 1) : 1
    parts.push({ usage: b.usage, f0: o / C, f1: (o + w) / C })
    for (let v = 1; v < n; v++) separations.push({ f: (o + (w * v) / n) / C, plein: false })
    o += w
    // Une ligne continue entre deux usages, ou deux chaussées qui se touchent ; un séparateur a ses bordures.
    if (roulee(b) && roulee(usages[j + 1])) separations.push({ f: o / C, plein: true })
  })
  const trottoir = (cote) => { const b = bandes.find((x) => x.usage === 'trottoir' && x.cote === cote); return b ? Number(b.largeur_m) : manque.includes(`trottoir_${cote}`) ? null : 0 }
  const g = gaucheDuTrace(coupe, C)
  return { C, g, d: C - g, tg: trottoir('gauche'), td: trottoir('droit'), parts, separations }
}

// La distance du tracé à la bordure extérieure d'un profil, du côté k (-1 à gauche, 1 à droite).
const jusquA = (P, k) => (k < 0 ? P.g : P.d)
const separe = (span) => Boolean(span?.profil?.parts.some((p) => p.usage === 'separateur'))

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

// Les largeurs le long d'une tenue, de chaque côté (k : -1 à gauche, 1 à droite) : bordure et façade en décalages,
// la place d'un marquage (marquage) et les abscisses où les biais commencent et finissent (plus, pour des biais
// droits). D'une séquence à l'autre, un biais de RUE.raccord_m (au plus 40 % de la plus courte des deux) autour de la
// jointure ; quand une rue croisée part de ce côté au droit de la jointure, le biais passe dans sa bouche, là où sa
// chaussée traverse les trottoirs des deux séquences, de la bordure à la façade : ni bordure ni façade ne le montrent.
function largeursDe(tenue, branches) {
  const jointures = tenue.slice(1).map((apres, i) => {
    const avant = tenue[i], j = apres.a, la = 0.4 * (avant.b - avant.a), lb = 0.4 * (apres.b - apres.a)
    return { avant, apres, j, de: j - la, a: j + lb, demi: Math.min(RUE.raccord_m, la, lb) / 2 }
  })
  const biais = {}
  for (const k of [-1, 1]) {
    const tr = k < 0 ? 'tg' : 'td'
    biais[k] = jointures.map(({ avant, apres, j, de, a, demi }) => {
      const dedans = k * Math.min(jusquA(avant.profil, k), jusquA(apres.profil, k)), dehors = k * Math.max(...[avant, apres].map((q) => jusquA(q.profil, k) + (q.profil[tr] ?? 0)))
      for (const b of branches) {
        if (b.cote !== k || j < b.bord(b.aretes[0], 0) - demi || j > b.bord(b.aretes[1], 0) + demi) continue
        const [lo, hi] = traversee(b, dedans, dehors), m = (lo + hi) / 2, l = Math.max(0.005, Math.min(hi - lo, 2 * demi) / 2)
        if (m - l > de && m + l < a) return [m - l, m + l]
      }
      return [j - demi, j + demi]
    })
  }
  // Une largeur du profil (w) de séquence en séquence, en paliers que relient les biais (un par jointure).
  const paliers = (rampes, w) => parPaliers(tenue.flatMap((s, i) => [[i ? rampes[i - 1][1] : s.a, w(s.profil)], [i < rampes.length ? rampes[i][0] : s.b, w(s.profil)]]))
  const cotes = {}
  for (const k of [-1, 1]) {
    const tr = k < 0 ? 'tg' : 'td', c = paliers(biais[k], (P) => jusquA(P, k)), f = paliers(biais[k], (P) => jusquA(P, k) + (P[tr] ?? 0))
    cotes[k] = { bordure: (x) => k * c(x), facade: (x) => k * f(x) }
  }
  // Un marquage à la part f de la chaussée, interrompu en cs (sansCoupures) : il suit la chaussée, sauf là où une
  // interruption tombe sur les biais d'une jointure. Il y change de place, hors de la vue, et reprend droit de part et
  // d'autre, à la place que lui donne chaque séquence. À une bordure (f à 0 ou 1), il est cette bordure.
  const marquage = (f, cs) => {
    if (f <= 0 || f >= 1) return cotes[f <= 0 ? -1 : 1].bordure
    const caches = jointures.map(({ de, a }, i) => {
      const u0 = Math.min(biais[-1][i][0], biais[1][i][0]), u1 = Math.max(biais[-1][i][1], biais[1][i][1])
      const c = cs.find(([v0, v1]) => v0 < u1 && v1 > u0)
      return c && [Math.max(c[0], de), Math.min(c[1], a)]
    })
    const [g, d] = [-1, 1].map((k) => paliers(biais[k].map((r, i) => caches[i] || r), (P) => k * jusquA(P, k)))
    return (x) => g(x) + (d(x) - g(x)) * f
  }
  const plus = [tenue[0].a, tenue.at(-1).b, ...biais[-1].flat(), ...biais[1].flat()]
  return { bordure: (k) => cotes[k].bordure, facade: (k) => cotes[k].facade, marquage, plus }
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
      const branches = (c.carrefours || []).flatMap((k) => surLeTrace(k, t, R)?.branches || [])
      for (const s of spans) if (!s.profil) poser('LineString', decalee(t, s.a, s.b, () => 0), { ref: s.q.ref, usage: 'axe' })
      for (const tenue of tenues(spans)) {
        const A = tenue[0].a, B = tenue.at(-1).b, L = largeursDe(tenue, branches), plus = L.plus
        const { polygones, bordures, coupures } = bouchesDe(branches, t, A, B, L, RUE.jointure_m)
        poser('LineString', decalee(t, A, B, () => 0), { usage: 'axe_mesure' })
        poser('Polygon', bande(t, A, B, L.facade(-1), L.facade(1), plus), { usage: 'trottoir' })
        for (const p of polygones) poser('Polygon', p, { usage: 'ouverture' })
        poser('Polygon', bande(t, A, B, L.bordure(-1), L.bordure(1), plus), { usage: 'chaussee' })
        const coupes = marquagesCoupes(coupures.bordure)
        tenue.forEach((s, i) => {
          const P = s.profil, ref = s.q.ref
          for (const p of P.parts) {
            if (p.usage === 'separateur') {
              // Ce qui sépare deux chaussées, avec ses bordures, ouvert là où une rue croisée traverse toute la rue ;
              // il se ferme à chaque ouverture, et au bout d'une séquence que n'en prolonge aucun autre.
              const cs = coupes(0.5, 0.5), m0 = L.marquage(p.f0, cs), m1 = L.marquage(p.f1, cs)
              for (const [a, b] of sansCoupures([s.a, s.b], cs)) {
                poser('Polygon', bande(t, a, b, m0, m1, plus), { ref, usage: 'separateur' })
                for (const m of [m0, m1]) poser('LineString', decalee(t, a, b, m, plus), { usage: 'bordure' })
                for (const [x, suite] of [[a, a === s.a && separe(tenue[i - 1])], [b, b === s.b && separe(tenue[i + 1])]]) if (!suite) poser('LineString', [pointDecale(t, x, m0(x)), pointDecale(t, x, m1(x))], { usage: 'bordure' })
              }
              continue
            }
            if (p.usage !== 'bus' && p.usage !== 'hors_circulation') continue
            const cs = coupes(p.f0, p.f1)
            for (const [a, b] of sansCoupures([s.a, s.b], cs)) poser('Polygon', bande(t, a, b, L.marquage(p.f0, cs), L.marquage(p.f1, cs), plus), { ref, usage: p.usage })
          }
          for (const sep of P.separations) {
            const cs = coupes(sep.f, sep.f)
            for (const [a, b] of sansCoupures([s.a, s.b], cs)) poser('LineString', decalee(t, a, b, L.marquage(sep.f, cs), plus), { ref, usage: 'trait', plein: sep.plein })
          }
          // Le contour de la séquence, à ses propres largeurs (sans les biais qui la raccordent à ses voisines).
          const gauche = -(P.g + (P.tg ?? 0)), droite = P.d + (P.td ?? 0)
          poser('LineString', bande(t, s.a, s.b, () => gauche, () => droite), { ref, usage: 'enveloppe' })
        })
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
    { id: 'dg-rue-chaussee', type: 'fill', source: 'dg-rue', minzoom: Z, filter: ['in', ['get', 'usage'], ['literal', ['chaussee', 'bus', 'hors_circulation', 'separateur']]],
      layout: { 'fill-sort-key': ['case', usageEst('chaussee'), 0, 1] }, paint: { 'fill-color': ['match', ['get', 'usage'], 'bus', C.bus, 'hors_circulation', C.hors_circulation, 'separateur', C.separateur, C.chaussee] } },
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
