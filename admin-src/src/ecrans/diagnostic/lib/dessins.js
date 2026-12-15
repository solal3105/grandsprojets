/**
 * Les dessins d'une réponse, à l'écran et dans les documents qu'on emporte :
 * la coupe d'une rue, la rue entière vue de haut et le profil en long d'une
 * voie, chacun en SVG. Un seul dessin pour les deux : dans un document, il est
 * autonome, clair, à l'encre et aux gris du papier ; à l'écran
 * (reponse/RubanDeLaRue.vue, ProfilEnLong.vue), ses couleurs sont les classes
 * de la page, qui suivent le thème clair ou sombre (`PAGE`). Aucune règle de
 * mise en place n'est écrite ici : la coupe vient de `lectureDeLaCoupe`, la
 * vue de haut de `rubanDeLaRue` (lib/coupe.js) et le profil de
 * `geometrieDuProfil` (lib/profil-en-long.js), avec leurs phrases de légende,
 * de source et de limites. Un document qui prend le SVG (la note PDF) le
 * garde en vecteurs ; les autres (Word, PowerPoint) en reçoivent une image,
 * faite par `enImage` au triple de sa taille au moins. Le classeur en reçoit
 * les chiffres, en tableaux. Tout est pur, sauf `enImage`, qui demande la page.
 */
import { nombre } from '@/lib/nombres.js'
import {
  DESSIN_COUPE as D, TEINTES, cheminDeLaCroisee, cheminDeLaFleche, descriptionDeLaCoupe, friseDeLaRue, lectureDeLaCoupe, legendeDeLaCoupe,
  marquagesDeLaBande, mesureDeLaCoupe, mesureDeLaRue, metres, noteDuRuban, phraseDeLaSource, rubanDeLaRue,
} from './coupe.js'
import { BANDE, CLASSES, PIED, chiffresDuProfil, etatDe, geometrieDuProfil, legendeDuProfil, motDuNonMesure, noteDuProfil, sensDuProfil } from './profil-en-long.js'
import { phraseDuSchema } from './composition.js'

// Les couleurs d'un dessin, par rôle. Sur le papier : l'encre et le gris des documents (lib/pdf.js), l'orange d'un
// trottoir trop étroit, et une police que tout appareil a (un SVG rendu en image ne voit pas les polices de la page).
const PAPIER = { encre: '#1c2430', gris: '#5a6472', alerte: '#b45309', blanc: '#ffffff', fond: '#ffffff', pierre: '#57534e', bordure: '#a8a29e' }
const POLICE = 'Helvetica, Arial, sans-serif'
// Dans la page : la classe de chaque rôle, en remplissage puis en trait (l'opacité reste un attribut du dessin).
const PAGE = {
  encre: ['fill-foreground', 'stroke-foreground'], gris: ['fill-muted-foreground', 'stroke-muted-foreground'], alerte: ['fill-warning', 'stroke-warning'],
  blanc: ['fill-white dark:fill-zinc-300', 'stroke-white dark:stroke-zinc-300'], fond: ['fill-card', 'stroke-card'],
  pierre: ['fill-stone-600 dark:fill-zinc-900', 'stroke-stone-600'], bordure: ['fill-stone-400', 'stroke-stone-400 dark:stroke-zinc-400'],
}
// La largeur d'un dessin de document, en pixels : celle de la colonne d'une réponse à l'écran, où un texte de 11 pixels
// reste lisible une fois le dessin posé sur la largeur d'une page A4 (8,5 points).
export const LARGEUR = 640
const TAILLE = 11

// Un texte dans le SVG : l'espace fine insécable des milliers, que toutes les polices n'ont pas, y devient une espace insécable.
const xml = (t) => String(t ?? '').replace(/ /g, ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const n = (v) => Math.round(v * 100) / 100

/**
 * Les outils d'un dessin, sur le papier ou dans la page (`page`) ; `id` distingue ses motifs de ceux des autres
 * dessins de la page. Une couleur se donne par son rôle (encre, gris, alerte, blanc, fond, pierre, bordure), une bande
 * par `teinte:<usage>` (TEINTES de lib/coupe.js), un motif par `motif:<nom>`.
 */
function crayons({ page = false, id = '' } = {}) {
  const couleur = (cle, v) => {
    if (v == null || v === 'none') return [v]
    const [role, nom] = v.split(':')
    if (role === 'motif') return [`url(#${id}${nom})`]
    if (role === 'teinte') return page ? [null, (TEINTES[nom] || TEINTES.chaussee).trace] : [(TEINTES[nom] || TEINTES.chaussee).papier]
    return page ? [null, PAGE[role][cle === 'fill' ? 0 : 1]] : [PAPIER[role]]
  }
  // Les attributs d'une balise, dans l'ordre donné, sans ceux qui n'ont pas de valeur ; dans la page, les couleurs passent en classes.
  const attributs = (a) => {
    const classes = []
    const paires = Object.entries(a).map(([k, v]) => {
      if (k !== 'fill' && k !== 'stroke') return [k, v]
      const [valeur, classe] = couleur(k, v)
      if (classe) classes.push(classe)
      return [k, valeur]
    })
    if (classes.length) paires.push(['class', classes.join(' ')])
    return paires.filter(([, v]) => v != null && v !== false).map(([k, v]) => ` ${k}="${typeof v === 'number' ? n(v) : xml(v)}"`).join('')
  }
  const balise = (nom, a, contenu = null) => `<${nom}${attributs(a)}${contenu == null ? '/>' : `>${contenu}</${nom}>`}`
  const rect = (x, y, w, h, a = {}) => balise('rect', { x, y, width: Math.max(w, 0), height: Math.max(h, 0), ...a })
  const ligne = (x1, y1, x2, y2, a = {}) => balise('line', { x1, y1, x2, y2, ...a })
  const hachures = (nom, couleur, opacite, pas) => `<pattern id="${id}${nom}" patternUnits="userSpaceOnUse" width="${pas}" height="${pas}" patternTransform="rotate(45)">${ligne(0, 0, 0, pas, { stroke: couleur, 'stroke-opacity': opacite, 'stroke-width': 1.5 })}</pattern>`
  return {
    balise, rect, ligne,
    // Un texte centré en hauteur sur y : sa ligne de base est posée d'un tiers de sa taille plus bas (le centrage par
    // attribut n'est pas compris de toutes les bibliothèques qui lisent un SVG).
    texte: (t, x, y, { taille = TAILLE, ancre = 'middle', couleur = 'gris', gras = false, ...a } = {}) => balise('text', { x, y: y + taille * 0.35, 'font-size': taille, 'text-anchor': ancre, fill: couleur, 'font-weight': gras ? 600 : null, ...a }, xml(t)),
    pointilles: (x, y, w, h, a = {}) => rect(x, y, w, h, { fill: 'none', stroke: 'gris', 'stroke-opacity': 0.55, 'stroke-dasharray': '3 2', ...a }),
    /** Le dessin entier : { svg, largeur, hauteur }, la vue `fenetre` ([x, y]) de son contenu quand il n'en montre qu'une part. */
    dessin(contenu, largeur, hauteur, [x, y] = [0, 0], etiquette = null) {
      const motifs = `<defs>${hachures('hachures', 'gris', 0.4, 5)}${hachures('zebra', 'blanc', 0.7, 6)}</defs>`
      const tete = attributs({ xmlns: 'http://www.w3.org/2000/svg', width: largeur, height: hauteur, viewBox: `${n(x)} ${n(y)} ${n(largeur)} ${n(hauteur)}`, 'font-family': page ? null : POLICE, role: page && etiquette ? 'img' : null, 'aria-label': page ? etiquette : null })
      const fond = page ? '' : rect(x, y, largeur, hauteur, { fill: 'fond' })
      return { svg: `<svg${tete}>${motifs}${fond}${contenu}</svg>`, largeur: n(largeur), hauteur: n(hauteur) }
    },
  }
}

/**
 * La coupe d'une rue, d'après sa lecture (lectureDeLaCoupe) : les façades, chaque bande à sa largeur, les trottoirs et
 * les séparateurs un cran plus haut que la chaussée, les marquages entre les voies, le nom court et la cote des
 * bandes qui les portent, un trottoir trop étroit cerclé, ce qui n'est pas publié dans sa case en pointillé.
 * null quand la coupe n'a rien à dessiner.
 */
export function svgDeLaCoupe(coupe, { largeur = LARGEUR } = {}) {
  const c = lectureDeLaCoupe(coupe)
  if (!c) return null
  const { rect, ligne, texte, pointilles, dessin } = crayons()
  const sol = D.hauteurFacade, cotes = sol + 4, hauteur = cotes + 18
  const fixes = 2 * D.facade + (c.inconnu.gauche ? D.caseTrottoir : 0) + (c.inconnu.droite ? D.caseTrottoir : 0) + (c.avantChaussee >= 0 ? D.caseChaussee : 0)
  const parMetre = (largeur - fixes) / c.total_m
  const facade = (x) => rect(x, 0, D.facade, sol, { fill: 'encre', 'fill-opacity': 0.3 })
  // Une case en pointillé : ce que le gestionnaire ne publie pas, d'une largeur fixe.
  const inconnue = (x, w, h) => pointilles(x + 0.5, sol - h + 0.5, w - 1, h - 1) + texte('?', x + w / 2, sol - h / 2)
  const graduation = (x) => ligne(x, cotes, x, cotes + 16, { stroke: 'encre', 'stroke-opacity': 0.15 })
  const out = [facade(0), facade(largeur - D.facade)]
  let x = D.facade
  if (c.inconnu.gauche) { out.push(inconnue(x, D.caseTrottoir, D.releve)); x += D.caseTrottoir }
  const caseDeChaussee = () => { out.push(inconnue(x, D.caseChaussee, D.chaussee), graduation(x), graduation(x + D.caseChaussee)); x += D.caseChaussee }
  c.bandes.forEach((b, i) => {
    if (i === c.avantChaussee) caseDeChaussee()
    if (!(b.largeur_m > 0)) return
    const w = b.largeur_m * parMetre, h = b.releve ? D.releve : D.chaussee, y = sol - h
    out.push(rect(x, y, w, h, { fill: `teinte:${b.usage}` }))
    if (b.etroit) out.push(rect(x + 1, y + 1, w - 2, h - 2, { fill: 'none', stroke: 'alerte', 'stroke-width': 2 }))
    for (const part of marquagesDeLaBande(b)) out.push(rect(x + part * w - 1, y + 6, 2, h - 12, { fill: 'blanc', 'fill-opacity': 0.85 }))
    if (b.nomme) out.push(texte(b.court, x + w / 2, y - 12))
    out.push(graduation(x), graduation(x + w))
    if (b.cotee) out.push(texte(metres(b.largeur_m), x + w / 2, cotes + 8, b.etroit ? { couleur: 'alerte', gras: true } : {}))
    x += w
  })
  if (c.avantChaussee === c.bandes.length) caseDeChaussee()
  if (c.inconnu.droite) out.push(inconnue(x, D.caseTrottoir, D.releve))
  return dessin(out.join(''), largeur, hauteur)
}

/**
 * La rue entière vue de haut (rubanDeLaRue), sur `rangees` lignes au plus de `largeur` pixels : un document ne défile
 * pas, une rue plus longue que la ligne revient donc à la ligne, et une rue plus longue que toutes ses lignes serre ses
 * longueurs (la note du ruban dit alors de combien ses largeurs sont exagérées). Rend { ruban, images } : la géométrie
 * dessinée et un dessin par ligne, ou null. `choisie` : la séquence dont la coupe suit, encadrée ; `survolee` : celle
 * que la souris montre. À l'écran (`defiler`), la rue tient sur une seule ligne de toute sa longueur, qui défile.
 */
export function svgDuRuban(coupe, { largeur = LARGEUR, rangees = 3, mesurer = mesureDuTexte(), choisie = -1, survolee = -1, defiler = false, ...trace } = {}) {
  const { balise, rect, ligne, texte, pointilles, dessin } = crayons(trace)
  let r = rubanDeLaRue(coupe, largeur, mesurer), lignes = 1
  if (!r) return null
  if (defiler) largeur = r.longueurPx
  else if (r.defile) {
    lignes = Math.min(rangees, Math.ceil(r.longueurPx / largeur))
    r = rubanDeLaRue(coupe, lignes * largeur, mesurer, { exagerationMax: Infinity })
  }
  // Ce qui s'écrit reste en entier sur sa ligne : un texte à cheval sur deux lignes y serait coupé.
  // (`repere` : ce qu'il désigne, qui dit sa ligne).
  const surSaLigne = (x, demi, repere = x) => { const k = Math.min(lignes - 1, Math.max(0, Math.floor(repere / largeur))); return Math.min((k + 1) * largeur - demi - 2, Math.max(k * largeur + demi + 2, x)) }
  const entier = (x, demi) => Math.floor((x - demi) / largeur) === Math.floor((x + demi - 0.01) / largeur)
  const blanc = { stroke: 'blanc', 'stroke-opacity': 0.85 }
  const out = []
  // Trottoirs (hachurés quand ils ne sont pas publiés), puis les rues croisées qui les coupent, puis la chaussée.
  const nonPublie = (q, b) => rect(q.x, b.y, q.w, b.h, { fill: 'motif:hachures' }) + pointilles(q.x + 0.5, b.y + 0.5, q.w - 1, b.h - 1)
  for (const q of r.sequences) for (const b of q.bandes.filter((x) => !x.chaussee)) out.push(rect(q.x, b.y, q.w + 0.5, b.h, { fill: `teinte:${b.usage}` }), b.usage === 'inconnu' ? nonPublie(q, b) : '')
  for (const c of r.croisees) for (const p of c.cotes) out.push(balise('path', { d: cheminDeLaCroisee(p), fill: 'teinte:chaussee' }))
  for (const q of r.sequences) for (const b of q.bandes.filter((x) => x.chaussee)) {
    for (const [de, a] of b.morceaux) {
      out.push(rect(de, b.y, a - de, b.h, { fill: `teinte:${b.usage}` }))
      // Ce qui sépare deux chaussées a sa bordure de chaque côté ; une chaussée hors circulation ses zébras peints.
      if (b.usage === 'separateur') for (const y of [b.y, b.y + b.h]) out.push(ligne(de, y, a, y, { stroke: 'bordure' }))
      if (b.usage === 'hors_circulation') out.push(rect(de, b.y, a - de, b.h, { fill: 'motif:zebra' }))
    }
    if (b.usage === 'inconnu') out.push(nonPublie(q, b))
  }
  // Marquages peints, interrompus aux carrefours : voies, ligne du couloir de bus, flèches de sens, mot BUS.
  for (const q of r.sequences) {
    for (const t of q.traits) for (const [de, a] of t.morceaux) out.push(ligne(de, t.y, a, t.y, { ...blanc, 'stroke-width': t.plein ? 1.5 : 1, 'stroke-dasharray': t.plein ? null : '6 5' }))
    for (const f of q.fleches.filter((f) => entier(f.x, f.long / 2))) out.push(balise('path', { d: cheminDeLaFleche(f), ...blanc, fill: 'blanc', 'fill-opacity': 0.85, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }))
    for (const m of q.mots.filter((m) => entier(m.x, 2 * m.taille))) out.push(texte('BUS', m.x, m.y, { taille: n(m.taille), couleur: 'blanc', gras: true, 'letter-spacing': 0.5 }))
    for (const a of q.avis) out.push(texte(a.texte, surSaLigne(a.x, mesurer(a.texte) / 2), a.y))
  }
  // Façades, bornes des séquences, cotes.
  r.sequences.forEach((q, i) => {
    for (const f of q.facades) out.push(ligne(f.de, f.y, f.a, f.y, { stroke: 'encre', 'stroke-opacity': 0.4, 'stroke-width': 1.5 }))
    if (i) out.push(ligne(q.x, q.haut, q.x, q.bas, { stroke: 'fond', 'stroke-opacity': 0.7 }))
    for (const t of q.cotes) {
      const demi = t.texte.length * 2.9 + 3, x = surSaLigne(t.x, demi)
      if (t.sur === 'chaussee') out.push(rect(x - demi, t.y - 6.5, 2 * demi, 13, { rx: 3, fill: 'teinte:chaussee' }))
      out.push(texte(t.texte, x, t.y, { taille: 10, couleur: t.sur === 'chaussee' ? 'blanc' : 'pierre' }))
    }
  })
  // Noms : début, fin et rues croisées, reliés à leur rue.
  for (const nom of r.noms) {
    if (nom.trait) out.push(ligne(nom.x, nom.trait[0], nom.x, nom.trait[1], { stroke: 'gris', 'stroke-opacity': 0.4 }))
    const repere = nom.ancre === 'debut' ? 0 : nom.ancre === 'fin' ? r.longueurPx - 1 : nom.x
    out.push(balise('text', { x: surSaLigne(nom.gauche + nom.largeur / 2, nom.largeur / 2, repere) - nom.largeur / 2, y: nom.y, 'font-size': TAILLE, fill: 'gris' }, xml(nom.nom)))
  }
  // La séquence survolée, celle dont la coupe suit, et le numéro de chaque séquence.
  const s = r.sequences[survolee]
  if (s && survolee !== choisie) out.push(rect(s.x, s.haut - 3, s.w, s.bas - s.haut + 6, { rx: 3, fill: 'encre', 'fill-opacity': 0.08, stroke: 'encre', 'stroke-opacity': 0.3 }))
  const q = r.sequences[choisie]
  if (q && r.sequences.length > 1) out.push(rect(q.x - 1, q.haut - 4, q.w + 2, q.bas - q.haut + 8, { rx: 4, fill: 'none', stroke: 'encre', 'stroke-width': 2 }))
  r.sequences.forEach((s, i) => { if (i === choisie || s.w >= 18) out.push(texte(s.numero, surSaLigne(s.x + s.w / 2, 8), r.numeros - TAILLE * 0.35, i === choisie ? { couleur: 'encre', gras: true } : {})) })
  const contenu = out.join('')
  return { ruban: r, images: Array.from({ length: lignes }, (_, k) => dessin(contenu, largeur, r.hauteur, [k * largeur, 0])) }
}

const descriptionDuProfil = (p) => `Profil en long de ${p.titre} : altitude du terrain le long du tracé, sur ${nombre(p.longueur_m)} m`

// La pente d'un tronçon se lit avec sa flèche, dessinée : la police d'un document n'a pas toujours ce signe.
function valeurDePente({ balise, texte }, t, x, y, couleur, gras) {
  const fleche = /^[↗↘]/.test(t.texte), valeur = t.texte.replace(/^[↗↘]\s*/, '')
  if (!fleche) return texte(valeur, x, y, { couleur, gras })
  const w = 10 + valeur.length * 5.6, g = x - w / 2, s = t.sens === 'monte' ? -1 : 1
  return balise('path', { d: `M ${n(g)} ${n(y - s * 3)} L ${n(g + 6)} ${n(y + s * 3)} M ${n(g + 2)} ${n(y + s * 3)} L ${n(g + 6)} ${n(y + s * 3)} L ${n(g + 6)} ${n(y - s)}`, fill: 'none', stroke: couleur, 'stroke-width': 1.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
    + texte(valeur, g + 10, y, { ancre: 'start', couleur, gras })
}

/**
 * Le profil en long d'une voie (geometrieDuProfil) : les altitudes, le terrain et son aire, un pont ou un tunnel
 * hachuré et sans tracé, une pente douteuse en pointillé, les rues croisées, la bande des pentes, les distances, et la
 * légende des pentes sous le dessin. Rend { geo, image }.
 */
export function svgDuProfil(profil, { largeur = LARGEUR, hauteur = 200, ...trace } = {}) {
  const outils = crayons(trace), { balise, rect, ligne, texte, pointilles, dessin } = outils
  const geo = geometrieDuProfil(profil, { largeur, hauteur }), { x0, x1, y0, y1: bas } = geo.cadre
  // Le nom entier d'une rue croisée, au survol de la page.
  const entier = (c) => (trace.page ? `<title>${xml(c.complet)}</title>` : '')
  const out = []
  for (const a of geo.altitudes) out.push(ligne(x0, a.y, x1, a.y, { stroke: 'encre', 'stroke-opacity': 0.08 }), texte(a.texte, x0 - 6, a.y, { ancre: 'end' }))
  for (const c of geo.croisements) {
    out.push(c.texte ? ligne(c.x, y0 - 10, c.x, bas, { stroke: 'encre', 'stroke-opacity': 0.15, 'stroke-dasharray': '2 3' }) : ligne(c.x, y0 - 4, c.x, y0, { stroke: 'gris', 'stroke-opacity': 0.35 }))
    if (c.texte) out.push(balise('text', { x: c.tx, y: y0 - 16, 'font-size': TAILLE, 'text-anchor': 'middle', fill: 'gris' }, entier(c) + xml(c.texte)))
  }
  for (const d of geo.aires) out.push(balise('path', { d, fill: 'encre', 'fill-opacity': 0.06 }))
  for (const d of geo.lignes.sol) out.push(balise('path', { d, fill: 'none', stroke: 'encre', 'stroke-width': 1.75, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }))
  for (const d of geo.lignes.douteux) out.push(balise('path', { d, fill: 'none', stroke: 'gris', 'stroke-width': 1.5, 'stroke-dasharray': '2 3', 'stroke-linecap': 'round' }))
  for (const t of geo.bande) if (!['sol', 'douteux'].includes(t.etat)) out.push(rect(t.x, y0, t.w, bas - y0, { fill: 'motif:hachures' }))
  out.push(ligne(x0, bas, x1, bas, { stroke: 'encre', 'stroke-opacity': 0.25 }))
  // La bande des pentes : un tronçon par case, l'encre plus dense quand la pente est plus forte.
  for (const t of geo.bande) {
    out.push(`<g data-troncon="${t.numero}" data-etat="${t.etat}">`)
    if (t.etat === 'sol') out.push(rect(t.x + 0.5, bas + 5, Math.max(t.w - 1, 0.5), BANDE, { rx: 3, fill: 'encre', 'fill-opacity': t.ton }))
    else out.push(t.etat === 'douteux' ? '' : rect(t.x + 0.5, bas + 5, Math.max(t.w - 1, 0.5), BANDE, { rx: 3, fill: 'motif:hachures' }), pointilles(t.x + 1, bas + 5.5, Math.max(t.w - 2, 0.5), BANDE - 1, { rx: 3, 'stroke-dasharray': '2 3' }))
    if (t.texte) out.push(valeurDePente(outils, t, t.x + t.w / 2, bas + 5 + BANDE / 2 + 0.5, t.fonce ? 'fond' : t.etat === 'sol' ? 'encre' : 'gris', t.fonce))
    out.push('</g>')
  }
  for (const d of geo.distances) out.push(balise('text', { x: d.x, y: bas + BANDE + 18, 'font-size': TAILLE, 'text-anchor': d.x <= x0 + 1 ? 'start' : 'middle', fill: 'gris' }, xml(d.texte)))
  // La légende des pentes, à la suite sur une ligne, à la ligne quand elle ne tient plus.
  const legende = legendeDuProfil(profil), haut = hauteur + BANDE + PIED + 8
  const entrees = [{ texte: 'Pente du tronçon' }, ...legende.classes.map((c) => ({ texte: c.libelle, ton: c.ton })), ...(legende.douteux ? [{ texte: 'douteuse', douteux: true }] : []), ...(legende.nonMesure ? [{ texte: 'non mesurée', hachure: true }] : [])]
  let x = 0, y = haut
  out.push('<g data-legende="">')
  for (const e of entrees) {
    const pastille = e.texte === 'Pente du tronçon' ? 0 : 22, w = pastille + e.texte.length * 5.8 + 14
    if (x && x + w > largeur) { x = 0; y += 18 }
    if (e.ton != null) out.push(rect(x, y, 16, 10, { rx: 2, fill: 'encre', 'fill-opacity': e.ton }))
    if (e.hachure) out.push(rect(x, y, 16, 10, { rx: 2, fill: 'motif:hachures' }))
    if (e.douteux || e.hachure) out.push(pointilles(x + 0.5, y + 0.5, 15, 9, { rx: 2, 'stroke-dasharray': '2 2' }))
    out.push(texte(e.texte, x + pastille, y + 5, { ancre: 'start' }))
    x += w
  }
  out.push('</g>')
  return { geo, image: dessin(out.join(''), largeur, y + 14, [0, 0], descriptionDuProfil(profil)) }
}

// La largeur d'un nom, pour ne poser que ceux qui tiennent : mesurée dans la page, avec un peu de marge pour la police
// du document ; six pixels par signe hors de la page (essais).
function mesureDuTexte() {
  if (typeof document === 'undefined') return (t) => String(t).length * 6
  const pinceau = document.createElement('canvas').getContext('2d')
  pinceau.font = `${TAILLE}px ${POLICE}`
  return (t) => pinceau.measureText(t).width * 1.08
}

const minuscule = (t) => `${t.charAt(0).toLowerCase()}${t.slice(1)}`
const lignesDe = (...textes) => textes.flat().filter((l) => l && (l.texte ?? l)).map((l) => (typeof l === 'string' ? { texte: l } : l))

/**
 * Les figures d'une coupe de rue : pour un tronçon, sa coupe ; pour une rue en séquences, la rue vue de haut puis la
 * coupe de la séquence que le moteur a choisie, comme à l'écran. Chaque figure : { genre, titre, mesure, intro,
 * chiffres, images: [{ svg, largeur, hauteur }], description, lignes: [{ texte, alerte }] } ; ses lignes sont sa
 * légende, ses notes et d'où viennent ses mesures.
 */
export function figuresDeLaCoupe(coupe, options = {}) {
  const source = phraseDeLaSource(coupe)
  const enCoupe = (c, titre) => {
    const lue = lectureDeLaCoupe(c), image = svgDeLaCoupe(c, options)
    return image ? [{ genre: 'coupe', titre, mesure: mesureDeLaCoupe(lue), images: [image], description: descriptionDeLaCoupe(lue), lignes: lignesDe(legendeDeLaCoupe(lue).map((l) => ({ texte: l.texte, alerte: l.etroit })), lue.notes, source) }] : []
  }
  const frise = friseDeLaRue(coupe)
  if (!frise.length) return enCoupe(coupe, `Coupe : ${coupe.titre || 'Rue'}`)
  const choisie = Math.min(frise.length - 1, Math.max(0, coupe.choisie ?? 0)), seq = frise[choisie]
  const ruban = svgDuRuban(coupe, { ...options, choisie })
  const coupes = seq.coupe ? enCoupe({ ...seq.coupe, titre: `Séquence ${seq.numero}` }, `Coupe : ${coupe.titre}, ${minuscule(seq.intitule)}`) : []
  const sansLargeur = coupes.length ? null : [`Le gestionnaire ne publie pas de largeur sur la ${minuscule(seq.intitule)}.`, phraseDuSchema(seq.schema)].filter(Boolean).join(' ')
  return [
    ...(ruban ? [{ genre: 'rue', titre: `Vue de haut : ${coupe.titre}`, mesure: mesureDeLaRue(coupe), images: ruban.images, description: `${coupe.titre} vue de haut, ${mesureDeLaRue(coupe)}.`, lignes: lignesDe(noteDuRuban(ruban.ruban), sansLargeur, coupes.length ? null : source) }] : []),
    ...coupes,
  ]
}

/** La figure d'un profil en long : ses chiffres d'ensemble, son dessin, sa source et ses limites. */
export function figureDuProfil(profil, options = {}) {
  const { geo, image } = svgDuProfil(profil, options)
  return {
    genre: 'profil', titre: `Profil en long : ${profil.titre}`, mesure: `${nombre(profil.longueur_m)} m`, intro: sensDuProfil(profil), chiffres: chiffresDuProfil(profil), images: [image],
    description: `${descriptionDuProfil(profil)}.`, lignes: lignesDe(noteDuProfil(profil, geo)),
  }
}

/**
 * Les figures des dessins d'un document (dessinsDuDocument de lib/document.js), rangées par partie : une Map de la
 * partie vers ses figures, sans les dessins qui n'ont rien à montrer.
 */
export function figuresDuDocument(dessins, options = {}) {
  const figures = new Map()
  for (const { section, coupes, profils } of dessins || []) {
    const siennes = [...coupes.flatMap((c) => figuresDeLaCoupe(c, options)), ...profils.filter((p) => p.points?.length).map((p) => figureDuProfil(p, options))]
    if (siennes.length) figures.set(section, [...(figures.get(section) || []), ...siennes])
  }
  return figures
}

/**
 * Un dessin en image PNG, pour un document qui ne prend pas le SVG : rendu par le navigateur à `echelle` fois sa taille
 * (trois au moins, pour rester net une fois imprimé sur la largeur d'une page). Rend { image, largeur, hauteur }.
 */
export function enImage({ svg, largeur, hauteur }, echelle = 3) {
  return new Promise((resolu, rejete) => {
    const img = new Image()
    img.onload = () => {
      const canevas = Object.assign(document.createElement('canvas'), { width: Math.round(largeur * echelle), height: Math.round(hauteur * echelle) })
      const c = canevas.getContext('2d')
      c.fillStyle = PAPIER.blanc
      c.fillRect(0, 0, canevas.width, canevas.height)
      c.drawImage(img, 0, 0, canevas.width, canevas.height)
      resolu({ image: canevas.toDataURL('image/png'), largeur, hauteur })
    }
    // La note PDF garde le dessin en vecteurs : elle reste possible quand le navigateur refuse d'en faire une image.
    img.onerror = () => rejete(new Error('Un dessin de la réponse n\'a pas pu être mis en image. La note PDF le dessine sans image : prenez le document dans ce format.'))
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

/** Les figures d'un document, leurs dessins mis en images (Word, PowerPoint) : la même Map, chaque image avec son PNG. */
export async function figuresEnImages(figures, echelle = 3) {
  const out = new Map()
  for (const [section, siennes] of figures) {
    const faites = []
    // Une photo est déjà une image : seuls les dessins en vecteurs passent par le navigateur.
    for (const f of siennes) faites.push({ ...f, images: await Promise.all(f.images.map((i) => (i.svg ? enImage(i, echelle) : i))) })
    out.set(section, faites)
  }
  return out
}

// Un nombre de mètres à deux décimales au plus, écrit en nombre dans un classeur.
const m = (v) => (v == null || !Number.isFinite(Number(v)) ? '' : Math.round(Number(v) * 100) / 100)

/**
 * Les chiffres d'une coupe de rue en tableau, pour un classeur : une ligne par séquence, avec sa longueur, ses largeurs
 * mesurées et ce que le gestionnaire ne publie pas ; un tronçon seul n'a qu'une ligne, sans les colonnes de séquence.
 * { feuille (le nom de sa feuille), titre, entetes, lignes, notes }.
 */
export function tableauDeLaRue(coupe) {
  const enSequences = Boolean(coupe.sequences?.length), titre = coupe.titre || 'Rue'
  // Une séquence sans mesure dit sa composition d'après OpenStreetMap, sans largeur, quand le moteur l'envoie.
  const largeurs = (c, schema = null) => {
    if (!c) return ['', '', '', '', '', phraseDuSchema(schema) || 'Le gestionnaire ne publie pas de largeur sur cette séquence.', schema ? 'Le gestionnaire ne publie pas de largeur sur cette séquence.' : '']
    const somme = (garder) => m(c.bandes.filter(garder).reduce((a, b) => a + b.largeur_m, 0))
    const trottoir = (cote) => { const b = c.bandes.find((x) => x.intitule === `Trottoir de ${cote}`); return b ? m(b.largeur_m) : '' }
    return [trottoir('gauche'), somme((b) => !b.trottoir && b.usage !== 'separateur'), somme((b) => b.usage === 'separateur'), trottoir('droite'), m(c.total_m), c.bandes.filter((b) => !b.aucun).map((b) => `${b.intitule} : ${metres(b.largeur_m)}`).join(' ; '), c.notes.join(' ')]
  }
  const LARGEURS = ['Trottoir de gauche (m)', 'Chaussées (m)', 'Séparateurs (m)', 'Trottoir de droite (m)', 'Largeur mesurée (m)', 'Bandes de gauche à droite', 'Ce que la coupe précise']
  return enSequences
    ? { feuille: `Séquences ${titre}`, titre, entetes: ['Séquence', 'De', 'À', 'Longueur (m)', ...LARGEURS], lignes: coupe.sequences.map((q) => [q.numero ?? '', q.du || '', q.au || '', m(q.longueur_m), ...largeurs(q.coupe ? lectureDeLaCoupe(q.coupe) : null, q.schema)]), notes: [`${titre} : ${mesureDeLaRue(coupe)}.`, phraseDeLaSource(coupe)].filter(Boolean) }
    : { feuille: `Coupe ${titre}`, titre, entetes: LARGEURS, lignes: [largeurs(lectureDeLaCoupe(coupe))], notes: [phraseDeLaSource(coupe)].filter(Boolean) }
}

/**
 * Les chiffres d'un profil en long en tableau, pour un classeur : une ligne par tronçon de pente homogène, avec ses
 * distances, ses altitudes, son dénivelé, sa pente et ce qu'il faut en savoir. { feuille, titre, chiffres, entetes, lignes, notes }.
 */
export function tableauDuProfil(profil) {
  const ETATS = { sol: 'Mesurée', douteux: 'Douteuse : creux ou bosse du modèle de terrain' }
  return {
    feuille: `Profil ${profil.titre || 'Voie'}`, titre: profil.titre || 'Voie', chiffres: chiffresDuProfil(profil),
    entetes: ['Tronçon', 'Du (m)', 'Au (m)', 'Longueur (m)', 'Altitude au début (m)', 'Altitude à la fin (m)', 'Dénivelé (m)', 'Pente (%)', 'Classe de pente', 'Mesure'],
    lignes: (profil.troncons || []).map((t) => [t.troncon, m(t.de_m), m(t.a_m), m(t.longueur_m), m(t.altitude_debut_m), m(t.altitude_fin_m), m(t.denivele_m), t.non_mesure ? '' : m(t.pente_pct), t.non_mesure ? '' : CLASSES[t.classe] || '', ETATS[etatDe(t)] || `Non mesurée : ${motDuNonMesure(t)}`]),
    notes: [sensDuProfil(profil), noteDuProfil(profil, null)].filter(Boolean),
  }
}
