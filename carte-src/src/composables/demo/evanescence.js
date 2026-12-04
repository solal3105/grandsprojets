/* Le nom tapé part en poussière au lancement : chaque pixel du texte est
 * relevé sur une toile, puis s'éparpille et s'éteint de droite à gauche.
 * Repris du Vanishing Input d'Inspira UI (licence MIT), réécrit pour un champ
 * qui garde son étiquette, son rôle de liste déroulante et le focus du
 * visiteur ; la couleur des grains est celle du texte du champ. */

const TAILLE = 800
// Sur un appareil lent, la poussière ne retient jamais le lancement plus longtemps
const DUREE_MAX_MS = 1600

export function evanouir(champ, toile) {
  return new Promise((fini) => {
    const ctx = toile?.getContext('2d')
    if (!champ || !ctx || !champ.value) { fini(); return }
    const style = getComputedStyle(champ)
    toile.width = TAILLE
    toile.height = TAILLE
    ctx.clearRect(0, 0, TAILLE, TAILLE)
    // La toile est réduite de moitié à l'écran : on y écrit au double, net sur un écran dense
    ctx.font = `${style.fontWeight} ${Number.parseFloat(style.fontSize) * 2}px ${style.fontFamily}`
    ctx.fillStyle = '#fff'
    ctx.fillText(champ.value, Number.parseFloat(style.paddingLeft) * 2, 48)
    const { data } = ctx.getImageData(0, 0, TAILLE, TAILLE)
    const couleur = style.color
    let grains = []
    for (let y = 0; y < TAILLE; y++) {
      for (let x = 0; x < TAILLE; x++) {
        if (data[4 * (y * TAILLE + x) + 3] > 120) grains.push({ x, y, r: 1.6 })
      }
    }
    if (!grains.length) { fini(); return }
    let depart = Math.max(...grains.map((g) => g.x))
    const limite = performance.now() + DUREE_MAX_MS
    const image = () => {
      if (performance.now() > limite) { ctx.clearRect(0, 0, TAILLE, TAILLE); fini(); return }
      grains = grains.filter((g) => {
        if (g.x < depart) return true
        g.x += Math.random() > 0.5 ? 1.2 : -1.2
        g.y += Math.random() > 0.5 ? 1.2 : -1.2
        g.r -= 0.05 * Math.random()
        return g.r > 0
      })
      ctx.clearRect(0, 0, TAILLE, TAILLE)
      ctx.fillStyle = couleur
      for (const g of grains) ctx.fillRect(g.x, g.y, g.r, g.r)
      depart -= 9
      if (grains.length) requestAnimationFrame(image)
      else fini()
    }
    requestAnimationFrame(image)
  })
}
