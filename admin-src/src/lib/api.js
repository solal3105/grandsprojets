/* Tout ce que l'administration lit et écrit, rangé par domaine dans
 * lib/donnees/ ; les écrans l'importent d'ici (`import * as api`). */
export { resultat } from './donnees/client.js'
export * from './donnees/projets.js'
export * from './donnees/espaces.js'
export * from './donnees/modules.js'
export * from './donnees/comptes.js'
export * from './donnees/travaux.js'
export * from './donnees/signalements.js'
export * from './donnees/diagnostic.js'
