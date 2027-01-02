/* La sauvegarde des fichiers du stockage : ce qu'il y a à copier, à remettre, à
   effacer. Aucune requête ici, sauvegarde-fichiers-scheduled.mjs fait les gestes.

   Une copie porte dans son nom la version qu'elle garde (compartiment/chemin@date) :
   un fichier remplacé a donc une nouvelle copie, et l'ancienne part à la corbeille. */

const JOUR = 24 * 60 * 60 * 1000;

/** Une copie dont le fichier a disparu ou changé se garde encore trente jours : le
 *  temps qu'un client voie qu'il lui manque un document, et pas au-delà, parce qu'une
 *  photo retirée à la demande d'un habitant doit finir par disparaître ici aussi. */
export const GARDE_CORBEILLE = 30 * JOUR;

/** Un fichier qui attend sa copie depuis plus d'un jour : ce n'est plus un passage manqué. */
export const RETARD_ANORMAL = JOUR;

export const ETAT_NEUF = { corbeille: {}, enRetardDepuis: null, dernierControle: null };

export const cleDe = ({ compartiment, nom, version }) => `${compartiment}/${nom}@${version}`;

/** Le fichier d'une copie, ou null quand la clé n'en est pas une (l'état de la sauvegarde). */
export function lireCle(cle) {
  const lu = /^([^/]+)\/(.+)@(\d+)$/s.exec(cle);
  return lu && { compartiment: lu[1], nom: lu[2], version: Number(lu[3]) };
}

const cheminDe = ({ compartiment, nom }) => `${compartiment}/${nom}`;

/**
 * Compare le stockage à sa copie.
 * @param {Array<{ compartiment: string, nom: string, version: number }>} fichiers
 * @param {string[]} copies - clés présentes dans la sauvegarde
 * @param {Record<string, string>} corbeille - clé d'une copie sans fichier, date de sa disparition
 * @param {number} maintenant
 */
export function comparer(fichiers, copies, corbeille, maintenant) {
  const presentes = new Set(copies);
  const attendues = new Set(fichiers.map(cleDe));
  const orphelines = copies.filter((cle) => lireCle(cle) && !attendues.has(cle));
  const suivie = Object.fromEntries(orphelines.map((cle) => [cle, corbeille[cle] ?? new Date(maintenant).toISOString()]));
  return {
    aCopier: fichiers.filter((f) => !presentes.has(cleDe(f))),
    corbeille: suivie,
    aEffacer: orphelines.filter((cle) => maintenant - Date.parse(suivie[cle]) > GARDE_CORBEILLE),
  };
}

/** Les copies à remettre pour une demande : la plus récente de chaque fichier que le stockage n'a plus. */
export function aRemettre(demande, fichiers, copies) {
  const presents = new Set(fichiers.map(cheminDe));
  const debut = `${demande.compartiment}/${demande.dossier}`;
  const dernieres = new Map();
  for (const copie of copies.map(lireCle)) {
    const chemin = copie && cheminDe(copie);
    if (!copie || copie.compartiment !== demande.compartiment || !chemin.startsWith(debut) || presents.has(chemin)) continue;
    if (!(dernieres.get(chemin)?.version >= copie.version)) dernieres.set(chemin, copie);
  }
  return [...dernieres.values()];
}

/** Les compartiments dont la sauvegarde a des copies alors que le stockage n'a plus un seul fichier. */
export function compartimentsVides(fichiers, copies) {
  const vivants = new Set(fichiers.map((f) => f.compartiment));
  return [...new Set(copies.map(lireCle).filter(Boolean).map((c) => c.compartiment))].filter((c) => !vivants.has(c)).sort();
}

/** Le contrôle se fait une fois par jour, au premier passage qui suit vingt-quatre heures. */
export const controleAuPassage = (etat, maintenant) => !etat.dernierControle || maintenant - Date.parse(etat.dernierControle) >= JOUR;

/**
 * Ce qui mérite un courriel, en phrases.
 * @param {{ etat: typeof ETAT_NEUF, reste: number, vides: string[], essai: { ok: boolean, raison?: string }, maintenant: number }} o
 */
export function constatsDeSauvegarde({ etat, reste, vides, essai, maintenant }) {
  const enRetard = etat.enRetardDepuis && maintenant - Date.parse(etat.enRetardDepuis) > RETARD_ANORMAL;
  return [
    ...(enRetard ? [`${reste} fichier${reste > 1 ? 's attendent leur' : ' attend sa'} copie depuis plus d'un jour.`] : []),
    ...vides.map((c) => `Le dossier « ${c} » du stockage ne contient plus aucun fichier, alors que la sauvegarde en garde.`),
    ...(essai.ok ? [] : [`Une copie relue au hasard n'est plus bonne : ${essai.raison}.`]),
  ];
}
