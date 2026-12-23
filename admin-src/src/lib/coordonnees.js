/* L'adresse e-mail et le téléphone laissés dans les formulaires publics du
 * site. La page les vérifie avant l'envoi, et les fonctions qui les reçoivent
 * (netlify/functions/contact-lead.mjs, tarif-lead.mjs, demo-lead.mjs) avec la
 * même règle : ce que le navigateur laisse partir, le serveur l'accepte, et
 * un refus se dit avec les mêmes mots, en nommant le champ à corriger.
 * L'administration y lit la même règle pour une adresse qu'elle enregistre. */

// Volontairement permissive : ne pas rejeter une adresse réelle mal formée à
// la marge, pas valider la RFC 5322. Le domaine doit porter son point : sans
// lui, le message ne part nulle part.
const ADRESSE = /^[^\s@]+@[^\s@,;]+\.[a-z]{2,}$/i

// Des chiffres et ce qui les sépare, rien d'autre : le numéro est recopié dans
// le message envoyé à l'adresse saisie, qui ne porte aucun texte libre.
const TELEPHONE = /^[\d\s().+-]{6,30}$/

/** Une adresse e-mail à laquelle un message peut partir */
export const estAdresse = (valeur) => ADRESSE.test(String(valeur ?? '').trim())

/** Ce qui ne va pas dans une adresse e-mail, ou '' quand elle convient */
export function erreurAdresse(valeur) {
  return estAdresse(valeur)
    ? ''
    : 'Vérifiez votre adresse e-mail : elle s’écrit sous la forme nom@exemple.fr.'
}

/** Ce qui ne va pas dans un téléphone, toujours facultatif : '' quand il est vide ou qu'il convient */
export function erreurTelephone(valeur) {
  const numero = String(valeur ?? '').trim()
  return !numero || TELEPHONE.test(numero)
    ? ''
    : 'Vérifiez votre numéro de téléphone : il ne s’écrit qu’avec des chiffres, sans poste ni commentaire.'
}
