/* Le format de la carte postale : ses proportions et ses couleurs, communes
 * à l'aperçu (CartePostale.vue, Comparaison.vue) et à l'image peinte pour
 * l'impression (composer.js). L'écran et le papier les lisent ici : ils
 * cadrent et s'écrivent pareil. */

/** Les proportions communes à l'aperçu et au papier, en fractions de la largeur
 * (100 mm), sauf `image`, part de la hauteur que prend la photo avec le bandeau. */
export const FORMAT = Object.freeze({
  rapport: 1.48,
  image: 0.7,
  marge: 0.066,
  // La mention IGN et la signature restent à 5 mm du bord, lettres descendantes comprises
  securite: 0.05,
  // Sans bandeau, l'inscription remonte à 12 mm et laisse libre la colonne de la signature (16 mm, 3 mm d'écart)
  inscriptionPleine: 0.12,
  signatureColonne: 0.16,
  signatureLogo: 0.14,
  signatureEcart: 0.03,
  qr: 0.24,
  // Deux époques comparées : le trait du curseur et l'anneau du cercle (4 px sur le papier),
  // le corps des étiquettes (33 px) et la place de l'étiquette sous le haut du cercle
  trait: 0.0034,
  etiquette: 0.028,
  etiquetteCercle: 0.035,
})

/** Les couleurs du papier, communes à l'aperçu et à l'image. */
export const PAPIER = Object.freeze({
  fond: '#f7f5f1', encre: '#12121a', gris: '#5d5d6b', nuit: '#0d1420',
  // Le fond des étiquettes des époques, et le filet qui garde le trait blanc lisible sur une photo claire
  etiquette: 'rgb(6 10 18 / 0.6)', filet: 'rgb(6 10 18 / 0.4)',
})
