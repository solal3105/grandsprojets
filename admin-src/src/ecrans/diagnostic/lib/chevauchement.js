/**
 * Des pastilles qui se recouvrent, mesuré sur la carte telle qu'elle les montre et non sur leur nombre : quarante
 * accidents serrés dans une rue se couvrent déjà, six cents écoles étalées sur une métropole se lisent encore une à une.
 *
 * Ce n'est qu'un constat : la page ne change jamais la forme qu'a choisie l'assistant. Elle lui dit, avec la carte
 * qu'on regarde (carte-affichee.js), combien de pastilles de chaque couche en touchent une autre à l'écran, et c'est lui
 * qui choisit de garder des pastilles, de passer en chaleur ou de resserrer ce qu'il montre. Deux pastilles se touchent
 * quand leurs centres sont plus proches que deux rayons, le rayon étant celui que dessin.js leur donne à ce zoom.
 */

// Le rayon d'une pastille au premier plan selon le zoom, partagé avec dessin.js : [zoom, rayon en pixels] aux deux bouts
// d'une interpolation linéaire, plus grand quand la couche a peu d'objets.
export const ZOOMS_DU_RAYON = [12, 17]
export const RAYONS = { peu: [6, 10], nombreux: [4, 7] }
// En dessous, une couche a « peu » d'objets et ses pastilles sont dessinées plus grandes (dessin.js).
export const PEU_D_OBJETS = 60

/** Le rayon en pixels d'une pastille du premier plan à ce zoom, comme dessin.js le dessine. */
export function rayonAuZoom(zoom, n) {
  const [r0, r1] = n < PEU_D_OBJETS ? RAYONS.peu : RAYONS.nombreux
  const [z0, z1] = ZOOMS_DU_RAYON
  const t = Math.min(1, Math.max(0, (zoom - z0) / (z1 - z0)))
  return r0 + t * (r1 - r0)
}

/** Combien de ces pastilles (positions en pixels, même diamètre) en touchent une autre. */
export function pastillesQuiSeTouchent(pixels, diametre) {
  const d = diametre, d2 = d * d
  // Une grille de cases de la taille d'une pastille entière : un voisin qui la touche est dans la même case ou une voisine.
  const grille = new Map(), cle = (i, j) => `${i}:${j}`
  pixels.forEach(([x, y], n) => { const k = cle(Math.floor(x / d), Math.floor(y / d)); (grille.get(k) || grille.set(k, []).get(k)).push(n) })
  let touchent = 0
  pixels.forEach(([x, y], n) => {
    const i = Math.floor(x / d), j = Math.floor(y / d)
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      for (const o of grille.get(cle(i + a, j + b)) || []) {
        if (o === n) continue
        const dx = pixels[o][0] - x, dy = pixels[o][1] - y
        if (dx * dx + dy * dy < d2) { touchent++; return }
      }
    }
  })
  return touchent
}
