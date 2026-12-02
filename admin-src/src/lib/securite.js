/* Une adresse saisie par quelqu'un (lien officiel, document) ne part dans un
 * href qu'après SecurityUtils.sanitizeUrl : Vue n'écarte pas « javascript: ». */
export function lienSur(adresse) {
  return window.SecurityUtils?.sanitizeUrl?.(adresse) || ''
}

/** Une adresse web complète (http ou https), telle que le serveur l'accepte. */
export function estAdresseWeb(texte) {
  try { return /^https?:$/.test(new URL(String(texte).trim()).protocol) } catch { return false }
}
