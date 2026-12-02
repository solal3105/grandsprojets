import { cva } from 'class-variance-authority'

// Les boutons de la refonte : le plein est noir, la couleur reste aux modules.
export const boutonVariantes = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 dark:focus-visible:ring-white/40 dark:focus-visible:ring-offset-nuit disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variante: {
        plein: 'bg-ink text-white shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_1px_2px_rgba(0,0,0,0.2)] hover:bg-ink-hover dark:bg-white dark:text-ink dark:hover:bg-white/90',
        contour: 'border border-black/10 bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-black/20 hover:bg-paper dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]',
        fantome: 'text-ink/70 hover:bg-black/[0.04] hover:text-ink dark:text-white/70 dark:hover:bg-white/[0.06] dark:hover:text-white',
      },
      taille: {
        sm: 'h-8 rounded-full px-3.5 text-[13px]',
        md: 'h-10 rounded-full px-5 text-[14px]',
      },
    },
    defaultVariants: { variante: 'plein', taille: 'md' },
  },
)
