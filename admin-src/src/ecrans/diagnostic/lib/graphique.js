/**
 * Géométrie du graphique d'une réponse, en barres horizontales, partagée par l'écran et la note PDF. L'axe part de
 * zéro : une valeur positive va vers la droite, une négative vers la gauche (une baisse de 8 % est une barre, pas un
 * zéro). Plusieurs séries s'empilent de part et d'autre de zéro, les positives à droite, les négatives à gauche. Les
 * positions sont des fractions de la largeur : `zero`, `reference` et pour chaque barre `debut`, `largeur` et `total`
 * (la somme signée de ses valeurs), puis ses `segments`, chacun placé en fractions de sa barre.
 */
export function geometrieDesBarres(g) {
  const barres = g?.barres || []
  const valeursDe = (b) => (Array.isArray(b.valeurs) ? b.valeurs : [b.valeur]).map((v) => Number(v) || 0)
  const somme = (vs, garder) => vs.reduce((a, v) => a + garder(v), 0)
  const plus = (vs) => somme(vs, (v) => Math.max(0, v)), moins = (vs) => somme(vs, (v) => Math.min(0, v))
  const ref = g?.reference && Number.isFinite(Number(g.reference.valeur)) ? Number(g.reference.valeur) : null
  const haut = Math.max(0, ...barres.map((b) => plus(valeursDe(b))), ref ?? 0)
  const bas = Math.min(0, ...barres.map((b) => moins(valeursDe(b))), ref ?? 0)
  const etendue = haut - bas || 1, x = (v) => (v - bas) / etendue
  return {
    zero: x(0),
    negatif: bas < 0,
    reference: ref == null ? null : x(ref),
    barres: barres.map((b) => {
      const vs = valeursDe(b), p = plus(vs), m = moins(vs), largeur = (p - m) / etendue
      let droite = 0, gauche = 0
      const segments = vs.map((v) => {
        const debut = v >= 0 ? droite : gauche + v
        if (v >= 0) droite += v; else gauche += v
        return p - m ? { debut: (debut - m) / (p - m), largeur: Math.abs(v) / (p - m) } : { debut: 0, largeur: 0 }
      })
      return { total: vs.reduce((a, v) => a + v, 0), debut: x(m), largeur, segments }
    }),
  }
}
