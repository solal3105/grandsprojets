/**
 * L'empreinte estimée d'une réponse, calculée sur les jetons écrits par tous
 * les appels du modèle, aux facteurs publiés pour Mistral Large 2 (Carbone 4
 * et ADEME, juillet 2025) : 1,14 g CO2e et 45 mL d'eau pour 400 jetons.
 * Équivalences : une voiture essence émet 200 g CO2e par kilomètre (ADEME),
 * une douche coule 12 L par minute. C'est une estimation haute : les modèles
 * de l'assistant sont plus petits, et OpenAI ne publie pas ses chiffres.
 */
const GRAMMES_PAR_JETON = 1.14 / 400
const MILLILITRES_PAR_JETON = 45 / 400
const VOITURE_GRAMMES_PAR_KM = 200
const DOUCHE_MILLILITRES_PAR_SECONDE = 200

/** { jetons, grammes, millilitres, metres, secondes }, ou null si le modèle n'a rien écrit. */
export function empreinte(events) {
  const jetons = events.reduce((s, e) => s + (e.type === 'model' ? e.usage?.out || 0 : 0), 0)
  if (!jetons) return null
  const grammes = jetons * GRAMMES_PAR_JETON, millilitres = jetons * MILLILITRES_PAR_JETON
  return { jetons, grammes, millilitres, metres: (grammes / VOITURE_GRAMMES_PAR_KM) * 1000, secondes: millilitres / DOUCHE_MILLILITRES_PAR_SECONDE }
}
