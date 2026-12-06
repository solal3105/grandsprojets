/* Une source lue se montre à l'écran (une trouvaille) et compte dans le bilan
   de la génération : le compteur du bandeau et l'écran de fin disent ainsi le
   même nombre, celui des pages, documents, articles et avis réellement lus.
   Le logo de la commune s'affiche aussi, mais ce n'est pas une source. */
export function signalerSource(send, stats, trouvaille) {
  send({ type: 'finding', ...trouvaille });
  if (trouvaille.kind !== 'logo') stats.sources = (stats.sources || 0) + 1;
}
