// Les espaces essai sont des cartes recensées par Open Projets à partir de
// sources publiques. Leur indexation dépend toujours de city_branding.
export const isGeneratedSpace = (ville) => /^essai-/i.test(String(ville || ''));

// L'espace de démonstration : Open Projets l'alimente lui-même à partir de
// sources publiques, la collectivité dont il porte le nom n'y publie rien
export const DEMO_SPACE = 'metropole-lyon';
export const isDemoSpace = (ville) => String(ville || '').toLowerCase() === DEMO_SPACE;

/** Les espaces dont Open Projets publie lui-même les projets : rien n'y est attribué à une collectivité. */
export const isPublishedByOpenProjets = (ville) => isGeneratedSpace(ville) || isDemoSpace(ville);

/** Ce qu'est un tel espace, en deux mots pour une liste de villes ; rien pour celui d'une collectivité. */
export const spaceKind = (ville) => (isGeneratedSpace(ville) ? 'carte d\'essai' : isDemoSpace(ville) ? 'espace de démonstration' : '');
export const GENERATED_SPACE_DEFINITION = 'Une carte d\'essai est construite par Open Projets à partir de sources publiques, sans participation de la commune.';

/**
 * Qui publie les projets d'un espace d'Open Projets, en une phrase : sur la
 * page de ses projets (`hub`) et sur chacune de ses fiches (`fiche`), dans
 * l'application comme dans le HTML servi aux robots. Rien pour l'espace d'une
 * collectivité.
 */
export function provenance(ville) {
  const cadre = isGeneratedSpace(ville) ? 'sans participation de la commune'
    : isDemoSpace(ville) ? 'sur son espace de démonstration' : '';
  return cadre ? {
    hub: `Ces projets sont recensés par Open Projets à partir de sources publiques, ${cadre}.`,
    fiche: `Cette fiche est publiée par Open Projets à partir de sources publiques, ${cadre}.`,
  } : null;
}

/**
 * Le libellé du lien d'un projet vers une autre page (official_url) : il
 * nomme le site où il mène, sans le dire officiel. Ce lien est souvent la
 * source de la fiche : un article de presse, un avis de marché, un PDF.
 */
export function projectLinkLabel(url) {
  try {
    return `En savoir plus sur ${new URL(url).hostname.replace(/^www\./, '')}`;
  } catch {
    return 'En savoir plus';
  }
}

/** Date éditoriale fiable, avec repli historique sur la création. */
export function projectModifiedAt(project) {
  const dates = [project.content_updated_at, project.created_at]
    .filter(Boolean).map((date) => new Date(date).getTime()).filter(Number.isFinite);
  return dates.length ? new Date(Math.max(...dates)).toISOString() : null;
}

/**
 * Déploiement progressif : avant la migration, seul le nouveau champ manque.
 * On ne masque aucune autre erreur SQL, réseau ou d'autorisation.
 */
export async function fetchProjectResponse(url, options) {
  const response = await fetch(url, options);
  if (response.status !== 400) return response;
  const error = await response.clone().json().catch(() => null);
  if (error?.code !== '42703' || !error.message?.includes('content_updated_at')) return response;
  const fallback = new URL(url);
  const columns = (fallback.searchParams.get('select') || '').split(',');
  if (!columns.includes('content_updated_at')) return response;
  fallback.searchParams.set('select', columns.filter((column) => column !== 'content_updated_at').join(','));
  return fetch(fallback, options);
}
