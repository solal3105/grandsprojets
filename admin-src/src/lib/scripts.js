/* Les bibliothèques chargées à la demande (éditeur d'article, lecture d'un
 * shapefile, d'un tableur ou d'un PDF, écriture d'un PDF) : une balise <script>
 * par adresse, posée une seule fois, même si plusieurs écrans la demandent ensemble. */

const chargements = new Map()

/** Charge le script de cette adresse (versionnée, sur un CDN autorisé) et rend la promesse de son chargement. */
export function chargerScript(adresse) {
  if (!chargements.has(adresse)) {
    chargements.set(adresse, new Promise((resolu, rejete) => {
      const balise = document.createElement('script')
      balise.src = adresse
      balise.onload = resolu
      balise.onerror = () => {
        chargements.delete(adresse)
        rejete(new Error('Une bibliothèque n\'a pas pu être chargée. Vérifiez la connexion, puis réessayez.'))
      }
      document.head.appendChild(balise)
    }))
  }
  return chargements.get(adresse)
}
