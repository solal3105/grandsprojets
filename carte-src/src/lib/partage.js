/* Partager l'adresse de ce qu'on regarde. Sur un écran tactile, la feuille de
 * partage du système ; ailleurs, ou quand le navigateur la refuse (la carte
 * intégrée au site d'une commune, sans `allow="web-share"`), l'adresse est
 * copiée, par le presse-papiers ou, refusé lui aussi (sans
 * `allow="clipboard-write"`), par la copie qu'un cadre permet toujours.
 * Fermer la feuille de partage n'est pas un échec : rien ne s'affiche. Si
 * rien ne copie, l'écran montre l'adresse à recopier. */
import { toast } from 'vue-sonner'

// La copie de la sélection, permise dans un cadre au geste de la personne
function copierLaSelection(texte) {
  const avant = document.activeElement
  const champ = document.createElement('textarea')
  champ.value = texte
  champ.readOnly = true
  champ.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
  document.body.append(champ)
  champ.select()
  champ.setSelectionRange(0, texte.length)
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    champ.remove()
    avant?.focus?.({ preventScroll: true })
  }
}

async function copier(texte) {
  try {
    await navigator.clipboard.writeText(texte)
    return true
  } catch {
    return copierLaSelection(texte)
  }
}

/** Partage `adresse` ; une copie réussie se dit par `copiee` ({ titre, texte }). */
export async function partager({ adresse = location.href, titre = document.title, copiee }) {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ url: adresse, title: titre })
      return
    } catch (e) {
      if (e?.name === 'AbortError') return
    }
  }
  if (await copier(adresse)) {
    toast.success(copiee.titre, copiee.texte ? { description: copiee.texte } : {})
    return
  }
  toast.warning('L\'adresse n\'a pas pu être copiée', {
    description: `Le navigateur ne permet pas de la copier ici. Sélectionnez-la pour la copier vous-même : ${adresse}`,
    duration: Infinity,
    action: { label: 'Fermer', onClick: () => {} },
  })
}
