/*
 * Les carrefours d'une rue en séquences (carrefours du moteur : chaque rue croisée et ses branches, à la largeur de leur
 * chaussée, mesurée ou celle de l'IGN), rapportés au tracé de la rue, en mètres (trace-decale.js). La vue de haut
 * (coupe.js) pose chaque branche à l'échelle de ses longueurs ; la carte (rue-sur-la-carte.js) y ouvre le trottoir :
 * la bouche de la branche, de notre chaussée jusqu'à la plus éloignée des façades, aux coins arrondis. Dans les deux,
 * les marquages de la chaussée s'interrompent là où une rue croisée la traverse. Sans carte ni navigateur : essayé en
 * pur JS.
 */
import { pointDecale, projeter } from './trace-decale.js'

export const CARREFOUR = {
  pres_m: 15, // un carrefour à plus de 15 m de l'axe n'est pas sur la rue
  oblique: 0.35, // une branche presque parallèle à la rue la longe : elle n'ouvre rien
  rayon_m: 3, // l'arrondi d'une bordure au coin d'un carrefour
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1]

/**
 * Le carrefour k rapporté au tracé t (repère R) : son point projeté sur le tracé (pr : abscisse x, distance d,
 * direction et normale à droite) et ses branches qui partent en travers. Chacune a son côté (cote : -1 à gauche, 1 à
 * droite), la largeur de sa chaussée (w), sa direction (u) et le cosinus de son angle avec la normale (un), et ses deux
 * bords dans l'ordre du tracé (aretes) : bord(sg, o) est l'abscisse où le bord sg croise le décalage o de notre rue.
 * null au-delà de pres_m.
 */
export function surLeTrace(k, t, R) {
  const J = R.versMetres(k.point), pr = projeter(t, J)
  if (pr.d > CARREFOUR.pres_m) return null
  const e = [J[0] - pr.point[0], J[1] - pr.point[1]], en = dot(e, pr.n), et = dot(e, pr.dir)
  const branches = []
  for (const br of k.branches || []) {
    const w = Number(br.chaussee_m)
    if (!(w > 0)) continue
    const V = R.versMetres(br.vers), l = Math.hypot(V[0] - J[0], V[1] - J[1]) || 1, u = [(V[0] - J[0]) / l, (V[1] - J[1]) / l]
    const un = dot(u, pr.n), ut = dot(u, pr.dir)
    if (Math.abs(un) < CARREFOUR.oblique) continue
    const vn = ((-u[1] * pr.n[0] + u[0] * pr.n[1]) * w) / 2, vt = ((-u[1] * pr.dir[0] + u[0] * pr.dir[1]) * w) / 2
    const bord = (sg, o) => pr.x + et + ((o - en - sg * vn) / un) * ut + sg * vt
    branches.push({ x: pr.x, cote: Math.sign(un), w, u, un, bord, aretes: bord(-1, 0) < bord(1, 0) ? [-1, 1] : [1, -1] })
  }
  return { pr, branches }
}

/** Ce que la branche b traverse de notre rue entre les décalages o1 et o2 : l'intervalle d'abscisses où sa chaussée couvre toute cette bande (vide si le début passe la fin). */
export function traversee(b, o1, o2) {
  const [g, d] = b.aretes
  return [Math.max(b.bord(g, o1), b.bord(g, o2)), Math.min(b.bord(d, o1), b.bord(d, o2))]
}

/**
 * Où s'interrompent les marquages de la chaussée (couloir, terre-plein, séparation des voies) qui occupent la part f0 à
 * f1 de sa largeur (0 à gauche, 1 à droite), d'après les intervalles que les rues croisées coupent de chaque côté
 * (coupures[-1] à gauche, coupures[1] à droite). Comme sur le terrain, ceux d'une moitié s'arrêtent aux carrefours de son
 * côté, ceux qui touchent l'axe seulement là où la rue est croisée des deux côtés : l'axe continue au droit d'une rue
 * qui y finit.
 */
export function marquagesCoupes({ [-1]: gauche, [1]: droite }) {
  const croisee = gauche.flatMap(([a, b]) => droite.map(([c, d]) => [Math.max(a, c), Math.min(b, d)]).filter(([u, v]) => v > u))
  return (f0, f1) => (f1 <= 0.5 && f0 < 0.5 ? gauche : f0 >= 0.5 && f1 > 0.5 ? droite : croisee)
}

// Une courbe de Bézier du second degré de a à b, tirée vers k : l'arrondi d'une bordure au coin d'un carrefour.
function arrondi(a, k, b, n = 6) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n, p = (1 - s) * (1 - s), q = 2 * s * (1 - s), r = s * s
    return [p * a[0] + q * k[0] + r * b[0], p * a[1] + q * k[1] + r * b[1]]
  })
}

/**
 * Les bouches des branches (surLeTrace) sur une suite de séquences mesurées, de A à B sur le tracé t (largeurs L :
 * bordure(k) et façade(k), en décalages ; une branche à moins de marge des bouts compte encore). Chaque branche ouvre
 * le trottoir de son côté sur la largeur de sa chaussée, de notre chaussée jusqu'à la plus éloignée des deux façades
 * qu'elle croise : la rue croisée continue au-delà de la plus proche (polygones, en mètres). À chaque coin, aux largeurs
 * de son côté, la bordure tourne en arrondi pour longer la rue croisée jusqu'à la façade (bordures). Ce que la bouche
 * coupe des bordures et des façades de son côté est rendu en abscisses (coupures). Une branche qui déborde du bout de
 * la suite (une rue qui finit sur une autre, en T) n'a de coin que du côté de la rue : de l'autre, la bouche s'arrête
 * au bout.
 */
export function bouchesDe(branches, t, A, B, L, marge) {
  const polygones = [], bordures = [], coupures = { bordure: { [-1]: [], [1]: [] }, facade: { [-1]: [], [1]: [] } }
  const dans = (x) => Math.min(B, Math.max(A, x))
  for (const br of branches) {
    if (br.x < A - marge || br.x > B + marge) continue
    const cote = br.cote, bord = L.bordure(cote), facade = L.facade(cote), x = dans(br.x)
    // Chaque coin, où son bord de la chaussée croisée atteint notre bordure (k) et notre façade (f), aux largeurs lues
    // de son côté : une seconde lecture, à l'abscisse trouvée, quand la rue change de largeur au carrefour.
    const coins = br.aretes.map((sg) => {
      const lire = (o) => br.bord(sg, o(dans(br.bord(sg, o(x)))))
      const k = lire(bord), f = lire(facade)
      return { sg, k, f, large: Math.abs(facade(dans(k)) - bord(dans(k))) }
    })
    if (coins[1].k < A || coins[0].k > B) continue
    if (Math.max(coins[0].large, coins[1].large) < 0.3) { coupures.bordure[cote].push([coins[0].k, coins[1].k]); continue }
    const loin = cote * Math.max(...coins.map((c) => cote * facade(dans(c.f))))
    const chemins = coins.map((c, i) => {
      if (c.k < A || c.k > B) { const xb = dans(c.k); return { xa: xb, xf: xb, chemin: [pointDecale(t, xb, bord(xb)), pointDecale(t, xb, loin)] } }
      // L'arrondi : 3 m au plus, moins que le trottoir de ce coin.
      const r = Math.min(CARREFOUR.rayon_m, (0.6 * c.large) / Math.abs(br.un))
      const xa = dans(c.k + (i ? r : -r)), K = pointDecale(t, c.k, bord(c.k)), xf = dans(c.f), F = pointDecale(t, xf, facade(xf))
      const courbe = arrondi(pointDecale(t, xa, bord(xa)), K, [K[0] + br.u[0] * r, K[1] + br.u[1] * r])
      bordures.push([...courbe, F])
      return { xa, xf, chemin: [...courbe, F, pointDecale(t, br.bord(c.sg, loin), loin)] }
    })
    const interieur = (xb) => pointDecale(t, xb, 0.8 * bord(xb)), [g, d] = chemins
    polygones.push([interieur(g.xa), ...g.chemin, ...[...d.chemin].reverse(), interieur(d.xa), interieur(g.xa)])
    coupures.bordure[cote].push([g.xa, d.xa])
    coupures.facade[cote].push([Math.min(g.xf, d.xf), Math.max(g.xf, d.xf)])
  }
  return { polygones, bordures, coupures }
}
