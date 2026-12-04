/* La réduction d'une image avant son dépôt (couverture, image d'article,
 * logo). Rien d'autre que le navigateur : ni session, ni base. */

// Jamais recompressés : un canvas rasteriserait le vectoriel et ne garderait
// que la première image d'un GIF animé.
const INTACTS = ['image/svg+xml', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon']

/**
 * Réduit une image à `maxWidth` et la réencode (WebP par défaut). Rend null
 * quand le fichier doit partir tel quel : vectoriel, animé, illisible, ou
 * plus léger que ce que donnerait la réduction.
 */
export async function compressImage(file, { maxWidth = 1920, quality = 0.82, mime = 'image/webp' } = {}) {
  let bitmap = null
  try {
    const type = String(file?.type || '').toLowerCase()
    if (!type.startsWith('image/') || INTACTS.includes(type)) return null
    if (typeof createImageBitmap !== 'function') return null
    // imageOrientation : applique l'EXIF, sinon les photos de téléphone pivotent
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const echelle = Math.min(1, maxWidth / bitmap.width)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * echelle))
    canvas.height = Math.max(1, Math.round(bitmap.height * echelle))
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, quality))
    // toBlob retombe en silence sur le PNG quand le format n'est pas pris en charge
    if (!blob || blob.type !== mime) return null
    // Une image déjà bien compressée peut ressortir plus lourde : on garde l'originale
    return blob.size < file.size ? blob : null
  } catch (e) {
    console.debug('[administration] compression ignorée', e)
    return null
  } finally {
    bitmap?.close?.()
  }
}

/** L'extension et le type d'une image déposée : ceux de la version réduite, sinon ceux du fichier. */
export function formatDepose(file, reduite, { defaut = 'png' } = {}) {
  if (reduite) return { ext: reduite.type === 'image/png' ? 'png' : 'webp', type: reduite.type }
  const nom = String(file.name || '').toLowerCase()
  const ext = nom.endsWith('.jpeg') ? 'jpg' : (nom.match(/\.(jpg|png|webp|gif|svg|ico)$/)?.[1] || defaut)
  const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', ico: 'image/x-icon' }
  return { ext, type: file.type?.startsWith('image/') ? file.type : TYPES[ext] }
}
