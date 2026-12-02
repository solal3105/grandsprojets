import { cva } from 'class-variance-authority'

/* Les boutons du site, sur le modèle de shadcn-vue : une seule définition,
 * quatre variantes. Le bouton plein est noir : la couleur est réservée aux
 * modules, chacun la sienne, et la marque garde son rouge dans le logo. */
export const boutonVariantes = cva(
  'group/btn inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variante: {
        plein: 'bg-ink text-white shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_1px_2px_rgba(0,0,0,0.2)] hover:bg-ink-hover',
        contour: 'border border-black/10 bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-black/20 hover:bg-paper',
        clair: 'bg-white text-ink hover:bg-white/90',
        fantome: 'text-ink/70 hover:bg-black/[0.04] hover:text-ink',
        sombre: 'border border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.08]',
      },
      taille: {
        sm: 'h-9 rounded-full px-4 text-[13px]',
        md: 'h-11 rounded-full px-5 text-[14px]',
        lg: 'h-12 rounded-full px-6 text-[15px]',
      },
    },
    defaultVariants: { variante: 'plein', taille: 'md' },
  },
)
