/* La couverture d'un projet, réduite à la taille où elle s'affiche : les
 * collectivités déposent des photos de plusieurs centaines de Ko, pour des
 * tuiles de 180 pixels de large. Le service d'images de Netlify les recadre, les
 * met dans le format que lit le navigateur et les garde en cache, à notre
 * adresse. Il ne réduit que notre stockage (`remote_images` de netlify.toml) :
 * une image venue d'ailleurs reste telle quelle.
 * Le service de Supabase (`imageReduite` de @catalogue) ferait de même, mais il
 * compte chaque image d'origine : il reste à l'écran du stand, qui en montre peu. */
import { SUPABASE_URL } from '../../../netlify/lib/supabase-public.mjs'

const STOCKAGE = `${SUPABASE_URL}/storage/v1/object/public/`

/* Deux tailles pour tout le site, doubles de l'affichage pour les écrans fins :
 * une même photo n'est réduite et téléchargée qu'une fois pour toutes les listes. */
const FORMATS = {
  // Les tuiles de la carte, les lignes de la page d'une ville, la recherche
  petite: { w: 400, h: 300 },
  // La présentation d'un projet, son aperçu au survol, une tuile seule
  grande: { w: 800, h: 500 },
}

/** L'adresse de l'image réduite, ou celle d'origine si l'on ne sait pas la réduire. */
export function vignette(adresse, format) {
  if (!FORMATS[format] || !String(adresse || '').startsWith(STOCKAGE)) return adresse
  return `/.netlify/images?${new URLSearchParams({ url: adresse, ...FORMATS[format], fit: 'cover', q: 70 })}`
}
