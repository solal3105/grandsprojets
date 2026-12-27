/* La mise en page de la fiche d'un projet, en classes Tailwind. L'edge function
 * fiche-ssr sert la fiche dans cette mise en page, lisible dès l'arrivée du
 * HTML, et l'application (carte-src, PageFiche.vue) prend sa place sans que
 * rien ne bouge : les deux posent le même dessin parce qu'ils lisent ce seul
 * fichier. La feuille de carte-src le balaie (@source, style.css). */

/** L'icône d'une catégorie qui n'en a pas choisi. */
export const ICONE_CATEGORIE = 'fa-solid fa-layer-group';

export const FICHE = {
  page: 'min-h-dvh bg-background',
  // La barre du haut : retour, marque de l'espace, gestes
  barre: 'sticky top-0 z-30 border-b border-foreground/[0.06] bg-background/75 backdrop-blur-xl backdrop-saturate-150 print:static',
  barreLigne: 'mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6',
  marque: 'flex flex-1 justify-center',
  logo: 'h-7 w-auto max-w-32 object-contain',
  nomEspace: 'text-sm font-semibold',
  // La tête : catégorie, nom du projet, résumé, provenance
  tete: 'mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16',
  categorie: 'flex items-center gap-2 text-sm font-medium',
  iconeCategorie: 'text-[0.8rem]',
  titre: 'mt-4 max-w-4xl font-heading text-[2.5rem] leading-[1.04] font-semibold tracking-[-0.035em] text-balance sm:text-6xl',
  resume: 'mt-6 max-w-3xl text-lg leading-relaxed text-foreground/70 sm:text-xl',
  origine: 'mt-5 max-w-3xl text-sm text-muted-foreground',
  // La grande image : le cadre, puis l'image un peu plus grande que lui, qui y glisse au défilement
  couverture: 'mx-auto mt-10 max-w-6xl px-4 sm:mt-14 sm:px-6',
  cadre: 'overflow-hidden rounded-[28px] bg-muted sm:rounded-[36px]',
  glisse: 'will-change-transform motion-safe:scale-[1.14]',
  image: 'aspect-[4/3] w-full object-cover sm:aspect-[21/9]',
  // L'article, et à côté ses repères
  corps: 'mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-12 px-4 pb-20 sm:mt-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16',
  article: 'min-w-0',
  texte: 'article-projet',
  reperes: 'min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start print:static',
};
