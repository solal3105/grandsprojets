/* Une carte intégrée au site d'une commune n'a la position du visiteur que si
 * ce site la lui délègue (l'attribut `allow="geolocation"` de son cadre). Sans
 * lui, le navigateur la refuse sans rien demander, et aucun réglage du
 * visiteur n'y change rien : le dire, plutôt que de lui faire chercher une
 * autorisation qu'il a peut-être déjà donnée. Chrome dit ce que le cadre
 * permet (`permissionsPolicy`, ou `featurePolicy` avant lui) ; Safari ne le
 * dit pas, et un refus dans un cadre y vient alors du site qui l'affiche. */

const REFUSEE = 1 // GeolocationPositionError.PERMISSION_DENIED

/** Le titre du message qui le dit ; chaque écran y ajoute ce qu'on peut faire à la place. */
export const REFUS_DU_CADRE = 'Le site qui affiche cette carte ne lui donne pas accès à votre position'

/** Vrai quand la position est refusée parce que le site qui encadre la carte ne la lui permet pas. */
export function refusDuCadre(erreur) {
  if (erreur?.code !== REFUSEE || window.self === window.top) return false
  const politique = document.permissionsPolicy || document.featurePolicy
  return politique?.allowsFeature ? !politique.allowsFeature('geolocation') : true
}
