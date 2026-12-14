/**
 * Le profil en long d'une voie, tel que la page le dessine sous une réponse : l'altitude du terrain le long de la voie
 * (distance en abscisse, altitude en ordonnée), ses tronçons de pente homogène sur une bande, les rues croisées. Calculs
 * purs, sans Vue ni carte : le moteur envoie les altitudes lues (points : [abscisse, altitude, longitude, latitude]) et
 * les tronçons mesurés ; rien n'est recalculé ici que des positions à l'écran.
 */
import { nombre } from '@/lib/nombres.js'

/**
 * Les classes de pente du moteur, de la plus douce à la plus raide, et la densité d'encre de chacune sur la bande.
 * Aucune densité n'est à mi-chemin : la valeur écrite dans une case garde son contraste, à l'encre sur les trois
 * premières classes, en clair sur les deux dernières, en thème clair comme en thème sombre.
 */
export const CLASSES = ['moins de 2 %', '2 à 5 %', '5 à 8 %', '8 à 12 %', '12 % et plus']
export const TONS = [0.08, 0.2, 0.36, 0.66, 0.92]

const PAS_RONDS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000]
/** Graduations rondes entre min et max, `n` au plus. */
export function graduations(min, max, n) {
  const pas = PAS_RONDS.find((p) => (max - min) / p <= n) || PAS_RONDS.at(-1)
  const out = []
  for (let v = Math.ceil(min / pas) * pas; v <= max + 1e-9; v += pas) out.push(v)
  return out
}

/** L'état d'un tronçon : au sol, douteux (creux ou bosse du modèle), ou non mesuré (pont, tunnel, sans altitude, trop court). */
export const etatDe = (t) => t.non_mesure || (t.douteux ? 'douteux' : 'sol')
const MOTS = { pont: 'pont', tunnel: 'tunnel', sans_altitude: 'sans altitude', trop_court: 'non mesuré' }
export const motDuNonMesure = (t) => MOTS[t.non_mesure] || 'non mesuré'

const distance = (m, enKm) => (enKm ? `${nombre(m / 1000, 1)} km` : `${nombre(m)} m`)
const pct = (v) => `${nombre(Math.abs(v), 1)} %`
/** Le sens d'une pente dans le sens de la lecture, en un signe que la bande écrit devant sa valeur. */
export const sensDe = (t) => (t.classe === 0 ? 'plat' : t.pente_pct > 0 ? 'monte' : 'descend')
const FLECHES = { monte: '↗', descend: '↘', plat: '' }

/**
 * La géométrie du dessin pour un cadre de `largeur` sur `hauteur` pixels (la bande des pentes et les graduations sont
 * sous le cadre du profil). Rend l'échelle (x, y), le tracé au sol et le tracé douteux, l'aire, les tronçons de la
 * bande, les graduations, les rues croisées dont le nom tient, et l'exagération des hauteurs.
 */
export function geometrieDuProfil(profil, { largeur = 640, hauteur = 190 } = {}) {
  const points = (profil?.points || []).filter((p) => Number.isFinite(p[0]))
  const troncons = profil?.troncons || []
  const total = profil?.longueur_m || points.at(-1)?.[0] || 1
  // Les altitudes qui comptent : celles des tronçons posés sur le sol (sous un pont, le terrain lu n'est pas la voie).
  const dans = (t, p) => p[0] >= t.de_m - 0.5 && p[0] <= t.a_m + 0.5 && p[1] != null
  const auSol = troncons.filter((t) => !t.non_mesure)
  const zs = auSol.flatMap((t) => points.filter((p) => dans(t, p)).map((p) => p[1]))
  let bas = zs.length ? Math.min(...zs) : 0, haut = zs.length ? Math.max(...zs) : 1
  // Une rue presque plate ne remplit pas le dessin : le cadre garde au moins 10 m de hauteur, et 1 % de la longueur
  // de la voie, pour que 5 m de relief sur 3 km ne se lisent pas comme une côte.
  const plancher = Math.max(10, total * 0.01)
  if (haut - bas < plancher) { const milieu = (haut + bas) / 2; bas = milieu - plancher / 2; haut = milieu + plancher / 2 }
  const jeu = (haut - bas) * 0.08
  bas -= jeu; haut += jeu
  const y0 = 26, y1 = hauteur - 4
  const y = (z) => y1 - ((Math.max(bas, Math.min(haut, z)) - bas) / (haut - bas)) * (y1 - y0)
  const altitudes = graduations(bas, haut, 5).map((z) => ({ y: y(z), texte: `${nombre(z)} m` }))
  // La marge de gauche tient la plus longue altitude écrite (11 px, 6 px par signe), 38 px au moins.
  const x0 = Math.max(38, Math.max(0, ...altitudes.map((a) => a.texte.length)) * 6 + 10), x1 = Math.max(x0 + 40, largeur - 10)
  const x = (s) => x0 + (Math.max(0, Math.min(total, s)) / total) * (x1 - x0)
  const n = (v) => Math.round(v * 10) / 10
  const trait = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${n(x(p[0]))} ${n(y(p[1]))}`).join(' ')
  const lignes = { sol: [], douteux: [] }, aires = []
  for (const t of auSol) {
    const pts = points.filter((p) => dans(t, p))
    if (pts.length < 2) continue
    lignes[etatDe(t)].push(trait(pts))
    aires.push(`${trait(pts)} L${n(x(pts.at(-1)[0]))} ${y1} L${n(x(pts[0][0]))} ${y1} Z`)
  }
  const bande = troncons.map((t) => {
    const gauche = x(t.de_m), w = Math.max(x(t.a_m) - gauche, 1), etat = etatDe(t), sens = t.non_mesure ? null : sensDe(t)
    const valeur = t.non_mesure ? motDuNonMesure(t) : `${FLECHES[sens]} ${pct(t.pente_pct)}`.trim()
    // Le texte (11 px) tient à 6 px par signe ; sinon la valeur seule, sinon rien (le survol la dit).
    const court = t.non_mesure ? '' : nombre(Math.abs(t.pente_pct), 1)
    const texte = w >= valeur.length * 6 + 8 ? valeur : court && w >= court.length * 6 + 6 ? court : ''
    return { numero: t.troncon, ref: t.ref, x: gauche, w, etat, sens, classe: t.classe ?? null, ton: etat === 'sol' ? TONS[t.classe] ?? TONS[0] : 0, texte, fonce: etat === 'sol' && (t.classe ?? 0) >= 3 }
  })
  const enKm = total >= 3000
  const distances = graduations(0, total, largeur < 480 ? 4 : 7).map((s) => ({ x: x(s), texte: s === 0 ? '0' : distance(s, enKm) })).filter((g) => g.x <= x1 - 14 || g.x >= x1 - 0.5)
  const exageration = ((y1 - y0) / (haut - bas)) / ((x1 - x0) / total)
  return { cadre: { x0, x1, y0, y1 }, x, y, total, lignes, aires, bande, distances, altitudes, croisements: nomsDesCroisements(profil?.croisements || [], x, { x0, x1, de: profil?.de, vers: profil?.vers }), exageration: exageration >= 1.5 ? Math.round(exageration) : 1 }
}

/**
 * Les rues croisées placées au-dessus du profil : toutes ont leur repère, et un nom n'est écrit que s'il tient sans
 * toucher son voisin. Les deux bouts de la voie (`de`, `vers` : les rues que le moteur nomme à ses extrémités) passent
 * d'abord, puis les autres de gauche à droite.
 */
export function nomsDesCroisements(croisements, x, { x0, x1, de = null, vers = null }) {
  const CAR = 5.8, ECART = 10
  const tous = croisements.map((c) => { const nom = c.nom.length > 24 ? `${c.nom.slice(0, 23)}…` : c.nom; return { ...c, x: x(c.s_m), nom, complet: c.nom, w: nom.length * CAR } })
  const pris = []
  const libre = (g, d) => g >= x0 - 30 && d <= x1 + 8 && pris.every(([a, b]) => d + ECART <= a || g >= b + ECART)
  const poser = (c) => {
    // Le nom se centre sur son repère, ramené dans le cadre quand il déborde.
    const g = Math.max(x0 - 30, Math.min(x1 + 8 - c.w, c.x - c.w / 2))
    if (!libre(g, g + c.w)) return
    pris.push([g, g + c.w]); c.texte = c.nom; c.tx = g + c.w / 2
  }
  const bouts = [tous.find((c) => c.complet === de && c.x - x0 < 30), tous.findLast((c) => c.complet === vers && x1 - c.x < 30)].filter(Boolean)
  bouts.forEach(poser)
  tous.filter((c) => !bouts.includes(c)).forEach(poser)
  return tous
}

/** Le jalon le plus proche d'une abscisse, avec le tronçon qui le porte : ce que dit le survol et que montre la carte. */
export function jalonA(profil, s) {
  const points = profil?.points || []
  if (!points.length) return null
  let lo = 0, hi = points.length - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (points[m][0] <= s) lo = m; else hi = m }
  const p = Math.abs(points[lo][0] - s) <= Math.abs(points[hi][0] - s) ? points[lo] : points[hi]
  const troncon = (profil.troncons || []).find((t) => p[0] >= t.de_m && p[0] <= t.a_m) || null
  // La rue croisée à moins de 15 m du jalon, la plus proche.
  const croisement = (profil.croisements || []).filter((c) => Math.abs(c.s_m - p[0]) <= 15).sort((a, b) => Math.abs(a.s_m - p[0]) - Math.abs(b.s_m - p[0]))[0]?.nom || null
  return { s: p[0], z: p[1], lon: p[2], lat: p[3], troncon, croisement }
}

/** La phrase d'un jalon survolé : sa distance, son altitude, et la pente du tronçon qui le porte, ou ce qui manque. */
export function phraseDuJalon(j) {
  if (!j) return ''
  const ou = `À ${nombre(j.s)} m${j.croisement ? `, au croisement de ${j.croisement}` : ''}`, t = j.troncon
  if (!t) return j.z == null ? `${ou} : pas d'altitude.` : `${ou} : ${nombre(j.z, 1)} m d'altitude.`
  if (t.non_mesure) return `${ou} : ${{ pont: 'sur un pont, le terrain lu est sous la voie', tunnel: 'dans un tunnel, le terrain lu est au-dessus de la voie', sans_altitude: "pas d'altitude dans le modèle de l'IGN", trop_court: 'bout trop court pour une pente' }[t.non_mesure] || 'non mesuré'}.`
  const sens = sensDe(t), pente = sens === 'plat' ? `presque plat (${pct(t.pente_pct)})` : `${sens === 'monte' ? 'montée' : 'descente'} de ${pct(t.pente_pct)}`
  const altitude = j.z == null ? '' : `${nombre(j.z, 1)} m d'altitude, `
  return `${ou} : ${altitude}tronçon ${t.troncon}, ${t.douteux ? `pente douteuse (${pct(t.pente_pct)}), creux ou bosse du modèle de terrain` : `${pente} sur ${nombre(t.longueur_m)} m`}.`
}

/** Les chiffres d'ensemble, écrits : altitudes aux deux bouts, dénivelés, pente moyenne, tronçon le plus raide. */
export function chiffresDuProfil(profil) {
  const c = profil?.chiffres
  if (!c) return []
  const alt = (v) => (v == null ? 'non mesurée' : `${nombre(v)} m`)
  return [
    { libelle: 'Altitude', valeur: `${alt(c.altitude_depart_m)} → ${alt(c.altitude_arrivee_m)}` },
    { libelle: 'Montée cumulée', valeur: `${nombre(c.denivele_positif_m)} m` },
    { libelle: 'Descente cumulée', valeur: `${nombre(c.denivele_negatif_m)} m` },
    { libelle: 'Pente moyenne', valeur: pct(c.pente_moyenne_pct) },
    { libelle: 'Tronçon le plus raide', valeur: `${pct(c.pente_max_pct)} sur ${nombre(c.pente_max_sur_m)} m` },
  ]
}

/** Ce que la légende doit expliquer : les classes présentes, puis ce qui n'est pas mesuré et ce qui est douteux. */
export function legendeDuProfil(profil) {
  const troncons = profil?.troncons || []
  const classes = CLASSES.map((libelle, i) => ({ libelle, ton: TONS[i], present: troncons.some((t) => !t.non_mesure && !t.douteux && t.classe === i) })).filter((c) => c.present)
  return { classes, nonMesure: troncons.some((t) => t.non_mesure), douteux: troncons.some((t) => t.douteux) }
}

/** La hauteur, en pixels, de la bande des pentes sous le cadre du profil, et celle de la ligne des distances sous elle. */
export const BANDE = 22, PIED = 22

/** Dans quel sens le profil se lit : d'une rue nommée vers l'autre, '' quand le moteur ne nomme aucun bout. */
export const sensDuProfil = (profil) => (profil?.de || profil?.vers ? `De ${profil.de || 'son extrémité'} vers ${profil.vers || 'son autre extrémité'}` : '')

/**
 * Ce que le profil dit sous lui : le pas de lecture, la source, ce que le modèle ne mesure pas, ce qu'est une pente
 * douteuse quand il y en a une, et l'exagération des hauteurs du dessin (`geo` : geometrieDuProfil).
 */
export function noteDuProfil(profil, geo) {
  return [
    `Altitudes du terrain lues tous les ${nombre(profil.pas_m || 10)} m le long du tracé. Source : ${profil.source || 'IGN, RGE ALTI'}. Ce modèle décrit le sol, pas la chaussée : un pont, un tunnel ou une trémie n'y sont pas mesurés.`,
    legendeDuProfil(profil).douteux ? 'Une pente douteuse tient à un creux ou à une bosse de quelques dizaines de mètres dans le modèle : elle se vérifie sur place.' : null,
    geo?.exageration > 1 ? `Hauteurs exagérées ${geo.exageration} fois.` : null,
  ].filter(Boolean).join(' ')
}
