/* Les classes partagées des formulaires et des blocs de l'administration :
 * un seul endroit pour l'allure d'un champ, d'une étiquette, d'un bloc. */

export const champ = 'w-full rounded-xl border border-black/10 bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted focus:border-ink/40 focus:ring-4 focus:ring-ink/[0.06] aria-[invalid=true]:border-primary-ink/60 aria-[invalid=true]:ring-4 aria-[invalid=true]:ring-primary/10 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/55 dark:focus:border-white/40 dark:focus:ring-white/10'

export const etiquette = 'block text-[13px] font-medium text-ink dark:text-white'

export const aide = 'mt-1.5 text-[13px] leading-snug text-ink-muted dark:text-white/60'

export const erreur = 'mt-1.5 text-[13px] font-medium text-primary-ink dark:text-red-300'

export const bloc = 'rounded-[20px] border border-line bg-white dark:border-white/10 dark:bg-nuit-carte'

export const titreBloc = 'font-heading text-[18px] font-semibold tracking-titre text-ink dark:text-white'

// Bouton rond d'une seule icône (fermer, supprimer une ligne, déplacer)
export const boutonIcone = 'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors duration-200 hover:bg-black/[0.05] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 disabled:pointer-events-none disabled:opacity-40 dark:text-white/60 dark:hover:bg-white/[0.08] dark:hover:text-white'
