/* Ce qu'un compte peut faire d'un chantier saisi : le miroir des règles de la
 * base (can_manage_city_travaux, travaux_update_own_pending,
 * travaux_delete_own_pending), qui seules protègent. */

/** Un administrateur de l'espace modifie et supprime tout chantier ; un contributeur, ceux qu'il a proposés, tant qu'ils attendent d'être publiés. */
export const peutGerer = (store, chantier) => store.isAdmin
  || (!chantier?.approved && !!chantier?.created_by && chantier.created_by === store.user?.id)
